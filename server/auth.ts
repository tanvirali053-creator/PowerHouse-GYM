import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { db } from './db.ts';

const ACCESS_SECRET =
  process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16
    ? process.env.JWT_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const REFRESH_SECRET =
  process.env.JWT_REFRESH_SECRET && process.env.JWT_REFRESH_SECRET.trim().length >= 16
    ? process.env.JWT_REFRESH_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

export interface AuthTokenPayload {
  sub: string;
  email: string;
  type: 'access' | 'refresh';
  jti?: string;
}

export interface AuthenticatedRequest extends Request {
  userId?: string;
  userEmail?: string;
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function issueTokenPair(userId: string, email: string): {
  accessToken: string;
  refreshToken: string;
  expiresInSeconds: number;
} {
  const accessToken = jwt.sign(
    { sub: userId, email, type: 'access' } satisfies AuthTokenPayload,
    ACCESS_SECRET,
    { expiresIn: '15m' }
  );

  const jti = crypto.randomUUID();
  const refreshToken = jwt.sign(
    { sub: userId, email, type: 'refresh', jti } satisfies AuthTokenPayload,
    REFRESH_SECRET,
    { expiresIn: '7d' }
  );

  const now = new Date();
  const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  db.prepare(
    `INSERT INTO refresh_tokens (id, user_id, token_hash, expires_at, revoked, created_at)
     VALUES (?, ?, ?, ?, 0, ?)`
  ).run(jti, userId, hashToken(refreshToken), expiresAt.toISOString(), now.toISOString());

  return { accessToken, refreshToken, expiresInSeconds: 900 };
}

export function verifyAccessToken(token: string): AuthTokenPayload {
  const decoded = jwt.verify(token, ACCESS_SECRET) as AuthTokenPayload;
  if (decoded.type !== 'access' || !decoded.sub) {
    throw new Error('Invalid access token');
  }
  return decoded;
}

export function verifyRefreshToken(token: string): AuthTokenPayload {
  const decoded = jwt.verify(token, REFRESH_SECRET) as AuthTokenPayload;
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
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }

  const token = header.slice(7).trim();
  try {
    const payload = verifyAccessToken(token);
    const userExists = db
      .prepare('SELECT id, email FROM users WHERE id = ?')
      .get(payload.sub) as { id: string; email: string } | undefined;

    if (!userExists) {
      res.status(401).json({ error: 'Account not found or session expired.' });
      return;
    }

    req.userId = userExists.id;
    req.userEmail = userExists.email;
    next();
  } catch {
    res.status(401).json({ error: 'Access token is invalid or expired.' });
  }
}

export function setRefreshCookie(req: Request, res: Response, refreshToken: string): void {
  const isHttps =
    req.secure || req.headers['x-forwarded-proto'] === 'https';

  const parts = [
    `ph_refresh=${encodeURIComponent(refreshToken)}`,
    'Path=/api/auth',
    `Max-Age=${7 * 24 * 60 * 60}`,
    'HttpOnly',
  ];

  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }

  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearRefreshCookie(req: Request, res: Response): void {
  const isHttps =
    req.secure || req.headers['x-forwarded-proto'] === 'https';

  const parts = [
    'ph_refresh=',
    'Path=/api/auth',
    'Max-Age=0',
    'HttpOnly',
  ];

  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }

  res.setHeader('Set-Cookie', parts.join('; '));
}

export function extractRefreshCookie(req: Request): string | null {
  const cookieHeader = req.headers.cookie;
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(';')) {
    const [k, ...rest] = part.trim().split('=');
    if (k === 'ph_refresh') {
      return decodeURIComponent(rest.join('='));
    }
  }
  return null;
}

export function verifyCookieCsrf(req: Request): boolean {
  const customHeader = req.headers['x-requested-with'];
  if (customHeader === 'PowerHouseGYM') {
    return true;
  }
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] || req.headers.host || '') as string;
  if (origin && host) {
    try {
      const parsed = new URL(origin);
      return parsed.host === host;
    } catch {
      return false;
    }
  }
  return false;
}
