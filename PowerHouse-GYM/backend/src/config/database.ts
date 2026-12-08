import fs from 'node:fs';
import path from 'node:path';

const DB_DIR = path.resolve(process.cwd(), 'database');
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

const DB_PATH = path.join(DB_DIR, 'powerhouse.sqlite');

export interface PreparedStatementLike {
  run: (...params: unknown[]) => { changes: number };
  get: (...params: unknown[]) => Record<string, unknown> | undefined;
  all: (...params: unknown[]) => Array<Record<string, unknown>>;
}

export interface DbLike {
  exec: (sql: string) => void;
  prepare: (sql: string) => PreparedStatementLike;
}

let activeDb: DbLike | null = null;

export const db: DbLike = {
  exec(sql: string) {
    if (!activeDb) throw new Error('Database not initialized.');
    activeDb.exec(sql);
  },
  prepare(sql: string) {
    if (!activeDb) throw new Error('Database not initialized.');
    return activeDb.prepare(sql);
  },
};

export const SEED_EXERCISES = [
  {
    id: 'ex-chest-bench-press',
    name: 'Barbell Bench Press',
    muscleGroup: 'Chest',
    targetMuscles: 'Pectoralis Major, Anterior Deltoids, Triceps',
    equipment: 'Barbell & Flat Bench',
    difficulty: 'Intermediate',
    description: 'Foundational compound horizontal press for upper-body pressing strength and chest thickness.',
    instructions: [
      'Lie flat on the bench with eyes directly beneath the barbell and feet planted firmly on the floor.',
      'Retract and depress your shoulder blades into the bench to create a stable upper-back arch.',
      'Grip slightly wider than shoulder width, lower with control to mid-chest, and press to lockout.'
    ],
    recommendedSets: 4,
    recommendedReps: '6–10'
  },
  {
    id: 'ex-chest-incline-db',
    name: 'Incline Dumbbell Press',
    muscleGroup: 'Chest',
    targetMuscles: 'Upper Pectorals, Anterior Deltoids, Triceps',
    equipment: 'Dumbbells & Incline Bench',
    difficulty: 'Intermediate',
    description: 'Targets the upper pectoral fibers through a deep, shoulder-friendly pressing arc.',
    instructions: [
      'Set the bench to 30 degrees and position dumbbells above your upper chest.',
      'Lower with elbows tucked roughly 45 degrees from your torso.',
      'Press smoothly upward to full extension.'
    ],
    recommendedSets: 3,
    recommendedReps: '8–12'
  },
  {
    id: 'ex-back-barbell-row',
    name: 'Bent-Over Barbell Row',
    muscleGroup: 'Back',
    targetMuscles: 'Latissimus Dorsi, Rhomboids, Mid-Traps',
    equipment: 'Olympic Barbell',
    difficulty: 'Intermediate',
    description: 'Heavy horizontal pull building mid-back density and postural strength.',
    instructions: [
      'Hinge at the hips to roughly 45 degrees with a flat neutral spine.',
      'Pull the barbell toward your lower ribcage by driving elbows behind you.',
      'Lower under control without losing torso stability.'
    ],
    recommendedSets: 4,
    recommendedReps: '8–10'
  },
  {
    id: 'ex-back-lat-pulldown',
    name: 'Wide-Grip Lat Pulldown',
    muscleGroup: 'Back',
    targetMuscles: 'Latissimus Dorsi, Teres Major, Biceps',
    equipment: 'Lat Pulldown Machine',
    difficulty: 'Beginner',
    description: 'Controlled vertical pull for upper-back width and scapular control.',
    instructions: [
      'Grip the bar wider than shoulder width with palms forward.',
      'Depress shoulder blades and drive elbows down toward your sides.',
      'Return smoothly to full overhead extension.'
    ],
    recommendedSets: 3,
    recommendedReps: '10–12'
  },
  {
    id: 'ex-shoulders-ohp',
    name: 'Standing Dumbbell Overhead Press',
    muscleGroup: 'Shoulders',
    targetMuscles: 'Anterior & Lateral Deltoids, Triceps',
    equipment: 'Dumbbells',
    difficulty: 'Intermediate',
    description: 'Strict vertical press developing balanced shoulder strength and core stability.',
    instructions: [
      'Hold dumbbells at shoulder height and brace your abs and glutes.',
      'Press weights overhead until biceps align near your ears.',
      'Lower smoothly back to shoulder height.'
    ],
    recommendedSets: 4,
    recommendedReps: '8–10'
  },
  {
    id: 'ex-arms-db-curl',
    name: 'Alternating Dumbbell Bicep Curl',
    muscleGroup: 'Arms',
    targetMuscles: 'Biceps Brachii, Brachialis, Forearms',
    equipment: 'Dumbbells',
    difficulty: 'Beginner',
    description: 'Classic supinating arm movement isolating elbow flexion.',
    instructions: [
      'Pin elbows gently near your ribs and curl one dumbbell upward.',
      'Rotate wrist so palm faces upward at peak contraction.',
      'Lower slowly before alternating arms.'
    ],
    recommendedSets: 3,
    recommendedReps: '10–12'
  },
  {
    id: 'ex-legs-back-squat',
    name: 'Barbell Back Squat',
    muscleGroup: 'Legs',
    targetMuscles: 'Quadriceps, Glutes, Adductors, Core',
    equipment: 'Power Rack & Barbell',
    difficulty: 'Intermediate',
    description: 'Premier lower-body compound lift driving leg strength and hip power.',
    instructions: [
      'Rest barbell across upper traps, brace core, and step back from the rack.',
      'Squat until hip crease passes knee depth while keeping chest proud.',
      'Drive evenly through mid-foot back to standing.'
    ],
    recommendedSets: 4,
    recommendedReps: '6–8'
  },
  {
    id: 'ex-abs-hanging-raise',
    name: 'Hanging Leg Raise',
    muscleGroup: 'Abs',
    targetMuscles: 'Rectus Abdominis, Hip Flexors, Obliques',
    equipment: 'Pull-Up Bar',
    difficulty: 'Intermediate',
    description: 'Strict core movement training pelvic curl and lower abdominal control.',
    instructions: [
      'Hang steadily from a pull-up bar without swinging.',
      'Curl pelvis upward as you raise legs toward chest height.',
      'Lower under control to a dead hang.'
    ],
    recommendedSets: 3,
    recommendedReps: '10–15'
  }
];

