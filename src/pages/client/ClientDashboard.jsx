// src/pages/client/ClientDashboard.jsx
import React, { useState, useEffect } from 'react';
import {
  collection,
  getDocs,
  doc,
  runTransaction,
  arrayRemove,
  deleteDoc,
  updateDoc,
  arrayUnion,
} from 'firebase/firestore';
import { db } from '../../firebase/firebaseConfig';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import Card from '../../components/Card/Card';
import Calendar from '../../components/Calendar/Calendar';
import Button from '../../components/Button/Button';
import styles from './ClientDashboard.module.css';
import { FaSearch } from "react-icons/fa";


const services = [
  { name: 'Corte Disfarçado', price: 35.00, duration: '30min', description: 'Corte moderno e estiloso' },
  { name: 'Corte + Barba', price: 45.00, duration: '45min', description: 'Corte completo com barba alinhada' },
  { name: 'Corte + Barba + Sobrancelha', price: 60.00, duration: '60min', description: 'Pacote completo de cuidados' },
  { name: 'Corte Infantil', price: 20.00, duration: '25min', description: 'Corte especial para crianças' },
];

const ClientDashboard = () => {
  const { currentUser, loading: authLoading } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [loadingBarbers, setLoadingBarbers] = useState(true);
  const [loadingAppointments, setLoadingAppointments] = useState(true);
  const [selectedBarberId, setSelectedBarberId] = useState('');
  const [selectedService, setSelectedService] = useState('');
  const [bookingMessage, setBookingMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchBarbers = async () => {
      setLoadingBarbers(true);
      const q = collection(db, "barbers");
      const querySnapshot = await getDocs(q);
      const fetchedBarbers = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setBarbers(fetchedBarbers);
      setLoadingBarbers(false);
    };
    fetchBarbers();
  }, []);

  useEffect(() => {
    const fetchAppointments = async () => {
      if (currentUser) {
        setLoadingAppointments(true);
        const q = collection(db, "appointments");
        const querySnapshot = await getDocs(q);
        const fetchedAppointments = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        const userAppointments = fetchedAppointments.filter(appt => appt.clientId === currentUser.uid);
        setAppointments(userAppointments);
        setLoadingAppointments(false);
      }
    };
    if (!authLoading) {
      fetchAppointments();
    }
  }, [currentUser, authLoading]);

  const handleBookAppointment = async ({ date, time }) => {
    if (!selectedBarberId || !currentUser || !selectedService) {
      setBookingMessage('Por favor, selecione um barbeiro e um serviço');
      return;
    }

    const clientName = currentUser.name || currentUser.displayName || 'Cliente';
    const clientPhone = currentUser.phone || 'Não informado';
    const serviceInfo = services.find(s => s.name === selectedService);
    const serviceName = serviceInfo.name;
    const servicePrice = serviceInfo.price;

    setBookingMessage('Processando agendamento...');

    const availableSlotsRef = doc(db, "availableSlots", `${selectedBarberId}-${date}`);
    const newAppointmentRef = doc(collection(db, "appointments"));

    try {
      await runTransaction(db, async (transaction) => {
        const availableSlotsDoc = await transaction.get(availableSlotsRef);

        if (!availableSlotsDoc.exists()) {
          throw new Error("Horário não disponível.");
        }

        const currentSlots = availableSlotsDoc.data().slots;
        if (!currentSlots.includes(time)) {
          throw new Error("Horário já foi agendado.");
        }

        transaction.update(availableSlotsRef, {
          slots: arrayRemove(time)
        });

        transaction.set(newAppointmentRef, {
          clientId: currentUser.uid,
          clientName: clientName,
          clientPhone: clientPhone,
          clientEmail: currentUser.email,
          barberId: selectedBarberId,
          service: serviceName,
          price: servicePrice,
          date: date,
          time: time,
          status: 'confirmed',
          createdAt: new Date()
        });
      });

      setBookingMessage('Agendamento realizado com sucesso!');
      const newAppointment = {
        id: newAppointmentRef.id,
        clientId: currentUser.uid,
        clientName: clientName,
        clientPhone: clientPhone,
        clientEmail: currentUser.email,
        barberId: selectedBarberId,
        service: serviceName,
        price: servicePrice,
        date: date,
        time: time,
        status: 'confirmed',
        createdAt: new Date()
      };
      setAppointments(prev => [...prev, newAppointment]);
    } catch (e) {
      console.error("Erro no agendamento: ", e);
      setBookingMessage(`Erro: ${e.message}`);
    }
  };

  const handleCancelAppointment = async (appointment) => {
    if (!window.confirm('Tem certeza que deseja cancelar este agendamento?')) {
      return;
    }
    try {
      await deleteDoc(doc(db, "appointments", appointment.id));
      const availableSlotsRef = doc(db, "availableSlots", `${appointment.barberId}-${appointment.date}`);
      await updateDoc(availableSlotsRef, {
        slots: arrayUnion(appointment.time)
      });
      setAppointments(appointments.filter(appt => appt.id !== appointment.id));
      alert('Agendamento cancelado com sucesso!');
    } catch (error) {
      console.error('Erro ao cancelar:', error.message);
      alert('Falha ao cancelar o agendamento.');
    }
  };

  const getBarberName = (id) => {
    const barber = barbers.find(b => b.id === id);
    return barber ? barber.name : 'Barbeiro Desconhecido';
  };

  const filteredServices = services.filter(service =>
    service.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (authLoading || loadingBarbers || loadingAppointments) {
    return <LoadingSpinner />;
  }

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.servicesSection}>
          <div className={styles.sectionHeader}>
            <h2>Serviços</h2>
            <div className={styles.searchBox}>
              <FaSearch className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Buscar serviços"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={styles.searchInput}
              />
            </div>
          </div>

          <div className={styles.servicesHeader}>
            <h3>Serviços populares</h3>
          </div>

          <div className={styles.servicesList}>
            {filteredServices.map((service, index) => (
              <div
                key={index}
                className={`${styles.serviceCard} ${selectedService === service.name ? styles.selected : ''}`}
                onClick={() => setSelectedService(service.name)}
              >
                <div className={styles.serviceInfo}>
                  <h4>{service.name}</h4>
                  <p>{service.description}</p>
                  <div className={styles.serviceDetails}>
                    <span className={styles.duration}>{service.duration}</span>
                  </div>
                </div>
                <div className={styles.servicePrice}>
                  <span className={styles.price}>R$ {service.price.toFixed(2).replace('.', ',')}</span>
                  <button
                    className={`${styles.reserveButton} ${selectedService === service.name ? styles.selected : ''}`}
                  >
                    {selectedService === service.name ? 'Selecionado' : 'Reservar'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {selectedService && (
            <div className={styles.barberSelection}>
              <h3>Escolher Barbeiro</h3>
              <select
                value={selectedBarberId}
                onChange={(e) => setSelectedBarberId(e.target.value)}
                className={styles.barberSelect}
              >
                <option value="">Selecione um barbeiro</option>
                {barbers.map(barber => (
                  <option key={barber.id} value={barber.id}>
                    {barber.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {selectedBarberId && selectedService && (
            <div className={styles.calendarSection}>
              <h3>Escolher Data e Horário</h3>
              <Calendar
                selectedBarberId={selectedBarberId}
                onSelectSlot={handleBookAppointment}
              />
            </div>
          )}

          {bookingMessage && (
            <div className={styles.message}>
              {bookingMessage}
            </div>
          )}
        </div>

        {appointments.length > 0 && (
          <div className={styles.appointmentsSection}>
            <h3>Meus Agendamentos</h3>
            <div className={styles.appointmentsList}>
              {appointments.map((appt) => (
                <div key={appt.id} className={styles.appointmentCard}>
                  <div className={styles.appointmentInfo}>
                    <h4>{getBarberName(appt.barberId)}</h4>
                    <p>{appt.service}</p>
                    <div className={styles.appointmentDetails}>
                      <span>{appt.date} • {appt.time}</span>
                      <span className={styles.appointmentPrice}>R$ {appt.price ? appt.price.toFixed(2).replace('.', ',') : 'N/A'}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleCancelAppointment(appt)}
                    className={styles.cancelButton}
                  >
                    Cancelar
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientDashboard;