import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, withTiming, ZoomIn } from 'react-native-reanimated';

import { TOUCH_TARGET, useAppTheme } from '@/core/theme/theme';

type Props = {
  title: string;
  checked: boolean;
  onPress: () => void;
};

export function TaskCheckbox({ title, checked, onPress }: Props) {
  const { app, colors } = useAppTheme();
  const { success } = app;
  const { outline } = colors;

  const ringStyle = useAnimatedStyle(() => ({
    backgroundColor: withTiming(checked ? success : 'transparent', { duration: 150 }),
    borderColor: withTiming(checked ? success : outline, { duration: 150 }),
  }));

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={title}
      accessibilityState={{ checked }}
      onPress={onPress}
      style={({ pressed }) => [styles.target, pressed && styles.pressed]}>
      <Animated.View style={[styles.ring, ringStyle]}>
        {checked ? (
          <Animated.View entering={ZoomIn.duration(150)}>
            <MaterialCommunityIcons name="check-bold" size={17} color={colors.surface} />
          </Animated.View>
        ) : null}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  target: {
    width: TOUCH_TARGET,
    minHeight: TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    width: 27,
    height: 27,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { transform: [{ scale: 0.88 }] },
});
