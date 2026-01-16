import { TypeExerciseHistory } from '@/types/workoutType';
import { RouteProp, useRoute } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import React, { useEffect, useState } from 'react';
import { Alert, Button, FlatList, StyleSheet, Text, TextInput, View } from 'react-native';

// types.ts ou App.tsx
type RootStackParamList = {
  Home: undefined;
  History: { 
    exerciseId: number; 
    exerciseName: string 
  };
};

export default function ExerciseHistory() {
    const [weight, setWeight] = useState('');
    const [history, setHistory] = useState<TypeExerciseHistory[]>([]);
    const db = useSQLiteContext();
    const route = useRoute<RouteProp<RootStackParamList, 'History'>>();
    const { exerciseId, exerciseName } = route.params;

    // Carregar histórico
    const fetchHistory = async () => {
        const result = await db.getAllAsync<TypeExerciseHistory>(
            'SELECT * FROM exercise_history WHERE exercise_id = ? ORDER BY date DESC',
            [exerciseId]
        );
        setHistory(result);
    };

    // Salvar novo peso
    const saveWeight = async () => {
        if (!weight) return;
        await db.runAsync(
            'INSERT INTO exercise_history (exercise_id, weight) VALUES (?, ?)',
            [exerciseId, parseFloat(weight)]
        );
        Alert.alert('Sucesso', 'Peso registrado com sucesso!');
        setWeight('');
        fetchHistory(); // Atualiza a lista
    };

    useEffect(() => {
        fetchHistory();
    }, [exerciseId]);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Progresso: {exerciseName}</Text>

            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.input}
                    placeholder="Peso (kg)"
                    placeholderTextColor="#666" // Cor do placeholder
                    keyboardType="numeric"
                    value={weight}
                    onChangeText={setWeight}
                />
                <Button title="Registrar" onPress={saveWeight} />
            </View>

            <FlatList
                data={history}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <View style={styles.historyItem}>
                        <Text style={styles.date}>{new Date(item.date).toLocaleDateString('pt-BR')}</Text>
                        <Text style={styles.weight}>{item.weight} kg</Text>
                    </View>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { 
        flex: 1, 
        padding: 20, 
        backgroundColor: '#121212' // Fundo Dark
    },
    title: { 
        fontSize: 22, 
        fontWeight: 'bold', 
        marginBottom: 20, 
        color: '#FFFFFF' // Texto Branco
    },
    inputContainer: { 
        flexDirection: 'row', 
        marginBottom: 25, 
        gap: 10,
        alignItems: 'center'
    },
    input: { 
        flex: 1, 
        backgroundColor: '#1E1E1E', // Fundo do input levemente mais claro
        color: '#FFFFFF', // Cor do texto digitado
        paddingHorizontal: 15,
        paddingVertical: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#333', // Borda sutil
    },
    historyItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 15,
        paddingHorizontal: 5,
        borderBottomWidth: 1,
        borderColor: '#222', // Linha divisória escura
    },
    date: { 
        color: '#A0A0A0', // Cinza suave para a data
        fontSize: 14 
    },
    weight: { 
        fontWeight: 'bold', 
        fontSize: 16, 
        color: '#0A84FF' // Destaque no peso com o azul do tema
    }
});