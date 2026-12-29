import { type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, useId, useState } from 'react';
import { cx } from '../../lib/cx';

const controlClass = (invalid: boolean) =>
  cx(
    'h-12 w-full min-w-0 rounded-[10px] border bg-white text-base font-medium text-ink',
    invalid ? 'border-danger' : 'border-field',
  );

interface FieldProps {
  label: string;
  error?: string;
  hint?: string;
}

function Field({ id, label, error, hint, children }: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      {children}
      {(error ?? hint) && (
        <p id={`${id}-note`} className={cx('text-sm font-medium', error ? 'text-danger' : 'text-muted')}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

const describe = (id: string, { error, hint }: Partial<FieldProps>) => ({
  id,
  'aria-invalid': error ? (true as const) : undefined,
  'aria-describedby': (error ?? hint) ? `${id}-note` : undefined,
});

export function TextField({ label, error, hint, ...props }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  const isPassword = props.type === 'password';
  const [visible, setVisible] = useState(false);
  const action = visible ? 'Hide password' : 'Show password';
  return (
    <Field id={id} label={label} error={error} hint={hint}>
      <div className="relative">
        <input
          {...props}
          {...describe(id, { error, hint })}
          type={isPassword && visible ? 'text' : props.type}
          className={cx(controlClass(!!error), 'pl-3.5 placeholder:text-muted', isPassword ? 'pr-12' : 'pr-3.5')}
        />
        {isPassword && (
          <button
            type="button"
            aria-label={action}
            title={action}
            aria-controls={id}
            onClick={() => setVisible((shown) => !shown)}
            className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-lg text-muted hover:text-pine"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M2 12Q12 -3 22 12Q12 27 2 12Z" />
              <circle cx="12" cy="12" r="3" />
              {visible && <path d="M3 3L21 21" />}
            </svg>
          </button>
        )}
      </div>
    </Field>
  );
}

export function SelectField({
  label,
  error,
  hint,
  children,
  ...props
}: FieldProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} hint={hint}>
      <select {...props} {...describe(id, { error, hint })} className={cx(controlClass(!!error), 'px-2.5')}>
        {children}
      </select>
    </Field>
  );
}
