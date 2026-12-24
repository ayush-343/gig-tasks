import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from '@react-native-firebase/auth';

import { failure, success, type Result } from '@/core/result';

import type { AuthFailure, AuthRepository } from '../domain/auth-repository';
import type { User } from '../domain/user';
import { toAuthFailure } from './auth-failure-mapper';

const toUser = (account: { uid: string; email: string | null }): User => ({
  id: account.uid,
  email: account.email ?? '',
});

async function attempt<T>(action: () => Promise<T>): Promise<Result<T, AuthFailure>> {
  try {
    return success(await action());
  } catch (error) {
    return failure(toAuthFailure(error));
  }
}

export const createFirebaseAuthRepository = (): AuthRepository => ({
  observeUser: (onChange) =>
    onAuthStateChanged(getAuth(), (account) => onChange(account ? toUser(account) : null)),

  signIn: ({ email, password }) =>
    attempt(async () => toUser((await signInWithEmailAndPassword(getAuth(), email, password)).user)),

  register: ({ email, password }) =>
    attempt(async () =>
      toUser((await createUserWithEmailAndPassword(getAuth(), email, password)).user),
    ),

  sendPasswordReset: (email) => attempt(() => sendPasswordResetEmail(getAuth(), email)),

  signOut: () => attempt(() => signOut(getAuth())),
});
