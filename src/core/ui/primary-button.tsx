import type { ComponentProps } from 'react';
import { StyleSheet } from 'react-native';
import { Button } from 'react-native-paper';

import { radius, useAppTheme } from '../theme/theme';

type Props = Pick<
  ComponentProps<typeof Button>,
  'children' | 'icon' | 'loading' | 'onPress' | 'style'
>;

/** The one main action on a screen. While loading it cannot be pressed again. */
export function PrimaryButton({ loading, ...props }: Props) {
  const { app } = useAppTheme();
  return (
    <Button
      mode="contained"
      buttonColor={app.action}
      textColor={app.onAction}
      loading={loading}
      accessibilityState={{ busy: loading }}
      contentStyle={styles.content}
      {...props}
      onPress={loading ? undefined : props.onPress}
      style={[styles.button, props.style]}
    />
  );
}

const styles = StyleSheet.create({
  button: { borderRadius: radius.md },
  content: { minHeight: 52 },
});
