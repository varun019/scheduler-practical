import { cx } from '../../lib/cx';
import { formatTime } from '../../lib/time';

const grid = 'grid grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-2.5';

export function SlotPicker(props: { slots: string[]; selected: string | null; onSelect: (time: string) => void }) {
  return (
    <div role="group" aria-label="Open times" className={grid}>
      {props.slots.map((time) => {
        const isSelected = time === props.selected;
        return (
          <button
            key={time}
            type="button"
            aria-pressed={isSelected}
            onClick={() => props.onSelect(time)}
            className={cx(
              'h-[46px] rounded-full border-[1.5px] whitespace-nowrap transition-colors',
              isSelected
                ? 'border-marigold bg-marigold font-bold'
                : 'border-field bg-white font-semibold hover:border-pine hover:bg-ground',
            )}
          >
            {formatTime(time)}
          </button>
        );
      })}
    </div>
  );
}

export function SlotPickerSkeleton() {
  return (
    <div role="status" className={grid}>
      <span className="sr-only">Loading times</span>
      {Array.from({ length: 10 }, (_, i) => (
        <span key={i} className="h-[46px] animate-pulse rounded-full bg-line/70 motion-reduce:animate-none" />
      ))}
    </div>
  );
}
