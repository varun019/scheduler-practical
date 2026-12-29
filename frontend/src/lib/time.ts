// Dates and times use the host's local clock throughout the booking flow.
export const SLOT_MINUTES = 30;
export const MAX_DAYS_AHEAD = 365;
const DAY_MINUTES = 1440;

const pad = (n: number) => String(n).padStart(2, '0');

export function toMinutes(time: string): number {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export const toTime = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;

export function formatTime(time: string): string {
  const minutes = toMinutes(time);
  const hour = Math.floor(minutes / 60) % 24;
  return `${hour % 12 || 12}:${pad(minutes % 60)} ${hour < 12 ? 'AM' : 'PM'}`;
}

export const formatRange = (start: string, end: string) => `${formatTime(start)} to ${formatTime(end)}`;

export const slotEnd = (start: string) => toTime(toMinutes(start) + SLOT_MINUTES);

/** Start times from 00:00 to 23:30 */
export const startTimes = Array.from({ length: DAY_MINUTES / SLOT_MINUTES }, (_, i) => toTime(i * SLOT_MINUTES));

/** End times from 00:30 to 24:00 */
export const endTimes = startTimes.map(slotEnd);

const utc = (date: string) => new Date(`${date}T00:00:00Z`);

export function formatDate(date: string, withYear = false): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).formatToParts(utc(date));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('weekday')}, ${get('day')} ${get('month')}${withYear ? ` ${get('year')}` : ''}`;
}

export function addDays(date: string, days: number): string {
  const next = utc(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

export function nowIn(timezone: string): { date: string; time: string } {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return { date: `${get('year')}-${get('month')}-${get('day')}`, time: `${get('hour')}:${get('minute')}` };
}

export const browserTimezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

export const monthOf = (date: string) => date.slice(0, 7);

export function shiftMonth(month: string, by: number): string {
  const first = utc(`${month}-01`);
  first.setUTCMonth(first.getUTCMonth() + by);
  return first.toISOString().slice(0, 7);
}

export const formatMonth = (month: string) =>
  new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(utc(`${month}-01`));

export function monthGrid(month: string): { offset: number; dates: string[] } {
  const first = utc(`${month}-01`);
  const days = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  return {
    offset: (first.getUTCDay() + 6) % 7,
    dates: Array.from({ length: days }, (_, i) => `${month}-${pad(i + 1)}`),
  };
}
