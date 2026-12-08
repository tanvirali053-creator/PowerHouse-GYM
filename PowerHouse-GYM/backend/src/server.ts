import 'dotenv/config';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import cors from 'cors';
import express, { type Request, type Response } from 'express';
import { db, initDatabase } from './config/database.ts';
import {
  hashToken,
  issueTokenPair,
  requireAuth,
  verifyRefreshToken,
  type AuthenticatedRequest,
} from './middleware/authMiddleware.ts';

interface UserRow {
  id: string;
  full_name: string;
  email: string;
  password_hash: string;
  avatar_url: string;
  unit_preference: 'kg' | 'lbs';
  weekly_goal: number;
  created_at: string;
}

function sanitizeUser(row: UserRow) {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    avatarUrl: row.avatar_url || '',
    unitPreference: row.unit_preference === 'lbs' ? 'lbs' : 'kg',
    weeklyGoal: Number(row.weekly_goal) || 4,
    createdAt: row.created_at,
  };
}

function listWorkoutsForUser(userId: string) {
  const workouts = db
    .prepare(
      `SELECT id, title, notes, started_at, completed_at, duration_minutes, created_at
       FROM workouts WHERE user_id = ? ORDER BY completed_at DESC`
    )
    .all(userId) as Array<{
    id: string;
    title: string;
    notes: string;
    started_at: string;
    completed_at: string;
    duration_minutes: number;
    created_at: string;
  }>;

  const getExercises = db.prepare(`
    SELECT we.id, we.exercise_id, e.name, e.muscle_group
    FROM workout_exercises we
    JOIN exercises e ON e.id = we.exercise_id
    WHERE we.workout_id = ?
    ORDER BY we.order_index ASC
  `);
  const getSets = db.prepare(`
    SELECT id, set_number, reps, weight_kg, completed
    FROM workout_sets
    WHERE workout_exercise_id = ?
    ORDER BY set_number ASC
  `);

  return workouts.map((w) => {
    const exercises = (
      getExercises.all(w.id) as Array<{
        id: string;
        exercise_id: string;
        name: string;
        muscle_group: string;
      }>
    ).map((we) => {
      const sets = (
        getSets.all(we.id) as Array<{
          id: string;
          set_number: number;
          reps: number;
          weight_kg: number;
          completed: number;
        }>
      ).map((s) => ({
        id: s.id,
        setNumber: s.set_number,
        reps: s.reps,
        weightKg: s.weight_kg,
        completed: Boolean(s.completed),
      }));
      return {
        id: we.id,
        exerciseId: we.exercise_id,
        exerciseName: we.name,
        muscleGroup: we.muscle_group,
        sets,
      };
    });

    const totalSets = exercises.reduce((acc, ex) => acc + ex.sets.length, 0);
    const totalVolumeKg = exercises.reduce(
      (acc, ex) =>
        acc +
        ex.sets.reduce((sAcc, s) => sAcc + (s.completed ? s.reps * s.weightKg : 0), 0),
      0
    );

    return {
      id: w.id,
      title: w.title,
      notes: w.notes || '',
      startedAt: w.started_at,
      completedAt: w.completed_at,
      durationMinutes: w.duration_minutes,
      createdAt: w.created_at,
      totalSets,
      totalVolumeKg: Math.round(totalVolumeKg * 10) / 10,
      exercises,
    };
  });
}

