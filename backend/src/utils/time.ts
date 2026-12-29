import { DateTime, IANAZone } from 'luxon';

/** "10:30" -> 630. "24:00" is allowed and means midnight at the end of the day. */
export function toMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours! * 60 + minutes!;
}

export function toTime(minutes: number): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
}

export const isValidTimezone = (zone: string) => IANAZone.isValidZone(zone);

export const isRealDate = (date: string) => DateTime.fromISO(date, { zone: 'utc' }).isValid;

export const todayIn = (timezone: string, now = new Date()) =>
  DateTime.fromJSDate(now, { zone: timezone }).toISODate()!;

export const addDays = (date: string, days: number) =>
  DateTime.fromISO(date, { zone: 'utc' }).plus({ days }).toISODate()!;

/**
 * Turns a wall-clock time in a timezone into an instant.
 * Returns null for a time that does not exist, such as the hour skipped by daylight saving.
 */
export function toInstant(date: string, minutes: number, timezone: string): Date | null {
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  const local = DateTime.fromISO(date, { zone: timezone }).set({ hour, minute });
  if (!local.isValid || local.hour !== hour || local.minute !== minute) return null;
  return local.toJSDate();
}
