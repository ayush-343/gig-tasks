import { z } from 'zod';

import type { AuthFailure } from '../domain/auth-repository';

const email = z.string().trim().min(1, 'Enter your email address.').pipe(
  z.email('Enter a valid email address.'),
);

export const signInSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password.'),
});

export const forgotPasswordSchema = z.object({ email });

export const registerSchema = z
  .object({
    email,
    password: z.string().min(6, 'Use at least 6 characters.'),
    confirmation: z.string().min(1, 'Enter the password again.'),
  })
  .refine((form) => form.password === form.confirmation, {
    path: ['confirmation'],
    message: "The passwords don't match.",
  });

export type SignInForm = z.infer<typeof signInSchema>;
export type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>;
export type RegisterForm = z.infer<typeof registerSchema>;

/**
 * What to say about a refusal, and which field to say it under. `root` is for trouble
 * that no field caused, shown above the button.
 */
export const AUTH_FAILURE_MESSAGES: Record<
  AuthFailure,
  { field: 'email' | 'password' | 'root'; message: string }
> = {
  'invalid-credentials': { field: 'password', message: 'Email or password is incorrect.' },
  'email-in-use': {
    field: 'email',
    message: 'An account with this email already exists. Sign in instead.',
  },
  'invalid-email': { field: 'email', message: 'Enter a valid email address.' },
  'weak-password': { field: 'password', message: 'Use a stronger password, at least 6 characters.' },
  'user-disabled': { field: 'email', message: 'This account has been disabled.' },
  'too-many-requests': {
    field: 'root',
    message: 'Too many attempts. Wait a few minutes and try again.',
  },
  network: {
    field: 'root',
    message: 'No connection. Check your internet and try again.',
  },
  unknown: {
    field: 'root',
    message: 'Something went wrong. Check your connection and try again.',
  },
};