const app = express();
app.use(
  cors({
    origin: [
      'http://localhost:8081',
      'http://localhost:19006',
      'http://localhost:3000',
      'http://127.0.0.1:8081',
    ],
    credentials: true,
  })
);
app.use(express.json({ limit: '3mb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'powerhouse-gym-backend' });
});

app.post('/api/auth/register', async (req: Request, res: Response) => {
  const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (fullName.length < 2) {
    res.status(400).json({ error: 'Full name must be at least 2 characters.' });
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (password.length < 6) {
    res.status(400).json({ error: 'Password must be at least 6 characters.' });
    return;
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const id = crypto.randomUUID();
  const passwordHash = await bcrypt.hash(password, 10);
  const createdAt = new Date().toISOString();

  db.prepare(
    `INSERT INTO users (id, full_name, email, password_hash, avatar_url, unit_preference, weekly_goal, created_at)
     VALUES (?, ?, ?, ?, '', 'kg', 4, ?)`
  ).run(id, fullName, email, passwordHash, createdAt);

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as unknown as UserRow;
  const tokens = issueTokenPair(id, email);
  res.status(201).json({ user: sanitizeUser(user), ...tokens });
});

app.post('/api/auth/login', async (req: Request, res: Response) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as unknown as
    | UserRow
    | undefined;

  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const tokens = issueTokenPair(user.id, user.email);
  res.json({ user: sanitizeUser(user), ...tokens });
});

app.post('/api/auth/refresh', (req: Request, res: Response) => {
  const refreshToken = typeof req.body?.refreshToken === 'string' ? req.body.refreshToken : '';
  if (!refreshToken) {
    res.status(401).json({ error: 'Refresh token required.' });
    return;
  }

  try {
    const payload = verifyRefreshToken(refreshToken);
    const stored = db
      .prepare('SELECT id, user_id, expires_at, revoked FROM refresh_tokens WHERE token_hash = ?')
      .get(hashToken(refreshToken)) as
      | { id: string; user_id: string; expires_at: string; revoked: number }
      | undefined;

    if (
      !stored ||
      stored.revoked === 1 ||
      stored.user_id !== payload.sub ||
      new Date(stored.expires_at).getTime() <= Date.now()
    ) {
      res.status(401).json({ error: 'Session expired. Please sign in again.' });
      return;
    }

    db.prepare('UPDATE refresh_tokens SET revoked = 1 WHERE id = ?').run(stored.id);
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(stored.user_id) as unknown as UserRow;
    const tokens = issueTokenPair(user.id, user.email);
    res.json({ user: sanitizeUser(user), ...tokens });
  } catch {
    res.status(401).json({ error: 'Invalid refresh token.' });
  }
});

app.post('/api/auth/logout', (req: Request, res: Response) => {
  const refreshToken = typeof req.body?.refreshToken === 'string' ? req.body.refreshToken : '';
  if (refreshToken) {
    db.prepare('UPDATE refresh_tokens SET revoked = 1 WHERE token_hash = ?').run(
      hashToken(refreshToken)
    );
  }
  res.json({ success: true });
});

app.get('/api/profile', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId!) as unknown as UserRow;
  res.json({ user: sanitizeUser(user) });
});

app.put('/api/profile', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId!) as unknown as UserRow;
  const fullName =
    typeof req.body?.fullName === 'string' && req.body.fullName.trim().length >= 2
      ? req.body.fullName.trim()
      : user.full_name;
  const unitPreference =
    req.body?.unitPreference === 'lbs'
      ? 'lbs'
      : req.body?.unitPreference === 'kg'
      ? 'kg'
      : user.unit_preference;
  const weeklyGoal = Number.isInteger(Number(req.body?.weeklyGoal))
    ? Math.min(7, Math.max(1, Number(req.body.weeklyGoal)))
    : user.weekly_goal;

  let avatarUrl = user.avatar_url;
  if (typeof req.body?.avatarUrl === 'string') {
    avatarUrl = req.body.avatarUrl;
  }

  let passwordHash = user.password_hash;
  if (typeof req.body?.newPassword === 'string' && req.body.newPassword.length >= 6) {
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const ok = await bcrypt.compare(currentPassword, user.password_hash);
    if (!ok) {
      res.status(400).json({ error: 'Current password is incorrect.' });
      return;
    }
    passwordHash = await bcrypt.hash(req.body.newPassword, 10);
  }

  db.prepare(
    `UPDATE users SET full_name = ?, avatar_url = ?, unit_preference = ?, weekly_goal = ?, password_hash = ? WHERE id = ?`
  ).run(fullName, avatarUrl, unitPreference, weeklyGoal, passwordHash, req.userId!);

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId!) as unknown as UserRow;
  res.json({ user: sanitizeUser(updated) });
});

app.get('/api/exercises', (_req: Request, res: Response) => {
  const rows = db.prepare('SELECT * FROM exercises ORDER BY muscle_group ASC, name ASC').all() as Array<{
    id: string;
    name: string;
    muscle_group: string;
    target_muscles: string;
    equipment: string;
    difficulty: string;
    description: string;
    instructions_json: string;
    recommended_sets: number;
    recommended_reps: string;
  }>;

  res.json({
    exercises: rows.map((r) => ({
      id: r.id,
      name: r.name,
      muscleGroup: r.muscle_group,
      targetMuscles: r.target_muscles,
      equipment: r.equipment,
      difficulty: r.difficulty,
      description: r.description,
      instructions: JSON.parse(r.instructions_json),
      recommendedSets: r.recommended_sets,
      recommendedReps: r.recommended_reps,
    })),
  });
});

app.get('/api/workouts', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  res.json({ workouts: listWorkoutsForUser(req.userId!) });
});

