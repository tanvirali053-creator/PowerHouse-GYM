import fs from 'node:fs';
import path from 'node:path';
import { SEED_EXERCISES } from './exercisesData.ts';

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
    if (!activeDb) {
      throw new Error('Database not initialized. Call initDatabase() first.');
    }
    activeDb.exec(sql);
  },
  prepare(sql: string) {
    if (!activeDb) {
      throw new Error('Database not initialized. Call initDatabase() first.');
    }
    return activeDb.prepare(sql);
  },
};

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
    const data = sqlDb.export();
    fs.writeFileSync(DB_PATH, Buffer.from(data));
  };

  return {
    exec(sql: string) {
      const upper = sql.trim().toUpperCase();
      if (upper === 'BEGIN' || upper === 'BEGIN TRANSACTION') {
        inTransaction = true;
      }
      sqlDb.exec(sql);
      if (upper === 'COMMIT' || upper === 'ROLLBACK') {
        inTransaction = false;
      }
      if (!inTransaction) {
        persist();
      }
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
            while (stmt.step()) {
              rows.push(stmt.getAsObject() as Record<string, unknown>);
            }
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
              const res = stmt.run(
                ...(params as Array<string | number | Uint8Array | null>)
              );
              return { changes: Number(res.changes || 0) };
            },
            get: (...params: unknown[]) =>
              stmt.get(
                ...(params as Array<string | number | Uint8Array | null>)
              ) as Record<string, unknown> | undefined,
            all: (...params: unknown[]) =>
              stmt.all(
                ...(params as Array<string | number | Uint8Array | null>)
              ) as Array<Record<string, unknown>>,
          };
        },
      };
    } catch {
      console.log('node:sqlite unavailable on this Node version; using sql.js SQLite.');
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
      recommended_reps TEXT NOT NULL,
      image_url TEXT NOT NULL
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

  const upsertExercise = db.prepare(`
    INSERT INTO exercises (
      id, name, muscle_group, target_muscles, equipment, difficulty,
      description, instructions_json, recommended_sets, recommended_reps, image_url
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      muscle_group = excluded.muscle_group,
      target_muscles = excluded.target_muscles,
      equipment = excluded.equipment,
      difficulty = excluded.difficulty,
      description = excluded.description,
      instructions_json = excluded.instructions_json,
      recommended_sets = excluded.recommended_sets,
      recommended_reps = excluded.recommended_reps,
      image_url = excluded.image_url
  `);

  for (const ex of SEED_EXERCISES) {
    upsertExercise.run(
      ex.id,
      ex.name,
      ex.muscleGroup,
      ex.targetMuscles,
      ex.equipment,
      ex.difficulty,
      ex.description,
      JSON.stringify(ex.instructions),
      ex.recommendedSets,
      ex.recommendedReps,
      ex.imageUrl
    );
  }
}
