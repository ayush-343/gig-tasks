import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useRef } from 'react';
import { useForm } from 'react-hook-form';
import type { TextInputInstance } from 'react-native';
import { Button } from 'react-native-paper';

import { FieldError } from '@/core/ui/field-error';
import { PrimaryButton } from '@/core/ui/primary-button';
import { useAuth } from '@/di/hooks';

import { AUTH_FAILURE_MESSAGES, registerSchema, type RegisterForm } from '../auth-form';
import { AuthScaffold } from '../components/auth-scaffold';
import { FormField } from '../components/form-field';

export function RegisterScreen() {
  const router = useRouter();
  const register = useAuth((state) => state.register);
  const passwordRef = useRef<TextInputInstance>(null);
  const confirmationRef = useRef<TextInputInstance>(null);
  const { control, handleSubmit, setError, formState } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: '', password: '', confirmation: '' },
  });

  // Registering also signs the person in, so the route guard takes over from here.
  const submit = handleSubmit(async ({ email, password }) => {
    const result = await register({ email, password });
    if (result.ok) return;
    const { field, message } = AUTH_FAILURE_MESSAGES[result.failure];
    setError(field, { message });
  });

  return (
    <AuthScaffold title="Register" subtitle="Your tasks are private to your account.">
      <FormField
        control={control}
        name="email"
        label="Email"
        keyboardType="email-address"
        autoComplete="email"
        textContentType="username"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <FormField
        control={control}
        name="password"
        label="Password"
        isPassword
        inputRef={passwordRef}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="next"
        onSubmitEditing={() => confirmationRef.current?.focus()}
      />
      <FormField
        control={control}
        name="confirmation"
        label="Confirm password"
        isPassword
        inputRef={confirmationRef}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={() => void submit()}
      />
      <FieldError message={formState.errors.root?.message} reserveSpace={false} />
      <PrimaryButton onPress={() => void submit()} loading={formState.isSubmitting}>
        Create account
      </PrimaryButton>
      <Button onPress={() => router.back()} disabled={formState.isSubmitting}>
        I already have an account
      </Button>
    </AuthScaffold>
  );
}