app.post('/api/workouts', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const title = typeof req.body?.title === 'string' && req.body.title.trim() ? req.body.title.trim() : 'Strength Session';
  const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim() : '';
  const startedAt = typeof req.body?.startedAt === 'string' ? req.body.startedAt : new Date().toISOString();
  const completedAt = typeof req.body?.completedAt === 'string' ? req.body.completedAt : new Date().toISOString();
  const durationMinutes = Math.max(1, Math.round(Number(req.body?.durationMinutes) || 45));
  const exercises = Array.isArray(req.body?.exercises) ? req.body.exercises : [];

  if (exercises.length === 0) {
    res.status(400).json({ error: 'Add at least one exercise before saving.' });
    return;
  }

  const workoutId = crypto.randomUUID();
  db.exec('BEGIN');
  try {
    db.prepare(
      `INSERT INTO workouts (id, user_id, title, notes, started_at, completed_at, duration_minutes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(workoutId, req.userId!, title, notes, startedAt, completedAt, durationMinutes, new Date().toISOString());

    for (let i = 0; i < exercises.length; i++) {
      const ex = exercises[i];
      const weId = crypto.randomUUID();
      db.prepare('INSERT INTO workout_exercises (id, workout_id, exercise_id, order_index) VALUES (?, ?, ?, ?)').run(
        weId,
        workoutId,
        ex.exerciseId,
        i
      );
      const sets = Array.isArray(ex.sets) ? ex.sets : [];
      for (let s = 0; s < sets.length; s++) {
        db.prepare(
          'INSERT INTO workout_sets (id, workout_exercise_id, set_number, reps, weight_kg, completed) VALUES (?, ?, ?, ?, ?, ?)'
        ).run(
          crypto.randomUUID(),
          weId,
          s + 1,
          Math.max(0, Math.round(Number(sets[s].reps) || 0)),
          Math.max(0, Number(sets[s].weightKg) || 0),
          sets[s].completed === false ? 0 : 1
        );
      }
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to save workout.' });
    return;
  }

  const saved = listWorkoutsForUser(req.userId!).find((w) => w.id === workoutId);
  res.status(201).json({ workout: saved });
});

app.put('/api/workouts/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const existing = db
    .prepare('SELECT id FROM workouts WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.userId!);
  if (!existing) {
    res.status(404).json({ error: 'Workout not found.' });
    return;
  }

  const title = typeof req.body?.title === 'string' && req.body.title.trim() ? req.body.title.trim() : 'Strength Session';
  const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim() : '';
  const durationMinutes = Math.max(1, Math.round(Number(req.body?.durationMinutes) || 45));
  const exercises = Array.isArray(req.body?.exercises) ? req.body.exercises : [];

  db.exec('BEGIN');
  try {
    db.prepare('UPDATE workouts SET title = ?, notes = ?, duration_minutes = ? WHERE id = ? AND user_id = ?').run(
      title,
      notes,
      durationMinutes,
      req.params.id,
      req.userId!
    );
    db.prepare('DELETE FROM workout_exercises WHERE workout_id = ?').run(req.params.id);

    for (let i = 0; i < exercises.length; i++) {
      const ex = exercises[i];
      const weId = crypto.randomUUID();
      db.prepare('INSERT INTO workout_exercises (id, workout_id, exercise_id, order_index) VALUES (?, ?, ?, ?)').run(
        weId,
        req.params.id,
        ex.exerciseId,
        i
      );
      const sets = Array.isArray(ex.sets) ? ex.sets : [];
      for (let s = 0; s < sets.length; s++) {
        db.prepare(
          'INSERT INTO workout_sets (id, workout_exercise_id, set_number, reps, weight_kg, completed) VALUES (?, ?, ?, ?, ?, ?)'
        ).run(
          crypto.randomUUID(),
          weId,
          s + 1,
          Math.max(0, Math.round(Number(sets[s].reps) || 0)),
          Math.max(0, Number(sets[s].weightKg) || 0),
          sets[s].completed === false ? 0 : 1
        );
      }
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to update workout.' });
    return;
  }

  const updated = listWorkoutsForUser(req.userId!).find((w) => w.id === req.params.id);
  res.json({ workout: updated });
});

app.delete('/api/workouts/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const result = db.prepare('DELETE FROM workouts WHERE id = ? AND user_id = ?').run(req.params.id, req.userId!);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Workout not found.' });
    return;
  }
  res.json({ success: true });
});

const port = Number(process.env.PORT) || 5000;
initDatabase()
  .then(() => {
    app.listen(port, '0.0.0.0', () => {
      console.log(`PowerHouse GYM backend running at http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error('Failed to start backend:', err);
    process.exit(1);
  });
