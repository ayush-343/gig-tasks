import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { AccessibilityInfo, StyleSheet } from 'react-native';
import { Button, Text } from 'react-native-paper';

import { spacing } from '@/core/theme/theme';
import { FieldError } from '@/core/ui/field-error';
import { PrimaryButton } from '@/core/ui/primary-button';
import { useAuth } from '@/di/hooks';

import { AUTH_FAILURE_MESSAGES, forgotPasswordSchema, type ForgotPasswordForm } from '../auth-form';
import { AuthScaffold } from '../components/auth-scaffold';
import { FormField } from '../components/form-field';

export function ForgotPasswordScreen({ email }: { email?: string }) {
  const router = useRouter();
  const sendPasswordReset = useAuth((state) => state.sendPasswordReset);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const { control, handleSubmit, setError, formState } = useForm<ForgotPasswordForm>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: email ?? '' },
  });

  const submit = handleSubmit(async (form) => {
    const result = await sendPasswordReset(form.email);
    if (result.ok) {
      setSentTo(form.email);
      AccessibilityInfo.announceForAccessibility('Check your email for a reset link.');
      return;
    }
    const { field, message } = AUTH_FAILURE_MESSAGES[result.failure];
    setError(field === 'password' ? 'root' : field, { message });
  });

  if (sentTo) {
    return (
      <AuthScaffold title="Check email" subtitle="Open the link to choose a new password.">
        <Text variant="bodyLarge" style={styles.sent}>
          {`If ${sentTo} has an account, a reset link is on its way. It can take a few minutes, and may land in spam.`}
        </Text>
        <PrimaryButton onPress={() => router.back()}>Back to sign in</PrimaryButton>
        <Button onPress={() => setSentTo(null)}>Use a different email</Button>
      </AuthScaffold>
    );
  }

  return (
    <AuthScaffold title="Reset" subtitle="We'll email you a link to choose a new password.">
      <FormField
        control={control}
        name="email"
        label="Email"
        keyboardType="email-address"
        autoComplete="email"
        textContentType="username"
        returnKeyType="send"
        onSubmitEditing={() => void submit()}
      />
      <FieldError message={formState.errors.root?.message} reserveSpace={false} />
      <PrimaryButton onPress={() => void submit()} loading={formState.isSubmitting}>
        Send reset link
      </PrimaryButton>
      <Button onPress={() => router.back()} disabled={formState.isSubmitting}>
        Back to sign in
      </Button>
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  sent: { marginBottom: spacing.lg },
});
