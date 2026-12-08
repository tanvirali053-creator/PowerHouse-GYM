import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { db } from '../config/database.ts';

const ACCESS_SECRET =
  process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16
    ? process.env.JWT_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const REFRESH_SECRET =
  process.env.JWT_REFRESH_SECRET && process.env.JWT_REFRESH_SECRET.trim().length >= 16
    ? process.env.JWT_REFRESH_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

export interface AuthenticatedRequest extends Request {
  userId?: string;
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function issueTokenPair(userId: string, email: string) {
  const accessToken = jwt.sign({ sub: userId, email, type: 'access' }, ACCESS_SECRET, {
    expiresIn: '15m',
  });
  const jti = crypto.randomUUID();
  const refreshToken = jwt.sign(
    { sub: userId, email, type: 'refresh', jti },
    REFRESH_SECRET,
    { expiresIn: '7d' }
  );

  const now = new Date();
  const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  db.prepare(
    `INSERT INTO refresh_tokens (id, user_id, token_hash, expires_at, revoked, created_at)
     VALUES (?, ?, ?, ?, 0, ?)`
  ).run(jti, userId, hashToken(refreshToken), expiresAt.toISOString(), now.toISOString());

  return { accessToken, refreshToken };
}

export function verifyRefreshToken(token: string) {
  const decoded = jwt.verify(token, REFRESH_SECRET) as { sub: string; type: string };
  if (decoded.type !== 'refresh' || !decoded.sub) {
    throw new Error('Invalid refresh token');
  }
  return decoded;
}

export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  try {
    const payload = jwt.verify(header.slice(7).trim(), ACCESS_SECRET) as {
      sub: string;
      type: string;
    };
    if (payload.type !== 'access' || !payload.sub) {
      res.status(401).json({ error: 'Invalid access token.' });
      return;
    }
    const row = db.prepare('SELECT id FROM users WHERE id = ?').get(payload.sub) as
      | { id: string }
      | undefined;
    if (!row) {
      res.status(401).json({ error: 'User no longer exists.' });
      return;
    }
    req.userId = row.id;
    next();
  } catch {
    res.status(401).json({ error: 'Access token expired or invalid.' });
  }
}
