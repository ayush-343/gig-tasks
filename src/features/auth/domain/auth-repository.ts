import type { Result } from '@/core/result';

import type { Credentials, User } from './user';

export type AuthFailure =
  | 'invalid-credentials'
  | 'email-in-use'
  | 'invalid-email'
  | 'weak-password'
  | 'user-disabled'
  | 'too-many-requests'
  | 'network'
  | 'unknown';

export interface AuthRepository {
  /** Reports the saved session once it is restored, then every later change. */
  observeUser(onChange: (user: User | null) => void): () => void;
  signIn(credentials: Credentials): Promise<Result<User, AuthFailure>>;
  register(credentials: Credentials): Promise<Result<User, AuthFailure>>;
  /** Emails a link for choosing a new password. */
  sendPasswordReset(email: string): Promise<Result<void, AuthFailure>>;
  signOut(): Promise<Result<void, AuthFailure>>;
}
