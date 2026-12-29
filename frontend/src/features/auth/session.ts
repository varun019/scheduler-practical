import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getSession, type User } from '../../api/auth';

const sessionKey = ['session'];

export const useSession = () => useQuery({ queryKey: sessionKey, queryFn: getSession, staleTime: Infinity });

export function useSetSession() {
  const queryClient = useQueryClient();
  return (user: User | null) => queryClient.setQueryData(sessionKey, user);
}
