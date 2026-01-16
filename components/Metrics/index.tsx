import React, { useEffect, useState } from 'react';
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

import { useSQLiteContext } from 'expo-sqlite';

// Interface atualizada com todas as medidas
interface Measurement {
  id: string;
  date: string;
  weight: number;
  // Circunferências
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
  // Dobras Cutâneas
  triceps?: number;
  biceps?: number;
  subscapular?: number;
  suprailiac?: number;
  abdominalFold?: number;
  chestFold?: number;
  thighFold?: number;
  calfFold?: number;
}

const MetricsSection: React.FC<{ store?: any }> = ({ store }) => {
  // Estados de Visibilidade das Seções
  const [showCircumferences, setShowCircumferences] = useState(true);
  const [showSkinfolds, setShowSkinfolds] = useState(false);

  // Estados para o formulário
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [weight, setWeight] = useState(store?.profile?.weight?.toString() || '');

  // Circunferências
  const [circ, setCirc] = useState({
    neck: '', chest: '', shoulders: '', armRelaxed: '',
    armContracted: '', forearm: '', waist: '', abdomen: '',
    hips: '', thigh: '', calf: ''
  });

  // Dobras
  const [folds, setFolds] = useState({
    triceps: '', biceps: '', subscapular: '', suprailiac: '',
    abdominalFold: '', chestFold: '', thighFold: '', calfFold: ''
  });

   const db = useSQLiteContext();

  const [measurements, setMeasurements] = useState<Measurement[]>(store?.measurements || []);

  // 1. Carregar dados ao iniciar
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const data = await getMeasurements();
      setMeasurements(data);
    } catch (error) {
      console.error("Erro ao carregar medidas:", error);
    }
  };

  // Exemplo de como devem ser suas funções no arquivo de DB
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

  // 2. Atualizar a função de salvar
  const handleSaveMeasurement = async () => {
    if (!weight || !date) {
      Alert.alert("Erro", "Por favor, preencha pelo menos a data e o peso.");
      return;
    }

    const parseNum = (val: string) => parseFloat(val.replace(',', '.')) || 0;

    const newEntry: Measurement = {
      id: String(Date.now()), // SQLite geralmente usa ID autoincrement, mas mantemos para a interface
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
      await addMeasurement(newEntry); // Salva no Banco de Dados
      Alert.alert("Sucesso", "Medidas registradas com sucesso!");

      // Limpar formulário (opcional)
      setCirc({ neck: '', chest: '', shoulders: '', armRelaxed: '', armContracted: '', forearm: '', waist: '', abdomen: '', hips: '', thigh: '', calf: '' });
      setFolds({ triceps: '', biceps: '', subscapular: '', suprailiac: '', abdominalFold: '', chestFold: '', thighFold: '', calfFold: '' });

      loadData(); // Recarrega a lista do banco
    } catch (error) {
      Alert.alert("Erro", "Não foi possível salvar no banco de dados.");
    }
  };

  // Componente auxiliar para Input
  const RenderInput = (label: string, value: string, onChange: (t: string) => void, placeholder = "0.0") => (
    <View style={styles.gridItem}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor="#475569"
      />
    </View>
  );

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>

        <View style={styles.card}>
          <Text style={styles.title}>Novas Medidas</Text>

          {/* Dados Básicos */}
          <View style={styles.grid}>
            {RenderInput("Data", date, setDate, "AAAA-MM-DD")}
            {RenderInput("Peso (kg)", weight, setWeight)}
          </View>

          {/* SEÇÃO: CIRCUNFERÊNCIAS */}
          <TouchableOpacity
            style={styles.accordionHeader}
            onPress={() => setShowCircumferences(!showCircumferences)}
          >
            <Text style={styles.accordionTitle}>📏 Circunferências</Text>
            <Text style={styles.accordionIcon}>{showCircumferences ? '▲' : '▼'}</Text>
          </TouchableOpacity>

          {showCircumferences && (
            <View style={styles.grid}>
              {RenderInput("Pescoço", circ.neck, (t) => setCirc({ ...circ, neck: t }))}
              {RenderInput("Ombros", circ.shoulders, (t) => setCirc({ ...circ, shoulders: t }))}
              {RenderInput("Peito", circ.chest, (t) => setCirc({ ...circ, chest: t }))}
              {RenderInput("Cintura", circ.waist, (t) => setCirc({ ...circ, waist: t }))}
              {RenderInput("Abdômen", circ.abdomen, (t) => setCirc({ ...circ, abdomen: t }))}
              {RenderInput("Quadril", circ.hips, (t) => setCirc({ ...circ, hips: t }))}
              {RenderInput("Braço Relax.", circ.armRelaxed, (t) => setCirc({ ...circ, armRelaxed: t }))}
              {RenderInput("Braço Contr.", circ.armContracted, (t) => setCirc({ ...circ, armContracted: t }))}
              {RenderInput("Antebraço", circ.forearm, (t) => setCirc({ ...circ, forearm: t }))}
              {RenderInput("Coxa", circ.thigh, (t) => setCirc({ ...circ, thigh: t }))}
              {RenderInput("Panturrilha", circ.calf, (t) => setCirc({ ...circ, calf: t }))}
            </View>
          )}

          {/* SEÇÃO: DOBRAS CUTÂNEAS */}
          <TouchableOpacity
            style={[styles.accordionHeader, { marginTop: 15 }]}
            onPress={() => setShowSkinfolds(!showSkinfolds)}
          >
            <Text style={styles.accordionTitle}>🧮 Dobras Cutâneas</Text>
            <Text style={styles.accordionIcon}>{showSkinfolds ? '▲' : '▼'}</Text>
          </TouchableOpacity>

          {showSkinfolds && (
            <View style={styles.grid}>
              {RenderInput("Tríceps", folds.triceps, (t) => setFolds({ ...folds, triceps: t }))}
              {RenderInput("Bíceps", folds.biceps, (t) => setFolds({ ...folds, biceps: t }))}
              {RenderInput("Subescapular", folds.subscapular, (t) => setFolds({ ...folds, subscapular: t }))}
              {RenderInput("Suprailíaca", folds.suprailiac, (t) => setFolds({ ...folds, suprailiac: t }))}
              {RenderInput("Abdominal", folds.abdominalFold, (t) => setFolds({ ...folds, abdominalFold: t }))}
              {RenderInput("Peitoral", folds.chestFold, (t) => setFolds({ ...folds, chestFold: t }))}
              {RenderInput("Coxa", folds.thighFold, (t) => setFolds({ ...folds, thighFold: t }))}
              {RenderInput("Panturrilha", folds.calfFold, (t) => setFolds({ ...folds, calfFold: t }))}
            </View>
          )}

          <TouchableOpacity style={styles.btnSave} onPress={handleSaveMeasurement}>
            <Text style={styles.btnText}>Salvar Avaliação</Text>
          </TouchableOpacity>
        </View>

        {/* Histórico Simplificado (Peso e Cintura como destaque) */}
        <View style={[styles.card, { marginTop: 24 }]}>
          <Text style={styles.title}>Histórico Recente</Text>
          {measurements.map((m) => (
            <View key={m.id} style={styles.historyItem}>
              <Text style={styles.cellText}>{m.date.split('-').reverse().join('/')}</Text>
              <Text style={styles.weightText}>{m.weight}kg</Text>
              <Text style={styles.cellText}>Cintura: {m.waist || '--'}cm</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', padding: 16 },
  card: { backgroundColor: '#1e293b', padding: 20, borderRadius: 24, borderWidth: 1, borderColor: '#334155' },
  title: { color: '#f8fafc', fontSize: 18, fontWeight: 'bold', marginBottom: 20 },
  accordionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 15,
    backgroundColor: '#334155',
    borderRadius: 12,
    marginVertical: 8
  },
  accordionTitle: { color: '#f1f5f9', fontWeight: '600', fontSize: 14 },
  accordionIcon: { color: '#94a3b8', fontSize: 12 },
  label: { color: '#94a3b8', fontSize: 11, marginBottom: 4, marginLeft: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 10 },
  gridItem: { width: '31%', marginBottom: 12 },
  input: {
    backgroundColor: '#0f172a',
    color: '#fff',
    borderRadius: 10,
    padding: 10,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#334155'
  },
  btnSave: { backgroundColor: '#2563eb', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 20 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#334155'
  },
  weightText: { color: '#3b82f6', fontWeight: 'bold' },
  cellText: { color: '#cbd5e1' },
});

export default MetricsSection;