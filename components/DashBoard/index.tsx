import {
  Activity,
  PieChart as PieIcon,
  Scale,
  Target,
  TrendingUp
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';

const DashboardSection = () => {
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<any>(null);

  const mockData = {
    // Objeto 'store' contendo perfil e medições para o gráfico
    store: {
      profile: {
        weight: 82.5,
        goal: "Perda de Peso",
      },
      measurements: [
        { date: '2023-10-01', weight: 85.0 },
        { date: '2023-10-08', weight: 84.2 },
        { date: '2023-10-15', weight: 83.8 },
        { date: '2023-10-22', weight: 83.1 },
        { date: '2023-10-29', weight: 82.5 },
      ],
    },
    // Valor da Taxa Metabólica Basal
    bmr: 1850.45,
    // Macros do dia
    dailyMacros: {
      calories: 1640,
      protein: 150,
      carbs: 180,
      fats: 60
    }
  };

  const screenWidth = Dimensions.get("window").width;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Grid de Stats (Simulado com Flexbox) */}
      <View style={styles.statsGrid}>
        <StatCard label="Peso Atual" value={`${mockData.store.profile.weight} kg`} icon={<Scale color="#3b82f6" size={20} />} />
        <StatCard label="Meta" value={mockData.store.profile.goal} icon={<Target color="#a855f7" size={20} />} />
        <StatCard label="Consumo" value={`${mockData.dailyMacros.calories.toFixed(0)} kcal`} icon={<PieIcon color="#10b981" size={20} />} />
        <StatCard label="TMB" value={`${mockData.bmr.toFixed(0)} kcal`} icon={<Activity color="#f97316" size={20} />} />
      </View>

      {/* Gráfico de Evolução */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <TrendingUp size={20} color="#3b82f6" />
          <Text style={styles.cardTitle}>Evolução de Peso</Text>
        </View>

        <LineChart
          data={{
            labels: mockData.store.measurements.map((m: any) =>
              new Date(m.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
            ).slice(-5), // Pega os últimos 5 para não poluir a tela pequena
            datasets: [{ data: mockData.store.measurements.map((m: any) => m.weight).slice(-5) }]
          }}
          width={screenWidth - 60}
          height={220}
          chartConfig={{
            backgroundColor: "#0f172a",
            backgroundGradientFrom: "#0f172a",
            backgroundGradientTo: "#0f172a",
            decimalPlaces: 1,
            color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(148, 163, 184, ${opacity})`,
            style: { borderRadius: 16 },
            propsForDots: { r: "6", strokeWidth: "2", stroke: "#3b82f6" }
          }}
          bezier
          style={styles.chart}
        />
      </View>
    </ScrollView>
  );
};

// Componente Interno StatCard
const StatCard = ({ label, value, icon }: any) => (
  <View style={styles.statCard}>
    {icon}
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={styles.statValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617', padding: 16 },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20
  },
  statCard: {
    backgroundColor: '#0f172a',
    width: '48%',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1e293b',
    marginBottom: 12,
    alignItems: 'center'
  },
  statLabel: { color: '#94a3b8', fontSize: 12, marginTop: 8 },
  statValue: { color: '#f8fafc', fontSize: 16, fontWeight: 'bold' },
  card: {
    backgroundColor: '#0f172a',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#1e293b',
    marginBottom: 20
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  cardTitle: { color: '#f8fafc', fontSize: 18, fontWeight: 'bold', marginLeft: 8 },
  chart: { marginVertical: 8, borderRadius: 16 },
  aiContent: { gap: 12 },
  aiBubble: {
    backgroundColor: 'rgba(30, 41, 59, 0.5)',
    padding: 15,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#334155'
  },
  aiLabel: { fontSize: 14, fontWeight: '600', marginBottom: 4 },
  aiText: { color: '#cbd5e1', fontSize: 13, fontStyle: 'italic' },
  emptyAi: { alignItems: 'center', padding: 20 },
  emptyText: { color: '#94a3b8', fontSize: 12, textAlign: 'center', marginVertical: 12 },
  button: {
    backgroundColor: '#2563eb',
    width: '100%',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center'
  },
  buttonText: { color: '#fff', fontSize: 14, fontWeight: 'bold' }
});

export default DashboardSection;