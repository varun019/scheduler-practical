import type { ButtonHTMLAttributes } from 'react';
import { cx } from '../../lib/cx';

const variants = {
  primary: 'bg-pine text-white hover:bg-pine-deep',
  accent: 'bg-marigold text-ink hover:bg-[#f5b32e]',
  outline: 'border-[1.5px] border-pine bg-white text-pine hover:bg-ground',
};

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variants;
  loading?: boolean;
}

export function Button({ variant = 'primary', loading, className, children, disabled, ...props }: Props) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cx(
        'inline-flex h-[50px] items-center justify-center gap-2 rounded-[10px] px-6 font-bold transition-colors disabled:cursor-default disabled:opacity-65',
        variants[variant],
        className,
      )}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none"
        />
      )}
      {children}
    </button>
  );
}
