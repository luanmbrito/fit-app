
import DashboardSection from '@/components/DashBoard';
import ExerciseHistory from '@/components/ExerciseHistory';
import ExercisesList from '@/components/ExerciseList';
import MetricsSection from '@/components/Metrics';
import NutritionSection from '@/components/Nutrition';
import ProfileSection from '@/components/Profile';
import ScheduleSection from '@/components/Schedule';
import WorkoutManagment from '@/components/WorkoutManagment';
import WorkoutsSection from '@/components/Workouts';
import { initDatabase } from '@/db/sqlite';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { NavigationContainer } from '@react-navigation/native';
import { registerRootComponent } from 'expo'; // <--- Adicione isso
import { SQLiteProvider } from 'expo-sqlite';
import * as React from 'react';

const Drawer = createDrawerNavigator();

function MyDrawer() {
  return (
    <SQLiteProvider databaseName="workout_app.db" onInit={initDatabase}>
      <Drawer.Navigator>
        <Drawer.Screen name="DashBoard" component={DashboardSection} />
        <Drawer.Screen name="Treinos" component={WorkoutsSection} />
        <Drawer.Screen name="Programação" component={ScheduleSection} />
        <Drawer.Screen name="Nutrição" component={NutritionSection} />
        <Drawer.Screen name="Métricas" component={MetricsSection} />
        <Drawer.Screen name="Perfil" component={ProfileSection} />
        <Drawer.Screen name="Lista de Exercícios" component={ExercisesList} />
        <Drawer.Screen name="Gerenciamento de Treino" component={WorkoutManagment} />
        <Drawer.Screen
          name="History"
          component={ExerciseHistory}
          options={{ drawerItemStyle: { display: 'none' } }} // Isso esconde do menu!
        />

      </Drawer.Navigator>
    </SQLiteProvider>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <MyDrawer />
    </NavigationContainer>
  );
}

// REGISTRE O COMPONENTE AQUI:
registerRootComponent(App);