/* global jest */
// Animations have no native side in tests, so elements simply appear in their final state.
jest.mock('react-native-reanimated', () => {
  const { FlatList, View } = require('react-native');
  const transition = { duration: () => transition };
  return {
    __esModule: true,
    default: { FlatList, View },
    useAnimatedStyle: (style) => style(),
    withTiming: (value) => value,
    FadeIn: transition,
    FadeInDown: transition,
    FadeOut: transition,
    FadeOutUp: transition,
    LinearTransition: transition,
    ZoomIn: transition,
  };
});
