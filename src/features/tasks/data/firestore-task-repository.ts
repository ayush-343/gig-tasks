import {
  collection,
  deleteDoc,
  doc,
  getFirestore,
  onSnapshot,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from '@react-native-firebase/firestore';

import { failure, success } from '@/core/result';

import type { Task } from '../domain/task';
import type { TaskFailure, TaskRepository, WriteResult } from '../domain/task-repository';
import { toTask } from './task-document';

const tasksOf = (userId: string) => collection(getFirestore(), 'users', userId, 'tasks');
const taskAt = (userId: string, taskId: string) => doc(tasksOf(userId), taskId);

const toTaskFailure = (error: unknown): TaskFailure =>
  (error as { code?: unknown } | null)?.code === 'firestore/permission-denied'
    ? 'permission-denied'
    : 'unknown';

async function settle(write: Promise<void>): WriteResult {
  try {
    await write;
    return success(undefined);
  } catch (error) {
    return failure(toTaskFailure(error));
  }
}

export const createFirestoreTaskRepository = (): TaskRepository => ({
  observe: (userId, onChange, onFailure) =>
    onSnapshot(
      tasksOf(userId),
      { includeMetadataChanges: true },
      (snapshot) => {
        const tasks = snapshot.docs
          .map((entry) => toTask(entry.id, entry.data(), entry.metadata.hasPendingWrites))
          .filter((task): task is Task => task !== null);
        onChange(tasks);
      },
      (error) => onFailure(toTaskFailure(error)),
    ),

  create: (userId, draft) =>
    settle(
      setDoc(doc(tasksOf(userId)), {
        ...draft,
        completed: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    ),

  update: (userId, taskId, draft) =>
    settle(updateDoc(taskAt(userId, taskId), { ...draft, updatedAt: serverTimestamp() })),

  setCompleted: (userId, taskId, completed) =>
    settle(updateDoc(taskAt(userId, taskId), { completed, updatedAt: serverTimestamp() })),

  remove: (userId, taskId) => settle(deleteDoc(taskAt(userId, taskId))),

  restore: (userId, { id, title, description, dueDate, priority, completed, createdAt }) =>
    settle(
      setDoc(taskAt(userId, id), {
        title,
        description,
        dueDate,
        priority,
        completed,
        createdAt: Timestamp.fromMillis(createdAt),
        updatedAt: serverTimestamp(),
      }),
    ),
});
