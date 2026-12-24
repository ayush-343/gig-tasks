import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, FAB, Snackbar, Text } from 'react-native-paper';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useIsOffline } from '@/core/hooks/use-is-offline';
import { radius, spacing, useAppTheme } from '@/core/theme/theme';
import { MessageState } from '@/core/ui/message-state';
import { PrimaryButton } from '@/core/ui/primary-button';
import { useAuth, useTasks } from '@/di/hooks';

import type { CalendarDay } from '../../domain/calendar-day';
import type { Task } from '../../domain/task';
import {
  buildDaySections,
  countByStatus,
  type DaySection,
  type TaskFilter,
} from '../../domain/task-list';
import { DayBand, DayBoard } from '../components/day-board';
import { TaskFilters } from '../components/task-filters';
import { TaskListPlaceholder } from '../components/task-list-placeholder';
import { TaskRow } from '../components/task-row';
import { useToday } from '../hooks/use-today';
import { PRIORITY_LABELS } from '../labels';
import type { TaskState } from '../task-store';

type ListItem =
  | { key: string; type: 'day'; section: DaySection }
  | { key: string; type: 'task'; section: DaySection; task: Task };

type TopItem = { day: CalendarDay; isBand: boolean };

/** The first day needs no band of its own: the board at the top is already showing it. */
const toListItems = (sections: DaySection[]): ListItem[] =>
  sections.flatMap((section, index) => [
    ...(index > 0 ? [{ key: section.day, type: 'day' as const, section }] : []),
    ...section.tasks.map((task) => ({ key: task.id, type: 'task' as const, section, task })),
  ]);

const VIEWABILITY = { itemVisiblePercentThreshold: 55 };

export function TaskListScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { app, colors } = useAppTheme();
  const today = useToday();
  const isOffline = useIsOffline();

  const { status, tasks, filter, notice, ...actions } = useTasks((state) => state);
  const userId = useAuth((state) => state.user?.id);

  const sections = useMemo(() => buildDaySections(tasks, filter, today), [tasks, filter, today]);
  const items = useMemo(() => toListItems(sections), [sections]);
  const counts = useMemo(() => countByStatus(tasks, filter.priority), [tasks, filter.priority]);

  const [topItem, setTopItem] = useState<TopItem | null>(null);
  const topIndex = sections.findIndex((section) => section.day === topItem?.day);
  // A band still in view names its own day, so the board waits until it has scrolled away.
  const visibleIndex = Math.max(0, topItem?.isBand ? topIndex - 1 : topIndex);
  const boardSection = sections[visibleIndex] ?? { day: today, tasks: [] };

  // Kept in state because a list may not be given a new viewability handler later.
  const [followTopItem] = useState(
    () =>
      ({ viewableItems }: { viewableItems: { item: ListItem }[] }) => {
        const top = viewableItems[0]?.item;
        setTopItem(top ? { day: top.section.day, isBand: top.type === 'day' } : null);
      },
  );

  // Until the tasks have loaded, a count of 0 would be a guess.
  const isLoaded = status === 'ready';
  const openNewTask = () => router.push('/task/new');

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <DayBoard
        section={boardSection}
        next={sections[visibleIndex + 1]}
        today={today}
        status={filter.status}
        showCount={isLoaded}
      />
      {isOffline ? (
        <Animated.View
          entering={FadeIn.duration(180)}
          exiting={FadeOut.duration(120)}
          accessibilityLiveRegion="polite"
          style={[styles.offline, { backgroundColor: colors.surfaceVariant }]}>
          <Text variant="bodyMedium">You&apos;re offline. Changes will sync when you reconnect.</Text>
        </Animated.View>
      ) : null}

      <Animated.FlatList
        data={items}
        keyExtractor={(item) => item.key}
        itemLayoutAnimation={LinearTransition.duration(200)}
        onViewableItemsChanged={followTopItem}
        viewabilityConfig={VIEWABILITY}
        contentContainerStyle={{ paddingBottom: insets.bottom + 104 }}
        ListHeaderComponent={
          <TaskFilters filter={filter} counts={isLoaded ? counts : null} onChange={actions.setFilter} />
        }
        ListEmptyComponent={
          <EmptyList
            status={status}
            isOffline={isOffline}
            filter={filter}
            hasTasks={tasks.length > 0}
            onAdd={openNewTask}
            onClearFilter={actions.clearFilter}
            onRetry={() => userId && actions.start(userId)}
          />
        }
        renderItem={({ item }) =>
          item.type === 'day' ? (
            <DayBand section={item.section} today={today} />
          ) : (
            <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(140)}>
              <TaskRow
                task={item.task}
                today={today}
                isWaitingToSync={isOffline && item.task.isPendingSync}
                onOpen={(task) => router.push({ pathname: '/task/[id]', params: { id: task.id } })}
                onToggle={actions.toggleCompleted}
              />
            </Animated.View>
          )
        }
      />

      <FAB
        icon="plus"
        label="New task"
        labelMaxFontSizeMultiplier={1.3}
        color={app.onAction}
        onPress={openNewTask}
        style={[
          styles.fab,
          { backgroundColor: app.action, bottom: insets.bottom + (notice ? 76 : spacing.lg) },
        ]}
      />
      <Snackbar
        key={notice?.id}
        visible={notice !== null}
        onDismiss={actions.dismissNotice}
        duration={5000}
        action={notice?.action && { label: notice.action.label, onPress: notice.action.run }}>
        {notice?.message}
      </Snackbar>
    </View>
  );
}

