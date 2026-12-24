import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useRef } from 'react';
import { useForm } from 'react-hook-form';
import { StyleSheet, type TextInputInstance } from 'react-native';
import { Button } from 'react-native-paper';

import { spacing } from '@/core/theme/theme';
import { FieldError } from '@/core/ui/field-error';
import { PrimaryButton } from '@/core/ui/primary-button';
import { useAuth } from '@/di/hooks';

import { AUTH_FAILURE_MESSAGES, signInSchema, type SignInForm } from '../auth-form';
import { AuthScaffold } from '../components/auth-scaffold';
import { FormField } from '../components/form-field';

export function SignInScreen() {
  const router = useRouter();
  const signIn = useAuth((state) => state.signIn);
  const passwordRef = useRef<TextInputInstance>(null);
  const { control, handleSubmit, setError, getValues, formState } = useForm<SignInForm>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });

  // A successful sign-in needs no navigation: the route guard swaps the screens.
  const submit = handleSubmit(async (credentials) => {
    const result = await signIn(credentials);
    if (result.ok) return;
    const { field, message } = AUTH_FAILURE_MESSAGES[result.failure];
    setError(field, { message });
  });

  return (
    <AuthScaffold title="Sign in" subtitle="Your jobs, in the order they're due.">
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
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={() => void submit()}
      />
      <Button
        compact
        disabled={formState.isSubmitting}
        onPress={() =>
          router.push({ pathname: '/forgot-password', params: { email: getValues('email').trim() } })
        }
        style={styles.forgot}>
        Forgot password?
      </Button>
      <FieldError message={formState.errors.root?.message} reserveSpace={false} />
      <PrimaryButton onPress={() => void submit()} loading={formState.isSubmitting}>
        Sign in
      </PrimaryButton>
      <Button onPress={() => router.push('/register')} disabled={formState.isSubmitting}>
        Create an account
      </Button>
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  forgot: { alignSelf: 'flex-end', marginBottom: spacing.sm },
});
