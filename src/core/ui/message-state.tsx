import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { spacing, useAppTheme } from '../theme/theme';

type Props = {
  title: string;
  body: string;
  /** The way forward, usually a button. */
  action?: ReactNode;
};

/** Fills a screen that has nothing to list: what happened, and what to do next. */
export function MessageState({ title, body, action }: Props) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.container}>
      <Text variant="headlineSmall" accessibilityRole="header">
        {title}
      </Text>
      <Text variant="bodyLarge" style={{ color: colors.onSurfaceVariant }}>
        {body}
      </Text>
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, gap: spacing.xs },
  action: { marginTop: spacing.lg, alignItems: 'flex-start' },
});
