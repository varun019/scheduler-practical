import { useQuery } from '@tanstack/react-query';
import { getBookingPage, getSlots } from '../../api/scheduling';

export const bookingKey = (slug: string) => ['booking', slug];

export const useBookingPage = (slug: string) =>
  useQuery({ queryKey: [...bookingKey(slug), 'page'], queryFn: () => getBookingPage(slug) });

export const useSlots = (slug: string, date: string | null) =>
  useQuery({
    queryKey: [...bookingKey(slug), 'slots', date],
    queryFn: () => getSlots(slug, date!),
    enabled: date !== null,
  });
