import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';

import { TOUCH_TARGET, radius, useAppTheme } from '../theme/theme';

const INSET = 3;

type Option<T extends string> = {
  value: T;
  label: string;
};

type Props<T extends string> = {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

/** One choice out of a few, all visible. The marker slides to the chosen one. */
export function SegmentedControl<T extends string>({ label, options, value, onChange }: Props<T>) {
  const { app, colors } = useAppTheme();
  const [width, setWidth] = useState(0);
  const segmentWidth = Math.max(0, (width - INSET * 2) / options.length);
  const index = options.findIndex((option) => option.value === value);

  const markerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: withTiming(index * segmentWidth, { duration: 200 }) }],
  }));

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={[styles.track, { backgroundColor: app.track }]}>
      <Animated.View
        style={[
          styles.marker,
          { width: segmentWidth, backgroundColor: app.selected },
          markerStyle,
        ]}
      />
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [styles.segment, pressed && !selected && styles.pressed]}>
            <Text
              variant="labelMedium"
              numberOfLines={1}
              maxFontSizeMultiplier={1.4}
              style={{ color: selected ? app.onSelected : colors.onSurfaceVariant }}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', minHeight: TOUCH_TARGET, padding: INSET, borderRadius: radius.md },
  marker: {
    position: 'absolute',
    top: INSET,
    bottom: INSET,
    left: INSET,
    borderRadius: radius.sm,
  },
  segment: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  pressed: { opacity: 0.5 },
});
