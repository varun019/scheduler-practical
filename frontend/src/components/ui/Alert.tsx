import type { ReactNode } from 'react';

export function Alert({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="flex gap-3 rounded-[10px] bg-danger-soft px-4 py-3.5 text-danger-ink">
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
        className="mt-0.5 flex-none"
      >
        <circle cx="10" cy="10" r="8" />
        <path d="M10 6v5M10 14v.01" />
      </svg>
      <div>{children}</div>
    </div>
  );
}
