import { ScrollView, StyleSheet, View } from 'react-native';

import { spacing } from '@/core/theme/theme';
import { ChoiceChip } from '@/core/ui/choice-chip';
import { SegmentedControl } from '@/core/ui/segmented-control';

import { PRIORITIES } from '../../domain/task';
import type { StatusFilter, TaskFilter } from '../../domain/task-list';
import { PRIORITY_LABELS } from '../labels';
import { PriorityIcon } from './priority-mark';

const HIGHEST_FIRST = [...PRIORITIES].reverse();

type Props = {
  filter: TaskFilter;
  /** Null until the tasks have loaded. */
  counts: Record<StatusFilter, number> | null;
  onChange: (change: Partial<TaskFilter>) => void;
};

export function TaskFilters({ filter, counts, onChange }: Props) {
  const label = (name: string, status: StatusFilter) =>
    counts ? `${name} ${counts[status]}` : name;

  return (
    <View style={styles.filters}>
      <SegmentedControl
        label="Status"
        value={filter.status}
        onChange={(status) => onChange({ status })}
        options={[
          { value: 'todo', label: label('To do', 'todo') },
          { value: 'done', label: label('Done', 'done') },
          { value: 'all', label: label('All', 'all') },
        ]}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityRole="radiogroup"
        accessibilityLabel="Priority"
        style={styles.chipScroller}
        contentContainerStyle={styles.chips}>
        <ChoiceChip
          label="Any"
          selected={filter.priority === 'any'}
          onPress={() => onChange({ priority: 'any' })}
        />
        {HIGHEST_FIRST.map((priority) => (
          <ChoiceChip
            key={priority}
            label={PRIORITY_LABELS[priority]}
            icon={(color) => <PriorityIcon priority={priority} color={color} />}
            selected={filter.priority === priority}
            onPress={() => onChange({ priority })}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  filters: { padding: spacing.lg, paddingTop: 14, paddingBottom: 10, gap: 10 },
  chipScroller: { marginHorizontal: -spacing.lg },
  chips: { gap: spacing.sm, paddingHorizontal: spacing.lg },
});
