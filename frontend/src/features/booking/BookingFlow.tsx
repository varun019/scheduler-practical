import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ApiError } from '../../api/client';
import { type Booking, type BookingPageInfo, createBooking } from '../../api/scheduling';
import { Calendar } from '../../components/Calendar';
import { toast } from '../../components/Toast';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { TextField } from '../../components/ui/Field';
import { applyServerErrors } from '../../lib/form-errors';
import {
  addDays,
  formatDate,
  formatRange,
  formatTime,
  MAX_DAYS_AHEAD,
  monthOf,
  nowIn,
  slotEnd,
} from '../../lib/time';
import { BookingConfirmed } from './BookingConfirmed';
import { bookingKey, useSlots } from './queries';
import { SlotPicker, SlotPickerSkeleton } from './SlotPicker';

const visitorSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name').max(80, 'Use 80 characters or fewer'),
  email: z.string().trim().max(254).pipe(z.email('Enter an email like name@example.com')),
});
type Visitor = z.infer<typeof visitorSchema>;

export function BookingFlow({ slug, page }: { slug: string; page: BookingPageInfo }) {
  const queryClient = useQueryClient();
  const today = nowIn(page.timezone).date;
  const [month, setMonth] = useState(() => monthOf(page.dates[0] ?? today));
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [problem, setProblem] = useState<ReactNode>(null);
  const review = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<Booking | null>(null);
  const [confirmed, setConfirmed] = useState<Booking | null>(null);

  const slots = useSlots(slug, date);
  const book = useMutation({ mutationFn: (booking: Booking) => createBooking(slug, booking) });
  const { register, handleSubmit, setError, formState } = useForm<Visitor>({
    resolver: zodResolver(visitorSchema),
    defaultValues: { name: '', email: '' },
  });
  const { errors } = formState;

  const refresh = () => queryClient.invalidateQueries({ queryKey: bookingKey(slug) });

  // Refetching can invalidate the selected slot.
  const selectedTime = time && slots.data?.includes(time) ? time : null;

  const submit = handleSubmit((visitor) => {
    if (!date || !selectedTime) return;
    setProblem(null);
    setDraft({ date, time: selectedTime, ...visitor });
  });

  useEffect(() => {
    if (draft) review.current?.showModal();
  }, [draft]);

  async function confirmBooking() {
    if (!draft || book.isPending) return;
    try {
      setConfirmed(await book.mutateAsync(draft));
      toast('Booking confirmed.');
      setTime(null);
      void refresh();
    } catch (error) {
      if (error instanceof ApiError && (error.code === 'SLOT_TAKEN' || error.code === 'SLOT_UNAVAILABLE')) {
        const reason =
          error.code === 'SLOT_TAKEN'
            ? `Someone just booked ${formatTime(draft.time)}.`
            : `${formatTime(draft.time)} is no longer open.`;
        setProblem(
          <>
            <strong>{reason}</strong> Pick another time. Your name and email are still filled in.
          </>,
        );
        setTime(null);
        void refresh();
      } else {
        setProblem(applyServerErrors(error, setError, ['name', 'email']));
      }
    } finally {
      review.current?.close();
    }
  }

  if (confirmed) {
    return (
      <BookingConfirmed
        booking={confirmed}
        hostName={page.hostName}
        onBookAnother={() => {
          setConfirmed(null);
          void refresh();
        }}
      />
    );
  }

  return (
    <>
      <dialog
        ref={review}
        aria-labelledby="review-title"
        onCancel={(event) => { if (book.isPending) event.preventDefault(); }}
        onClose={() => setDraft(null)}
        className="m-auto w-[min(440px,92vw)] rounded-2xl bg-white p-6 text-ink shadow-xl backdrop:bg-black/40"
      >
        <h2 id="review-title" className="text-2xl font-bold">Confirm your booking</h2>
        {draft && (
          <>
            <div className="my-5 rounded-xl bg-ground p-4">
              <p className="break-words">Meeting with <strong>{page.hostName}</strong></p>
              <p className="mt-3 font-semibold">{formatDate(draft.date, true)}</p>
              <p className="text-xl font-bold text-pine">{formatRange(draft.time, slotEnd(draft.time))}</p>
            </div>
            <p className="break-words font-semibold">{draft.name}</p>
            <p className="break-all text-muted">{draft.email}</p>
          </>
        )}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Button variant="outline" disabled={book.isPending} onClick={() => review.current?.close()}>Cancel</Button>
          <Button loading={book.isPending} onClick={confirmBooking}>Confirm booking</Button>
        </div>
      </dialog>
      <h1 className="text-4xl leading-[1.15] font-extrabold tracking-[-0.03em] break-words">
        Book {page.slotMinutes} minutes with {page.hostName}
      </h1>

      <div className="mt-6 grid items-start gap-6 md:grid-cols-[minmax(0,330px)_minmax(0,1fr)]">
        <Card className="p-5">
          <Calendar
            month={month}
            onMonthChange={setMonth}
            selected={date}
            onSelect={(next) => {
              setDate(next);
              setTime(null);
              setProblem(null);
            }}
            min={today}
            max={addDays(today, MAX_DAYS_AHEAD)}
            openDates={new Set(page.dates)}
          />
          <p className="mt-3.5 flex items-center gap-2 text-sm text-muted">
            <span aria-hidden="true" className="size-4 rounded bg-mint" />
            Has open times
          </p>
        </Card>

        <Card className="p-6">
          <h2 className="text-[22px] font-bold tracking-[-0.01em]">
            {date ? formatDate(date) : page.dates.length > 0 ? 'Pick a date' : 'No open times right now'}
          </h2>

          {!date && (
            <p className="mt-2 text-muted">
              {page.dates.length > 0
                ? 'Green dates have open times. Pick one to see them.'
                : `Ask ${page.hostName} to add more, then open this link again.`}
            </p>
          )}

          <div className="mt-4 flex flex-col gap-4 empty:hidden">
            {problem && <Alert>{problem}</Alert>}
            {date && slots.isPending && <SlotPickerSkeleton />}
            {slots.isError && (
              <>
                <Alert>{slots.error.message}</Alert>
                <Button variant="outline" onClick={() => slots.refetch()} className="self-start">
                  Try again
                </Button>
              </>
            )}
            {slots.data?.length === 0 && (
              <p className="text-muted">Every time on this date is booked. Pick another date.</p>
            )}
            {slots.data && slots.data.length > 0 && (
              <SlotPicker
                slots={slots.data}
                selected={selectedTime}
                onSelect={(next) => {
                  setTime(next);
                  setProblem(null);
                }}
              />
            )}
          </div>

          {selectedTime && (
            <form onSubmit={submit} noValidate className="mt-6 flex flex-col gap-4 border-t border-line pt-5">
              <p className="text-lg font-bold">{formatRange(selectedTime, slotEnd(selectedTime))}</p>
              <div className="grid items-start gap-4 sm:grid-cols-2">
                <TextField
                  label="Your name"
                  placeholder="Enter your full name"
                  autoComplete="name"
                  error={errors.name?.message}
                  {...register('name')}
                />
                <TextField
                  label="Email"
                  placeholder="you@example.com"
                  type="email"
                  autoComplete="email"
                  error={errors.email?.message}
                  {...register('email')}
                />
              </div>
              <Button type="submit" loading={book.isPending}>
                Book {formatTime(selectedTime)}
              </Button>
            </form>
          )}
        </Card>
      </div>
    </>
  );
}
