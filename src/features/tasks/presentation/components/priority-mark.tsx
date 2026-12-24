import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { useAppTheme } from '@/core/theme/theme';

import type { Priority } from '../../domain/task';
import { PRIORITY_LABELS } from '../labels';

const ICONS = {
  high: 'chevron-double-up',
  medium: 'equal',
  low: 'chevron-down',
} as const satisfies Record<Priority, string>;

export const PriorityIcon = ({ priority, color }: { priority: Priority; color: string }) => (
  <MaterialCommunityIcons name={ICONS[priority]} size={18} color={color} />
);

/** Shape and word carry the meaning. Colour only makes high priority quicker to spot. */
export function PriorityMark({ priority }: { priority: Priority }) {
  const { colors } = useAppTheme();
  const color = { high: colors.error, medium: colors.onSurface, low: colors.onSurfaceVariant }[
    priority
  ];

  return (
    <View style={styles.mark}>
      <PriorityIcon priority={priority} color={color} />
      <Text variant="labelSmall" style={{ color }}>
        {PRIORITY_LABELS[priority]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  mark: { flexDirection: 'row', alignItems: 'center', gap: 3, minWidth: 76 },
});
