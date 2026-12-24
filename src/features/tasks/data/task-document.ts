import { z } from 'zod';

import { isCalendarDay } from '../domain/calendar-day';
import { PRIORITIES, type Task } from '../domain/task';

const timestamp = z.custom<{ toMillis(): number }>(
  (value) => typeof (value as { toMillis?: unknown } | null)?.toMillis === 'function',
);

const taskDocument = z.object({
  title: z.string().min(1),
  description: z.string(),
  dueDate: z.string().refine(isCalendarDay),
  priority: z.enum(PRIORITIES),
  completed: z.boolean(),
  // Can be missing until the server has filled it in for a task created on this phone.
  createdAt: timestamp.nullish(),
});

/** Returns null for a document this version of the app cannot read. */
export function toTask(id: string, data: unknown, isPendingSync: boolean): Task | null {
  const parsed = taskDocument.safeParse(data);
  if (!parsed.success) return null;

  const { createdAt, ...fields } = parsed.data;
  return { id, ...fields, createdAt: createdAt?.toMillis() ?? Date.now(), isPendingSync };
}