type EmptyListProps = {
  status: TaskState['status'];
  isOffline: boolean;
  filter: TaskFilter;
  hasTasks: boolean;
  onAdd: () => void;
  onClearFilter: () => void;
  onRetry: () => void;
};

/** How long to keep the loading shape up before saying that something is slow. */
const SLOW_AFTER = 4000;

/** Says the tasks are still on their way, so nobody thinks they are gone. */
function NotLoadedYet({ isOffline }: { isOffline: boolean }) {
  const [isSlow, setIsSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER);
    return () => clearTimeout(timer);
  }, []);

  return isOffline || isSlow ? (
    <MessageState
      title="Tasks not loaded yet"
      body="They'll appear once you have a connection. You can still add new ones."
    />
  ) : (
    <TaskListPlaceholder />
  );
}

/** An empty list has several causes, and each needs a different next step. */
function EmptyList({
  status,
  isOffline,
  filter,
  hasTasks,
  onAdd,
  onClearFilter,
  onRetry,
}: EmptyListProps) {
  if (status === 'loading' || status === 'unconfirmed') {
    // While loading, saved tasks may be about to appear, so being offline is not yet news.
    return <NotLoadedYet isOffline={isOffline && status === 'unconfirmed'} />;
  }

  if (status === 'failed') {
    return (
      <MessageState
        title="Your tasks didn't load"
        body="Check your connection, then try again."
        action={<PrimaryButton onPress={onRetry}>Try again</PrimaryButton>}
      />
    );
  }

  if (!hasTasks) {
    return (
      <MessageState
        title="No tasks yet"
        body="Add a job and its due date. The next one due always comes first."
        action={<PrimaryButton onPress={onAdd}>Add your first task</PrimaryButton>}
      />
    );
  }

  if (filter.priority !== 'any') {
    const kind = { todo: 'to do', done: 'done', all: 'here' }[filter.status];
    return (
      <MessageState
        title={`No ${PRIORITY_LABELS[filter.priority].toLowerCase()} priority tasks ${kind}`}
        body="Try another priority or status."
        action={
          <Button mode="outlined" onPress={onClearFilter} style={styles.clear}>
            Clear filters
          </Button>
        }
      />
    );
  }

  return filter.status === 'done' ? (
    <MessageState title="Nothing done yet" body="Tasks you tick off are kept here." />
  ) : (
    <MessageState title="All done" body="Everything is finished. You'll find it under Done." />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  offline: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  clear: { borderRadius: radius.md },
  fab: { position: 'absolute', right: 16, borderRadius: radius.md + 6 },
});
