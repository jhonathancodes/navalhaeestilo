// src/components/Calendar/Calendar.jsx
import React, { useState, useEffect } from 'react';
import CalendarLib from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../firebase/firebaseConfig';
import LoadingSpinner from '../LoadingSpinner/LoadingSpinner';
import Button from '../Button/Button';
import styles from './Calendar.module.css';

const Calendar = ({ selectedBarberId, onSelectSlot }) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loading, setLoading] = useState(false);

  // Formatar data YYYY-MM-DD
  const formatDate = (date) => {
    if (!date) return '';
    return date.toISOString().slice(0, 10);
  };

  // Buscar horários disponíveis quando muda barbeiro ou data
  useEffect(() => {
    const fetchSlots = async () => {
      if (!selectedBarberId || !selectedDate) {
        setAvailableSlots([]);
        return;
      }

      setLoading(true);
      try {
        const docId = `${selectedBarberId}-${formatDate(selectedDate)}`;
        const docRef = doc(db, 'availableSlots', docId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const slots = docSnap.data().slots || [];
          setAvailableSlots(slots);
        } else {
          setAvailableSlots([]);
        }
      } catch (error) {
        console.error('Erro ao buscar horários:', error);
        setAvailableSlots([]);
      } finally {
        setLoading(false);
      }
    };

    fetchSlots();
  }, [selectedBarberId, selectedDate]);

  // Definir restrições: hoje até 20 dias à frente
  const today = new Date();
  const maxDate = new Date();
  maxDate.setDate(today.getDate() + 20);

  return (
    <div className={styles.calendarContainer}>
      <h3>Selecione uma Data e Horário</h3>

      <CalendarLib
        onChange={setSelectedDate}
        value={selectedDate}
        minDate={today}
        maxDate={maxDate}
        locale="pt-BR"
      />

      {selectedDate && (
        <div className={styles.slotsContainer}>
          {loading ? (
            <LoadingSpinner />
          ) : availableSlots.length > 0 ? (
            availableSlots.map((slot) => (
              <Button
                key={slot}
                onClick={() =>
                  onSelectSlot({ date: formatDate(selectedDate), time: slot })
                }
                variant="primary"
              >
                {slot}
              </Button>
            ))
          ) : (
            <p className={styles.noSlots}>
              Nenhum horário disponível para esta data.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default Calendar;
