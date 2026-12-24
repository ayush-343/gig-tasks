import { createStore } from 'zustand/vanilla';

import type { Task, TaskDraft } from '../domain/task';
import { DEFAULT_FILTER, isVisible, type TaskFilter } from '../domain/task-list';
import type { WriteResult } from '../domain/task-repository';
import type { TaskUseCases } from '../domain/use-cases';

/** A short message at the foot of the screen, with an optional next step. */
export type Notice = {
  id: number;
  message: string;
  action?: { label: string; run: () => void };
};

export type TaskState = {
  /** `unconfirmed` means nothing is saved on this phone and the server hasn't answered. */
  status: 'loading' | 'unconfirmed' | 'ready' | 'failed';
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
  update: (task: Task, draft: TaskDraft) => void;
  toggleCompleted: (task: Task) => void;
  remove: (task: Task) => void;
  dismissNotice: () => void;
  /** Whether some changes exist only on this phone. */
  hasUnsyncedChanges: () => Promise<boolean>;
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

    const notify = (message: string, action?: Notice['action']) =>
      set({ notice: { id: ++noticeCount, message, action } });

    /** Confirms a save, and offers a way to the task when the filters are hiding it. */
    const notifySaved = (message: string, saved: Pick<Task, 'completed' | 'priority'>) => {
      const show = () => set({ filter: { status: saved.completed ? 'done' : 'todo', priority: 'any' } });
      notify(message, isVisible(saved, get().filter) ? undefined : { label: 'Show', run: show });
    };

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
          (tasks, isConfirmed) =>
            set(({ status }) => ({
              tasks,
              status:
                isConfirmed || tasks.length > 0 || status === 'ready' ? 'ready' : 'unconfirmed',
            })),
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

      create: (draft) => {
        send((id) => useCases.createTask(id, draft));
        notifySaved('Task added', { completed: false, priority: draft.priority });
      },

      update: (task, draft) => {
        send((id) => useCases.updateTask(id, task.id, draft));
        notifySaved('Changes saved', { completed: task.completed, priority: draft.priority });
      },

      toggleCompleted: (task) => {
        const completed = !task.completed;
        setCompleted(task.id, completed);
        notify(completed ? 'Task completed' : 'Moved back to To do', {
          label: 'Undo',
          run: () => setCompleted(task.id, task.completed),
        });
      },

      remove: (task) => {
        send((id) => useCases.deleteTask(id, task.id));
        notify('Task deleted', {
          label: 'Undo',
          run: () => send((id) => useCases.restoreTask(id, task)),
        });
      },

      dismissNotice: () => set({ notice: null }),
      hasUnsyncedChanges: useCases.hasUnsyncedChanges,
    };
  });

export type TaskStore = ReturnType<typeof createTaskStore>;
