import type { ErrorRequestHandler, RequestHandler } from 'express';
import { AppError, notFound } from '../utils/app-error.js';

export const apiNotFound: RequestHandler = () => {
  throw notFound('This endpoint does not exist.');
};

/** body-parser errors carry a 4xx status and `expose: true`. */
function isClientError(error: unknown): error is { status: number } {
  return (
    error instanceof Error &&
    'expose' in error &&
    error.expose === true &&
    'status' in error &&
    typeof error.status === 'number'
  );
}

// Express recognises an error handler by its four arguments.
export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof AppError) {
    const { status, code, message, fields } = error;
    res.status(status).json({ error: { code, message, ...(fields && { fields }) } });
    return;
  }
  if (isClientError(error)) {
    res.status(error.status).json({
      error: { code: 'BAD_REQUEST', message: 'The request could not be read.' },
    });
    return;
  }
  console.error(error);
  res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'Something went wrong on our side. Try again.' },
  });
};
