export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  observation?: string;
}

// Interface para o Treino completo
export interface Workout {
  id: string;
  name: string;
  exercises: Exercise[];
}

export type TypeExerciseHistory = {
  id: number;
  exercise_id: number;
  weight: number; // REAL no SQL mapeia para number no TS
  date: string;   // TEXT (ISO 8601) mapeia para string
};