async function createSqlJsAdapter(): Promise<DbLike> {
  const { default: initSqlJs } = await import('sql.js');
  const SQL = await initSqlJs();
  const initialData = fs.existsSync(DB_PATH)
    ? new Uint8Array(fs.readFileSync(DB_PATH))
    : undefined;
  const sqlDb = initialData ? new SQL.Database(initialData) : new SQL.Database();
  let inTransaction = false;

  const persist = () => {
    if (inTransaction) return;
    fs.writeFileSync(DB_PATH, Buffer.from(sqlDb.export()));
  };

  return {
    exec(sql: string) {
      const upper = sql.trim().toUpperCase();
      if (upper === 'BEGIN' || upper === 'BEGIN TRANSACTION') inTransaction = true;
      sqlDb.exec(sql);
      if (upper === 'COMMIT' || upper === 'ROLLBACK') inTransaction = false;
      if (!inTransaction) persist();
    },
    prepare(sql: string): PreparedStatementLike {
      return {
        run(...params: unknown[]) {
          const stmt = sqlDb.prepare(sql);
          try {
            stmt.run(params as Array<string | number | Uint8Array | null>);
            const changes = sqlDb.getRowsModified();
            persist();
            return { changes };
          } finally {
            stmt.free();
          }
        },
        get(...params: unknown[]) {
          const stmt = sqlDb.prepare(sql);
          try {
            stmt.bind(params as Array<string | number | Uint8Array | null>);
            if (!stmt.step()) return undefined;
            return stmt.getAsObject() as Record<string, unknown>;
          } finally {
            stmt.free();
          }
        },
        all(...params: unknown[]) {
          const stmt = sqlDb.prepare(sql);
          try {
            stmt.bind(params as Array<string | number | Uint8Array | null>);
            const rows: Array<Record<string, unknown>> = [];
            while (stmt.step()) rows.push(stmt.getAsObject() as Record<string, unknown>);
            return rows;
          } finally {
            stmt.free();
          }
        },
      };
    },
  };
}

