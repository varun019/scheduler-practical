import type { Types } from 'mongoose';
import { MAX_DAYS_AHEAD, SLOT_MINUTES } from '../../config/constants.js';
import { AppError } from '../../utils/app-error.js';
import { isDuplicateKeyError } from '../../utils/mongo.js';
import { buildSlots, type Slot, withoutBooked } from '../../utils/slots.js';
import { addDays, todayIn } from '../../utils/time.js';
import { AvailabilityModel } from '../availability/availability.model.js';
import { type ResolvedLink, resolveLink } from '../links/link.service.js';
import { BookingModel } from './booking.model.js';
import type { CreateBookingInput } from './booking.schema.js';

const slotTaken = () =>
  new AppError(409, 'SLOT_TAKEN', 'Someone just booked this time. Pick another one.');

async function bookedStarts(linkId: Types.ObjectId, from: Date, to?: Date): Promise<Set<number>> {
  const bookings = await BookingModel.find({
    linkId,
    startAt: { $gte: from, ...(to && { $lte: to }) },
  })
    .select({ startAt: 1, _id: 0 })
    .lean();
  return new Set(bookings.map((b) => b.startAt.getTime()));
}

async function openSlots(link: ResolvedLink, date: string): Promise<Slot[]> {
  const day = await AvailabilityModel.findOne({ userId: link.hostId, date }).lean();
  return day ? buildSlots(date, day.ranges, link.timezone) : [];
}

export async function getBookingPage(slug: string) {
  const link = await resolveLink(slug);
  const now = new Date();
  const today = todayIn(link.timezone, now);

  const [days, booked] = await Promise.all([
    AvailabilityModel.find({
      userId: link.hostId,
      date: { $gte: today, $lte: addDays(today, MAX_DAYS_AHEAD) },
    })
      .sort({ date: 1 })
      .lean(),
    bookedStarts(link.linkId, now),
  ]);

  const dates = days
    .filter((day) => withoutBooked(buildSlots(day.date, day.ranges, link.timezone, now), booked).length > 0)
    .map((day) => day.date);

  return { hostName: link.hostName, timezone: link.timezone, slotMinutes: SLOT_MINUTES, dates };
}

export async function getFreeSlots(slug: string, date: string): Promise<{ time: string }[]> {
  const link = await resolveLink(slug);
  const slots = await openSlots(link, date);
  const first = slots.at(0);
  const last = slots.at(-1);
  if (!first || !last) return [];

  const booked = await bookedStarts(link.linkId, first.startAt, last.startAt);
  return withoutBooked(slots, booked).map(({ time }) => ({ time }));
}

export async function createBooking(slug: string, input: CreateBookingInput) {
  const link = await resolveLink(slug);
  const slot = (await openSlots(link, input.date)).find((s) => s.time === input.time);
  if (!slot) {
    throw new AppError(422, 'SLOT_UNAVAILABLE', 'This time is not open for booking. Pick another one.');
  }

  try {
    await BookingModel.create({
      linkId: link.linkId,
      startAt: slot.startAt,
      endAt: slot.endAt,
      visitorName: input.name,
      visitorEmail: input.email,
    });
  } catch (error) {
    throw isDuplicateKeyError(error) ? slotTaken() : error;
  }

  return { date: input.date, time: input.time, name: input.name, email: input.email };
}
