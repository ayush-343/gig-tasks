import { registerSchema, signInSchema } from '../presentation/auth-form';

const messagesOf = (result: { error?: { issues: { message: string }[] } }) =>
  result.error?.issues.map((issue) => issue.message) ?? [];

describe('sign-in form', () => {
  it('asks for both fields', () => {
    expect(messagesOf(signInSchema.safeParse({ email: ' ', password: '' }))).toEqual([
      'Enter your email address.',
      'Enter your password.',
    ]);
  });

  it('rejects something that is not an email address', () => {
    expect(messagesOf(signInSchema.safeParse({ email: 'asha@', password: 'x' }))).toEqual([
      'Enter a valid email address.',
    ]);
  });

  it('accepts an email address with a stray space', () => {
    expect(signInSchema.parse({ email: 'asha@example.com ', password: 'x' }).email).toBe(
      'asha@example.com',
    );
  });
});

describe('registration form', () => {
  const form = { email: 'asha@example.com', password: 'secret1', confirmation: 'secret1' };

  it('accepts matching passwords', () => {
    expect(registerSchema.safeParse(form).success).toBe(true);
  });

  it('catches a mistyped confirmation', () => {
    expect(messagesOf(registerSchema.safeParse({ ...form, confirmation: 'secret2' }))).toEqual([
      "The passwords don't match.",
    ]);
  });

  it('asks for a longer password', () => {
    expect(
      messagesOf(registerSchema.safeParse({ ...form, password: 'abc', confirmation: 'abc' })),
    ).toEqual(['Use at least 6 characters.']);
  });
});