export async function initDatabase(): Promise<void> {
  if (!activeDb) {
    try {
      const sqliteMod = await import('node:sqlite');
      const nativeDb = new sqliteMod.DatabaseSync(DB_PATH);
      activeDb = {
        exec: (sql: string) => nativeDb.exec(sql),
        prepare: (sql: string) => {
          const stmt = nativeDb.prepare(sql);
          return {
            run: (...params: unknown[]) => {
              const res = stmt.run(...(params as Array<string | number | Uint8Array | null>));
              return { changes: Number(res.changes || 0) };
            },
            get: (...params: unknown[]) =>
              stmt.get(...(params as Array<string | number | Uint8Array | null>)) as
                | Record<string, unknown>
                | undefined,
            all: (...params: unknown[]) =>
              stmt.all(...(params as Array<string | number | Uint8Array | null>)) as Array<
                Record<string, unknown>
              >,
          };
        },
      };
    } catch {
      console.log('Using sql.js SQLite adapter.');
      activeDb = await createSqlJsAdapter();
    }
  }

  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      avatar_url TEXT DEFAULT '',
      unit_preference TEXT NOT NULL DEFAULT 'kg',
      weekly_goal INTEGER NOT NULL DEFAULT 4,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS refresh_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      revoked INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS exercises (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      muscle_group TEXT NOT NULL,
      target_muscles TEXT NOT NULL,
      equipment TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      description TEXT NOT NULL,
      instructions_json TEXT NOT NULL,
      recommended_sets INTEGER NOT NULL,
      recommended_reps TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS workouts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      notes TEXT DEFAULT '',
      started_at TEXT NOT NULL,
      completed_at TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL DEFAULT 45,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS workout_exercises (
      id TEXT PRIMARY KEY,
      workout_id TEXT NOT NULL,
      exercise_id TEXT NOT NULL,
      order_index INTEGER NOT NULL,
      FOREIGN KEY (workout_id) REFERENCES workouts(id) ON DELETE CASCADE,
      FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS workout_sets (
      id TEXT PRIMARY KEY,
      workout_exercise_id TEXT NOT NULL,
      set_number INTEGER NOT NULL,
      reps INTEGER NOT NULL,
      weight_kg REAL NOT NULL,
      completed INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY (workout_exercise_id) REFERENCES workout_exercises(id) ON DELETE CASCADE
    );
  `);

  const upsert = db.prepare(`
    INSERT INTO exercises (
      id, name, muscle_group, target_muscles, equipment, difficulty,
      description, instructions_json, recommended_sets, recommended_reps
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      muscle_group = excluded.muscle_group,
      target_muscles = excluded.target_muscles,
      equipment = excluded.equipment,
      difficulty = excluded.difficulty,
      description = excluded.description,
      instructions_json = excluded.instructions_json,
      recommended_sets = excluded.recommended_sets,
      recommended_reps = excluded.recommended_reps
  `);

  for (const ex of SEED_EXERCISES) {
    upsert.run(
      ex.id,
      ex.name,
      ex.muscleGroup,
      ex.targetMuscles,
      ex.equipment,
      ex.difficulty,
      ex.description,
      JSON.stringify(ex.instructions),
      ex.recommendedSets,
      ex.recommendedReps
    );
  }
}
