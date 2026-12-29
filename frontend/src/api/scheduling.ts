import { api } from './client';

export interface AvailabilityInput {
  date: string;
  startTime: string;
  endTime: string;
}

export interface Availability extends AvailabilityInput {
  id: string;
}

export const saveAvailability = async (body: AvailabilityInput) =>
  (await api<{ availability: Availability }>('/availability', { method: 'POST', body })).availability;

export const generateLink = async () => (await api<{ link: { slug: string } }>('/links', { method: 'POST' })).link;

export interface BookingPageInfo {
  hostName: string;
  timezone: string;
  slotMinutes: number;
  dates: string[];
}

export interface Booking {
  date: string;
  time: string;
  name: string;
  email: string;
}

const linkPath = (slug: string) => `/public/links/${encodeURIComponent(slug)}`;

export const getBookingPage = (slug: string) => api<BookingPageInfo>(linkPath(slug));

export const getSlots = async (slug: string, date: string) =>
  (await api<{ slots: { time: string }[] }>(`${linkPath(slug)}/slots?date=${date}`)).slots.map((s) => s.time);

export const createBooking = async (slug: string, body: Booking) =>
  (await api<{ booking: Booking }>(`${linkPath(slug)}/bookings`, { method: 'POST', body })).booking;
