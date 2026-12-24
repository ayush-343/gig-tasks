import type { AuthRepository } from './auth-repository';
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
  signOut: () => repository.signOut(),
});

export type AuthUseCases = ReturnType<typeof createAuthUseCases>;
