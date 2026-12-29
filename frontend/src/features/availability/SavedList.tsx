import type { Availability } from '../../api/scheduling';
import { Card } from '../../components/ui/Card';
import { formatDate, formatRange, toMinutes } from '../../lib/time';

const percentOfDay = (minutes: number) => `${(minutes / 1440) * 100}%`;

function groupByDate(items: Availability[]): [string, Availability[]][] {
  const groups = new Map<string, Availability[]>();
  for (const item of items) groups.set(item.date, [...(groups.get(item.date) ?? []), item]);
  return [...groups]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, list]) => [date, list.sort((a, b) => a.startTime.localeCompare(b.startTime))]);
}

export function SavedList({ items }: { items: Availability[] }) {
  return (
    <Card className="p-6">
      <h2 className="text-[22px] font-bold tracking-[-0.01em]">Saved just now</h2>
      <p className="mt-1 text-muted">This list clears when you refresh. Your saved times stay open for booking.</p>

      {items.length === 0 ? (
        <div className="mt-5 rounded-[10px] bg-ground px-6 py-9">
          <div aria-hidden="true" className="mb-5 h-[18px] rounded bg-line" />
          <p className="text-lg font-bold">Nothing saved yet</p>
          <p className="text-muted">Pick a date, set a start and end time, then save. It will show up here.</p>
        </div>
      ) : (
        <>
          <div
            aria-hidden="true"
            className="mt-5 flex justify-between border-b border-line pb-2 text-[13px] font-medium text-muted"
          >
            <span>12 AM</span>
            <span>6 AM</span>
            <span>Noon</span>
            <span>6 PM</span>
            <span>12 AM</span>
          </div>
          <ul>
            {groupByDate(items).map(([date, ranges]) => (
              <li key={date} className="border-b border-line/60 py-4 last:border-0 last:pb-0">
                <div className="mb-2.5 flex flex-wrap justify-between gap-x-4">
                  <span className="font-bold">{formatDate(date)}</span>
                  <span className="flex flex-wrap gap-x-3 font-medium">
                    {ranges.map((r) => (
                      <span key={r.id} className="whitespace-nowrap">
                        {formatRange(r.startTime, r.endTime)}
                      </span>
                    ))}
                  </span>
                </div>
                <div aria-hidden="true" className="relative h-[18px] overflow-hidden rounded bg-line/60">
                  {ranges.map((r) => (
                    <span
                      key={r.id}
                      className="absolute inset-y-0 rounded-[3px] bg-pine"
                      style={{
                        left: percentOfDay(toMinutes(r.startTime)),
                        width: percentOfDay(toMinutes(r.endTime) - toMinutes(r.startTime)),
                      }}
                    />
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}
