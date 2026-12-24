import { Stack } from 'expo-router';
import { useEffect } from 'react';

import { fontFamily, useAppTheme } from '@/core/theme/theme';
import { useAuth, useTasks } from '@/di/hooks';

/** Everything in here belongs to one signed-in person, so their tasks follow this layout. */
export default function AppLayout() {
  const { app, colors } = useAppTheme();
  const userId = useAuth((state) => state.user?.id);
  const start = useTasks((state) => state.start);
  const stop = useTasks((state) => state.stop);

  useEffect(() => {
    if (!userId) return;
    start(userId);
    return stop;
  }, [userId, start, stop]);

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: app.board },
        headerTintColor: app.onBoard,
        headerTitleStyle: { fontFamily: fontFamily.bold, fontSize: 21 },
        headerShadowVisible: false,
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: colors.background },
      }}>
      <Stack.Screen name="index" options={{ title: 'Tasks', headerShown: false }} />
      <Stack.Screen name="task/new" options={{ title: 'New task' }} />
      <Stack.Screen name="task/[id]" options={{ title: 'Edit task' }} />
    </Stack>
  );
}
