import * as SQLite from 'expo-sqlite';

// Note que agora recebemos o db como argumento e não retornamos nada
export async function initDatabase(db: SQLite.SQLiteDatabase) {
  try {
    await db.execAsync(`
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS workouts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS exercises (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        workout_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        sets INTEGER NOT NULL,
        reps TEXT NOT NULL,
        observation TEXT,
        FOREIGN KEY (workout_id) REFERENCES workouts (id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS schedule (
  day TEXT PRIMARY KEY,
  workout_id INTEGER,
  is_rest_day INTEGER DEFAULT 0, -- 0 para treino, 1 para descanso
  FOREIGN KEY (workout_id) REFERENCES workouts (id) ON DELETE SET NULL
);

  CREATE TABLE IF NOT EXISTS meals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    timestamp TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS food_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    meal_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    calories REAL,
    protein REAL,
    carbs REAL,
    fats REAL,
    FOREIGN KEY (meal_id) REFERENCES meals (id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS measurements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      weight REAL NOT NULL,
      
      -- Circunferências
      neck REAL,
      chest REAL,
      shoulders REAL,
      armRelaxed REAL,
      armContracted REAL,
      forearm REAL,
      waist REAL,
      abdomen REAL,
      hips REAL,
      thigh REAL,
      calf REAL,
      
      -- Dobras Cutâneas
      triceps REAL,
      biceps REAL,
      subscapular REAL,
      suprailiac REAL,
      abdominalFold REAL,
      chestFold REAL,
      thighFold REAL,
      calfFold REAL
    );

    CREATE TABLE IF NOT EXISTS profile (
      id INTEGER PRIMARY KEY NOT NULL,
      name TEXT,
      gender TEXT,
      age INTEGER,
      height INTEGER,
      goal TEXT,
      activityLevel REAL
    );

    CREATE TABLE IF NOT EXISTS exercise_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    exercise_id INTEGER NOT NULL,
    weight REAL NOT NULL, -- Usamos REAL para permitir decimais (ex: 10.5kg)
    date TEXT DEFAULT CURRENT_TIMESTAMP, -- Salva a data automaticamente
    FOREIGN KEY (exercise_id) REFERENCES exercises (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS workout_checkins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT UNIQUE, -- Formato 'YYYY-MM-DD'
  workout_id INTEGER,
  done INTEGER DEFAULT 0,
  FOREIGN KEY (workout_id) REFERENCES workouts (id)
);

    `);
    console.log("Banco de dados inicializado com sucesso");
  } catch (error) {
    console.error("Erro ao inicializar banco de dados:", error);
  }
}