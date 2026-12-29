import { cx } from '../lib/cx';

export function Logo({ onDark, className }: { onDark?: boolean; className?: string }) {
  const bar = onDark ? '#ffffff' : '#0f5c4a';
  return (
    <span className={cx('inline-flex items-center gap-2.5 text-xl font-extrabold tracking-[-0.02em]', className)}>
      <svg width="30" height="24" viewBox="0 0 30 24" aria-hidden="true">
        <rect width="8" height="24" rx="2" fill={bar} />
        <rect x="11" width="8" height="24" rx="2" fill="#ffc247" />
        <rect x="22" width="8" height="24" rx="2" fill={bar} />
      </svg>
      Openslot
    </span>
  );
}
