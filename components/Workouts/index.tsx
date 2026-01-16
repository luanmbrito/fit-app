import { Exercise, Workout } from '@/types/workoutType';
import { useSQLiteContext } from 'expo-sqlite';
import { Trash2 } from "lucide-react-native";
import React, { useEffect, useState } from 'react';
import {
  Alert, ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

const WorkoutsSection = () => { // Removido o { store }
  const [name, setName] = useState('');
  const [exerciseName, setExerciseName] = useState('');
  const [sets, setSets] = useState('3');
  const [reps, setReps] = useState('12');
  const [observation, setObservation] = useState('');
  const db = useSQLiteContext();

  // --- ESTADO LOCAL PARA SIMULAR O BANCO DE DADOS ---
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [tempExercises, setTempExercises] = useState<Exercise[]>([]);

  useEffect(() => {
    fetchWorkouts();
  }, []); // Isso roda uma vez quando o componente abre

  const handleAddWorkout = async () => {
    if (!name || tempExercises.length === 0) return;

    // Iniciamos uma transação para garantir que tudo seja salvo corretamente
    await db.withTransactionAsync(async () => {
      // 1. Inserir o Treino
      const result = await db.runAsync('INSERT INTO workouts (name) VALUES (?);', [name]);
      const workoutId = result.lastInsertRowId;

      // 2. Inserir todos os exercícios temporários vinculados ao ID do treino
      for (const ex of tempExercises) {
        await db.runAsync(
          'INSERT INTO exercises (workout_id, name, sets, reps, observation) VALUES (?, ?, ?, ?, ?);',
          [workoutId, ex.name, ex.sets, ex.reps, ex.observation || '']
        );
      }
    });

    // Limpar campos e recarregar lista
    setName('');
    setTempExercises([]);
    fetchWorkouts(); // Função para buscar os dados novamente
  };

  const fetchWorkouts = async () => {
    // Busca todos os treinos
    const allWorkouts = await db.getAllAsync<{ id: number, name: string }>('SELECT * FROM workouts');

    const formattedWorkouts: Workout[] = [];

    for (const workout of allWorkouts) {
      // Busca os exercícios de cada treino específico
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
      // Executa o comando de delete no banco de dados
      await db.runAsync('DELETE FROM workouts WHERE id = ?;', [workoutId]);

      // Após deletar, atualizamos a lista visual chamando a função de busca
      await fetchWorkouts();

      console.log(`Treino ${workoutId} removido com sucesso.`);
    } catch (error) {
      console.error("Erro ao deletar treino:", error);
      alert("Não foi possível excluir o treino.");
    }
  };

  const confirmDelete = (id: string) => {
    Alert.alert(
      "Excluir Treino",
      "Tem certeza que deseja apagar este treino e todos os exercícios dele?",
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
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* FORMULÁRIO DE CRIAÇÃO (Igual ao seu) */}
      <View style={styles.card}>
        <Text style={styles.title}>Criar Novo Treino</Text>
        <Text style={styles.label}>Nome da Ficha</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: Treino A - Costas"
          placeholderTextColor="#64748b"
          value={name}
          onChangeText={setName}
        />

        <View style={styles.innerCard}>
          <Text style={styles.innerTitle}>Adicionar Exercício</Text>
          <TextInput
            style={styles.input}
            placeholder="Nome do Exercício"
            placeholderTextColor="#64748b"
            value={exerciseName}
            onChangeText={setExerciseName}
          />
          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={styles.labelSmall}>Séries</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={sets}
                onChangeText={setSets}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.labelSmall}>Repetições</Text>
              <TextInput
                style={styles.input}
                value={reps}
                onChangeText={setReps}
              />
            </View>
          </View>
          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={styles.labelSmall}>Observação</Text>
              <TextInput
                style={styles.input}
                value={observation}
                onChangeText={setObservation}
              />
            </View>
          </View>
          <TouchableOpacity style={styles.secondaryButton} onPress={handleAddTempExercise}>
            <Text style={styles.buttonText}>Incluir Exercício</Text>
          </TouchableOpacity>
        </View>

        {/* LISTA TEMPORÁRIA */}
        <View style={{ marginTop: 20 }}>
          <Text style={styles.innerTitle}>Lista de Exercícios</Text>
          {tempExercises.length === 0 ? (
            <Text style={styles.emptyText}>Adicione exercícios acima...</Text>
          ) : (
            tempExercises.map(ex => (
              <View key={ex.id} style={styles.exerciseItem}>
                <Text style={styles.exerciseName}>{ex.name}</Text>
                <Text style={styles.exerciseDetail}>{ex.sets}x{ex.reps}</Text>
              </View>
            ))
          )}
        </View>

        {tempExercises.length > 0 && (
          <TouchableOpacity style={styles.primaryButton} onPress={handleAddWorkout}>
            <Text style={styles.primaryButtonText}>Salvar Ficha de Treino</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* LISTAGEM DE TREINOS - Agora usando o estado local 'workouts' */}
      <View style={styles.grid}>
        {workouts.map((w) => (
          <View key={w.id} style={styles.workoutCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.workoutTitle}>{w.name}</Text>
              <TouchableOpacity onPress={() => confirmDelete(w.id)}>
                <Trash2 size={20} color="#ef4444" />
              </TouchableOpacity>
            </View>

            {w.exercises.map((ex) => (
              <View key={ex.id} style={styles.rowBetweenItem}>
                <Text style={styles.exerciseListText}>• {ex.name}</Text>
                <Text style={styles.exerciseListDetail}>{ex.sets}x{ex.reps}</Text>
              </View>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617', // slate-950
    padding: 16,
  },
  card: {
    backgroundColor: '#0f172a', // slate-900
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#1e293b',
    marginBottom: 24,
  },
  title: {
    color: '#f8fafc',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  innerCard: {
    backgroundColor: 'rgba(30, 41, 59, 0.4)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  innerTitle: {
    color: '#f8fafc',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  label: {
    color: '#94a3b8',
    fontSize: 12,
    marginBottom: 8,
  },
  labelSmall: {
    color: '#94a3b8',
    fontSize: 11,
    marginBottom: 4,
    marginTop: 8,
  },
  input: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 12,
    color: '#fff',
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  secondaryButton: {
    backgroundColor: '#334155',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#f8fafc',
    fontWeight: '500',
  },
  primaryButton: {
    backgroundColor: '#2563eb',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  exerciseItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#1e293b',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  exerciseName: {
    color: '#f8fafc',
    fontSize: 14,
  },
  exerciseDetail: {
    color: '#94a3b8',
    fontSize: 12,
  },
  emptyText: {
    color: '#64748b',
    fontStyle: 'italic',
    fontSize: 12,
  },
  grid: {
    gap: 16,
  },
  workoutCard: {
    backgroundColor: '#0f172a',
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  workoutTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  rowBetweenItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  exerciseListText: {
    color: '#94a3b8',
    fontSize: 13,
  },
  exerciseListDetail: {
    color: '#64748b',
    fontSize: 13,
  }
});

export default WorkoutsSection;