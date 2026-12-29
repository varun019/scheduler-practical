import { Types } from 'mongoose';
import { MAX_DAYS_AHEAD } from '../../config/constants.js';
import { AppError } from '../../utils/app-error.js';
import { isDuplicateKeyError } from '../../utils/mongo.js';
import { addDays, todayIn, toInstant, toMinutes } from '../../utils/time.js';
import { getUser } from '../auth/auth.service.js';
import { AvailabilityModel } from './availability.model.js';
import type { CreateAvailabilityInput } from './availability.schema.js';

export interface SavedAvailability extends CreateAvailabilityInput {
  id: string;
}

function fieldError(field: string, message: string): AppError {
  return new AppError(422, 'VALIDATION_ERROR', message, { [field]: message });
}

export async function addAvailability(
  userId: string,
  input: CreateAvailabilityInput,
): Promise<SavedAvailability> {
  const { timezone } = await getUser(userId);
  const { date } = input;
  const today = todayIn(timezone);

  if (date < today) throw fieldError('date', 'Pick today or a later date');
  if (date > addDays(today, MAX_DAYS_AHEAD)) throw fieldError('date', 'Pick a date within the next year');

  const range = {
    _id: new Types.ObjectId(),
    startMinute: toMinutes(input.startTime),
    endMinute: toMinutes(input.endTime),
  };
  const startAt = toInstant(date, range.startMinute, timezone);
  if (startAt && startAt <= new Date()) throw fieldError('startTime', 'Pick a start time that is still ahead');

  await pushRange(userId, date, range);
  return { id: String(range._id), ...input };
}

// A duplicate key can mean overlap or concurrent first inserts. Retry once against the new document.
async function pushRange(
  userId: string,
  date: string,
  range: { _id: Types.ObjectId; startMinute: number; endMinute: number },
): Promise<void> {
  const overlapping = {
    $elemMatch: { startMinute: { $lt: range.endMinute }, endMinute: { $gt: range.startMinute } },
  };

  for (let attempt = 1; ; attempt++) {
    try {
      await AvailabilityModel.updateOne(
        { userId, date, ranges: { $not: overlapping } },
        { $push: { ranges: { $each: [range], $sort: { startMinute: 1 } } } },
        { upsert: true },
      );
      return;
    } catch (error) {
      if (!isDuplicateKeyError(error)) throw error;
      if (attempt === 2) {
        throw new AppError(
          409,
          'AVAILABILITY_OVERLAP',
          'This overlaps a time you already saved for this date. Pick a different time.',
        );
      }
    }
  }
}
