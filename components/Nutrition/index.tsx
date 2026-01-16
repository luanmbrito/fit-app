import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

import { useSQLiteContext } from 'expo-sqlite';

// Tipagem simples para os itens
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

const NutritionSection: React.FC = () => {
  // Estados do formulário
  const [mealName, setMealName] = useState('');
  const [foodName, setFoodName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fats, setFats] = useState('');
  const db = useSQLiteContext();

  // Estado que armazena os itens da refeição atual (antes de salvar)
  const [currentMealItems, setCurrentMealItems] = useState<FoodItem[]>([]);

  // Estado que simula o "store" (histórico de refeições)
  const [meals, setMeals] = useState<Meal[]>([]);

  const handleAddItem = () => {
    if (!foodName) {
      Alert.alert("Erro", "Digite o nome do alimento");
      return;
    }

    const newItem: FoodItem = {
      id: Math.random().toString(36).substr(2, 9), // Fallback para crypto.randomUUID()
      name: foodName,
      calories: parseFloat(calories) || 0,
      protein: parseFloat(protein) || 0,
      carbs: parseFloat(carbs) || 0,
      fats: parseFloat(fats) || 0,
    };

    setCurrentMealItems([...currentMealItems, newItem]);

    // Limpar campos de alimento
    setFoodName('');
    setCalories('');
    setProtein('');
    setCarbs('');
    setFats('');
  };

  // 1. Função para carregar as refeições do banco
  const fetchMeals = useCallback(async () => {
    try {
      // Buscamos as refeições
      const allMeals = await db.getAllAsync<any>('SELECT * FROM meals ORDER BY timestamp DESC');

      const mealsWithItems = [];
      for (const meal of allMeals) {
        // Buscamos os itens de cada refeição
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

  // Carrega ao montar o componente
  useEffect(() => {
    fetchMeals();
  }, [fetchMeals]);

  // 2. Função para salvar no SQLite
  const handleSaveMeal = async () => {
    if (currentMealItems.length === 0) return;

    try {
      await db.withTransactionAsync(async () => {
        // Inserir a refeição
        const result = await db.runAsync(
          'INSERT INTO meals (name, timestamp) VALUES (?, ?);',
          [mealName, new Date().toISOString()]
        );
        const mealId = result.lastInsertRowId;

        // Inserir cada alimento vinculado à refeição
        for (const item of currentMealItems) {
          await db.runAsync(
            'INSERT INTO food_items (meal_id, name, calories, protein, carbs, fats) VALUES (?, ?, ?, ?, ?, ?);',
            [mealId, item.name, item.calories, item.protein, item.carbs, item.fats]
          );
        }
      });

      // Resetar estados e atualizar lista
      setCurrentMealItems([]);
      setMealName('Café da Manhã');
      fetchMeals();
      Alert.alert("Sucesso", "Refeição salva com sucesso!");
    } catch (error) {
      console.error("Erro ao salvar refeição:", error);
    }
  };

  // 3. Função para deletar
  const deleteMeal = async (id: string) => {
    try {
      const nutrition_id = parseInt(id);
      await db.runAsync('DELETE FROM meals WHERE id = ?', [nutrition_id]);
      fetchMeals(); // Recarrega a lista
    } catch (error) {
      console.error("Erro ao deletar:", error);
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Registrar Refeição</Text>

        <Text style={styles.label}>Título da Refeição</Text>
        <TextInput
          style={styles.input}
          value={mealName}
          onChangeText={setMealName}
          placeholder='Ex: Café da Manhã'
          placeholderTextColor="#64748b"
        />

        <View style={styles.foodForm}>
          <Text style={styles.label}>Alimento / Item</Text>
          <TextInput
            style={styles.input}
            value={foodName}
            onChangeText={setFoodName}
            placeholder="Ex: Ovo Cozido"
            placeholderTextColor="#64748b"
          />

          <View style={styles.grid}>
            <View style={styles.gridItem}>
              <Text style={styles.label}>Kcal</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={calories}
                onChangeText={setCalories}
              />
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.label}>Prot (g)</Text>
              <TextInput style={styles.input} keyboardType="numeric" value={protein} onChangeText={setProtein} />
            </View>
          </View>

          <View style={styles.grid}>
            <View style={styles.gridItem}>
              <Text style={styles.label}>Carb (g)</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={carbs}
                onChangeText={setCarbs}
              />
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.label}>Gord (g)</Text>
              <TextInput style={styles.input} keyboardType="numeric" value={fats} onChangeText={setFats} />
            </View>
          </View>

          <TouchableOpacity style={styles.btnAddItem} onPress={handleAddItem}>
            <Text style={styles.btnText}>Incluir Alimento</Text>
          </TouchableOpacity>
        </View>

        {/* Lista de itens atuais */}
        {currentMealItems.length > 0 && (
          <View style={{ marginTop: 20 }}>
            <Text style={styles.subtitle}>Itens da Refeição</Text>
            {currentMealItems.map(item => (
              <View key={item.id} style={styles.foodRow}>
                <Text style={styles.foodRowText}>{item.name}</Text>
                <Text style={styles.foodRowSub}>{item.calories} kcal</Text>
              </View>
            ))}

            <TouchableOpacity style={styles.btnSaveMeal} onPress={handleSaveMeal}>
              <Text style={styles.btnTextBold}>Salvar Refeição no Diário</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Histórico */}
      <View style={styles.historySection}>
        <Text style={styles.title}>Histórico de Hoje</Text>
        {meals.filter(m => m.timestamp.startsWith(todayStr)).map(m => (
          <View key={m.id} style={styles.historyCard}>
            <View>
              <Text style={styles.historyName}>{m.name}</Text>
              <Text style={styles.historyDetail}>
                {m.items.length} itens • {m.items.reduce((acc, i) => acc + i.calories, 0).toFixed(0)} kcal
              </Text>
            </View>
            <TouchableOpacity onPress={() => deleteMeal(m.id)}>
              <Text style={{ color: '#ef4444' }}>Excluir</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', padding: 16 },
  card: { backgroundColor: '#1e293b', padding: 20, borderRadius: 24, borderWidth: 1, borderColor: '#334155' },
  title: { color: '#f8fafc', fontSize: 20, fontWeight: 'bold', marginBottom: 16 },
  subtitle: { color: '#f8fafc', fontSize: 14, fontWeight: '600', marginBottom: 10 },
  label: { color: '#94a3b8', fontSize: 12, marginBottom: 4 },
  input: {
    backgroundColor: '#0f172a',
    color: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155'
  },
  foodForm: { backgroundColor: 'rgba(30, 41, 59, 0.5)', padding: 12, borderRadius: 16, borderWidth: 1, borderColor: '#334155' },
  grid: { flexDirection: 'row', justifyContent: 'space-between' },
  gridItem: { width: '48%' },
  btnAddItem: { backgroundColor: '#334155', padding: 12, borderRadius: 12, alignItems: 'center' },
  btnSaveMeal: { backgroundColor: '#059669', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 15 },
  btnText: { color: '#fff', fontSize: 14 },
  btnTextBold: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  foodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: '#334155',
    borderRadius: 12,
    marginBottom: 8
  },
  foodRowText: { color: '#fff', fontSize: 12 },
  foodRowSub: { color: '#94a3b8', fontSize: 12 },
  historySection: { marginTop: 24, marginBottom: 40 },
  historyCard: {
    backgroundColor: '#1e293b',
    padding: 16,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#334155'
  },
  historyName: { color: '#fff', fontWeight: 'bold' },
  historyDetail: { color: '#64748b', fontSize: 12 }
});

export default NutritionSection;