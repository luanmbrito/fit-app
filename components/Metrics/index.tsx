import React, { useCallback, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';

// Interface mantida conforme original
interface Measurement {
  id: string;
  date: string;
  weight: number;
  neck?: number;
  chest?: number;
  shoulders?: number;
  armRelaxed?: number;
  armContracted?: number;
  forearm?: number;
  waist?: number;
  abdomen?: number;
  hips?: number;
  thigh?: number;
  calf?: number;
  triceps?: number;
  biceps?: number;
  subscapular?: number;
  suprailiac?: number;
  abdominalFold?: number;
  chestFold?: number;
  thighFold?: number;
  calfFold?: number;
}

const MetricsSection = () => {
  const [showCircumferences, setShowCircumferences] = useState(true);
  const [showSkinfolds, setShowSkinfolds] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [weight, setWeight] = useState('');

  const [circ, setCirc] = useState({
    neck: '', chest: '', shoulders: '', armRelaxed: '',
    armContracted: '', forearm: '', waist: '', abdomen: '',
    hips: '', thigh: '', calf: ''
  });

  const [folds, setFolds] = useState({
    triceps: '', biceps: '', subscapular: '', suprailiac: '',
    abdominalFold: '', chestFold: '', thighFold: '', calfFold: ''
  });

  const db = useSQLiteContext();
  const [measurements, setMeasurements] = useState<Measurement[]>([]);


  useFocusEffect(
    useCallback(() => {
      loadData();
    }, []) // Mantenha o array vazio aqui
  );

  const loadData = async () => {
    try {
      const data = await getMeasurements();
      setMeasurements(data);
    } catch (error) {
      console.error("Erro ao carregar medidas:", error);
    }
  };

  const addMeasurement = async (m: Measurement) => {
    return await db.runAsync(
      `INSERT INTO measurements (date, weight, neck, chest, shoulders, armRelaxed, armContracted, forearm, waist, abdomen, hips, thigh, calf, triceps, biceps, subscapular, suprailiac, abdominalFold, chestFold, thighFold, calfFold) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [m.date, m.weight, m.neck || 0, m.chest || 0, m.shoulders || 0, m.armRelaxed || 0, m.armContracted || 0, m.forearm || 0, m.waist || 0, m.abdomen || 0, m.hips || 0, m.thigh || 0, m.calf || 0, m.triceps || 0, m.biceps || 0, m.subscapular || 0, m.suprailiac || 0, m.abdominalFold || 0, m.chestFold || 0, m.thighFold || 0, m.calfFold || 0]
    );
  };

  const getMeasurements = async () => {
    return await db.getAllAsync<Measurement>('SELECT * FROM measurements ORDER BY date DESC');
  };

  const handleSaveMeasurement = async () => {
    if (!weight || !date) {
      Alert.alert("Atenção", "O peso e a data são obrigatórios.");
      return;
    }

    const parseNum = (val: string) => parseFloat(val.replace(',', '.')) || 0;

    const newEntry: Measurement = {
      id: String(Date.now()),
      date,
      weight: parseNum(weight),
      neck: parseNum(circ.neck),
      chest: parseNum(circ.chest),
      shoulders: parseNum(circ.shoulders),
      armRelaxed: parseNum(circ.armRelaxed),
      armContracted: parseNum(circ.armContracted),
      forearm: parseNum(circ.forearm),
      waist: parseNum(circ.waist),
      abdomen: parseNum(circ.abdomen),
      hips: parseNum(circ.hips),
      thigh: parseNum(circ.thigh),
      calf: parseNum(circ.calf),
      triceps: parseNum(folds.triceps),
      biceps: parseNum(folds.biceps),
      subscapular: parseNum(folds.subscapular),
      suprailiac: parseNum(folds.suprailiac),
      abdominalFold: parseNum(folds.abdominalFold),
      chestFold: parseNum(folds.chestFold),
      thighFold: parseNum(folds.thighFold),
      calfFold: parseNum(folds.calfFold),
    };

    try {
      await addMeasurement(newEntry);
      Alert.alert("Sucesso", "Avaliação salva com sucesso!");
      setCirc({ neck: '', chest: '', shoulders: '', armRelaxed: '', armContracted: '', forearm: '', waist: '', abdomen: '', hips: '', thigh: '', calf: '' });
      setFolds({ triceps: '', biceps: '', subscapular: '', suprailiac: '', abdominalFold: '', chestFold: '', thighFold: '', calfFold: '' });
      loadData();
    } catch (error) {
      Alert.alert("Erro", "Falha ao salvar no banco de dados.");
    }
  };

  const RenderInput = (label: string, value: string, onChange: (t: string) => void, placeholder = "0.0") => (
    <View style={styles.gridItem}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor="#94A3B8"
      />
    </View>
  );

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>

        <View style={styles.headerContainer}>
          <Text style={styles.mainTitle}>Antropometria</Text>
          <Text style={styles.subTitle}>Acompanhe sua evolução física</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Novos Dados</Text>

          <View style={styles.grid}>
            {RenderInput("Data", date, setDate, "AAAA-MM-DD")}
            {RenderInput("Peso (kg)", weight, setWeight)}
          </View>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.accordionHeader}
            onPress={() => setShowCircumferences(!showCircumferences)}
            activeOpacity={0.7}
          >
            <Text style={styles.accordionTitle}>📏 Circunferências (cm)</Text>
            <Text style={styles.accordionIcon}>{showCircumferences ? '−' : '+'}</Text>
          </TouchableOpacity>

          {showCircumferences && (
            <View style={styles.grid}>
              {RenderInput("Pescoço", circ.neck, (t) => setCirc({ ...circ, neck: t }))}
              {RenderInput("Ombros", circ.shoulders, (t) => setCirc({ ...circ, shoulders: t }))}
              {RenderInput("Peito", circ.chest, (t) => setCirc({ ...circ, chest: t }))}
              {RenderInput("Cintura", circ.waist, (t) => setCirc({ ...circ, waist: t }))}
              {RenderInput("Abdômen", circ.abdomen, (t) => setCirc({ ...circ, abdomen: t }))}
              {RenderInput("Quadril", circ.hips, (t) => setCirc({ ...circ, hips: t }))}
              {RenderInput("Br. Relax.", circ.armRelaxed, (t) => setCirc({ ...circ, armRelaxed: t }))}
              {RenderInput("Br. Contr.", circ.armContracted, (t) => setCirc({ ...circ, armContracted: t }))}
              {RenderInput("Antebraço", circ.forearm, (t) => setCirc({ ...circ, forearm: t }))}
              {RenderInput("Coxa", circ.thigh, (t) => setCirc({ ...circ, thigh: t }))}
              {RenderInput("Panturrilha", circ.calf, (t) => setCirc({ ...circ, calf: t }))}
            </View>
          )}

          <TouchableOpacity
            style={[styles.accordionHeader, { marginTop: 12 }]}
            onPress={() => setShowSkinfolds(!showSkinfolds)}
            activeOpacity={0.7}
          >
            <Text style={styles.accordionTitle}>🧮 Dobras Cutâneas (mm)</Text>
            <Text style={styles.accordionIcon}>{showSkinfolds ? '−' : '+'}</Text>
          </TouchableOpacity>

          {showSkinfolds && (
            <View style={styles.grid}>
              {RenderInput("Tríceps", folds.triceps, (t) => setFolds({ ...folds, triceps: t }))}
              {RenderInput("Bíceps", folds.biceps, (t) => setFolds({ ...folds, biceps: t }))}
              {RenderInput("Subescap.", folds.subscapular, (t) => setFolds({ ...folds, subscapular: t }))}
              {RenderInput("Suprailí.", folds.suprailiac, (t) => setFolds({ ...folds, suprailiac: t }))}
              {RenderInput("Abdominal", folds.abdominalFold, (t) => setFolds({ ...folds, abdominalFold: t }))}
              {RenderInput("Peitoral", folds.chestFold, (t) => setFolds({ ...folds, chestFold: t }))}
              {RenderInput("Coxa", folds.thighFold, (t) => setFolds({ ...folds, thighFold: t }))}
              {RenderInput("Panturr.", folds.calfFold, (t) => setFolds({ ...folds, calfFold: t }))}
            </View>
          )}

          <TouchableOpacity style={styles.btnSave} onPress={handleSaveMeasurement}>
            <Text style={styles.btnText}>Salvar Avaliação</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Histórico Recente</Text>
          {measurements.length === 0 ? (
            <Text style={styles.emptyText}>Nenhum registro encontrado.</Text>
          ) : (
            measurements.map((m) => (
              <View key={m.id} style={styles.historyItem}>
                <View>
                  <Text style={styles.historyDate}>{m.date.split('-').reverse().join('/')}</Text>
                  <Text style={styles.historySub}>Cintura: {m.waist || '--'} cm</Text>
                </View>
                <View style={styles.historyRight}>
                  <Text style={styles.weightText}>{m.weight} <Text style={{ fontSize: 12 }}>kg</Text></Text>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 16 },
  headerContainer: { marginBottom: 20, marginTop: 10 },
  mainTitle: { fontSize: 28, fontWeight: '800', color: '#1E293B' },
  subTitle: { fontSize: 14, color: '#64748B', marginTop: 4 },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 24,
    marginBottom: 20,
    // Sombra suave para Android e iOS
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
  },
  sectionTitle: { color: '#1E293B', fontSize: 18, fontWeight: '700', marginBottom: 16 },
  divider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 16 },
  accordionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#F1F5F9',
    borderRadius: 16,
  },
  accordionTitle: { color: '#475569', fontWeight: '600', fontSize: 14 },
  accordionIcon: { color: '#64748B', fontSize: 18, fontWeight: 'bold' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 12 },
  gridItem: { width: '31%', marginBottom: 16 },
  label: { color: '#64748B', fontSize: 11, fontWeight: '600', marginBottom: 6, marginLeft: 2 },
  input: {
    backgroundColor: '#F8FAFC',
    color: '#1E293B',
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    textAlign: 'center'
  },
  btnSave: {
    backgroundColor: '#3B82F6',
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 20,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5
  },
  btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  historyDate: { fontSize: 15, fontWeight: '600', color: '#1E293B' },
  historySub: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  weightText: { color: '#3B82F6', fontSize: 18, fontWeight: '800' },
  emptyText: { textAlign: 'center', color: '#94A3B8', padding: 20 },
  historyRight: { alignItems: 'flex-end' },
});

export default MetricsSection;