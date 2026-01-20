import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import React, { useCallback, useState } from 'react';
import { Modal, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const DAYS_OF_WEEK = ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo'];

// Interface para representar um dia na agenda
interface ScheduleItem {
  workout_id: number | null;
  is_rest_day: number; // 0 ou 1
}

const ScheduleSection = () => {
  const db = useSQLiteContext();
  const [workouts, setWorkouts] = useState<{ id: number, name: string }[]>([]);
  // Agora o mapa guarda o objeto completo (treino e flag de descanso)
  const [schedule, setSchedule] = useState<Record<string, ScheduleItem>>({});
  const [isModalVisible, setModalVisible] = useState(false);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const allWorkouts = await db.getAllAsync<{ id: number, name: string }>('SELECT id, name FROM workouts');
      setWorkouts(allWorkouts);

      // Buscando a nova coluna is_rest_day
      const savedSchedule = await db.getAllAsync<{ day: string, workout_id: number | null, is_rest_day: number }>('SELECT * FROM schedule');
      const scheduleMap: Record<string, ScheduleItem> = {};
      
      savedSchedule.forEach(item => {
        scheduleMap[item.day] = {
          workout_id: item.workout_id,
          is_rest_day: item.is_rest_day
        };
      });
      setSchedule(scheduleMap);
    } catch (e) {
      console.error(e);
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  // Função atualizada para lidar com treino ou descanso
  const updateSchedule = async (day: string, workoutId: number | null, isRest: boolean) => {
    try {
      const isRestInt = isRest ? 1 : 0;
      await db.runAsync(
        'INSERT OR REPLACE INTO schedule (day, workout_id, is_rest_day) VALUES (?, ?, ?);',
        [day, workoutId, isRestInt]
      );
      
      setSchedule(prev => ({ 
        ...prev, 
        [day]: { workout_id: workoutId, is_rest_day: isRestInt } 
      }));
      setModalVisible(false);
    } catch (e) {
      console.error("Erro ao salvar agenda:", e);
    }
  };

  const getWorkoutDisplay = (day: string) => {
    const item = schedule[day];
    if (!item) return 'Definir rotina';
    if (item.is_rest_day === 1) return 'Descanso 😴';
    
    return workouts.find(w => w.id === item.workout_id)?.name || 'Treino não encontrado';
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle="dark-content" />
      <Text style={styles.mainTitle}>Cronograma Semanal</Text>
      
      <View style={styles.grid}>
        {DAYS_OF_WEEK.map((day) => {
          const item = schedule[day];
          const isRest = item?.is_rest_day === 1;
          const hasWorkout = item?.workout_id !== null && item?.workout_id !== undefined && !isRest;
          const isDefined = !!item;

          return (
            <View key={day} style={[styles.dayCard, isRest && styles.dayCardRest]}>
              <View style={styles.dayHeader}>
                <Text style={styles.dayTitle}>{day}</Text>
                {isDefined && (
                   <View style={[styles.activeDot, isRest ? styles.restDot : styles.workoutDot]} />
                )}
              </View>
              
              <TouchableOpacity 
                style={[
                    styles.selectButton, 
                    hasWorkout && styles.selectButtonActive,
                    isRest && styles.selectButtonRest
                ]}
                onPress={() => {
                  setSelectedDay(day);
                  setModalVisible(true);
                }}
              >
                <Text style={[
                    styles.selectButtonText, 
                    hasWorkout && styles.selectButtonTextActive,
                    isRest && styles.selectButtonTextRest
                ]}>
                  {getWorkoutDisplay(day)}
                </Text>
              </TouchableOpacity>

              {isDefined && (
                <View style={styles.infoBox}>
                  <Text style={styles.infoLabel}>STATUS</Text>
                  <Text style={styles.infoValue}>
                    {isRest ? 'Recuperação muscular' : 'Treino agendado'}
                  </Text>
                </View>
              )}
            </View>
          );
        })}
      </View>

      <Modal visible={isModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalIndicator} />
            <Text style={styles.modalTitle}>Rotina para {selectedDay}</Text>
            
            <TouchableOpacity 
              style={[styles.optionItem, styles.restOption]} 
              onPress={() => updateSchedule(selectedDay!, null, true)}
            >
              <Text style={styles.restOptionText}>Indicar Descanso 😴</Text>
            </TouchableOpacity>

            <Text style={styles.sectionSubtitle}>Ou escolha um treino:</Text>

            <ScrollView style={{ maxHeight: 300 }}>
              {workouts.map((w) => (
                <TouchableOpacity 
                  key={w.id} 
                  style={styles.optionItem}
                  onPress={() => updateSchedule(selectedDay!, w.id, false)}
                >
                  <Text style={styles.optionText}>{w.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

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
  // ... Seus estilos anteriores ...
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 20 },
  mainTitle: { color: '#0F172A', fontSize: 26, fontWeight: '800', marginBottom: 24, marginTop: 20 },
  grid: { paddingBottom: 40 },
  dayCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: '#F1F5F9' },
  dayCardRest: { borderColor: '#FECACA', backgroundColor: '#FFFBFB' },
  dayHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  dayTitle: { color: '#64748B', fontSize: 14, fontWeight: '600', textTransform: 'uppercase' },
  activeDot: { width: 8, height: 8, borderRadius: 4 },
  workoutDot: { backgroundColor: '#3B82F6' },
  restDot: { backgroundColor: '#EF4444' },
  selectButton: { backgroundColor: '#F1F5F9', borderRadius: 12, padding: 14, alignItems: 'center' },
  selectButtonActive: { backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#DBEAFE' },
  selectButtonRest: { backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FEE2E2' },
  selectButtonText: { color: '#475569', fontSize: 16, fontWeight: '500' },
  selectButtonTextActive: { color: '#2563EB', fontWeight: '600' },
  selectButtonTextRest: { color: '#EF4444', fontWeight: '600' },
  infoBox: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  infoLabel: { fontSize: 10, fontWeight: 'bold', color: '#94A3B8', marginBottom: 2 },
  infoValue: { color: '#64748B', fontSize: 12 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.4)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, paddingBottom: 40 },
  modalIndicator: { width: 40, height: 4, backgroundColor: '#E2E8F0', borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  modalTitle: { color: '#0F172A', fontSize: 20, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' },
  sectionSubtitle: { color: '#94A3B8', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', marginBottom: 10, marginTop: 10 },
  optionItem: { paddingVertical: 16, paddingHorizontal: 12, borderRadius: 12 },
  optionText: { color: '#334155', fontSize: 16, fontWeight: '500' },
  restOption: { backgroundColor: '#FEF2F2', marginBottom: 8, borderWidth: 1, borderColor: '#FEE2E2' },
  restOptionText: { color: '#EF4444', fontSize: 16, fontWeight: '600', textAlign: 'center' },
  closeButton: { marginTop: 16, backgroundColor: '#F1F5F9', padding: 16, borderRadius: 16, alignItems: 'center' },
  closeButtonText: { color: '#64748B', fontSize: 16, fontWeight: '600' },
});

export default ScheduleSection;