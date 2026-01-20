import { Exercise, Workout } from '@/types/workoutType';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { ClipboardList, Dumbbell, Plus, Save, Trash2 } from "lucide-react-native";
import React, { useCallback, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

const WorkoutsSection = () => {
  const [name, setName] = useState('');
  const [exerciseName, setExerciseName] = useState('');
  const [sets, setSets] = useState('3');
  const [reps, setReps] = useState('12');
  const [observation, setObservation] = useState('');
  const db = useSQLiteContext();

  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [tempExercises, setTempExercises] = useState<Exercise[]>([]);


  useFocusEffect(
    useCallback(() => {
      fetchWorkouts();
    }, []) // Mantenha o array vazio aqui
  );

  const handleAddWorkout = async () => {
    if (!name || tempExercises.length === 0) {
      Alert.alert("Atenção", "Dê um nome ao treino e adicione ao menos um exercício.");
      return;
    }

    await db.withTransactionAsync(async () => {
      const result = await db.runAsync('INSERT INTO workouts (name) VALUES (?);', [name]);
      const workoutId = result.lastInsertRowId;

      for (const ex of tempExercises) {
        await db.runAsync(
          'INSERT INTO exercises (workout_id, name, sets, reps, observation) VALUES (?, ?, ?, ?, ?);',
          [workoutId, ex.name, ex.sets, ex.reps, ex.observation || '']
        );
      }
    });

    setName('');
    setTempExercises([]);
    fetchWorkouts();
  };

  const fetchWorkouts = async () => {
    const allWorkouts = await db.getAllAsync<{ id: number, name: string }>('SELECT * FROM workouts');
    const formattedWorkouts: Workout[] = [];

    for (const workout of allWorkouts) {
      const exercises = await db.getAllAsync<any>(
        'SELECT * FROM exercises WHERE workout_id = ?',
        [workout.id]
      );
      formattedWorkouts.push({ id: workout.id.toString(), name: workout.name, exercises });
    }
    setWorkouts(formattedWorkouts);
  };

  const handleDeleteWorkout = async (id: string) => {
    try {
      const workoutId = parseInt(id);
      await db.runAsync('DELETE FROM workouts WHERE id = ?;', [workoutId]);
      await fetchWorkouts();
    } catch (error) {
      Alert.alert("Erro", "Não foi possível excluir o treino.");
    }
  };

  const confirmDelete = (id: string) => {
    Alert.alert(
      "Excluir Treino",
      "Tem certeza que deseja apagar este treino?",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Excluir", style: "destructive", onPress: () => handleDeleteWorkout(id) }
      ]
    );
  };

  const handleAddTempExercise = () => {
    if (!exerciseName) return;
    const newExercise: Exercise = {
      id: Math.random().toString(36).substr(2, 9),
      name: exerciseName,
      sets: parseInt(sets),
      reps
    };
    setTempExercises([...tempExercises, newExercise]);
    setExerciseName('');
    setObservation('');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 60 }}>

        <View style={styles.header}>
          <Text style={styles.headerSubtitle}>Bem-vindo de volta,</Text>
          <Text style={styles.headerTitle}>Seus Treinos</Text>
        </View>

        {/* FORMULÁRIO DE CRIAÇÃO */}
        <View style={styles.card}>
          <View style={styles.rowAlign}>
            <ClipboardList size={22} color="#2563eb" />
            <Text style={styles.title}>Criar Nova Ficha</Text>
          </View>

          <Text style={styles.label}>Nome do Treino</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Treino A - Superior"
            placeholderTextColor="#94a3b8"
            value={name}
            onChangeText={setName}
          />

          <View style={styles.innerCard}>
            <Text style={styles.innerTitle}>Adicionar Exercício</Text>

            <TextInput
              style={styles.inputWhite}
              placeholder="Nome do Exercício"
              placeholderTextColor="#94a3b8"
              value={exerciseName}
              onChangeText={setExerciseName}
            />

            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Text style={styles.labelSmall}>Séries</Text>
                <TextInput
                  style={styles.inputWhite}
                  keyboardType="numeric"
                  value={sets}
                  onChangeText={setSets}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.labelSmall}>Reps</Text>
                <TextInput
                  style={styles.inputWhite}
                  value={reps}
                  onChangeText={setReps}
                />
              </View>
            </View>

            <TouchableOpacity style={styles.secondaryButton} onPress={handleAddTempExercise}>
              <Plus size={18} color="#2563eb" style={{ marginRight: 6 }} />
              <Text style={styles.secondaryButtonText}>Incluir na lista</Text>
            </TouchableOpacity>
          </View>

          {/* LISTA TEMPORÁRIA */}
          <View style={{ marginTop: 20 }}>
            <Text style={styles.label}>Exercícios adicionados ({tempExercises.length})</Text>
            {tempExercises.length === 0 ? (
              <Text style={styles.emptyText}>Nenhum exercício incluído ainda.</Text>
            ) : (
              tempExercises.map(ex => (
                <View key={ex.id} style={styles.exerciseItem}>
                  <Text style={styles.exerciseName}>{ex.name}</Text>
                  <Text style={styles.exerciseDetail}>{ex.sets} x {ex.reps}</Text>
                </View>
              ))
            )}
          </View>

          {tempExercises.length > 0 && (
            <TouchableOpacity style={styles.primaryButton} onPress={handleAddWorkout}>
              <Save size={20} color="#fff" style={{ marginRight: 8 }} />
              <Text style={styles.primaryButtonText}>Finalizar Treino</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* LISTAGEM DE TREINOS */}
        <Text style={[styles.label, { marginLeft: 4, marginBottom: 12 }]}>MEUS TREINOS SALVOS</Text>

        <View style={styles.grid}>
          {workouts.map((w) => (
            <View key={w.id} style={styles.workoutCard}>
              <View style={styles.rowBetween}>
                <View style={styles.rowAlign}>
                  <Dumbbell size={20} color="#1e293b" style={{ marginRight: 8 }} />
                  <Text style={styles.workoutTitle}>{w.name}</Text>
                </View>
                <TouchableOpacity onPress={() => confirmDelete(w.id)} hitSlop={10}>
                  <Trash2 size={20} color="#ef4444" />
                </TouchableOpacity>
              </View>

              <View style={styles.divider} />

              {w.exercises.map((ex, index) => (
                <View key={ex.id} style={[styles.rowBetweenItem, { marginTop: index === 0 ? 0 : 8 }]}>
                  <Text style={styles.exerciseListText}>{ex.name}</Text>
                  <View style={styles.badge}>
                    <Text style={styles.exerciseListDetail}>{ex.sets}x{ex.reps}</Text>
                  </View>
                </View>
              ))}
            </View>
          ))}

          {workouts.length === 0 && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>Você ainda não possui treinos cadastrados.</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc', // Light slate
    padding: 16,
  },
  header: {
    marginTop: 40,
    marginBottom: 24,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748b',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1e293b',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 20,
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  title: {
    color: '#1e293b',
    fontSize: 18,
    fontWeight: '700',
  },
  rowAlign: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  innerCard: {
    backgroundColor: '#f1f5f9',
    borderRadius: 16,
    padding: 16,
    marginTop: 8,
  },
  innerTitle: {
    color: '#475569',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  label: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  labelSmall: {
    color: '#64748b',
    fontSize: 11,
    marginBottom: 4,
  },
  input: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 14,
    color: '#1e293b',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 16,
  },
  inputWhite: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 10,
    color: '#1e293b',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  secondaryButton: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#2563eb',
    marginTop: 4,
  },
  secondaryButtonText: {
    color: '#2563eb',
    fontWeight: '600',
    fontSize: 14,
  },
  primaryButton: {
    flexDirection: 'row',
    backgroundColor: '#2563eb',
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  exerciseItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 10,
    marginBottom: 6,
    borderLeftWidth: 3,
    borderLeftColor: '#cbd5e1',
  },
  exerciseName: {
    color: '#334155',
    fontSize: 14,
    fontWeight: '500',
  },
  exerciseDetail: {
    color: '#64748b',
    fontSize: 13,
    fontWeight: 'bold',
  },
  emptyText: {
    color: '#94a3b8',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
  },
  grid: {
    gap: 16,
  },
  workoutCard: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  workoutTitle: {
    color: '#1e293b',
    fontSize: 17,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: '#f1f5f9',
    marginVertical: 12,
  },
  rowBetweenItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  exerciseListText: {
    color: '#475569',
    fontSize: 14,
  },
  badge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  exerciseListDetail: {
    color: '#1e293b',
    fontSize: 12,
    fontWeight: '700',
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  }
});

export default WorkoutsSection;