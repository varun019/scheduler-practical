import { Router } from 'express';
import { currentUserId, requireAuth } from '../../middleware/auth.js';
import { createLink } from './link.service.js';

export const linkRoutes = Router().post('/', requireAuth, async (_req, res) => {
  res.status(201).json({ link: await createLink(currentUserId(res)) });
});
