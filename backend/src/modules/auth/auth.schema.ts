import { z } from 'zod';
import { isValidTimezone } from '../../utils/time.js';

const email = z.string().trim().toLowerCase().max(254).pipe(z.email('Enter an email like name@example.com'));

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name').max(80, 'Use 80 characters or fewer'),
  email,
  password: z
    .string()
    .min(8, 'Use at least 8 characters')
    // bcrypt ignores everything after 72 bytes, so reject it instead of truncating silently.
    .refine((value) => Buffer.byteLength(value) <= 72, 'Use a shorter password'),
  timezone: z.string().refine(isValidTimezone, 'Unknown time zone'),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password').max(200),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
