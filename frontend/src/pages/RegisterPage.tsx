import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import { z } from 'zod';
import { register as registerAccount } from '../api/auth';
import { Alert } from '../components/ui/Alert';
import { toast } from '../components/Toast';
import { Button } from '../components/ui/Button';
import { TextField } from '../components/ui/Field';
import { AuthLayout } from '../features/auth/AuthLayout';
import { applyServerErrors } from '../lib/form-errors';
import { browserTimezone } from '../lib/time';

const schema = z.object({
  name: z.string().trim().min(1, 'Enter your name').max(80, 'Use 80 characters or fewer'),
  email: z.string().trim().pipe(z.email('Enter an email like name@example.com')),
  password: z
    .string()
    .min(8, 'Use at least 8 characters')
    .refine((value) => new TextEncoder().encode(value).length <= 72, 'Use a shorter password'),
  confirmPassword: z.string(),
}).refine((values) => values.password === values.confirmPassword, {
  path: ['confirmPassword'],
  message: 'Passwords do not match',
});

export function RegisterPage() {
  const navigate = useNavigate();
  const timezone = browserTimezone();
  const [formError, setFormError] = useState<string | null>(null);
  const { mutateAsync, isPending } = useMutation({ mutationFn: registerAccount });
  const { register, handleSubmit, setError, formState } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  const submit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const { name, email, password } = values;
      const user = await mutateAsync({ name, email, password, timezone });
      toast('Account created. Log in to continue.');
      await navigate('/login', { replace: true, state: { registeredEmail: user.email } });
    } catch (error) {
      setFormError(applyServerErrors(error, setError, ['name', 'email', 'password']));
    }
  });

  return (
    <AuthLayout>
      <title>Create account | Openslot</title>
      <h1 className="mb-6 text-[32px] leading-tight font-extrabold tracking-[-0.03em]">Create your account</h1>
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        {formError && <Alert>{formError}</Alert>}
        <TextField
          label="Name"
          placeholder="Enter your full name"
          autoComplete="name"
          hint="Visitors see this on your booking page"
          error={formState.errors.name?.message}
          {...register('name')}
        />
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
          placeholder="Create a password"
          type="password"
          autoComplete="new-password"
          hint="Use at least 8 characters"
          error={formState.errors.password?.message}
          {...register('password')}
        />
        <TextField
          label="Confirm password"
          placeholder="Re-enter your password"
          type="password"
          autoComplete="new-password"
          error={formState.errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button type="submit" loading={isPending}>
          Create account
        </Button>
      </form>
      <p className="mt-5 text-muted">
        Already have an account?{' '}
        <Link to="/login" className="inline-block py-2 font-bold text-pine underline underline-offset-3">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}
