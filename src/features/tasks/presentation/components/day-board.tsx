import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import Animated, { FadeInDown, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spacing, useAppTheme } from '@/core/theme/theme';

import type { CalendarDay } from '../../domain/calendar-day';
import type { DaySection, StatusFilter } from '../../domain/task-list';
import { countLabel, dayDate, dayName } from '../labels';
import { AccountMenu } from './account-menu';

type Props = {
  section: DaySection;
  next?: DaySection;
  today: CalendarDay;
  status: StatusFilter;
  showCount: boolean;
};

/** The sign at the top: the day you are looking at, and the one that follows. */
export function DayBoard({ section, next, today, status, showCount }: Props) {
  const { app } = useAppTheme();
  const insets = useSafeAreaInsets();
  const name = dayName(section.day, today);
  const count = showCount ? countLabel(section.tasks.length, status) : null;
  const summary = [dayDate(section.day, today), count]
    .filter(Boolean)
    .join(', ');

  return (
    <View
      style={[styles.board, { backgroundColor: app.board, paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.top}>
        <Animated.View
          key={section.day}
          entering={FadeInDown.duration(180)}
          exiting={FadeOutUp.duration(120)}
          style={styles.name}>
          <Text
            variant="displayMedium"
            accessibilityRole="header"
            numberOfLines={1}
            adjustsFontSizeToFit
            maxFontSizeMultiplier={1.2}
            style={{ color: app.onBoard }}>
            {name}
          </Text>
        </Animated.View>
        <AccountMenu />
      </View>
      <View style={styles.details}>
        <Text variant="labelLarge" maxFontSizeMultiplier={1.4} style={{ color: app.onBoard }}>
          {summary}
        </Text>
        {next ? (
          <Text
            variant="bodyLarge"
            numberOfLines={1}
            maxFontSizeMultiplier={1.4}
            style={{ color: app.onBoard }}>
            {`Next: ${dayName(next.day, today)}, ${next.tasks.length}`}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

/** A later day's sign inside the list. It takes over the top one as it arrives. */
export function DayBand({ section, today }: { section: DaySection; today: CalendarDay }) {
  const { app } = useAppTheme();
  const details = [dayDate(section.day, today), String(section.tasks.length)]
    .filter(Boolean)
    .join(', ');

  return (
    <View
      accessible
      accessibilityRole="header"
      style={[styles.band, { backgroundColor: app.board }]}>
      <Text variant="headlineSmall" style={{ color: app.onBoard }}>
        {dayName(section.day, today)}
      </Text>
      <Text variant="bodyLarge" style={{ color: app.onBoard }}>
        {details}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  board: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md, overflow: 'hidden' },
  top: { flexDirection: 'row', alignItems: 'center', minHeight: 62 },
  name: { flex: 1 },
  details: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    columnGap: spacing.md,
    minHeight: 24,
  },
  band: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
    paddingHorizontal: spacing.lg,
    paddingVertical: 6,
  },
});
