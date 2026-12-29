import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { credentialsLimiter } from '../../middleware/rate-limit.js';
import * as controller from './auth.controller.js';

export const authRoutes = Router()
  .post('/register', credentialsLimiter, controller.register)
  .post('/login', credentialsLimiter, controller.login)
  .post('/logout', controller.logout)
  .get('/me', requireAuth, controller.me);
