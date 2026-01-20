import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import React, { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const DAYS_OF_WEEK = ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo'];

export default function WorkoutManagement() {
  const db = useSQLiteContext();
  const [todayWorkout, setTodayWorkout] = useState<any>(null);
  const [exercises, setExercises] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // 3. Substitua o useEffect por useFocusEffect
  useFocusEffect(
    useCallback(() => {
      console.log("Tela de Gerenciamento focada!");
      checkAndRotateWorkouts();

      // Opcional: O return dentro do useCallback serve para quando a tela PERDE o foco
      return () => { };
    }, []) // Mantenha o array vazio aqui
  );

  const checkAndRotateWorkouts = async () => {
    try {
      // Correção do índice do dia: getDay() retorna 0 para Domingo, 1 para Segunda...
      const dayIndex = new Date().getDay();
      const todayName = DAYS_OF_WEEK[dayIndex === 0 ? 6 : dayIndex - 1];
      const todayISO = new Date().toISOString().split('T')[0];
      console.log("Dia de hoje:", todayName);

      // 1. Verificar check-in
      const checkin = await db.getFirstAsync<{ done: number }>(
        'SELECT done FROM workout_checkins WHERE date = ?',
        [todayISO]
      );

      // 2. Buscar o agendamento de hoje (incluindo is_rest_day)
      const scheduleItem = await db.getFirstAsync<{ id: number, name: string, is_rest_day: number }>(`
        SELECT w.id, w.name, s.is_rest_day 
        FROM schedule s
        LEFT JOIN workouts w ON s.workout_id = w.id
        WHERE s.day = ?`, [todayName]);

      if (scheduleItem) {
        if (scheduleItem.is_rest_day === 1) {
          setTodayWorkout({ name: 'Descanso', isRestDay: true, done: true });
          setExercises([]);
        } else {
          setTodayWorkout({ ...scheduleItem, isRestDay: false, done: checkin?.done === 1 });
          const ex = await db.getAllAsync('SELECT * FROM exercises WHERE workout_id = ?', [scheduleItem.id]);
          setExercises(ex);
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const rotateSchedule = async () => {
    try {
      // 1. Pegamos o estado atual de todos os dias
      const currentSchedules = await db.getAllAsync<{ day: string, workout_id: number | null, is_rest_day: number }>(
        'SELECT day, workout_id, is_rest_day FROM schedule'
      );

      // 2. Mapeamos para facilitar a rotação
      const scheduleMap = new Map(currentSchedules.map(item => [item.day, item]));

      // 3. Para cada dia, o novo valor será o que estava no dia ANTERIOR
      // Isso faz com que o treino "empurre" para a frente
      for (const day of DAYS_OF_WEEK) {
        const currentIndex = DAYS_OF_WEEK.indexOf(day);
        const previousDayIndex = (currentIndex - 1 + 7) % 7;
        const previousDayName = DAYS_OF_WEEK[previousDayIndex];

        const dataFromPreviousDay = scheduleMap.get(previousDayName);

        if (dataFromPreviousDay) {
          await db.runAsync(
            'UPDATE schedule SET workout_id = ?, is_rest_day = ? WHERE day = ?',
            [dataFromPreviousDay.workout_id, dataFromPreviousDay.is_rest_day, day]
          );
        }
      }

      Alert.alert("Cronograma Adiado", "O treino e os descansos foram movidos para o dia seguinte.");
    } catch (error) {
      console.error("Erro ao rotacionar:", error);
    }
  };

  const handleSkipWorkout = () => {
    Alert.alert(
      "Pular dia?",
      "O compromisso de hoje (treino ou descanso) será movido para amanhã e todo o cronograma será adiado.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Confirmar", onPress: async () => {
            await rotateSchedule();
            checkAndRotateWorkouts();
          }
        }
      ]
    );
  };

  const handleCheckIn = async () => {
    const todayISO = new Date().toISOString().split('T')[0];
    await db.runAsync(
      'INSERT OR REPLACE INTO workout_checkins (date, workout_id, done) VALUES (?, ?, 1)',
      [todayISO, todayWorkout.id]
    );
    setTodayWorkout({ ...todayWorkout, done: true });
    Alert.alert("Boa!", "Treino concluído com sucesso.");
  };

  // ... (Resto do Render e Styles permanecem parecidos, adicione a verificação de descanso no UI)
  if (loading) return <View style={styles.container}><Text>Carregando...</Text></View>;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Hoje</Text>

      {todayWorkout?.isRestDay ? (
        <View style={[styles.card, { backgroundColor: '#e1f5fe' }]}>
          <Text style={styles.workoutName}>🧘 Dia de Descanso</Text>
          <Text style={styles.exerciseDetails}>Aproveite para recuperar as energias!</Text>
          <TouchableOpacity style={[styles.btn, { marginTop: 20, backgroundColor: '#3498db' }]} onPress={handleSkipWorkout}>
            <Text style={styles.btnText}>Mover descanso para amanhã</Text>
          </TouchableOpacity>
        </View>
      ) : todayWorkout ? (
        <View style={styles.card}>
          <Text style={styles.workoutName}>{todayWorkout.name}</Text>
          {exercises.map((ex) => (
            <View key={ex.id} style={styles.exerciseItem}>
              <Text style={styles.exerciseName}>{ex.name}</Text>
              <Text style={styles.exerciseDetails}>{ex.sets} x {ex.reps} — {ex.observation}</Text>
            </View>
          ))}
          {!todayWorkout.done ? (
            <View style={styles.buttonRow}>
              <TouchableOpacity style={[styles.btn, styles.btnSkip]} onPress={handleSkipWorkout}>
                <Text style={styles.btnText}>Adiar Treino</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btn, styles.btnCheckin]} onPress={handleCheckIn}>
                <Text style={styles.btnText}>Check-in</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.doneBadge}><Text style={styles.doneText}>✓ Concluído</Text></View>
          )}
        </View>
      ) : (
        <Text style={styles.emptyText}>Nenhuma atividade.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 20, paddingTop: 60 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#333' },
  dayText: { fontSize: 18, color: '#666', marginBottom: 20 },
  card: { backgroundColor: '#fff', borderRadius: 15, padding: 20, elevation: 3 },
  workoutName: { fontSize: 22, fontWeight: 'bold', color: '#2c3e50', marginBottom: 15 },
  exerciseItem: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#eee' },
  exerciseName: { fontSize: 16, fontWeight: '600' },
  exerciseDetails: { fontSize: 14, color: '#7f8c8d' },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
  btn: { flex: 1, padding: 15, borderRadius: 10, alignItems: 'center', marginHorizontal: 5 },
  btnSkip: { backgroundColor: '#e74c3c' },
  btnCheckin: { backgroundColor: '#2ecc71' },
  btnText: { color: '#fff', fontWeight: 'bold' },
  doneBadge: { marginTop: 20, padding: 15, backgroundColor: '#d4edda', borderRadius: 10, alignItems: 'center' },
  doneText: { color: '#155724', fontWeight: 'bold' },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#999' }
});