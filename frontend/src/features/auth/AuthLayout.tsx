import type { ReactNode } from 'react';
import { Logo } from '../../components/Logo';

/** Sample week for the side panel: open hours, with one booked slot each. Percent of the day. */
const WEEK = [
  { day: 'Mon', from: 12, to: 46, booked: 20 },
  { day: 'Tue', from: 40, to: 82, booked: 58 },
  { day: 'Wed', from: 6, to: 30, booked: 14 },
  { day: 'Thu', from: 28, to: 84, booked: 36 },
  { day: 'Fri', from: 52, to: 84, booked: 68 },
];

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr] bg-white md:grid-cols-2 md:grid-rows-1">
      <div className="flex flex-col bg-pine px-7 py-5 text-white md:py-10">
        <Logo onDark />
        <div className="mx-auto hidden w-full max-w-[480px] flex-1 flex-col justify-center md:flex">
          <p className="mb-8 text-[clamp(28px,3.1vw,40px)] leading-[1.12] font-extrabold tracking-[-0.035em]">
            Share your open hours.
            <br />
            Let people pick one.
          </p>
          <div aria-hidden="true" className="flex flex-col gap-2.5">
            {WEEK.map(({ day, from, to, booked }) => (
              <div key={day} className="flex items-center gap-3.5">
                <span className="w-9 font-semibold text-mint">{day}</span>
                <div className="relative h-[30px] flex-1 overflow-hidden rounded-md bg-pine-deep">
                  <span className="absolute inset-y-0 rounded-[5px] bg-mint" style={{ left: `${from}%`, width: `${to - from}%` }} />
                  <span className="absolute inset-y-0 w-[8%] rounded-[5px] bg-marigold" style={{ left: `${booked}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <main className="flex justify-center px-7 py-10 md:items-center">
        <div className="w-full max-w-[400px]">{children}</div>
      </main>
    </div>
  );
}
