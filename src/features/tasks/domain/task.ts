import { isCalendarDay, type CalendarDay } from './calendar-day';

export const PRIORITIES = ['low', 'medium', 'high'] as const;
export type Priority = (typeof PRIORITIES)[number];

export const TITLE_MAX_LENGTH = 100;
export const DESCRIPTION_MAX_LENGTH = 1000;

/** What a person types in. Everything else about a task is added by the app. */
export type TaskDraft = {
  title: string;
  description: string;
  dueDate: CalendarDay;
  priority: Priority;
};

export type Task = TaskDraft & {
  id: string;
  completed: boolean;
  /** Milliseconds since 1970. Orders tasks that are due on the same day. */
  createdAt: number;
  /** True while a change exists only on this phone. */
  isPendingSync: boolean;
};

export const normalizeDraft = (draft: TaskDraft): TaskDraft => ({
  title: draft.title.trim(),
  description: draft.description.trim(),
  dueDate: draft.dueDate,
  priority: draft.priority,
});

export const isValidDraft = (draft: TaskDraft): boolean =>
  draft.title.length > 0 &&
  draft.title.length <= TITLE_MAX_LENGTH &&
  draft.description.length <= DESCRIPTION_MAX_LENGTH &&
  isCalendarDay(draft.dueDate) &&
  PRIORITIES.includes(draft.priority);

export const isOverdue = (task: Task, today: CalendarDay): boolean =>
  !task.completed && task.dueDate < today;
