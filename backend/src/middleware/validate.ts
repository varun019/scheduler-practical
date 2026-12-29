import type { ZodType } from 'zod';
import { AppError, type FieldErrors } from '../utils/app-error.js';

export function parse<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (result.success) return result.data;

  const fields: FieldErrors = {};
  for (const issue of result.error.issues) {
    fields[issue.path.join('.') || 'form'] ??= issue.message;
  }
  throw new AppError(422, 'VALIDATION_ERROR', 'Check the highlighted fields.', fields);
}
