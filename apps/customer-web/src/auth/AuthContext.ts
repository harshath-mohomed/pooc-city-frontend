import { createContext, useContext } from 'react';
import type { RegisterInput, User } from '@pooc/api-client';

export type Result = { ok: true } | { ok: false; message: string };

export interface AuthValue {
  user: User | null;
  loading: boolean;
  login(email: string, password: string): Promise<Result>;
  register(input: RegisterInput): Promise<Result>;
  logout(): Promise<void>;
}

export const AuthContext = createContext<AuthValue | null>(null);

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>');
  return value;
}
