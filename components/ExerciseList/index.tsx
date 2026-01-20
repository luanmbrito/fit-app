import { Exercise } from '@/types/workoutType';
import { NavigationProp, useFocusEffect, useNavigation } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useState } from 'react';
import { FlatList, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type RootStackParamList = {
    Home: undefined;
    History: { exerciseId: number | string; exerciseName: string };
};

export default function ExercisesList() {
    const [exercises, setExercises] = useState<Exercise[]>([]);
    const db = useSQLiteContext();
    const nav = useNavigation<NavigationProp<RootStackParamList>>();


    useFocusEffect(
        useCallback(() => {
            const loadExercises = async () => {
                const result = await db.getAllAsync<Exercise>('SELECT * FROM exercises');
                setExercises(result);
            };
            loadExercises();
        }, []) // Mantenha o array vazio aqui
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="dark" />

            {/* Header com Título Moderno */}
            <View style={styles.header}>
                <Text style={styles.greeting}>Meus</Text>
                <Text style={styles.title}>Exercícios</Text>
            </View>

            <FlatList
                data={exercises}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        activeOpacity={0.8}
                        style={styles.card}
                        onPress={() => nav.navigate('History', {
                            exerciseId: item.id,
                            exerciseName: item.name
                        })}
                    >
                        <View style={styles.leftContent}>
                            {/* Avatar/Ícone do Exercício */}
                            <View style={styles.iconContainer}>
                                <Text style={styles.iconText}>{item.name.charAt(0).toUpperCase()}</Text>
                            </View>

                            <View style={styles.textContainer}>
                                <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                                <View style={styles.badge}>
                                    <Text style={styles.subtitle}>{item.sets} séries × {item.reps} reps</Text>
                                </View>
                            </View>
                        </View>

                        <View style={styles.chevronContainer}>
                            <Text style={styles.arrow}>〉</Text>
                        </View>
                    </TouchableOpacity>
                )}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FB', // Cor de fundo "clean"
    },
    header: {
        paddingHorizontal: 24,
        paddingTop: 20,
        paddingBottom: 10,
    },
    greeting: {
        fontSize: 16,
        color: '#8E8E93',
        fontWeight: '500',
    },
    title: {
        fontSize: 32,
        fontWeight: '800',
        color: '#1C1C1E',
        letterSpacing: -0.5,
    },
    listContent: {
        paddingHorizontal: 20,
        paddingTop: 15,
        paddingBottom: 40,
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,

        // Sombra Suave (Efeito Flutuante)
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
        elevation: 3,
    },
    leftContent: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: '#F0F5FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    iconText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#007AFF',
    },
    textContainer: {
        flex: 1,
    },
    name: {
        fontSize: 18,
        fontWeight: '700',
        color: '#2C2C2E',
        marginBottom: 4,
    },
    badge: {
        backgroundColor: '#F2F2F7',
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    subtitle: {
        fontSize: 13,
        color: '#636366',
        fontWeight: '500',
    },
    chevronContainer: {
        marginLeft: 10,
    },
    arrow: {
        fontSize: 18,
        color: '#D1D1D6',
        fontWeight: '600'
    }
});