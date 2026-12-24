import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';

import { radius, useAppTheme } from '../theme/theme';

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
  /** Drawn in the colour it is given, so it always matches the label. */
  icon?: (color: string) => ReactNode;
};

export function ChoiceChip({ label, selected, onPress, icon }: Props) {
  const { app, colors } = useAppTheme();
  const color = selected ? app.onSelected : colors.onSurface;

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      hitSlop={5}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? app.selected : colors.surface,
          borderColor: selected ? app.selected : colors.outline,
        },
        pressed && styles.pressed,
      ]}>
      {icon?.(color)}
      <Text variant="labelMedium" maxFontSizeMultiplier={1.5} style={{ color }}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderRadius: radius.sm,
  },
  pressed: { opacity: 0.55 },
});
