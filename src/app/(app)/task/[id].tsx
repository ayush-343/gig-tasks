import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { useTasks } from '@/di/hooks';
import { TaskEditorScreen } from '@/features/tasks/presentation/screens/task-editor-screen';

export default function EditTaskRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const current = useTasks((state) => state.tasks.find((task) => task.id === id));
  // Edits start from the task as it was opened, and survive it changing on another phone.
  const [opened] = useState(current);

  return opened ? <TaskEditorScreen task={opened} /> : <Redirect href="/" />;
}
