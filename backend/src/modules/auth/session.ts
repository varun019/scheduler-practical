import type { CookieOptions } from 'express';
import jwt from 'jsonwebtoken';
import { SESSION_DAYS } from '../../config/constants.js';
import { env, isProduction } from '../../config/env.js';

export const sessionCookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: isProduction,
  path: '/',
};

export const sessionMaxAge = SESSION_DAYS * 24 * 60 * 60 * 1000;

export function signSession(userId: string): string {
  return jwt.sign({}, env.JWT_SECRET, {
    subject: userId,
    expiresIn: `${SESSION_DAYS}d`,
    algorithm: 'HS256',
  });
}

export function verifySession(token: unknown): string | null {
  if (typeof token !== 'string') return null;
  try {
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
    return typeof payload === 'object' && payload.sub ? payload.sub : null;
  } catch {
    return null;
  }
}
