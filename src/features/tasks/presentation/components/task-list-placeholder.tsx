import { StyleSheet, View } from 'react-native';

import { spacing, useAppTheme } from '@/core/theme/theme';

const TITLE_WIDTHS = ['62%', '78%', '54%', '68%'] as const;

/** Holds the shape of the list while the first tasks load. */
export function TaskListPlaceholder() {
  const { app, colors } = useAppTheme();
  const fill = { backgroundColor: app.track };

  return (
    <View accessible accessibilityLabel="Loading tasks" accessibilityState={{ busy: true }}>
      {TITLE_WIDTHS.map((width) => (
        <View key={width} style={[styles.row, { borderBottomColor: colors.outlineVariant }]}>
          <View style={[styles.circle, fill]} />
          <View style={styles.text}>
            <View style={[styles.title, fill, { width }]} />
            <View style={[styles.detail, fill]} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    minHeight: 66,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
  },
  circle: { width: 27, height: 27, borderRadius: 14 },
  text: { flex: 1, gap: spacing.sm },
  title: { height: 14, borderRadius: 4 },
  detail: { height: 10, width: '38%', borderRadius: 4 },
});
