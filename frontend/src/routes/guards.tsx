import type { ReactNode } from 'react';
import { Navigate } from 'react-router';
import type { User } from '../api/auth';
import { PageError, PageLoading } from '../components/PageStatus';
import { useSession } from '../features/auth/session';

export function RequireAuth({ children }: { children: (user: User) => ReactNode }) {
  const { data: user, isPending, error, refetch } = useSession();
  if (isPending) return <PageLoading />;
  if (error) return <PageError message={error.message} onRetry={() => refetch()} />;
  return user ? children(user) : <Navigate to="/login" replace />;
}

export function GuestOnly({ children }: { children: ReactNode }) {
  const { data: user, isPending } = useSession();
  if (isPending) return <PageLoading />;
  return user ? <Navigate to="/" replace /> : children;
}
