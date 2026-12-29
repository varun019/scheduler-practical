import { Router } from 'express';
import { currentUserId, requireAuth } from '../../middleware/auth.js';
import { parse } from '../../middleware/validate.js';
import { createAvailabilitySchema } from './availability.schema.js';
import { addAvailability } from './availability.service.js';

export const availabilityRoutes = Router().post('/', requireAuth, async (req, res) => {
  const input = parse(createAvailabilitySchema, req.body);
  res.status(201).json({ availability: await addAvailability(currentUserId(res), input) });
});
