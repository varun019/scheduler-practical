import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cx('min-w-0 rounded-2xl border border-line bg-white', className)}>{children}</section>;
}
