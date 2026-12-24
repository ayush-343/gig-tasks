import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';

import { spacing, useAppTheme } from '@/core/theme/theme';

import type { CalendarDay } from '../../domain/calendar-day';
import { isOverdue, type Task } from '../../domain/task';
import { overdueLabel, PRIORITY_LABELS } from '../labels';
import { PriorityMark } from './priority-mark';
import { TaskCheckbox } from './task-checkbox';

/** Past this text size the priority moves below the title, which then gets the full width. */
const LARGE_TEXT = 1.4;

/** Long enough to see the tick land before the row leaves the list. */
const TICK_DURATION = 220;

type Props = {
  task: Task;
  today: CalendarDay;
  isWaitingToSync: boolean;
  onOpen: (task: Task) => void;
  onToggle: (task: Task) => void;
};

export function TaskRow({ task, today, isWaitingToSync, onOpen, onToggle }: Props) {
  const { colors } = useAppTheme();
  const isLargeText = useWindowDimensions().fontScale > LARGE_TEXT;

  // The tick answers the touch at once. The stored value then catches up and takes over.
  const [tapped, setTapped] = useState<boolean | null>(null);
  const [stored, setStored] = useState(task.completed);
  if (stored !== task.completed) {
    setStored(task.completed);
    setTapped(null);
  }
  const checked = tapped ?? task.completed;

  const toggle = () => {
    if (tapped !== null) return;
    setTapped(!task.completed);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimeout(() => onToggle(task), TICK_DURATION);
  };

  const dueNote = isOverdue(task, today) ? overdueLabel(task.dueDate, today) : null;
  const spokenDetails = [`${PRIORITY_LABELS[task.priority]} priority`, dueNote, task.description]
    .filter(Boolean)
    .join(', ');

  return (
    <View style={[styles.row, { borderBottomColor: colors.outlineVariant }]}>
      <TaskCheckbox title={task.title} checked={checked} onPress={toggle} />
      <TouchableRipple
        accessibilityRole="button"
        accessibilityLabel={`${task.title}. ${spokenDetails}`}
        accessibilityHint="Opens the task to edit it"
        onPress={() => onOpen(task)}
        style={styles.body}>
        <View style={[styles.content, isLargeText && styles.stacked]}>
          <View style={!isLargeText && styles.text}>
            <Text
              variant="titleMedium"
              numberOfLines={isLargeText ? 4 : 2}
              style={checked && { color: colors.onSurfaceVariant, textDecorationLine: 'line-through' }}>
              {task.title}
            </Text>
            {task.description ? (
              <Text
                variant="bodyMedium"
                numberOfLines={isLargeText ? 2 : 1}
                style={{ color: colors.onSurfaceVariant }}>
                {task.description}
              </Text>
            ) : null}
            {dueNote ? (
              <Text variant="labelMedium" style={{ color: colors.error }}>
                {dueNote}
              </Text>
            ) : null}
            {isWaitingToSync ? (
              <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
                Waiting to sync
              </Text>
            ) : null}
          </View>
          <PriorityMark priority={task.priority} />
        </View>
      </TouchableRipple>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
    paddingLeft: spacing.sm,
    borderBottomWidth: 1,
  },
  body: { flex: 1, justifyContent: 'center' },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 62,
    paddingVertical: 10,
    paddingLeft: spacing.xs,
    paddingRight: spacing.md,
  },
  stacked: { flexDirection: 'column', alignItems: 'stretch', gap: spacing.xs },
  text: { flex: 1 },
});
