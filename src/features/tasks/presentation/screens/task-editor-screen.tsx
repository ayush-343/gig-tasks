import { zodResolver } from '@hookform/resolvers/zod';
import * as Haptics from 'expo-haptics';
import { Stack, useNavigation, useRouter } from 'expo-router';
import { usePreventRemove } from 'expo-router/react-navigation';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { HelperText, IconButton, Text, TextInput } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spacing, useAppTheme } from '@/core/theme/theme';
import { PrimaryButton } from '@/core/ui/primary-button';
import { SegmentedControl } from '@/core/ui/segmented-control';
import { useTasks } from '@/di/hooks';

import { DESCRIPTION_MAX_LENGTH, PRIORITIES, type Task, type TaskDraft } from '../../domain/task';
import { DueDateField } from '../components/due-date-field';
import { useToday } from '../hooks/use-today';
import { PRIORITY_LABELS } from '../labels';
import { taskFormSchema } from '../task-form';

const PRIORITY_OPTIONS = PRIORITIES.map((value) => ({ value, label: PRIORITY_LABELS[value] }));

/** Creates a task, or edits the one it is given. */
export function TaskEditorScreen({ task }: { task?: Task }) {
  const router = useRouter();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { app, colors } = useAppTheme();
  const today = useToday();
  const { create, update, remove } = useTasks((state) => state);
  const [isFinished, setIsFinished] = useState(false);

  const { control, handleSubmit, formState } = useForm<TaskDraft>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: task?.title ?? '',
      description: task?.description ?? '',
      dueDate: task?.dueDate ?? today,
      priority: task?.priority ?? 'medium',
    },
  });

  usePreventRemove(formState.isDirty && !isFinished, ({ data }) => {
    Alert.alert('Discard your changes?', "They haven't been saved.", [
      { text: 'Keep editing', style: 'cancel' },
      {
        text: 'Discard',
        style: 'destructive',
        onPress: () => navigation.dispatch(data.action),
      },
    ]);
  });

  // Leaving waits one render, so the guard above has already been lifted.
  useEffect(() => {
    if (isFinished) router.back();
  }, [isFinished, router]);

  const save = handleSubmit((draft) => {
    if (task) update(task.id, draft);
    else create(draft);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setIsFinished(true);
  });

  const deleteTask = () => {
    if (!task) return;
    remove(task);
    setIsFinished(true);
  };

  return (
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={insets.top + 44}
      style={[styles.screen, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          title: task ? 'Edit task' : 'New task',
          headerRight: task
            ? () => (
                <IconButton
                  icon="trash-can-outline"
                  iconColor={app.onBoard}
                  accessibilityLabel="Delete task"
                  onPress={deleteTask}
                />
              )
            : undefined,
        }}
      />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.form}>
        <Controller
          control={control}
          name="title"
          render={({ field, fieldState }) => (
            <View>
              <TextInput
                mode="outlined"
                label="Title"
                accessibilityLabel="Title"
                autoFocus={!task}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={Boolean(fieldState.error)}
                returnKeyType="done"
              />
              <HelperText
                type="error"
                visible={Boolean(fieldState.error)}
                accessibilityLiveRegion="polite">
                {fieldState.error?.message ?? ' '}
              </HelperText>
            </View>
          )}
        />
        <Controller
          control={control}
          name="description"
          render={({ field, fieldState }) => (
            <View>
              <TextInput
                mode="outlined"
                label="Description (optional)"
                accessibilityLabel="Description, optional"
                multiline
                maxLength={DESCRIPTION_MAX_LENGTH}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={Boolean(fieldState.error)}
                style={styles.description}
              />
            </View>
          )}
        />
        <Controller
          control={control}
          name="dueDate"
          render={({ field }) => (
            <DueDateField value={field.value} today={today} onChange={field.onChange} />
          )}
        />
        <Controller
          control={control}
          name="priority"
          render={({ field }) => (
            <View style={styles.priority}>
              <Text variant="labelLarge">Priority</Text>
              <SegmentedControl
                label="Priority"
                options={PRIORITY_OPTIONS}
                value={field.value}
                onChange={field.onChange}
              />
            </View>
          )}
        />
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        <PrimaryButton onPress={() => void save()}>{task ? 'Save changes' : 'Save task'}</PrimaryButton>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  form: { padding: spacing.lg, gap: spacing.lg },
  description: { minHeight: 112 },
  priority: { gap: spacing.sm },
  footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
});
