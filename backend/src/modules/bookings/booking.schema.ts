import { z } from 'zod';
import { dateSchema } from '../availability/availability.schema.js';

export const slotsQuerySchema = z.object({ date: dateSchema });

export const createBookingSchema = z.object({
  date: dateSchema,
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Pick a time'),
  name: z.string().trim().min(1, 'Enter your name').max(80, 'Use 80 characters or fewer'),
  email: z.string().trim().toLowerCase().max(254).pipe(z.email('Enter an email like name@example.com')),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
