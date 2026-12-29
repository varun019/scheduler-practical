import { z } from 'zod';
import { SLOT_MINUTES } from '../../config/constants.js';
import { isRealDate, toMinutes } from '../../utils/time.js';

export const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use the format YYYY-MM-DD')
  .refine(isRealDate, 'This date does not exist');

const startTime = z.string().regex(/^([01]\d|2[0-3]):(00|30)$/, 'Pick a time on the hour or half hour');
const endTime = z.string().regex(/^(([01]\d|2[0-3]):(00|30)|24:00)$/, 'Pick a time on the hour or half hour');

export const createAvailabilitySchema = z
  .object({ date: dateSchema, startTime, endTime })
  .refine((v) => toMinutes(v.endTime) - toMinutes(v.startTime) >= SLOT_MINUTES, {
    path: ['endTime'],
    message: 'End time must be after the start time',
  });

export type CreateAvailabilityInput = z.infer<typeof createAvailabilitySchema>;
