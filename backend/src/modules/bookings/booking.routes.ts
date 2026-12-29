import { Router } from 'express';
import { bookingLimiter } from '../../middleware/rate-limit.js';
import { parse } from '../../middleware/validate.js';
import { createBookingSchema, slotsQuerySchema } from './booking.schema.js';
import * as bookingService from './booking.service.js';

export const publicBookingRoutes = Router()
  .get('/:slug', async (req, res) => {
    res.json(await bookingService.getBookingPage(req.params.slug));
  })
  .get('/:slug/slots', async (req, res) => {
    const { date } = parse(slotsQuerySchema, req.query);
    res.json({ date, slots: await bookingService.getFreeSlots(req.params.slug, date) });
  })
  .post<{ slug: string }>('/:slug/bookings', bookingLimiter, async (req, res) => {
    const input = parse(createBookingSchema, req.body);
    res.status(201).json({ booking: await bookingService.createBooking(req.params.slug, input) });
  });
