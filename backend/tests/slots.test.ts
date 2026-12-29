import { describe, expect, it } from 'vitest';
import { buildSlots, withoutBooked } from '../src/utils/slots.js';

const IST = 'Asia/Kolkata';
const past = new Date('2020-01-01T00:00:00Z');
const times = (slots: { time: string }[]) => slots.map((s) => s.time);

describe('buildSlots', () => {
  it('splits a range into 30-minute slots', () => {
    const slots = buildSlots('2027-01-05', [{ startMinute: 600, endMinute: 690 }], IST, past);
    expect(times(slots)).toEqual(['10:00', '10:30', '11:00']);
    expect(slots[0]!.startAt.toISOString()).toBe('2027-01-05T04:30:00.000Z');
    expect(slots[2]!.endAt.toISOString()).toBe('2027-01-05T06:00:00.000Z');
  });

  it('leaves out slots that have started', () => {
    const now = new Date('2027-01-05T10:30:00+05:30');
    const slots = buildSlots('2027-01-05', [{ startMinute: 600, endMinute: 690 }], IST, now);
    expect(times(slots)).toEqual(['11:00']);
  });

  it('allows a range that runs to midnight', () => {
    const slots = buildSlots('2027-01-05', [{ startMinute: 1380, endMinute: 1440 }], IST, past);
    expect(times(slots)).toEqual(['23:00', '23:30']);
  });

  it('skips the missing hour when clocks move forward', () => {
    const slots = buildSlots('2027-03-14', [{ startMinute: 60, endMinute: 240 }], 'America/New_York', past);
    expect(times(slots)).toEqual(['01:00', '01:30', '03:00', '03:30']);
  });
});

describe('withoutBooked', () => {
  it('removes booked starts only', () => {
    const slots = buildSlots('2027-01-05', [{ startMinute: 600, endMinute: 690 }], IST, past);
    const booked = new Set([slots[1]!.startAt.getTime()]);
    expect(times(withoutBooked(slots, booked))).toEqual(['10:00', '11:00']);
  });
});
