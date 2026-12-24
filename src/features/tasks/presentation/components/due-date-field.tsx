import { MaterialCommunityIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { spacing, useAppTheme } from '@/core/theme/theme';
import { ChoiceChip } from '@/core/ui/choice-chip';

import { addDays, toCalendarDay, toDate, type CalendarDay } from '../../domain/calendar-day';
import { formatDate } from '../labels';

type Props = {
  value: CalendarDay;
  today: CalendarDay;
  onChange: (day: CalendarDay) => void;
};

/** One tap for the two likeliest days, and the platform's own calendar for the rest. */
export function DueDateField({ value, today, onChange }: Props) {
  const { colors, dark } = useAppTheme();
  const [isPicking, setIsPicking] = useState(false);
  const tomorrow = addDays(today, 1);
  const isOtherDay = value !== today && value !== tomorrow;

  const choose = (day: CalendarDay) => {
    setIsPicking(false);
    onChange(day);
  };

  return (
    <View style={styles.field}>
      <Text variant="labelLarge">Due date</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel="Due date" style={styles.chips}>
        <ChoiceChip label="Today" selected={value === today} onPress={() => choose(today)} />
        <ChoiceChip
          label="Tomorrow"
          selected={value === tomorrow}
          onPress={() => choose(tomorrow)}
        />
        <ChoiceChip
          label={isOtherDay ? formatDate(value, today) : 'Pick a date'}
          icon={(color) => <MaterialCommunityIcons name="calendar" size={18} color={color} />}
          selected={isOtherDay}
          onPress={() => setIsPicking((picking) => !picking)}
        />
      </View>
      {isPicking ? (
        <DateTimePicker
          mode="date"
          value={toDate(value)}
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          themeVariant={dark ? 'dark' : 'light'}
          accentColor={colors.primary}
          onValueChange={(_event, date) => choose(toCalendarDay(date))}
          onDismiss={() => setIsPicking(false)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
