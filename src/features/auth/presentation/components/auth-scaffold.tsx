import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spacing, useAppTheme } from '@/core/theme/theme';

type Props = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

/** The same sign that names the day inside the app names the screen here. */
export function AuthScaffold({ title, subtitle, children }: Props) {
  const { app, colors } = useAppTheme();
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: insets.bottom + spacing.lg }}>
        <View
          style={[styles.board, { backgroundColor: app.board, paddingTop: insets.top + spacing.xl }]}>
          <Text
            variant="displayMedium"
            accessibilityRole="header"
            maxFontSizeMultiplier={1.2}
            style={{ color: app.onBoard }}>
            {title}
          </Text>
          <Text variant="bodyLarge" style={{ color: app.onBoard }}>
            {subtitle}
          </Text>
        </View>
        <View style={styles.form}>{children}</View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  board: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  form: { padding: spacing.lg, gap: spacing.xs },
});
