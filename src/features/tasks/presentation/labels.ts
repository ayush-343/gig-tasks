import { format } from 'date-fns';

import { addDays, toDate, type CalendarDay } from '../domain/calendar-day';
import type { Priority } from '../domain/task';
import type { StatusFilter } from '../domain/task-list';

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

/** "Thu 24 Dec", with the year only when it isn't this one. */
export function formatDate(day: CalendarDay, today: CalendarDay): string {
  const sameYear = day.slice(0, 4) === today.slice(0, 4);
  return format(toDate(day), sameYear ? 'EEE d MMM' : 'd MMM yyyy');
}

const relativeName = (day: CalendarDay, today: CalendarDay): string | null => {
  if (day === today) return 'Today';
  if (day === addDays(today, 1)) return 'Tomorrow';
  if (day === addDays(today, -1)) return 'Yesterday';
  return null;
};

export const dayName = (day: CalendarDay, today: CalendarDay): string =>
  relativeName(day, today) ?? formatDate(day, today);

/** The date to print beside a day's name, or null when the name already is the date. */
export const dayDate = (day: CalendarDay, today: CalendarDay): string | null =>
  relativeName(day, today) ? formatDate(day, today) : null;

export const overdueLabel = (day: CalendarDay, today: CalendarDay): string =>
  day === addDays(today, -1) ? 'Due yesterday' : `Due ${formatDate(day, today)}`;

export function countLabel(count: number, status: StatusFilter): string {
  if (status === 'todo') return `${count} to do`;
  if (status === 'done') return `${count} done`;
  return count === 1 ? '1 task' : `${count} tasks`;
}
