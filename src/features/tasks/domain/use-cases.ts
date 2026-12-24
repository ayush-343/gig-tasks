import { failure } from '@/core/result';

import { isValidDraft, normalizeDraft, type Task, type TaskDraft } from './task';
import type { TaskRepository, WriteResult } from './task-repository';

export const createTaskUseCases = (repository: TaskRepository) => {
  const withValidDraft = async (
    draft: TaskDraft,
    write: (clean: TaskDraft) => WriteResult,
  ): WriteResult => {
    const clean = normalizeDraft(draft);
    return isValidDraft(clean) ? write(clean) : failure('invalid-task');
  };

  return {
    observeTasks: (...args: Parameters<TaskRepository['observe']>) => repository.observe(...args),

    createTask: (userId: string, draft: TaskDraft) =>
      withValidDraft(draft, (clean) => repository.create(userId, clean)),

    updateTask: (userId: string, taskId: string, draft: TaskDraft) =>
      withValidDraft(draft, (clean) => repository.update(userId, taskId, clean)),

    setTaskCompleted: (userId: string, taskId: string, completed: boolean) =>
      repository.setCompleted(userId, taskId, completed),

    deleteTask: (userId: string, taskId: string) => repository.remove(userId, taskId),

    restoreTask: (userId: string, task: Task) => repository.restore(userId, task),
  };
};

export type TaskUseCases = ReturnType<typeof createTaskUseCases>;
