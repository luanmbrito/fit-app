import React, { useCallback, useEffect, useState } from 'react';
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

// Tipagem
interface FoodItem {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

interface Meal {
  id: string;
  name: string;
  items: FoodItem[];
  timestamp: string;
}

const NutritionSection = () => {
  const [mealName, setMealName] = useState('');
  const [foodName, setFoodName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fats, setFats] = useState('');
  const db = useSQLiteContext();

  const [currentMealItems, setCurrentMealItems] = useState<FoodItem[]>([]);
  const [meals, setMeals] = useState<Meal[]>([]);

  const handleAddItem = () => {
    if (!foodName) {
      Alert.alert("Atenção", "Informe o nome do alimento para continuar.");
      return;
    }

    const newItem: FoodItem = {
      id: Math.random().toString(36).substring(2, 9),
      name: foodName,
      calories: parseFloat(calories) || 0,
      protein: parseFloat(protein) || 0,
      carbs: parseFloat(carbs) || 0,
      fats: parseFloat(fats) || 0,
    };

    setCurrentMealItems([...currentMealItems, newItem]);
    setFoodName('');
    setCalories('');
    setProtein('');
    setCarbs('');
    setFats('');
  };

  const fetchMeals = useCallback(async () => {
    try {
      const allMeals = await db.getAllAsync<any>('SELECT * FROM meals ORDER BY timestamp DESC');
      const mealsWithItems = [];
      for (const meal of allMeals) {
        const items = await db.getAllAsync<FoodItem>(
          'SELECT id, name, calories, protein, carbs, fats FROM food_items WHERE meal_id = ?',
          [meal.id]
        );
        mealsWithItems.push({ ...meal, items });
      }
      setMeals(mealsWithItems);
    } catch (error) {
      console.error("Erro ao buscar refeições:", error);
    }
  }, [db]);

  useEffect(() => {
    fetchMeals();
  }, [fetchMeals]);


  const handleSaveMeal = async () => {
    if (currentMealItems.length === 0) return;

    try {
      await db.withTransactionAsync(async () => {
        const result = await db.runAsync(
          'INSERT INTO meals (name, timestamp) VALUES (?, ?);',
          [mealName || 'Refeição sem nome', new Date().toISOString()]
        );
        const mealId = result.lastInsertRowId;

        for (const item of currentMealItems) {
          await db.runAsync(
            'INSERT INTO food_items (meal_id, name, calories, protein, carbs, fats) VALUES (?, ?, ?, ?, ?, ?);',
            [mealId, item.name, item.calories, item.protein, item.carbs, item.fats]
          );
        }
      });

      setCurrentMealItems([]);
      setMealName('');
      fetchMeals();
      Alert.alert("Sucesso", "Refeição registrada no diário!");
    } catch (error) {
      console.error("Erro ao salvar:", error);
    }
  };

  const deleteMeal = async (id: string) => {
    Alert.alert("Excluir", "Deseja remover esta refeição?", [
      { text: "Cancelar", style: "cancel" },
      { 
        text: "Excluir", 
        style: "destructive", 
        onPress: async () => {
          try {
            await db.runAsync('DELETE FROM meals WHERE id = ?', [parseInt(id)]);
            fetchMeals();
          } catch (error) {
            console.error(error);
          }
        } 
      }
    ]);
  };

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={{flex: 1}}
    >
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Diário Nutricional</Text>
          <Text style={styles.headerSubtitle}>Acompanhe sua evolução diária</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Registrar Refeição</Text>
          
          <Text style={styles.label}>Título (Ex: Jantar)</Text>
          <TextInput
            style={styles.input}
            value={mealName}
            onChangeText={setMealName}
            placeholder='O que você está comendo?'
            placeholderTextColor="#94A3B8"
          />

          <View style={styles.divider} />

          <Text style={styles.label}>Nome do Alimento</Text>
          <TextInput
            style={styles.input}
            value={foodName}
            onChangeText={setFoodName}
            placeholder="Ex: Frango Grelhado"
            placeholderTextColor="#94A3B8"
          />

          <View style={styles.grid}>
            <View style={styles.gridItem}>
              <Text style={styles.labelSmall}>Kcal</Text>
              <TextInput style={styles.inputSmall} keyboardType="numeric" value={calories} onChangeText={setCalories} placeholder="0"/>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.labelSmall}>Prot (g)</Text>
              <TextInput style={styles.inputSmall} keyboardType="numeric" value={protein} onChangeText={setProtein} placeholder="0"/>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.labelSmall}>Carb (g)</Text>
              <TextInput style={styles.inputSmall} keyboardType="numeric" value={carbs} onChangeText={setCarbs} placeholder="0"/>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.labelSmall}>Gord (g)</Text>
              <TextInput style={styles.inputSmall} keyboardType="numeric" value={fats} onChangeText={setFats} placeholder="0"/>
            </View>
          </View>

          <TouchableOpacity style={styles.btnAddItem} onPress={handleAddItem}>
            <Text style={styles.btnTextAdd}>+ Adicionar ao prato</Text>
          </TouchableOpacity>

          {currentMealItems.length > 0 && (
            <View style={styles.currentMealContainer}>
              <Text style={styles.subtitle}>Itens Selecionados:</Text>
              {currentMealItems.map(item => (
                <View key={item.id} style={styles.foodRow}>
                  <Text style={styles.foodRowText}>{item.name}</Text>
                  <Text style={styles.foodRowSub}>{item.calories} kcal</Text>
                </View>
              ))}

              <TouchableOpacity style={styles.btnSaveMeal} onPress={handleSaveMeal}>
                <Text style={styles.btnTextBold}>Salvar Refeição Completa</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={styles.historySection}>
          <Text style={styles.sectionTitle}>Hoje</Text>
          {meals.filter(m => m.timestamp.startsWith(todayStr)).length === 0 && (
            <Text style={styles.emptyText}>Nenhuma refeição hoje.</Text>
          )}
          {meals.filter(m => m.timestamp.startsWith(todayStr)).map(m => (
            <View key={m.id} style={styles.historyCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.historyName}>{m.name || "Refeição"}</Text>
                <Text style={styles.historyDetail}>
                  {m.items.length} itens • {m.items.reduce((acc, i) => acc + i.calories, 0).toFixed(0)} kcal
                </Text>
              </View>
              <TouchableOpacity onPress={() => deleteMeal(m.id)} style={styles.deleteBtn}>
                <Text style={styles.deleteBtnText}>Excluir</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { paddingHorizontal: 20, paddingTop: 60, marginBottom: 20 },
  headerTitle: { fontSize: 28, fontWeight: '800', color: '#1E293B' },
  headerSubtitle: { fontSize: 16, color: '#64748B' },
  card: { 
    backgroundColor: '#FFFFFF', 
    marginHorizontal: 16, 
    padding: 20, 
    borderRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 3,
  },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#334155', marginBottom: 16 },
  subtitle: { fontSize: 14, fontWeight: '600', color: '#64748B', marginBottom: 10, marginTop: 10 },
  label: { color: '#64748B', fontSize: 13, fontWeight: '600', marginBottom: 6, marginLeft: 4 },
  labelSmall: { color: '#94A3B8', fontSize: 11, fontWeight: '600', marginBottom: 4, textAlign: 'center' },
  input: {
    backgroundColor: '#F1F5F9',
    color: '#1E293B',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    marginBottom: 16,
  },
  divider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 10 },
  grid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  gridItem: { width: '22%' },
  inputSmall: {
    backgroundColor: '#F1F5F9',
    color: '#1E293B',
    borderRadius: 10,
    padding: 10,
    textAlign: 'center',
    fontSize: 14,
  },
  btnAddItem: { 
    backgroundColor: '#E2E8F0', 
    padding: 14, 
    borderRadius: 12, 
    alignItems: 'center' 
  },
  btnTextAdd: { color: '#475569', fontSize: 15, fontWeight: '600' },
  btnSaveMeal: { 
    backgroundColor: '#10B981', 
    padding: 16, 
    borderRadius: 12, 
    alignItems: 'center', 
    marginTop: 20,
    shadowColor: "#10B981",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4
  },
  btnTextBold: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  currentMealContainer: { marginTop: 10 },
  foodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  foodRowText: { color: '#334155', fontSize: 15 },
  foodRowSub: { color: '#94A3B8', fontSize: 14 },
  historySection: { marginTop: 30, paddingHorizontal: 20 },
  historyCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9'
  },
  historyName: { color: '#1E293B', fontSize: 16, fontWeight: '700' },
  historyDetail: { color: '#64748B', fontSize: 13, marginTop: 2 },
  deleteBtn: { padding: 8 },
  deleteBtnText: { color: '#EF4444', fontWeight: '600', fontSize: 13 },
  emptyText: { textAlign: 'center', color: '#94A3B8', marginTop: 20 }
});

export default NutritionSection;