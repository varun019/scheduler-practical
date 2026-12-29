import type { NextFunction, Request, Response } from 'express';
import { SESSION_COOKIE } from '../config/constants.js';
import { verifySession } from '../modules/auth/session.js';
import { AppError } from '../utils/app-error.js';

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const userId = verifySession(req.cookies?.[SESSION_COOKIE]);
  if (!userId) throw new AppError(401, 'UNAUTHENTICATED', 'Log in to continue.');
  res.locals.userId = userId;
  next();
}

export const currentUserId = (res: Response) => res.locals.userId as string;
