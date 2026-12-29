import { rateLimit } from 'express-rate-limit';
import { isTest } from '../config/env.js';

const limiter = (limit: number, windowMinutes: number) =>
  rateLimit({
    windowMs: windowMinutes * 60_000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: () => isTest,
    message: {
      error: { code: 'RATE_LIMITED', message: 'Too many attempts. Wait a few minutes and try again.' },
    },
  });

export const credentialsLimiter = limiter(30, 15);
export const bookingLimiter = limiter(30, 10);
