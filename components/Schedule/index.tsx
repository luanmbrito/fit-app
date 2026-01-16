import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import React, { useCallback, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const DAYS_OF_WEEK = ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo'];

const ScheduleSection = () => {
  const db = useSQLiteContext();
  const [workouts, setWorkouts] = useState<{id: number, name: string}[]>([]);
  const [schedule, setSchedule] = useState<Record<string, number | null>>({});
  const [isModalVisible, setModalVisible] = useState(false);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  // 1. Carregar Treinos e Agenda do Banco
  const fetchData = useCallback(async () => {
    try {
      // Buscar todos os treinos disponíveis
      const allWorkouts = await db.getAllAsync<{id: number, name: string}>('SELECT id, name FROM workouts');
      setWorkouts(allWorkouts);

      // Buscar a agenda salva
      const savedSchedule = await db.getAllAsync<{day: string, workout_id: number | null}>('SELECT * FROM schedule');
      const scheduleMap: Record<string, number | null> = {};
      savedSchedule.forEach(item => {
        scheduleMap[item.day] = item.workout_id;
      });
      setSchedule(scheduleMap);
    } catch (e) {
      console.error(e);
    }
  }, [db]);

  // Recarregar sempre que a tela focar (caso tenha criado treino novo em outra aba)
  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  // 2. Salvar alteração no SQLite
  const updateSchedule = async (day: string, workoutId: number | null) => {
    try {
      // "INSERT OR REPLACE" é perfeito para agendas: ou cria o dia ou atualiza o treino dele
      await db.runAsync(
        'INSERT OR REPLACE INTO schedule (day, workout_id) VALUES (?, ?);',
        [day, workoutId]
      );
      
      setSchedule(prev => ({ ...prev, [day]: workoutId }));
      setModalVisible(false);
    } catch (e) {
      console.error("Erro ao salvar agenda:", e);
    }
  };

  const getWorkoutName = (id: number | null) => {
    return workouts.find(w => w.id === id)?.name || 'Descanso';
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.mainTitle}>Cronograma Semanal</Text>
      
      <View style={styles.grid}>
        {DAYS_OF_WEEK.map((day) => (
          <View key={day} style={styles.dayCard}>
            <Text style={styles.dayTitle}>{day}</Text>
            
            <TouchableOpacity 
              style={styles.selectButton}
              onPress={() => {
                setSelectedDay(day);
                setModalVisible(true);
              }}
            >
              <Text style={styles.selectButtonText}>
                {schedule[day] ? getWorkoutName(schedule[day]) : 'Selecionar Treino'}
              </Text>
            </TouchableOpacity>

            {schedule[day] && (
              <View style={styles.infoBox}>
                <Text style={styles.infoLabel}>TREINO DO DIA</Text>
                <Text style={styles.infoValue}>{getWorkoutName(schedule[day])}</Text>
              </View>
            )}
          </View>
        ))}
      </View>

      <Modal visible={isModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Escolha o treino para {selectedDay}</Text>
            
            <TouchableOpacity 
              style={styles.optionItem} 
              onPress={() => updateSchedule(selectedDay!, null)}
            >
              <Text style={[styles.optionText, { color: '#ef4444' }]}>Descanso (Nenhum)</Text>
            </TouchableOpacity>

            {workouts.map((w) => (
              <TouchableOpacity 
                key={w.id} 
                style={styles.optionItem}
                onPress={() => updateSchedule(selectedDay!, w.id)}
              >
                <Text style={styles.optionText}>{w.name}</Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity style={styles.closeButton} onPress={() => setModalVisible(false)}>
              <Text style={styles.closeButtonText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617',
    padding: 16,
  },
  mainTitle: {
    color: '#f8fafc',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center'
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingBottom: 40
  },
  dayCard: {
    backgroundColor: '#0f172a',
    width: '100%', // No mobile, cards em lista ficam melhores, mas você pode usar '48%' para 2 colunas
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#1e293b',
    marginBottom: 16,
  },
  dayTitle: {
    color: '#e2e8f0',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  selectButton: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  selectButtonText: {
    color: '#cbd5e1',
    fontSize: 14,
  },
  infoBox: {
    marginTop: 16,
    padding: 12,
    backgroundColor: 'rgba(37, 99, 235, 0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(37, 99, 235, 0.2)',
  },
  infoLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#60a5fa',
    letterSpacing: 1,
    marginBottom: 4,
  },
  infoValue: {
    color: '#f8fafc',
    fontSize: 14,
    fontWeight: '500',
  },
  // Estilos do Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  modalContent: {
    backgroundColor: '#0f172a',
    width: '100%',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  modalTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  optionItem: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  optionText: {
    color: '#f8fafc',
    fontSize: 16,
  },
  closeButton: {
    marginTop: 20,
    alignItems: 'center',
    padding: 10
  },
  closeButtonText: {
    color: '#94a3b8',
    fontSize: 14,
  }
});

export default ScheduleSection;