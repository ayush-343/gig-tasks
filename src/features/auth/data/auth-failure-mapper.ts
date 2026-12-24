import type { AuthFailure } from '../domain/auth-repository';

/**
 * Firebase projects with email enumeration protection (the default) answer
 * `invalid-credential` for both an unknown email and a wrong password. The older
 * codes are kept for projects that have the protection turned off.
 */
const FAILURE_BY_CODE: Record<string, AuthFailure> = {
  'auth/invalid-credential': 'invalid-credentials',
  'auth/invalid-login-credentials': 'invalid-credentials',
  'auth/user-not-found': 'invalid-credentials',
  'auth/wrong-password': 'invalid-credentials',
  'auth/email-already-in-use': 'email-in-use',
  'auth/invalid-email': 'invalid-email',
  'auth/weak-password': 'weak-password',
  'auth/user-disabled': 'user-disabled',
  'auth/too-many-requests': 'too-many-requests',
  'auth/network-request-failed': 'network',
};

export function toAuthFailure(error: unknown): AuthFailure {
  const code = (error as { code?: unknown } | null)?.code;
  return (typeof code === 'string' && FAILURE_BY_CODE[code]) || 'unknown';
}
