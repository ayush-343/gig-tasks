import type { Result } from '@/core/result';

import type { Task, TaskDraft } from './task';

export type TaskFailure = 'invalid-task' | 'permission-denied' | 'unknown';

/**
 * Writes appear in `observe` at once, with or without a connection. Their promise
 * settles only when the server answers, which offline can be much later, so
 * callers must not hold the interface waiting for it.
 */
export type WriteResult = Promise<Result<void, TaskFailure>>;

export interface TaskRepository {
  /**
   * `isConfirmed` is false while the tasks come only from this phone and the server
   * has not answered, so an empty list may simply not have loaded yet.
   */
  observe(
    userId: string,
    onChange: (tasks: Task[], isConfirmed: boolean) => void,
    onFailure: (reason: TaskFailure) => void,
  ): () => void;
  create(userId: string, draft: TaskDraft): WriteResult;
  update(userId: string, taskId: string, draft: TaskDraft): WriteResult;
  setCompleted(userId: string, taskId: string, completed: boolean): WriteResult;
  remove(userId: string, taskId: string): WriteResult;
  /** Puts a removed task back exactly as it was. */
  restore(userId: string, task: Task): WriteResult;
  /** Resolves once the server has every change made on this phone, even before a restart. */
  whenSynced(): Promise<void>;
}
