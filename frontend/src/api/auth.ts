import { api, ApiError } from './client';

export interface User {
  id: string;
  name: string;
  email: string;
  timezone: string;
}

export async function getSession(): Promise<User | null> {
  try {
    return (await api<{ user: User }>('/auth/me')).user;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

export const login = async (body: { email: string; password: string }) =>
  (await api<{ user: User }>('/auth/login', { method: 'POST', body })).user;

export const register = async (body: { name: string; email: string; password: string; timezone: string }) =>
  (await api<{ user: User }>('/auth/register', { method: 'POST', body })).user;

export const logout = () => api<void>('/auth/logout', { method: 'POST' });
