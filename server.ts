import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import cors from 'cors';
import express, { type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  clearRefreshCookie,
  extractRefreshCookie,
  hashToken,
  issueTokenPair,
  requireAuth,
  setRefreshCookie,
  verifyCookieCsrf,
  verifyRefreshToken,
  type AuthenticatedRequest,
} from './server/auth.ts';
import { db, initDatabase } from './server/db.ts';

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

interface ExerciseRow {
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
  image_url: string;
}

interface WorkoutRow {
  id: string;
  user_id: string;
  title: string;
  notes: string;
  started_at: string;
  completed_at: string;
  duration_minutes: number;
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

function isValidAvatarInput(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  if (value === '') return true;
  if (value.length > 2_000_000) return false;
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(value)) {
    return true;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function getWorkoutsWithDetails(userId: string) {
  const workouts = db
    .prepare(
      `SELECT id, user_id, title, notes, started_at, completed_at, duration_minutes, created_at
       FROM workouts
       WHERE user_id = ?
       ORDER BY completed_at DESC, created_at DESC`
    )
    .all(userId) as unknown as WorkoutRow[];

  const getWorkoutExercises = db.prepare(`
    SELECT we.id, we.exercise_id, we.order_index, e.name, e.muscle_group, e.image_url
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
      getWorkoutExercises.all(w.id) as unknown as Array<{
        id: string;
        exercise_id: string;
        order_index: number;
        name: string;
        muscle_group: string;
        image_url: string;
      }>
    ).map((we) => {
      const sets = (
        getSets.all(we.id) as unknown as Array<{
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
        imageUrl: we.image_url,
        sets,
      };
    });

    const totalSets = exercises.reduce((acc, ex) => acc + ex.sets.length, 0);
    const totalVolumeKg = exercises.reduce(
      (acc, ex) =>
        acc +
        ex.sets.reduce(
          (setAcc, s) => setAcc + (s.completed ? s.reps * s.weightKg : 0),
          0
        ),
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

async function startServer() {
  await initDatabase();

  const app = express();
  app.set('trust proxy', 1);

  const allowedOrigins = new Set<string>([
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://localhost:8081',
    'http://localhost:19006',
  ]);
  if (process.env.APP_URL) {
    try {
      allowedOrigins.add(new URL(process.env.APP_URL).origin);
    } catch {
      // Ignore malformed APP_URL
    }
  }

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) {
          callback(null, true);
          return;
        }
        if (allowedOrigins.has(origin) || origin.endsWith('.run.app')) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '3mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'powerhouse-gym-api' });
  });

  // --- Authentication Routes ---
  app.post('/api/auth/register', async (req: Request, res: Response) => {
    const fullName =
      typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
    const email =
      typeof req.body?.email === 'string'
        ? req.body.email.trim().toLowerCase()
        : '';
    const password =
      typeof req.body?.password === 'string' ? req.body.password : '';

    if (fullName.length < 2 || fullName.length > 80) {
      res
        .status(400)
        .json({ error: 'Full name must be between 2 and 80 characters.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (password.length < 6 || password.length > 100) {
      res
        .status(400)
        .json({ error: 'Password must be at least 6 characters long.' });
      return;
    }

    const existing = db
      .prepare('SELECT id FROM users WHERE email = ?')
      .get(email) as { id: string } | undefined;
    if (existing) {
      res
        .status(409)
        .json({ error: 'An account with this email already exists.' });
      return;
    }

    const id = crypto.randomUUID();
    const passwordHash = await bcrypt.hash(password, 10);
    const createdAt = new Date().toISOString();

    db.prepare(
      `INSERT INTO users (id, full_name, email, password_hash, avatar_url, unit_preference, weekly_goal, created_at)
       VALUES (?, ?, ?, ?, '', 'kg', 4, ?)`
    ).run(id, fullName, email, passwordHash, createdAt);

    const userRow = db
      .prepare('SELECT * FROM users WHERE id = ?')
      .get(id) as unknown as UserRow;

    const tokens = issueTokenPair(id, email);
    setRefreshCookie(req, res, tokens.refreshToken);

    res.status(201).json({
      user: sanitizeUser(userRow),
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      expiresInSeconds: tokens.expiresInSeconds,
    });
  });

  app.post('/api/auth/login', async (req: Request, res: Response) => {
    const email =
      typeof req.body?.email === 'string'
        ? req.body.email.trim().toLowerCase()
        : '';
    const password =
      typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      res
        .status(400)
        .json({ error: 'Email and password are both required.' });
      return;
    }

    const userRow = db
      .prepare('SELECT * FROM users WHERE email = ?')
      .get(email) as unknown as UserRow | undefined;

    if (!userRow) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const valid = await bcrypt.compare(password, userRow.password_hash);
    if (!valid) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const tokens = issueTokenPair(userRow.id, userRow.email);
    setRefreshCookie(req, res, tokens.refreshToken);

    res.json({
      user: sanitizeUser(userRow),
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      expiresInSeconds: tokens.expiresInSeconds,
    });
  });

  app.post('/api/auth/refresh', (req: Request, res: Response) => {
    const bodyToken =
      typeof req.body?.refreshToken === 'string' ? req.body.refreshToken : null;
    const cookieToken = extractRefreshCookie(req);

    if (!bodyToken && cookieToken && !verifyCookieCsrf(req)) {
      res.status(403).json({ error: 'Invalid request origin for session refresh.' });
      return;
    }

    const token = bodyToken || cookieToken;
    if (!token) {
      res.status(401).json({ error: 'No refresh session found.' });
      return;
    }

    try {
      const payload = verifyRefreshToken(token);
      const tokenHash = hashToken(token);

      const stored = db
        .prepare(
          `SELECT id, user_id, expires_at, revoked
           FROM refresh_tokens
           WHERE token_hash = ?`
        )
        .get(tokenHash) as
        | { id: string; user_id: string; expires_at: string; revoked: number }
        | undefined;

      if (
        !stored ||
        stored.revoked === 1 ||
        stored.user_id !== payload.sub ||
        new Date(stored.expires_at).getTime() <= Date.now()
      ) {
        clearRefreshCookie(req, res);
        res.status(401).json({ error: 'Session expired. Please sign in again.' });
        return;
      }

      db.prepare('UPDATE refresh_tokens SET revoked = 1 WHERE id = ?').run(
        stored.id
      );

      const userRow = db
        .prepare('SELECT * FROM users WHERE id = ?')
        .get(stored.user_id) as unknown as UserRow | undefined;

      if (!userRow) {
        clearRefreshCookie(req, res);
        res.status(401).json({ error: 'Account no longer exists.' });
        return;
      }

      const tokens = issueTokenPair(userRow.id, userRow.email);
      setRefreshCookie(req, res, tokens.refreshToken);

      res.json({
        user: sanitizeUser(userRow),
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        expiresInSeconds: tokens.expiresInSeconds,
      });
    } catch {
      clearRefreshCookie(req, res);
      res.status(401).json({ error: 'Invalid refresh token.' });
    }
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    const bodyToken =
      typeof req.body?.refreshToken === 'string' ? req.body.refreshToken : null;
    const cookieToken = extractRefreshCookie(req);

    if (!bodyToken && cookieToken && !verifyCookieCsrf(req)) {
      res.status(403).json({ error: 'Invalid request origin for logout.' });
      return;
    }

    const token = bodyToken || cookieToken;
    if (token) {
      db.prepare('UPDATE refresh_tokens SET revoked = 1 WHERE token_hash = ?').run(
        hashToken(token)
      );
    }

    clearRefreshCookie(req, res);
    res.json({ success: true });
  });

  // --- Profile Routes ---
  app.get('/api/profile', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const userRow = db
      .prepare('SELECT * FROM users WHERE id = ?')
      .get(req.userId!) as unknown as UserRow | undefined;
    if (!userRow) {
      res.status(404).json({ error: 'User profile not found.' });
      return;
    }
    res.json({ user: sanitizeUser(userRow) });
  });

  app.put(
    '/api/profile',
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      const userRow = db
        .prepare('SELECT * FROM users WHERE id = ?')
        .get(req.userId!) as unknown as UserRow | undefined;

      if (!userRow) {
        res.status(404).json({ error: 'User profile not found.' });
        return;
      }

      const fullName =
        typeof req.body?.fullName === 'string'
          ? req.body.fullName.trim()
          : userRow.full_name;
      if (fullName.length < 2 || fullName.length > 80) {
        res
          .status(400)
          .json({ error: 'Full name must be between 2 and 80 characters.' });
        return;
      }

      const unitPreference =
        req.body?.unitPreference === 'lbs'
          ? 'lbs'
          : req.body?.unitPreference === 'kg'
          ? 'kg'
          : userRow.unit_preference;

      const weeklyGoalRaw = req.body?.weeklyGoal;
      let weeklyGoal = userRow.weekly_goal;
      if (weeklyGoalRaw !== undefined) {
        const parsedGoal = Number(weeklyGoalRaw);
        if (!Number.isInteger(parsedGoal) || parsedGoal < 1 || parsedGoal > 7) {
          res
            .status(400)
            .json({ error: 'Weekly workout goal must be between 1 and 7.' });
          return;
        }
        weeklyGoal = parsedGoal;
      }

      let avatarUrl = userRow.avatar_url;
      if (req.body?.avatarUrl !== undefined) {
        if (!isValidAvatarInput(req.body.avatarUrl)) {
          res.status(400).json({
            error: 'Profile picture must be a valid PNG/JPEG/WebP image.',
          });
          return;
        }
        avatarUrl = req.body.avatarUrl;
      }

      let passwordHash = userRow.password_hash;
      const currentPassword =
        typeof req.body?.currentPassword === 'string'
          ? req.body.currentPassword
          : '';
      const newPassword =
        typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

      if (newPassword.length > 0) {
        if (newPassword.length < 6 || newPassword.length > 100) {
          res
            .status(400)
            .json({ error: 'New password must be at least 6 characters long.' });
          return;
        }
        const currentOk = await bcrypt.compare(
          currentPassword,
          userRow.password_hash
        );
        if (!currentOk) {
          res
            .status(400)
            .json({ error: 'Current password is incorrect.' });
          return;
        }
        passwordHash = await bcrypt.hash(newPassword, 10);
      }

      db.prepare(
        `UPDATE users
         SET full_name = ?, avatar_url = ?, unit_preference = ?, weekly_goal = ?, password_hash = ?
         WHERE id = ?`
      ).run(fullName, avatarUrl, unitPreference, weeklyGoal, passwordHash, req.userId!);

      const updated = db
        .prepare('SELECT * FROM users WHERE id = ?')
        .get(req.userId!) as unknown as UserRow;

      res.json({ user: sanitizeUser(updated) });
    }
  );

  // --- Exercise Library Routes ---
  app.get('/api/exercises', (req: Request, res: Response) => {
    const muscleGroup =
      typeof req.query.muscleGroup === 'string'
        ? req.query.muscleGroup.trim()
        : '';
    const search =
      typeof req.query.search === 'string'
        ? req.query.search.trim().toLowerCase()
        : '';

    let rows = db
      .prepare('SELECT * FROM exercises ORDER BY muscle_group ASC, name ASC')
      .all() as unknown as ExerciseRow[];

    if (muscleGroup && muscleGroup !== 'All') {
      rows = rows.filter(
        (r) => r.muscle_group.toLowerCase() === muscleGroup.toLowerCase()
      );
    }

    if (search) {
      rows = rows.filter(
        (r) =>
          r.name.toLowerCase().includes(search) ||
          r.target_muscles.toLowerCase().includes(search) ||
          r.equipment.toLowerCase().includes(search) ||
          r.muscle_group.toLowerCase().includes(search)
      );
    }

    const exercises = rows.map((r) => ({
      id: r.id,
      name: r.name,
      muscleGroup: r.muscle_group,
      targetMuscles: r.target_muscles,
      equipment: r.equipment,
      difficulty: r.difficulty,
      description: r.description,
      instructions: JSON.parse(r.instructions_json) as string[],
      recommendedSets: r.recommended_sets,
      recommendedReps: r.recommended_reps,
      imageUrl: r.image_url,
    }));

    res.json({ exercises });
  });

  // --- Workout Routes ---
  app.get(
    '/api/workouts',
    requireAuth,
    (req: AuthenticatedRequest, res: Response) => {
      const workouts = getWorkoutsWithDetails(req.userId!);
      res.json({ workouts });
    }
  );

  app.post(
    '/api/workouts',
    requireAuth,
    (req: AuthenticatedRequest, res: Response) => {
      const title =
        typeof req.body?.title === 'string' && req.body.title.trim().length > 0
          ? req.body.title.trim().slice(0, 100)
          : 'Strength Session';
      const notes =
        typeof req.body?.notes === 'string'
          ? req.body.notes.trim().slice(0, 500)
          : '';
      const startedAt =
        typeof req.body?.startedAt === 'string'
          ? req.body.startedAt
          : new Date().toISOString();
      const completedAt =
        typeof req.body?.completedAt === 'string'
          ? req.body.completedAt
          : new Date().toISOString();
      const durationMinutesRaw = Number(req.body?.durationMinutes);
      const durationMinutes =
        Number.isFinite(durationMinutesRaw) &&
        durationMinutesRaw >= 1 &&
        durationMinutesRaw <= 600
          ? Math.round(durationMinutesRaw)
          : 45;

      const exercisesInput = Array.isArray(req.body?.exercises)
        ? req.body.exercises
        : [];
      if (exercisesInput.length === 0) {
        res
          .status(400)
          .json({ error: 'Add at least one exercise before saving.' });
        return;
      }

      const workoutId = crypto.randomUUID();
      const createdAt = new Date().toISOString();

      try {
        db.exec('BEGIN');
        db.prepare(
          `INSERT INTO workouts (id, user_id, title, notes, started_at, completed_at, duration_minutes, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(
          workoutId,
          req.userId!,
          title,
          notes,
          startedAt,
          completedAt,
          durationMinutes,
          createdAt
        );

        const insertWe = db.prepare(
          `INSERT INTO workout_exercises (id, workout_id, exercise_id, order_index)
           VALUES (?, ?, ?, ?)`
        );
        const insertSet = db.prepare(
          `INSERT INTO workout_sets (id, workout_exercise_id, set_number, reps, weight_kg, completed)
           VALUES (?, ?, ?, ?, ?, ?)`
        );
        const findExercise = db.prepare(
          'SELECT id FROM exercises WHERE id = ?'
        );

        for (let idx = 0; idx < exercisesInput.length; idx++) {
          const item = exercisesInput[idx];
          const exerciseId =
            typeof item?.exerciseId === 'string' ? item.exerciseId : '';
          if (!findExercise.get(exerciseId)) {
            throw new Error(`Invalid exercise reference: ${exerciseId}`);
          }

          const weId = crypto.randomUUID();
          insertWe.run(weId, workoutId, exerciseId, idx);

          const sets = Array.isArray(item?.sets) ? item.sets : [];
          if (sets.length === 0) {
            throw new Error('Each exercise must have at least one set.');
          }

          for (let sIdx = 0; sIdx < sets.length; sIdx++) {
            const s = sets[sIdx];
            const reps = Number(s?.reps);
            const weightKg = Number(s?.weightKg);
            if (
              !Number.isFinite(reps) ||
              reps < 0 ||
              reps > 1000 ||
              !Number.isFinite(weightKg) ||
              weightKg < 0 ||
              weightKg > 2000
            ) {
              throw new Error('Set reps or weight values are out of range.');
            }
            insertSet.run(
              crypto.randomUUID(),
              weId,
              sIdx + 1,
              Math.round(reps),
              Math.round(weightKg * 10) / 10,
              s?.completed === false ? 0 : 1
            );
          }
        }
        db.exec('COMMIT');
      } catch (err) {
        db.exec('ROLLBACK');
        const message =
          err instanceof Error ? err.message : 'Unable to save workout.';
        res.status(400).json({ error: message });
        return;
      }

      const allWorkouts = getWorkoutsWithDetails(req.userId!);
      const created = allWorkouts.find((w) => w.id === workoutId);
      res.status(201).json({ workout: created });
    }
  );

  app.put(
    '/api/workouts/:id',
    requireAuth,
    (req: AuthenticatedRequest, res: Response) => {
      const workoutId = req.params.id;
      const existing = db
        .prepare('SELECT id FROM workouts WHERE id = ? AND user_id = ?')
        .get(workoutId, req.userId!) as { id: string } | undefined;

      if (!existing) {
        res.status(404).json({ error: 'Workout record not found.' });
        return;
      }

      const title =
        typeof req.body?.title === 'string' && req.body.title.trim().length > 0
          ? req.body.title.trim().slice(0, 100)
          : 'Strength Session';
      const notes =
        typeof req.body?.notes === 'string'
          ? req.body.notes.trim().slice(0, 500)
          : '';
      const durationMinutesRaw = Number(req.body?.durationMinutes);
      const durationMinutes =
        Number.isFinite(durationMinutesRaw) &&
        durationMinutesRaw >= 1 &&
        durationMinutesRaw <= 600
          ? Math.round(durationMinutesRaw)
          : 45;

      const exercisesInput = Array.isArray(req.body?.exercises)
        ? req.body.exercises
        : [];
      if (exercisesInput.length === 0) {
        res
          .status(400)
          .json({ error: 'Workout must contain at least one exercise.' });
        return;
      }

      try {
        db.exec('BEGIN');
        db.prepare(
          `UPDATE workouts SET title = ?, notes = ?, duration_minutes = ? WHERE id = ? AND user_id = ?`
        ).run(title, notes, durationMinutes, workoutId, req.userId!);

        db.prepare('DELETE FROM workout_exercises WHERE workout_id = ?').run(
          workoutId
        );

        const insertWe = db.prepare(
          `INSERT INTO workout_exercises (id, workout_id, exercise_id, order_index)
           VALUES (?, ?, ?, ?)`
        );
        const insertSet = db.prepare(
          `INSERT INTO workout_sets (id, workout_exercise_id, set_number, reps, weight_kg, completed)
           VALUES (?, ?, ?, ?, ?, ?)`
        );
        const findExercise = db.prepare(
          'SELECT id FROM exercises WHERE id = ?'
        );

        for (let idx = 0; idx < exercisesInput.length; idx++) {
          const item = exercisesInput[idx];
          const exerciseId =
            typeof item?.exerciseId === 'string' ? item.exerciseId : '';
          if (!findExercise.get(exerciseId)) {
            throw new Error(`Invalid exercise reference: ${exerciseId}`);
          }

          const weId = crypto.randomUUID();
          insertWe.run(weId, workoutId, exerciseId, idx);

          const sets = Array.isArray(item?.sets) ? item.sets : [];
          if (sets.length === 0) {
            throw new Error('Each exercise must have at least one set.');
          }

          for (let sIdx = 0; sIdx < sets.length; sIdx++) {
            const s = sets[sIdx];
            const reps = Number(s?.reps);
            const weightKg = Number(s?.weightKg);
            if (
              !Number.isFinite(reps) ||
              reps < 0 ||
              reps > 1000 ||
              !Number.isFinite(weightKg) ||
              weightKg < 0 ||
              weightKg > 2000
            ) {
              throw new Error('Set reps or weight values are out of range.');
            }
            insertSet.run(
              crypto.randomUUID(),
              weId,
              sIdx + 1,
              Math.round(reps),
              Math.round(weightKg * 10) / 10,
              s?.completed === false ? 0 : 1
            );
          }
        }
        db.exec('COMMIT');
      } catch (err) {
        db.exec('ROLLBACK');
        const message =
          err instanceof Error ? err.message : 'Unable to update workout.';
        res.status(400).json({ error: message });
        return;
      }

      const allWorkouts = getWorkoutsWithDetails(req.userId!);
      const updated = allWorkouts.find((w) => w.id === workoutId);
      res.json({ workout: updated });
    }
  );

  app.delete(
    '/api/workouts/:id',
    requireAuth,
    (req: AuthenticatedRequest, res: Response) => {
      const result = db
        .prepare('DELETE FROM workouts WHERE id = ? AND user_id = ?')
        .run(req.params.id, req.userId!);

      if (result.changes === 0) {
        res.status(404).json({ error: 'Workout record not found.' });
        return;
      }

      res.json({ success: true });
    }
  );

  // --- Frontend Serving (Vite dev middleware or built dist/) ---
  const isProduction = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(process.cwd(), 'dist');

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`PowerHouse GYM server running at http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start PowerHouse GYM server:', err);
  process.exit(1);
});
