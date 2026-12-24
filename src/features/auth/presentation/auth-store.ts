import { createStore } from 'zustand/vanilla';

import type { Result } from '@/core/result';

import type { AuthFailure } from '../domain/auth-repository';
import type { AuthUseCases } from '../domain/use-cases';
import type { Credentials, User } from '../domain/user';

export type AuthState = {
  /** `restoring` lasts until Firebase has looked for a saved session. */
  status: 'restoring' | 'signedOut' | 'signedIn';
  user: User | null;
  /** Starts following the session. Returns a function that stops. */
  start: () => () => void;
  signIn: (credentials: Credentials) => Promise<Result<User, AuthFailure>>;
  register: (credentials: Credentials) => Promise<Result<User, AuthFailure>>;
  sendPasswordReset: (email: string) => Promise<Result<void, AuthFailure>>;
  signOut: () => Promise<Result<void, AuthFailure>>;
};

export const createAuthStore = (useCases: AuthUseCases) =>
  createStore<AuthState>()((set) => ({
    status: 'restoring',
    user: null,
    start: () =>
      useCases.observeUser((user) => set({ user, status: user ? 'signedIn' : 'signedOut' })),
    signIn: useCases.signIn,
    register: useCases.register,
    sendPasswordReset: useCases.sendPasswordReset,
    signOut: useCases.signOut,
  }));

export type AuthStore = ReturnType<typeof createAuthStore>;
