import { useStore } from 'zustand';

import type { AuthState } from '@/features/auth/presentation/auth-store';
import type { TaskState } from '@/features/tasks/presentation/task-store';

import { authStore, taskStore } from './container';

export const useAuth = <T>(selector: (state: AuthState) => T): T => useStore(authStore, selector);
export const useTasks = <T>(selector: (state: TaskState) => T): T => useStore(taskStore, selector);

/** Stops reading tasks before the session ends, so Firestore never refuses a live listener. */
export async function endSession() {
  taskStore.getState().stop();
  return authStore.getState().signOut();
}
