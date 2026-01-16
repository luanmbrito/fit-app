import { LinearGradient } from 'expo-linear-gradient';
import { useSQLiteContext } from 'expo-sqlite';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

enum Goal {
    LoseWeight = "Perder Peso",
    Maintain = "Manter Peso",
    GainMuscle = "Ganhar Massa"
}

const ActivityLevel = {
    Sedentary: 1.2,
    Light: 1.375,
    Moderate: 1.55,
    Active: 1.725,
    VeryActive: 1.9
};

const ProfileSection: React.FC = () => {
    const [profile, setProfile] = useState({
        name: '',
        gender: 'M',
        age: '',
        height: '',
        goal: Goal.LoseWeight,
        activityLevel: ActivityLevel.Moderate,
    });


    const db = useSQLiteContext();

    // 1. Carregar dados ao montar o componente
    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            const result: any = await db.getFirstAsync('SELECT * FROM profile WHERE id = 1');
            if (result) {
                setProfile({
                    name: result.name || '',
                    gender: result.gender || 'M',
                    age: result.age?.toString() || '',
                    height: result.height?.toString() || '',
                    goal: (result.goal as Goal) || Goal.LoseWeight,
                    activityLevel: result.activityLevel || ActivityLevel.Moderate,
                });
            }
        } catch (error) {
            console.error("Erro ao carregar perfil:", error);
        }
    };

    // 2. Salvar dados no SQLite
    const saveToDatabase = async () => {
        try {
            await db.runAsync(
                `UPDATE profile SET name = ?, gender = ?, age = ?, height = ?, goal = ? WHERE id = 1`,
                [profile.name, profile.gender, parseInt(profile.age), parseInt(profile.height), profile.goal]
            );
            Alert.alert("Sucesso", "Perfil salvo no banco de dados!");
        } catch (error) {
            Alert.alert("Erro", "Não foi possível salvar os dados.");
            console.error(error);
        }
    };

    const updateProfileState = (field: string, value: any) => {
        setProfile(prev => ({ ...prev, [field]: value }));
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.card}>
                <View style={styles.header}>
                    <LinearGradient colors={['#3b82f6', '#9333ea']} style={styles.avatar}>
                        <Text style={styles.avatarText}>
                            {profile.name ? profile.name[0].toUpperCase() : 'U'}
                        </Text>
                    </LinearGradient>
                    <View>
                        <Text style={styles.profileName}>{profile.name || 'Usuário'}</Text>
                        <Text style={styles.profileGoal}>Objetivo: {profile.goal}</Text>
                    </View>
                </View>

                <View style={styles.form}>
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>NOME</Text>
                        <TextInput
                            style={styles.input}
                            value={profile.name}
                            onChangeText={(v) => updateProfileState('name', v)}
                            placeholder="Seu nome"
                            placeholderTextColor="#64748b"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>GÊNERO</Text>
                        <View style={styles.genderRow}>
                            {['M', 'F'].map((g) => (
                                <TouchableOpacity
                                    key={g}
                                    onPress={() => updateProfileState('gender', g)}
                                    style={[
                                        styles.genderBtn,
                                        profile.gender === g ? styles.genderBtnActive : styles.genderBtnInactive
                                    ]}
                                >
                                    <Text style={[
                                        styles.genderBtnText,
                                        profile.gender === g ? styles.textWhite : styles.textSlate
                                    ]}>
                                        {g === 'M' ? 'Masculino' : 'Feminino'}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <View style={styles.grid}>
                        <View style={[styles.inputGroup, { width: '48%' }]}>
                            <Text style={styles.label}>IDADE</Text>
                            <TextInput
                                style={styles.input}
                                keyboardType="numeric"
                                value={profile.age}
                                onChangeText={(v) => updateProfileState('age', v)}
                            />
                        </View>
                        <View style={[styles.inputGroup, { width: '48%' }]}>
                            <Text style={styles.label}>ALTURA (CM)</Text>
                            <TextInput
                                style={styles.input}
                                keyboardType="numeric"
                                value={profile.height}
                                onChangeText={(v) => updateProfileState('height', v)}
                            />
                        </View>
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>OBJETIVO PRINCIPAL</Text>
                        <View style={styles.optionList}>
                            {Object.values(Goal).map((g) => (
                                <TouchableOpacity
                                    key={g}
                                    onPress={() => updateProfileState('goal', g)}
                                    style={[styles.optionItem, profile.goal === g && styles.optionItemActive]}
                                >
                                    <Text style={[styles.optionText, profile.goal === g && styles.textWhite]}>{g}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <TouchableOpacity 
                        style={styles.btnSave}
                        onPress={saveToDatabase}
                    >
                        <Text style={styles.btnSaveText}>Salvar no Banco de Dados</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </ScrollView>
    );
};


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', padding: 16 },
  card: {
    backgroundColor: '#1e293b',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#334155',
  },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 32 },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
  },
  avatarText: { color: '#fff', fontSize: 32, fontWeight: 'bold' },
  profileName: { color: '#f8fafc', fontSize: 24, fontWeight: 'bold' },
  profileGoal: { color: '#94a3b8', fontSize: 14 },
  form: { gap: 20 },
  inputGroup: { marginBottom: 16 },
  label: { color: '#64748b', fontSize: 12, fontWeight: 'bold', marginBottom: 8, letterSpacing: 1 },
  input: {
    backgroundColor: '#0f172a',
    color: '#fff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  grid: { flexDirection: 'row', justifyContent: 'space-between' },
  genderRow: { flexDirection: 'row', gap: 10 },
  genderBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center', borderWidth: 1 },
  genderBtnActive: { backgroundColor: '#2563eb', borderColor: '#3b82f6' },
  genderBtnInactive: { backgroundColor: '#0f172a', borderColor: '#334155' },
  genderBtnText: { fontWeight: 'bold' },
  textWhite: { color: '#fff' },
  textSlate: { color: '#94a3b8' },
  optionList: { gap: 8 },
  optionItem: {
    backgroundColor: '#0f172a',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155'
  },
  optionItemActive: { borderColor: '#3b82f6', backgroundColor: '#1e3a8a' },
  optionText: { color: '#cbd5e1', fontSize: 14 },
  btnSave: { 
    backgroundColor: '#2563eb', 
    padding: 18, 
    borderRadius: 12, 
    alignItems: 'center', 
    marginTop: 10 
  },
  btnSaveText: { color: '#fff', fontWeight: 'bold' }
});

export default ProfileSection;