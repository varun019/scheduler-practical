import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { ApiError } from '../api/client';

// Fall back to a form error when no visible field matches.
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fieldNames: Path<T>[],
): string | null {
  if (!(error instanceof ApiError)) return 'Something went wrong. Try again.';
  const known = fieldNames.filter((name) => error.fields[name]);
  known.forEach((name, i) => setError(name, { message: error.fields[name] }, { shouldFocus: i === 0 }));
  return known.length > 0 ? null : error.message;
}
