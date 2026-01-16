import { Exercise } from '@/types/workoutType';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';


// Geralmente colocado em um arquivo de tipos ou no topo do arquivo de navegação
type RootStackParamList = {
  Home: undefined; // Rota sem parâmetros
  History: { 
    exerciseId: number | string; 
    exerciseName: string 
  };
};

export default function ExercisesList() {
    const [exercises, setExercises] = useState<Exercise[]>([]);
    const db = useSQLiteContext();
    const navigation = useNavigation<NavigationProp<RootStackParamList>>();

    useEffect(() => {
        // Carrega todos os exercícios cadastrados
        const loadExercises = async () => {
            const result = await db.getAllAsync<Exercise>('SELECT * FROM exercises');
            setExercises(result);
        };
        loadExercises();
    }, []);

    return (
        <View style={styles.container}>
            <StatusBar style="light" />
            <FlatList
                data={exercises}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={styles.card}
                        onPress={() => navigation.navigate('History', {
                            exerciseId: item.id,
                            exerciseName: item.name
                        })}
                    >
                        <View>
                            <Text style={styles.name}>{item.name}</Text>
                            <Text style={styles.subtitle}>{item.sets} x {item.reps}</Text>
                        </View>
                        <Text style={styles.arrow}>→</Text>
                    </TouchableOpacity>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { 
        flex: 1, 
        backgroundColor: '#121212', // Fundo Dark profundo
        padding: 15 
    },
    card: {
        backgroundColor: '#1E1E1E', // Cinza grafite para o card
        padding: 20,
        borderRadius: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
        
        // Sombra mais suave para o modo dark
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        
        // Borda sutil para dar definição
        borderWidth: 1,
        borderColor: '#2C2C2C'
    },
    name: { 
        fontSize: 18, 
        fontWeight: 'bold', 
        color: '#FFFFFF' // Texto principal branco
    },
    subtitle: { 
        fontSize: 14, 
        color: '#A0A0A0', // Texto secundário acinzentado
        marginTop: 4 
    },
    arrow: { 
        fontSize: 20, 
        color: '#0A84FF', // Azul vibrante (padrão iOS Dark Mode)
        fontWeight: 'bold'
    }
});