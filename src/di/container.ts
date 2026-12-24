/**
 * The only file that knows which implementations the app runs on. Swapping
 * Firebase for another backend means writing two repositories and changing them here.
 */
import { createFirebaseAuthRepository } from '@/features/auth/data/firebase-auth-repository';
import { createAuthUseCases } from '@/features/auth/domain/use-cases';
import { createAuthStore } from '@/features/auth/presentation/auth-store';
import { createFirestoreTaskRepository } from '@/features/tasks/data/firestore-task-repository';
import { createTaskUseCases } from '@/features/tasks/domain/use-cases';
import { createTaskStore } from '@/features/tasks/presentation/task-store';

export const authStore = createAuthStore(createAuthUseCases(createFirebaseAuthRepository()));
export const taskStore = createTaskStore(createTaskUseCases(createFirestoreTaskRepository()));
