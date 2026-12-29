import { useEffect, useRef } from 'react';
import type { Booking } from '../../api/scheduling';
import { Button } from '../../components/ui/Button';
import { formatDate, formatRange, slotEnd } from '../../lib/time';

interface Props {
  booking: Booking;
  hostName: string;
  onBookAnother: () => void;
}

export function BookingConfirmed({ booking, hostName, onBookAnother }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  const details = [
    ['Name', booking.name],
    ['Email', booking.email],
  ];

  return (
    <section className="mx-auto mt-10 max-w-[560px] overflow-hidden rounded-2xl border border-line bg-white">
      <div className="bg-marigold p-8">
        <h1 ref={heading} tabIndex={-1} className="mb-5 text-[22px] leading-tight font-bold break-words outline-none focus-visible:shadow-none">
          You're booked with {hostName}
        </h1>
        <p className="text-[clamp(34px,8vw,44px)] leading-[1.05] font-extrabold tracking-[-0.035em]">
          {formatRange(booking.time, slotEnd(booking.time))}
        </p>
        <p className="mt-2 text-xl font-semibold">{formatDate(booking.date, true)}</p>
      </div>
      <div className="p-8 pt-7">
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2">
          {details.map(([term, value]) => (
            <div key={term} className="contents">
              <dt className="text-muted">{term}</dt>
              <dd className="font-semibold break-words">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="my-5 text-muted">Note the time down. We don't send a confirmation email.</p>
        <Button variant="outline" onClick={onBookAnother}>
          Book another time
        </Button>
      </div>
    </section>
  );
}
