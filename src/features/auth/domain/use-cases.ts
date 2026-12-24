import { success, type Result } from '@/core/result';

import type { AuthFailure, AuthRepository } from './auth-repository';
import type { Credentials, User } from './user';

/** Phone keyboards often add a space after an email address, so it is always trimmed. */
const normalize = ({ email, password }: Credentials): Credentials => ({
  email: email.trim(),
  password,
});

export const createAuthUseCases = (repository: AuthRepository) => ({
  observeUser: (onChange: (user: User | null) => void) => repository.observeUser(onChange),
  signIn: (credentials: Credentials) => repository.signIn(normalize(credentials)),
  register: (credentials: Credentials) => repository.register(normalize(credentials)),

  /** Never says that an email has no account, or anyone could test who is registered. */
  sendPasswordReset: async (email: string): Promise<Result<void, AuthFailure>> => {
    const result = await repository.sendPasswordReset(email.trim());
    return !result.ok && result.failure === 'invalid-credentials' ? success(undefined) : result;
  },

  signOut: () => repository.signOut(),
});

export type AuthUseCases = ReturnType<typeof createAuthUseCases>;
