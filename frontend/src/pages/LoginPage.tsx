import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router';
import { z } from 'zod';
import { login } from '../api/auth';
import { Alert } from '../components/ui/Alert';
import { toast } from '../components/Toast';
import { Button } from '../components/ui/Button';
import { TextField } from '../components/ui/Field';
import { AuthLayout } from '../features/auth/AuthLayout';
import { useSetSession } from '../features/auth/session';
import { applyServerErrors } from '../lib/form-errors';

const schema = z.object({
  email: z.string().trim().pipe(z.email('Enter an email like name@example.com')),
  password: z.string().min(1, 'Enter your password'),
});

export function LoginPage() {
  const { state } = useLocation();
  const registeredEmail = typeof state?.registeredEmail === 'string' ? state.registeredEmail : '';
  const setSession = useSetSession();
  const [formError, setFormError] = useState<string | null>(null);
  const { mutateAsync, isPending } = useMutation({ mutationFn: login });
  const { register, handleSubmit, setError, formState } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { email: registeredEmail, password: '' },
  });

  const submit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      setSession(await mutateAsync(values));
      toast('Logged in successfully.');
    } catch (error) {
      setFormError(applyServerErrors(error, setError, ['email', 'password']));
    }
  });

  return (
    <AuthLayout>
      <title>Log in | Openslot</title>
      <h1 className="mb-6 text-[32px] leading-tight font-extrabold tracking-[-0.03em]">Log in</h1>
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        {formError && <Alert>{formError}</Alert>}
        <TextField
          label="Email"
          placeholder="you@example.com"
          type="email"
          autoComplete="email"
          error={formState.errors.email?.message}
          {...register('email')}
        />
        <TextField
          label="Password"
          placeholder="Enter your password"
          type="password"
          autoComplete="current-password"
          error={formState.errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" loading={isPending} className="mt-1">
          Log in
        </Button>
      </form>
      <p className="mt-5 text-muted">
        New here?{' '}
        <Link to="/register" className="inline-block py-2 font-bold text-pine underline underline-offset-3">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
