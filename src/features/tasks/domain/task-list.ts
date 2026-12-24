import type { CalendarDay } from './calendar-day';
import type { Priority, Task } from './task';

export type StatusFilter = 'todo' | 'done' | 'all';
export type PriorityFilter = Priority | 'any';

export type TaskFilter = {
  status: StatusFilter;
  priority: PriorityFilter;
};

export type DaySection = {
  day: CalendarDay;
  tasks: Task[];
};

export const DEFAULT_FILTER: TaskFilter = { status: 'todo', priority: 'any' };

const matchesPriority = (task: Pick<Task, 'priority'>, priority: PriorityFilter) =>
  priority === 'any' || task.priority === priority;

const matchesStatus = (task: Pick<Task, 'completed'>, status: StatusFilter) =>
  status === 'all' || task.completed === (status === 'done');

export const isVisible = (
  task: Pick<Task, 'completed' | 'priority'>,
  { status, priority }: TaskFilter,
): boolean => matchesStatus(task, status) && matchesPriority(task, priority);

export const filterTasks = (tasks: Task[], filter: TaskFilter): Task[] =>
  tasks.filter((task) => isVisible(task, filter));

/** Earliest due date first. Tasks due on the same day keep the order they were added. */
export const sortByDueDate = (tasks: Task[]): Task[] =>
  [...tasks].sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.createdAt - b.createdAt);

/** How many tasks each status holds under the chosen priority. */
export function countByStatus(
  tasks: Task[],
  priority: PriorityFilter,
): Record<StatusFilter, number> {
  const matching = tasks.filter((task) => matchesPriority(task, priority));
  const done = matching.filter((task) => task.completed).length;
  return { todo: matching.length - done, done, all: matching.length };
}

/**
 * Filters, sorts and splits tasks into days. In the to-do view overdue tasks open
 * the Today section, because today is when they need doing. The other views are a
 * record, so there every task stays under its own date.
 */
export function buildDaySections(
  tasks: Task[],
  filter: TaskFilter,
  today: CalendarDay,
): DaySection[] {
  const sections: DaySection[] = [];

  for (const task of sortByDueDate(filterTasks(tasks, filter))) {
    const day = filter.status === 'todo' && task.dueDate < today ? today : task.dueDate;
    const current = sections.at(-1);
    if (current?.day === day) {
      current.tasks.push(task);
    } else {
      sections.push({ day, tasks: [task] });
    }
  }

  return sections;
}
