import { SLOT_MINUTES } from '../config/constants.js';
import { toInstant, toTime } from './time.js';

export interface TimeRange {
  startMinute: number;
  endMinute: number;
}

export interface Slot {
  /** Wall-clock start in the host's timezone, "HH:mm" */
  time: string;
  startAt: Date;
  endAt: Date;
}

export function buildSlots(
  date: string,
  ranges: TimeRange[],
  timezone: string,
  now = new Date(),
): Slot[] {
  const slots: Slot[] = [];

  for (const range of ranges) {
    for (let m = range.startMinute; m + SLOT_MINUTES <= range.endMinute; m += SLOT_MINUTES) {
      const startAt = toInstant(date, m, timezone);
      if (!startAt || startAt <= now) continue;
      slots.push({
        time: toTime(m),
        startAt,
        endAt: new Date(startAt.getTime() + SLOT_MINUTES * 60_000),
      });
    }
  }

  return slots.sort((a, b) => a.startAt.getTime() - b.startAt.getTime());
}

export function withoutBooked(slots: Slot[], bookedStarts: Set<number>): Slot[] {
  return slots.filter((slot) => !bookedStarts.has(slot.startAt.getTime()));
}
