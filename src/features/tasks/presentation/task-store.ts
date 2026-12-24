import { createStore } from 'zustand/vanilla';

import type { Task, TaskDraft } from '../domain/task';
import { DEFAULT_FILTER, type TaskFilter } from '../domain/task-list';
import type { WriteResult } from '../domain/task-repository';
import type { TaskUseCases } from '../domain/use-cases';

/** A short message at the foot of the screen, with an optional way back. */
export type Notice = {
  id: number;
  message: string;
  undo?: () => void;
};

export type TaskState = {
  status: 'loading' | 'ready' | 'failed';
  tasks: Task[];
  filter: TaskFilter;
  notice: Notice | null;

  /** Follows one person's tasks, replacing whoever was followed before. */
  start: (userId: string) => void;
  /** Stops following and forgets everything about that person. */
  stop: () => void;

  setFilter: (change: Partial<TaskFilter>) => void;
  clearFilter: () => void;
  create: (draft: TaskDraft) => void;
  update: (taskId: string, draft: TaskDraft) => void;
  toggleCompleted: (task: Task) => void;
  remove: (task: Task) => void;
  dismissNotice: () => void;
};

const SAVE_FAILED = "That change couldn't be saved. Try again.";

const signedOutState = {
  status: 'loading' as const,
  tasks: [],
  filter: DEFAULT_FILTER,
  notice: null,
};

export const createTaskStore = (useCases: TaskUseCases) =>
  createStore<TaskState>()((set, get) => {
    let userId: string | null = null;
    let unsubscribe: (() => void) | null = null;
    let noticeCount = 0;

    const notify = (message: string, undo?: () => void) =>
      set({ notice: { id: ++noticeCount, message, undo } });

    /**
     * Sends a change without waiting for it: the local copy already shows it.
     * Only a refusal is worth interrupting for, and only for the same person.
     */
    const send = (write: (currentUserId: string) => WriteResult) => {
      const sender = userId;
      if (!sender) return;
      void write(sender).then((result) => {
        if (!result.ok && userId === sender) notify(SAVE_FAILED);
      });
    };

    const setCompleted = (taskId: string, completed: boolean) =>
      send((id) => useCases.setTaskCompleted(id, taskId, completed));

    return {
      ...signedOutState,

      start: (nextUserId) => {
        get().stop();
        userId = nextUserId;
        unsubscribe = useCases.observeTasks(
          nextUserId,
          (tasks) => set({ tasks, status: 'ready' }),
          () => set({ status: 'failed' }),
        );
      },

      stop: () => {
        unsubscribe?.();
        unsubscribe = null;
        userId = null;
        set(signedOutState);
      },

      setFilter: (change) => set(({ filter }) => ({ filter: { ...filter, ...change } })),
      clearFilter: () => set({ filter: DEFAULT_FILTER }),

      create: (draft) => send((id) => useCases.createTask(id, draft)),
      update: (taskId, draft) => send((id) => useCases.updateTask(id, taskId, draft)),

      toggleCompleted: (task) => {
        const completed = !task.completed;
        setCompleted(task.id, completed);
        notify(completed ? 'Task completed' : 'Moved back to To do', () =>
          setCompleted(task.id, task.completed),
        );
      },

      remove: (task) => {
        send((id) => useCases.deleteTask(id, task.id));
        notify('Task deleted', () => send((id) => useCases.restoreTask(id, task)));
      },

      dismissNotice: () => set({ notice: null }),
    };
  });

export type TaskStore = ReturnType<typeof createTaskStore>;
