import { cx } from '../lib/cx';
import { formatDate, formatMonth, monthGrid, monthOf, shiftMonth } from '../lib/time';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

interface CalendarProps {
  month: string;
  onMonthChange: (month: string) => void;
  selected: string | null;
  onSelect: (date: string) => void;
  min: string;
  max: string;
  /** When given, only these dates can be picked, and they are highlighted */
  openDates?: Set<string>;
  /** Dates that get a small marker under the number */
  markedDates?: Set<string>;
}

export function Calendar({
  month,
  onMonthChange,
  selected,
  onSelect,
  min,
  max,
  openDates,
  markedDates,
}: CalendarProps) {
  const { offset, dates } = monthGrid(month);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h2 aria-live="polite" className="text-xl font-bold tracking-[-0.01em]">
          {formatMonth(month)}
        </h2>
        <div className="flex gap-1">
          <MonthButton
            label="Previous month"
            path="M11 4 6 9l5 5"
            disabled={month <= monthOf(min)}
            onClick={() => onMonthChange(shiftMonth(month, -1))}
          />
          <MonthButton
            label="Next month"
            path="m7 4 5 5-5 5"
            disabled={month >= monthOf(max)}
            onClick={() => onMonthChange(shiftMonth(month, 1))}
          />
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((day) => (
          <div key={day} className="py-1.5 text-[13px] font-semibold text-muted">
            {day}
          </div>
        ))}
        {dates.map((date, i) => {
          const isOpen = openDates?.has(date);
          const isSelected = date === selected;
          const disabled = date < min || date > max || isOpen === false;
          const note = isOpen ? ', has open times' : markedDates?.has(date) ? ', saved' : '';
          return (
            <button
              key={date}
              type="button"
              disabled={disabled}
              aria-pressed={isSelected}
              aria-label={formatDate(date, true) + note}
              onClick={() => onSelect(date)}
              style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
              className={cx(
                'relative h-[46px] rounded-lg transition-colors',
                isSelected
                  ? 'bg-pine font-bold text-white'
                  : disabled
                    ? 'font-medium text-faint'
                    : isOpen
                      ? 'bg-mint font-bold hover:bg-[#b5d8c9]'
                      : 'font-medium hover:bg-ground',
              )}
            >
              {Number(date.slice(8))}
              {markedDates?.has(date) && (
                <span
                  aria-hidden="true"
                  className={cx(
                    'absolute bottom-1.5 left-1/2 h-1 w-4 -translate-x-1/2 rounded-sm',
                    isSelected ? 'bg-marigold' : 'bg-pine',
                  )}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function MonthButton(props: { label: string; path: string; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={props.label}
      disabled={props.disabled}
      onClick={props.onClick}
      className="grid size-11 place-items-center rounded-[10px] bg-ground transition-colors enabled:hover:bg-line disabled:opacity-40"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 18 18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={props.path} />
      </svg>
    </button>
  );
}
