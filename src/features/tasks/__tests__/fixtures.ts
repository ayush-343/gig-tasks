import { failure, success } from '@/core/result';

import type { Task } from '../domain/task';
import type { TaskRepository } from '../domain/task-repository';

let created = 0;

export const makeTask = (overrides: Partial<Task> = {}): Task => {
  created += 1;
  return {
    id: `task-${created}`,
    title: 'Deliver parcels',
    description: '',
    dueDate: '2026-12-24',
    priority: 'medium',
    completed: false,
    createdAt: created,
    isPendingSync: false,
    ...overrides,
  };
};

/** Behaves like Firestore: writes reach listeners at once and are confirmed later. */
export function createInMemoryTaskRepository(initial: Task[] = []) {
  const tasks = new Map(initial.map((task) => [task.id, task]));
  const listeners = new Set<(tasks: Task[]) => void>();
  let refuseWrites = false;

  const write = async (apply: () => void) => {
    if (refuseWrites) return failure('permission-denied' as const);
    apply();
    listeners.forEach((listener) => listener([...tasks.values()]));
    return success(undefined);
  };
  const change = (id: string, fields: Partial<Task>) =>
    write(() => tasks.set(id, { ...tasks.get(id)!, ...fields }));

  const repository: TaskRepository = {
    observe: (_userId, onChange) => {
      listeners.add(onChange);
      onChange([...tasks.values()]);
      return () => listeners.delete(onChange);
    },
    create: (_userId, draft) =>
      write(() => {
        const task = makeTask(draft);
        tasks.set(task.id, task);
      }),
    update: (_userId, id, draft) => change(id, draft),
    setCompleted: (_userId, id, completed) => change(id, { completed }),
    remove: (_userId, id) => write(() => tasks.delete(id)),
    restore: (_userId, task) => write(() => tasks.set(task.id, task)),
  };

  return {
    repository,
    listenerCount: () => listeners.size,
    refuseWrites: () => {
      refuseWrites = true;
    },
  };
}
