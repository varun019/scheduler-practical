import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import morgan from 'morgan';
import { isProduction, isTest } from './config/env.js';
import { apiNotFound, errorHandler } from './middleware/error.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { availabilityRoutes } from './modules/availability/availability.routes.js';
import { publicBookingRoutes } from './modules/bookings/booking.routes.js';
import { linkRoutes } from './modules/links/link.routes.js';
import { webRoutes } from './web.js';

export function createApp() {
  const app = express();

  // One proxy in front (Render and similar), so rate limits see the visitor's address.
  if (isProduction) app.set('trust proxy', 1);

  app.use(helmet({ contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } } }));
  if (!isTest) app.use(morgan(isProduction ? 'combined' : 'dev'));
  app.use(express.json({ limit: '10kb' }));
  app.use(cookieParser());

  app.get('/api/health', (_req, res) => {
    const ready = mongoose.connection.readyState === mongoose.ConnectionStates.connected;
    res.status(ready ? 200 : 503).json({ status: ready ? 'ok' : 'database unavailable' });
  });
  app.use('/api/auth', authRoutes);
  app.use('/api/availability', availabilityRoutes);
  app.use('/api/links', linkRoutes);
  app.use('/api/public/links', publicBookingRoutes);
  app.use('/api', apiNotFound);

  if (isProduction) app.use(webRoutes());
  app.use(errorHandler);

  return app;
}
