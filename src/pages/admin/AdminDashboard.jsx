// src/pages/admin/AdminDashboard.jsx
import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, where, doc, updateDoc, addDoc, deleteDoc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../firebase/firebaseConfig';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import Button from '../../components/Button/Button';
import { FaSearch, FaPlus, FaTrash, FaClock, FaUsers } from "react-icons/fa";
import styles from './AdminDashboard.module.css';

const AdminDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedBarber, setSelectedBarber] = useState('all');
  const [selectedBarberForSlots, setSelectedBarberForSlots] = useState('all');
  const [loading, setLoading] = useState(true);
  const [newBarberName, setNewBarberName] = useState('');
  const [slotDate, setSlotDate] = useState('');
  const [slotTime, setSlotTime] = useState('');
  const [slotBarberId, setSlotBarberId] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const getBarberName = (barberId) => {
    const barber = barbers.find(b => b.id === barberId);
    return barber ? barber.name : 'Desconhecido';
  };

  const fetchAppointments = async () => {
    setLoading(true);
    let appointmentsQuery = collection(db, "appointments");
    if (selectedBarber !== 'all') {
      appointmentsQuery = query(appointmentsQuery, where("barberId", "==", selectedBarber));
    }
    const appointmentsSnapshot = await getDocs(appointmentsQuery);
    const fetchedAppointments = appointmentsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    fetchedAppointments.sort((a, b) => {
      const dateTimeA = new Date(`${a.date}T${a.time}`);
      const dateTimeB = new Date(`${b.date}T${b.time}`);
      return dateTimeA - dateTimeB;
    });
    setAppointments(fetchedAppointments);
    setLoading(false);
  };

  const fetchAvailableSlots = async () => {
    try {
      setLoading(true);
      let slotsQuery = collection(db, "availableSlots");
      if (selectedBarberForSlots !== 'all') {
        slotsQuery = query(slotsQuery, where("barberId", "==", selectedBarberForSlots));
      }

      const slotsSnapshot = await getDocs(slotsQuery);
      const fetchedSlots = slotsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      fetchedSlots.sort((a, b) => {
        if (a.date === b.date) {
          return getBarberName(a.barberId).localeCompare(getBarberName(b.barberId));
        }
        return new Date(a.date) - new Date(b.date);
      });

      setAvailableSlots(fetchedSlots);
    } catch (error) {
      console.error("Erro ao buscar horários disponíveis:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBarbers = async () => {
    const barbersQuery = query(collection(db, "barbers"));
    const barbersSnapshot = await getDocs(barbersQuery);
    const fetchedBarbers = barbersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setBarbers(fetchedBarbers);
  };

  useEffect(() => {
    fetchBarbers();
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [selectedBarber]);

  useEffect(() => {
    fetchAvailableSlots();
  }, [selectedBarberForSlots, barbers]);

  const handleAddBarber = async () => {
    if (!newBarberName) {
      alert('Por favor, insira o nome do barbeiro.');
      return;
    }
    try {
      const docRef = await addDoc(collection(db, "barbers"), { name: newBarberName });
      setBarbers([...barbers, { id: docRef.id, name: newBarberName }]);
      setNewBarberName('');
      alert('Barbeiro adicionado com sucesso!');
    } catch (error) {
      console.error('Erro ao adicionar barbeiro:', error.message);
    }
  };

  const handleDeleteBarber = async (barberId) => {
    if (!window.confirm('Tem certeza que deseja excluir este barbeiro? Todos os agendamentos associados serão perdidos.')) {
      return;
    }
    try {
      await deleteDoc(doc(db, "barbers", barberId));
      setBarbers(barbers.filter(b => b.id !== barberId));
      alert('Barbeiro excluído com sucesso!');
    } catch (error) {
      console.error('Erro ao excluir barbeiro:', error.message);
    }
  };

  const handleAddAvailableSlot = async () => {
    if (!slotDate || !slotTime || !slotBarberId) {
      alert('Por favor, preencha todos os campos para adicionar horário.');
      return;
    }
    try {
      const slotDocRef = doc(db, "availableSlots", `${slotBarberId}-${slotDate}`);
      const slotDocSnap = await getDoc(slotDocRef);
      if (slotDocSnap.exists()) {
        const existingSlots = slotDocSnap.data().slots || [];
        if (existingSlots.includes(slotTime)) {
          alert('Este horário já está disponível para este barbeiro e dia.');
          return;
        }
        await updateDoc(slotDocRef, {
          slots: [...existingSlots, slotTime].sort()
        });
      } else {
        await setDoc(slotDocRef, {
          barberId: slotBarberId,
          date: slotDate,
          slots: [slotTime]
        });
      }
      alert('Horário disponível adicionado com sucesso!');
      setSlotDate('');
      setSlotTime('');
      setSlotBarberId('');
      fetchAvailableSlots();
    } catch (error) {
      console.error('Erro ao adicionar horário disponível:', error.message);
    }
  };

  const handleDeleteAvailableSlot = async (slotId, timeToRemove) => {
    if (!window.confirm('Tem certeza que deseja excluir este horário?')) {
        return;
    }
    
    try {
        const slotDocRef = doc(db, "availableSlots", slotId);
        const slotDocSnap = await getDoc(slotDocRef);

        if (slotDocSnap.exists()) {
            const existingSlots = slotDocSnap.data().slots || [];
            
            const updatedSlots = existingSlots.filter(time => time !== timeToRemove);

            if (updatedSlots.length === 0) {
                await deleteDoc(slotDocRef);
                alert('Todos os horários para este dia foram excluídos com sucesso!');
            } else {
                await updateDoc(slotDocRef, { slots: updatedSlots });
                alert('Horário excluído com sucesso!');
            }
            fetchAvailableSlots();
        }
    } catch (error) {
        console.error('Erro ao excluir horário disponível:', error.message);
        alert('Erro ao excluir horário. Por favor, tente novamente.');
    }
};

  const handleCancelAppointment = async (appointmentId) => {
    if (!window.confirm('Tem certeza que deseja cancelar este agendamento?')) {
      return;
    }
    try {
      await deleteDoc(doc(db, "appointments", appointmentId));
      setAppointments(appointments.filter(appt => appt.id !== appointmentId));
      alert('Agendamento cancelado pelo administrador!');
    } catch (error) {
      console.error('Erro ao cancelar agendamento:', error.message);
    }
  };

  const filteredAppointments = appointments.filter(appt =>
    appt.clientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    appt.service?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    getBarberName(appt.barberId).toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.header}>
          <h2>Painel do Administrador</h2>
          <div className={styles.stats}>
            <div className={styles.stat}>
              <FaUsers className={styles.statIcon} />
              <div>
                <span className={styles.statNumber}>{barbers.length}</span>
                <span className={styles.statLabel}>Barbeiros</span>
              </div>
            </div>
            <div className={styles.stat}>
              <FaClock className={styles.statIcon} />
              <div>
                <span className={styles.statNumber}>{appointments.length}</span>
                <span className={styles.statLabel}>Agendamentos</span>
              </div>
            </div>
          </div>
        </div>

        {/* Gerenciar Barbeiros */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h3>Gerenciar Barbeiros</h3>
          </div>
          
          <div className={styles.inputGroup}>
            <input
              type="text"
              placeholder="Nome do novo barbeiro"
              value={newBarberName}
              onChange={(e) => setNewBarberName(e.target.value)}
              className={styles.input}
            />
            <button onClick={handleAddBarber} className={styles.addButton}>
              <FaPlus /> Adicionar
            </button>
          </div>

          <div className={styles.barberGrid}>
            {barbers.map(barber => (
              <div key={barber.id} className={styles.barberCard}>
                <div className={styles.barberInfo}>
                  <h4>{barber.name}</h4>
                </div>
                <button
                  onClick={() => handleDeleteBarber(barber.id)}
                  className={styles.deleteButton}
                >
                  <FaTrash />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Gerenciar Horários */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h3>Gerenciar Horários Disponíveis</h3>
          </div>
          
          <div className={styles.slotForm}>
            <select
              value={slotBarberId}
              onChange={(e) => setSlotBarberId(e.target.value)}
              className={styles.select}
            >
              <option value="">Selecione um Barbeiro</option>
              {barbers.map(barber => (
                <option key={barber.id} value={barber.id}>{barber.name}</option>
              ))}
            </select>
            
            <input
              type="date"
              value={slotDate}
              onChange={(e) => setSlotDate(e.target.value)}
              className={styles.input}
            />
            
            <input
              type="time"
              value={slotTime}
              onChange={(e) => setSlotTime(e.target.value)}
              step="1800"
              className={styles.input}
            />
            
            <button onClick={handleAddAvailableSlot} className={styles.addButton}>
              <FaPlus /> Adicionar Horário
            </button>
          </div>
        </div>

        {/* Visualizar Horários Disponíveis */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h3>Visualizar Horários Disponíveis</h3>
          </div>
          
          <div className={styles.filterGroup}>
            <select
              value={selectedBarberForSlots}
              onChange={(e) => setSelectedBarberForSlots(e.target.value)}
              className={styles.select}
            >
              <option value="all">Todos os Barbeiros</option>
              {barbers.map(barber => (
                <option key={barber.id} value={barber.id}>{barber.name}</option>
              ))}
            </select>
          </div>

          {availableSlots.length === 0 ? (
            <div className={styles.emptyState}>
              <p>Nenhum horário disponível encontrado.</p>
            </div>
          ) : (
            <div className={styles.slotsGrid}>
              {availableSlots.map(slot => (
                <div key={slot.id} className={styles.slotCard}>
                  <div className={styles.slotInfo}>
                    <h4>{getBarberName(slot.barberId)}</h4>
                    <p className={styles.slotDate}>{slot.date}</p>
                  </div>
                  <div className={styles.slotsList}>
                    {slot.slots.map(time => (
                      <div key={time} className={styles.slotItem}>
                          <span className={styles.slotTime}>{time}</span>
                          <button
                              onClick={() => handleDeleteAvailableSlot(slot.id, time)}
                              className={styles.deleteSlotButton}
                          >
                              <FaTrash />
                          </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Agendamentos */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h3>Agendamentos ({filteredAppointments.length})</h3>
            <div className={styles.searchBox}>
              <FaSearch className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Buscar agendamentos"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={styles.searchInput}
              />
            </div>
          </div>

          <div className={styles.filterGroup}>
            <select
              value={selectedBarber}
              onChange={(e) => setSelectedBarber(e.target.value)}
              className={styles.select}
            >
              <option value="all">Todos os Barbeiros</option>
              {barbers.map(barber => (
                <option key={barber.id} value={barber.id}>{barber.name}</option>
              ))}
            </select>
          </div>

          {filteredAppointments.length === 0 ? (
            <div className={styles.emptyState}>
              <p>Nenhum agendamento encontrado</p>
            </div>
          ) : (
            <div className={styles.appointmentsList}>
              {filteredAppointments.map(appt => (
                <div key={appt.id} className={styles.appointmentCard}>
                  <div className={styles.appointmentInfo}>
                    <div className={styles.clientInfo}>
                      <h4>{appt.clientName}</h4>
                      <p>{appt.clientPhone || 'Telefone não informado'}</p>
                    </div>
                    <div className={styles.serviceInfo}>
                      <span className={styles.service}>{appt.service || 'Serviço não informado'}</span>
                      <span className={styles.price}>R$ {appt.price ? appt.price.toFixed(2).replace('.', ',') : '0,00'}</span>
                    </div>
                    <div className={styles.appointmentDetails}>
                      <span className={styles.barber}>{getBarberName(appt.barberId)}</span>
                      <span className={styles.datetime}>{appt.date} • {appt.time}</span>
                      <span className={styles.status}>{appt.status || 'Confirmado'}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleCancelAppointment(appt.id)}
                    className={styles.cancelButton}
                  >
                    Cancelar
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;