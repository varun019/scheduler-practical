import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { type Availability, saveAvailability } from '../../api/scheduling';
import { Calendar } from '../../components/Calendar';
import { toast } from '../../components/Toast';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { SelectField } from '../../components/ui/Field';
import { applyServerErrors } from '../../lib/form-errors';
import {
  addDays,
  endTimes,
  formatDate,
  formatTime,
  MAX_DAYS_AHEAD,
  monthOf,
  nowIn,
  slotEnd,
  SLOT_MINUTES,
  startTimes,
  toMinutes,
} from '../../lib/time';

const buildSchema = (timezone: string) =>
  z
    .object({
      date: z.string().min(1, 'Pick a date'),
      startTime: z.string(),
      endTime: z.string(),
    })
    .superRefine((value, ctx) => {
      if (toMinutes(value.endTime) - toMinutes(value.startTime) < SLOT_MINUTES) {
        ctx.addIssue({ code: 'custom', path: ['endTime'], message: 'End time must be after the start time' });
      }
      const now = nowIn(timezone);
      if (value.date < now.date) {
        ctx.addIssue({ code: 'custom', path: ['date'], message: 'Pick today or a later date' });
      } else if (value.date === now.date && value.startTime <= now.time) {
        ctx.addIssue({ code: 'custom', path: ['startTime'], message: 'Pick a start time that is still ahead' });
      }
    });

type FormValues = z.infer<ReturnType<typeof buildSchema>>;

interface Props {
  timezone: string;
  savedDates: Set<string>;
  onSaved: (saved: Availability) => void;
}

export function AvailabilityForm({ timezone, savedDates, onSaved }: Props) {
  const [schema] = useState(() => buildSchema(timezone));
  const [now, setNow] = useState(() => nowIn(timezone));
  useEffect(() => {
    const update = () => setNow(nowIn(timezone));
    const timer = window.setInterval(update, 10000);
    window.addEventListener('focus', update);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', update);
    };
  }, [timezone]);
  const today = now.date;
  const [month, setMonth] = useState(() => monthOf(addDays(today, 1)));
  const [formError, setFormError] = useState<string | null>(null);
  const save = useMutation({ mutationFn: saveAvailability });

  const { handleSubmit, setValue, setError, clearErrors, control, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { date: addDays(today, 1), startTime: '10:00', endTime: '13:00' },
  });
  const { errors } = formState;
  const { date = '', startTime = '', endTime = '' } = useWatch({ control });
  const isPast = (time: string) => date < today || (date === today && time <= now.time);
  const noTimes = isPast('23:30');
  const expired = isPast(startTime);
  const slots = Math.max(0, (toMinutes(endTime) - toMinutes(startTime)) / SLOT_MINUTES);

  function resetFeedback() {
    clearErrors();
    setFormError(null);
    if (!save.isPending) save.reset();
  }

  function changeStart(next: string) {
    setValue('startTime', next);
    if (endTime <= next) setValue('endTime', slotEnd(next));
    resetFeedback();
  }

  const submit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      onSaved(await save.mutateAsync(values));
      toast('Availability saved.');
    } catch (error) {
      setFormError(applyServerErrors(error, setError, ['date', 'startTime', 'endTime']));
    }
  });

  return (
    <Card className="p-5">
      <Calendar
        month={month}
        onMonthChange={setMonth}
        selected={date}
        onSelect={(next) => {
          setValue('date', next);
          if (next === today && startTime <= now.time) {
            const first = startTimes.find((time) => time > now.time);
            if (first) changeStart(first);
          }
          resetFeedback();
        }}
        min={today}
        max={addDays(today, MAX_DAYS_AHEAD)}
        markedDates={savedDates}
      />

      <form onSubmit={submit} noValidate className="mt-4 flex flex-col gap-3.5 border-t border-line pt-4">
        <div>
          <p className="text-lg font-bold">{formatDate(date)}</p>
          {errors.date && <p className="text-sm font-medium text-danger">{errors.date.message}</p>}
        </div>

        <div className="grid grid-cols-2 items-start gap-3">
          <SelectField
            label="Start time"
            error={errors.startTime?.message}
            name="startTime"
            value={noTimes ? '' : startTime}
            disabled={noTimes || save.isPending}
            onChange={(event) => changeStart(event.target.value)}
          >
            {noTimes && <option value="">Unavailable</option>}
            {startTimes.map((time) => (
              <option key={time} value={time} disabled={isPast(time)}>
                {formatTime(time)}
              </option>
            ))}
          </SelectField>
          <SelectField
            label="End time"
            error={errors.endTime?.message}
            name="endTime"
            value={expired ? '' : endTime}
            disabled={expired || save.isPending}
            onChange={(event) => {
              setValue('endTime', event.target.value);
              resetFeedback();
            }}
          >
            {expired && <option value="">Unavailable</option>}
            {endTimes.filter((time) => time > startTime).map((time) => (
              <option key={time} value={time}>
                {time === '24:00' ? 'Midnight' : formatTime(time)}
              </option>
            ))}
          </SelectField>
        </div>

        {formError && <Alert>{formError}</Alert>}
        <p role="status" className="text-[15px] font-medium text-muted">
          {noTimes
            ? 'No times left on this date. Pick a later date.'
            : expired
              ? 'Choose a later start time.'
              : `Opens ${slots} ${slots === 1 ? 'slot' : 'slots'} for booking`}
        </p>

        <Button type="submit" disabled={expired} loading={save.isPending}>
          Save availability
        </Button>
      </form>
    </Card>
  );
}
