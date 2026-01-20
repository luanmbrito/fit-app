import { TypeExerciseHistory } from '@/types/workoutType';
import { RouteProp, useRoute } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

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

    const fetchHistory = async () => {
        const result = await db.getAllAsync<TypeExerciseHistory>(
            'SELECT * FROM exercise_history WHERE exercise_id = ? ORDER BY date DESC',
            [exerciseId]
        );
        setHistory(result);
    };

    const saveWeight = async () => {
        if (!weight) {
            Alert.alert('Atenção', 'Digite o peso antes de salvar.');
            return;
        }
        await db.runAsync(
            'INSERT INTO exercise_history (exercise_id, weight) VALUES (?, ?)',
            [exerciseId, parseFloat(weight)]
        );
        Alert.alert('Sucesso', 'Peso registrado!');
        setWeight('');
        fetchHistory();
    };

    useEffect(() => {
        fetchHistory();
    }, [exerciseId]);

    return (
        <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
            style={styles.container}
        >
            <View style={styles.header}>
                <Text style={styles.subtitle}>Histórico de</Text>
                <Text style={styles.title}>{exerciseName}</Text>
            </View>

            <View style={styles.inputCard}>
                <TextInput
                    style={styles.input}
                    placeholder="Ex: 85.5 kg"
                    placeholderTextColor="#999"
                    keyboardType="numeric"
                    value={weight}
                    onChangeText={setWeight}
                />
                <TouchableOpacity style={styles.button} onPress={saveWeight}>
                    <Text style={styles.buttonText}>Registrar</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={history}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContent}
                renderItem={({ item }) => (
                    <View style={styles.historyItem}>
                        <View>
                            <Text style={styles.itemLabel}>Data do registro</Text>
                            <Text style={styles.date}>
                                {new Date(item.date).toLocaleDateString('pt-BR')}
                            </Text>
                        </View>
                        <View style={styles.weightBadge}>
                            <Text style={styles.weightText}>{item.weight} kg</Text>
                        </View>
                    </View>
                )}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>Nenhum registro encontrado.</Text>
                }
            />
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { 
        flex: 1, 
        backgroundColor: '#F8F9FA' // Fundo Off-white (tendência moderna)
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 20,
        marginBottom: 10
    },
    subtitle: {
        fontSize: 14,
        color: '#6c757d',
        textTransform: 'uppercase',
        letterSpacing: 1
    },
    title: { 
        fontSize: 28, 
        fontWeight: '800', 
        color: '#212529',
    },
    inputCard: { 
        flexDirection: 'row', 
        backgroundColor: '#FFF',
        margin: 20,
        padding: 15,
        borderRadius: 16,
        gap: 12,
        alignItems: 'center',
        // Shadow para iOS
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        // Elevation para Android
        elevation: 5,
    },
    input: { 
        flex: 1, 
        backgroundColor: '#F1F3F5', 
        color: '#212529', 
        paddingHorizontal: 15,
        height: 50,
        borderRadius: 12,
        fontSize: 16,
    },
    button: {
        backgroundColor: '#007AFF', // Azul sistema Apple
        height: 50,
        paddingHorizontal: 20,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 16,
    },
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    historyItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#FFF',
        padding: 16,
        borderRadius: 12,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#E9ECEF',
    },
    itemLabel: {
        fontSize: 10,
        color: '#ADB5BD',
        textTransform: 'uppercase',
        marginBottom: 2,
    },
    date: { 
        color: '#495057', 
        fontSize: 15,
        fontWeight: '500'
    },
    weightBadge: {
        backgroundColor: '#E7F1FF',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 8,
    },
    weightText: { 
        fontWeight: '700', 
        fontSize: 16, 
        color: '#007AFF' 
    },
    emptyText: {
        textAlign: 'center',
        color: '#ADB5BD',
        marginTop: 40,
        fontSize: 16,
    }
});