import {
  Activity,
  PieChart as PieIcon,
  Scale,
  Target,
  TrendingUp
} from 'lucide-react-native';
import React from 'react';
import {
  Dimensions,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';

const { width: screenWidth } = Dimensions.get("window");

const DashboardSection = () => {
  const mockData = {
    store: {
      profile: { weight: 82.5, goal: "Perda de Peso" },
      measurements: [
        { date: '2023-10-01', weight: 85.0 },
        { date: '2023-10-08', weight: 84.2 },
        { date: '2023-10-15', weight: 83.8 },
        { date: '2023-10-22', weight: 83.1 },
        { date: '2023-10-29', weight: 82.5 },
      ],
    },
    bmr: 1850.45,
    dailyMacros: { calories: 1640 }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        <View style={styles.header}>
          <Text style={styles.greeting}>Meu Painel</Text>
          <Text style={styles.dateText}>Hoje, 24 de Outubro</Text>
        </View>

        <View style={styles.statsGrid}>
          <StatCard 
            label="Peso Atual" 
            value={`${mockData.store.profile.weight}`} 
            unit="kg"
            color="#3b82f6"
            icon={<Scale color="#3b82f6" size={18} />} 
          />
          <StatCard 
            label="Meta" 
            value="Perda" 
            unit="Peso"
            color="#a855f7"
            icon={<Target color="#a855f7" size={18} />} 
          />
          <StatCard 
            label="Consumo" 
            value={`${mockData.dailyMacros.calories}`} 
            unit="kcal"
            color="#10b981"
            icon={<PieIcon color="#10b981" size={18} />} 
          />
          <StatCard 
            label="TMB" 
            value={`${mockData.bmr.toFixed(0)}`} 
            unit="kcal"
            color="#f97316"
            icon={<Activity color="#f97316" size={18} />} 
          />
        </View>

        <View style={styles.chartCard}>
          <View style={styles.cardHeader}>
            <View style={styles.headerIconTitle}>
              <TrendingUp size={20} color="#3b82f6" />
              <Text style={styles.cardTitle}>Evolução de Peso</Text>
            </View>
          </View>

          <LineChart
            data={{
              labels: mockData.store.measurements.map((m) => 
                new Date(m.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
              ).slice(-5),
              datasets: [{ data: mockData.store.measurements.map((m) => m.weight).slice(-5) }]
            }}
            width={screenWidth - 48}
            height={200}
            withInnerLines={true}
            segments={4}
            chartConfig={{
              backgroundColor: "#ffffff",
              backgroundGradientFrom: "#ffffff",
              backgroundGradientTo: "#ffffff",
              decimalPlaces: 1,
              color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
              labelColor: (opacity = 1) => `#64748b`,
              propsForDots: { r: "5", strokeWidth: "2", stroke: "#ffffff" },
              fillShadowGradientFrom: "#3b82f6",
              fillShadowGradientTo: "#ffffff",
              fillShadowGradientFromOpacity: 0.15,
            }}
            bezier
            style={styles.chart}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const StatCard = ({ label, value, unit, icon, color }: any) => (
  <View style={styles.statCard}>
    <View style={[styles.iconWrapper, { backgroundColor: `${color}15` }]}>
      {icon}
    </View>
    <View>
      <Text style={styles.statLabel}>{label}</Text>
      <View style={styles.valueRow}>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statUnit}> {unit}</Text>
      </View>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scrollContent: { padding: 24 },
  header: { marginBottom: 24 },
  greeting: { color: '#0f172a', fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  dateText: { color: '#64748b', fontSize: 14, marginTop: 4 },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  statCard: {
    backgroundColor: '#ffffff',
    width: '48%',
    padding: 16,
    borderRadius: 20,
    marginBottom: 16,
    // Soft Shadow para Tema Claro
    shadowColor: "#64748b",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  iconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12
  },
  statLabel: { color: '#64748b', fontSize: 13, fontWeight: '500', marginBottom: 2 },
  valueRow: { flexDirection: 'row', alignItems: 'baseline' },
  statValue: { color: '#1e293b', fontSize: 20, fontWeight: 'bold' },
  statUnit: { color: '#94a3b8', fontSize: 12, fontWeight: '600' },
  chartCard: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    paddingTop: 24,
    paddingBottom: 10,
    marginTop: 8,
    shadowColor: "#64748b",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 4,
  },
  cardHeader: { 
    paddingHorizontal: 20, 
    marginBottom: 10 
  },
  headerIconTitle: { flexDirection: 'row', alignItems: 'center' },
  cardTitle: { color: '#1e293b', fontSize: 17, fontWeight: '700', marginLeft: 8 },
  chart: { 
    borderRadius: 24,
    marginLeft: -15 // Ajuste para centralizar as labels
  }
});

export default DashboardSection;