import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSQLiteContext } from 'expo-sqlite';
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

const ProfileSection = () => {
  const [profile, setProfile] = useState({
    name: '',
    gender: 'M',
    age: '',
    height: '',
    goal: Goal.LoseWeight,
    activityLevel: ActivityLevel.Moderate,
  });

  const db = useSQLiteContext();
  
  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, []) // Mantenha o array vazio aqui
  );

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

  const saveToDatabase = async () => {
    try {
      await db.runAsync(
        `UPDATE profile SET name = ?, gender = ?, age = ?, height = ?, goal = ? WHERE id = 1`,
        [profile.name, profile.gender, parseInt(profile.age), parseInt(profile.height), profile.goal]
      );
      Alert.alert("Sucesso", "Perfil atualizado com sucesso!");
    } catch (error) {
      Alert.alert("Erro", "Não foi possível salvar os dados.");
      console.error(error);
    }
  };

  const updateProfileState = (field: string, value: any) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={{ flex: 1 }}
    >
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <View style={styles.header}>
            <LinearGradient colors={['#3b82f6', '#2563eb']} style={styles.avatar}>
              <Text style={styles.avatarText}>
                {profile.name ? profile.name[0].toUpperCase() : 'U'}
              </Text>
            </LinearGradient>
            <View>
              <Text style={styles.profileName}>{profile.name || 'Seu Nome'}</Text>
              <Text style={styles.profileGoal}>{profile.goal}</Text>
            </View>
          </View>

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>NOME COMPLETO</Text>
              <TextInput
                style={styles.input}
                value={profile.name}
                onChangeText={(v) => updateProfileState('name', v)}
                placeholder="Ex: João Silva"
                placeholderTextColor="#94a3b8"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>GÊNERO BIOLÓGICO</Text>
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
              <View style={[styles.inputGroup, { width: '47%' }]}>
                <Text style={styles.label}>IDADE</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={profile.age}
                  onChangeText={(v) => updateProfileState('age', v)}
                  placeholder="25"
                />
              </View>
              <View style={[styles.inputGroup, { width: '47%' }]}>
                <Text style={styles.label}>ALTURA (CM)</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={profile.height}
                  onChangeText={(v) => updateProfileState('height', v)}
                  placeholder="175"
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
                    style={[
                      styles.optionItem, 
                      profile.goal === g && styles.optionItemActive
                    ]}
                  >
                    <View style={[styles.radio, profile.goal === g && styles.radioActive]}>
                       {profile.goal === g && <View style={styles.radioInner} />}
                    </View>
                    <Text style={[
                      styles.optionText, 
                      profile.goal === g && styles.optionTextActive
                    ]}>{g}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity 
              style={styles.btnSave}
              onPress={saveToDatabase}
              activeOpacity={0.8}
            >
              <Text style={styles.btnSaveText}>Salvar Alterações</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#F1F5F9' // Cinza muito claro (fundo)
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    // Sombra para Android
    elevation: 4,
    // Sombra para iOS
    shadowColor: '#64748b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 32 
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35, // Circular
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: { color: '#fff', fontSize: 28, fontWeight: '800' },
  profileName: { color: '#1E293B', fontSize: 22, fontWeight: 'bold' },
  profileGoal: { color: '#64748B', fontSize: 14, marginTop: 2 },
  form: { gap: 4 },
  inputGroup: { marginBottom: 20 },
  label: { 
    color: '#475569', 
    fontSize: 11, 
    fontWeight: '700', 
    marginBottom: 8, 
    letterSpacing: 0.5 
  },
  input: {
    backgroundColor: '#F8FAFC',
    color: '#1E293B',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    fontSize: 16,
  },
  grid: { 
    flexDirection: 'row', 
    justifyContent: 'space-between' 
  },
  genderRow: { 
    flexDirection: 'row', 
    gap: 12 
  },
  genderBtn: { 
    flex: 1, 
    paddingVertical: 14, 
    borderRadius: 12, 
    alignItems: 'center', 
    borderWidth: 1.5 
  },
  genderBtnActive: { 
    backgroundColor: '#EFF6FF', 
    borderColor: '#3B82F6' 
  },
  genderBtnInactive: { 
    backgroundColor: '#FFFFFF', 
    borderColor: '#E2E8F0' 
  },
  genderBtnText: { fontWeight: '700', fontSize: 14 },
  textWhite: { color: '#2563eb' }, // Ajustado para contraste no tema claro
  textSlate: { color: '#64748B' },
  optionList: { gap: 10 },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  optionItemActive: { 
    borderColor: '#3B82F6', 
    backgroundColor: '#F0F7FF' 
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioActive: {
    borderColor: '#3B82F6',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#3B82F6',
  },
  optionText: { color: '#475569', fontSize: 15, fontWeight: '500' },
  optionTextActive: { color: '#1E293B', fontWeight: '700' },
  btnSave: { 
    backgroundColor: '#2563eb', 
    padding: 18, 
    borderRadius: 16, 
    alignItems: 'center', 
    marginTop: 10,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  btnSaveText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});

export default ProfileSection;