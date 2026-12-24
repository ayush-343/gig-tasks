import { failure, success } from '@/core/result';

import { toAuthFailure } from '../data/auth-failure-mapper';
import type { AuthRepository } from '../domain/auth-repository';
import { createAuthUseCases } from '../domain/use-cases';
import type { User } from '../domain/user';
import { createAuthStore } from '../presentation/auth-store';

const asha: User = { id: 'asha', email: 'asha@example.com' };

function setUp(overrides: Partial<AuthRepository> = {}) {
  let emit: (user: User | null) => void = () => {};
  const repository: jest.Mocked<AuthRepository> = {
    observeUser: jest.fn((onChange) => {
      emit = onChange;
      return jest.fn();
    }),
    signIn: jest.fn(async () => success(asha)),
    register: jest.fn(async () => success(asha)),
    sendPasswordReset: jest.fn(async () => success(undefined)),
    signOut: jest.fn(async () => success(undefined)),
    ...overrides,
  } as jest.Mocked<AuthRepository>;
  const store = createAuthStore(createAuthUseCases(repository));
  return { repository, store, emit: (user: User | null) => emit(user) };
}

describe('auth failures', () => {
  it.each([
    ['auth/invalid-credential', 'invalid-credentials'],
    ['auth/wrong-password', 'invalid-credentials'],
    ['auth/user-not-found', 'invalid-credentials'],
    ['auth/email-already-in-use', 'email-in-use'],
    ['auth/network-request-failed', 'network'],
    ['auth/something-new', 'unknown'],
  ])('reads %s as %s', (code, expected) => {
    expect(toAuthFailure({ code })).toBe(expected);
  });

  it.each([null, undefined, 'text', new Error('no code')])('survives an error of %p', (error) => {
    expect(toAuthFailure(error)).toBe('unknown');
  });
});

describe('auth store', () => {
  it('waits for the saved session before deciding who is signed in', () => {
    const { store, emit } = setUp();
    store.getState().start();
    expect(store.getState().status).toBe('restoring');

    emit(asha);
    expect(store.getState()).toMatchObject({ status: 'signedIn', user: asha });

    emit(null);
    expect(store.getState()).toMatchObject({ status: 'signedOut', user: null });
  });

  it('trims the email but never the password', async () => {
    const { repository, store } = setUp();
    await store.getState().signIn({ email: ' asha@example.com ', password: ' secret ' });
    expect(repository.signIn).toHaveBeenCalledWith({
      email: 'asha@example.com',
      password: ' secret ',
    });
  });

  it('never reveals that an email has no account when resetting a password', async () => {
    const { store } = setUp({ sendPasswordReset: async () => failure('invalid-credentials') });
    await expect(store.getState().sendPasswordReset('a@b.co')).resolves.toEqual(success(undefined));
  });

  it('reports a reset that could not be sent', async () => {
    const { store } = setUp({ sendPasswordReset: async () => failure('network') });
    await expect(store.getState().sendPasswordReset('a@b.co')).resolves.toEqual(failure('network'));
  });

  it('hands a refusal back to the screen', async () => {
    const { store } = setUp({ signIn: async () => failure('invalid-credentials') });
    await expect(store.getState().signIn({ email: 'a@b.co', password: 'x' })).resolves.toEqual(
      failure('invalid-credentials'),
    );
  });
});
