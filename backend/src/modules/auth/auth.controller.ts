import type { Request, Response } from 'express';
import { SESSION_COOKIE } from '../../config/constants.js';
import { currentUserId } from '../../middleware/auth.js';
import { parse } from '../../middleware/validate.js';
import { loginSchema, registerSchema } from './auth.schema.js';
import * as authService from './auth.service.js';
import { sessionCookieOptions, sessionMaxAge, signSession } from './session.js';

function startSession(res: Response, userId: string): void {
  res.cookie(SESSION_COOKIE, signSession(userId), { ...sessionCookieOptions, maxAge: sessionMaxAge });
}

export async function register(req: Request, res: Response): Promise<void> {
  const user = await authService.register(parse(registerSchema, req.body));
  res.status(201).json({ user });
}

export async function login(req: Request, res: Response): Promise<void> {
  const user = await authService.login(parse(loginSchema, req.body));
  startSession(res, user.id);
  res.json({ user });
}

export function logout(_req: Request, res: Response): void {
  res.clearCookie(SESSION_COOKIE, sessionCookieOptions);
  res.status(204).end();
}

export async function me(_req: Request, res: Response): Promise<void> {
  res.json({ user: await authService.getUser(currentUserId(res)) });
}
