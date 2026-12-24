import { addDays, isCalendarDay, toCalendarDay, toDate } from '../domain/calendar-day';
import { isOverdue } from '../domain/task';
import { buildDaySections, countByStatus, filterTasks, sortByDueDate } from '../domain/task-list';
import { makeTask } from './fixtures';

const TODAY = '2026-12-24';

describe('calendar day', () => {
  it('keeps the local day at both ends of the clock', () => {
    expect(toCalendarDay(new Date(2026, 11, 24, 0, 0))).toBe(TODAY);
    expect(toCalendarDay(new Date(2026, 11, 24, 23, 59))).toBe(TODAY);
    expect(toDate(TODAY).getHours()).toBe(0);
  });

  it('crosses months, years and leap days', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
  });

  it('rejects days that do not exist', () => {
    expect(isCalendarDay('2026-02-30')).toBe(false);
    expect(isCalendarDay('24/12/2026')).toBe(false);
    expect(isCalendarDay(TODAY)).toBe(true);
  });
});

describe('sorting', () => {
  it('puts the earliest due date first, then the task added first', () => {
    const later = makeTask({ dueDate: '2027-01-02', createdAt: 1 });
    const second = makeTask({ dueDate: TODAY, createdAt: 3 });
    const first = makeTask({ dueDate: TODAY, createdAt: 2 });
    expect(sortByDueDate([later, second, first])).toEqual([first, second, later]);
  });
});

describe('filtering', () => {
  const highTodo = makeTask({ priority: 'high' });
  const highDone = makeTask({ priority: 'high', completed: true });
  const lowTodo = makeTask({ priority: 'low' });
  const tasks = [highTodo, highDone, lowTodo];

  it('combines status and priority', () => {
    expect(filterTasks(tasks, { status: 'todo', priority: 'high' })).toEqual([highTodo]);
    expect(filterTasks(tasks, { status: 'done', priority: 'any' })).toEqual([highDone]);
    expect(filterTasks(tasks, { status: 'all', priority: 'any' })).toEqual(tasks);
    expect(filterTasks(tasks, { status: 'done', priority: 'low' })).toEqual([]);
  });

  it('counts each status under the chosen priority', () => {
    expect(countByStatus(tasks, 'any')).toEqual({ todo: 2, done: 1, all: 3 });
    expect(countByStatus(tasks, 'low')).toEqual({ todo: 1, done: 0, all: 1 });
  });
});

describe('day sections', () => {
  const overdue = makeTask({ dueDate: '2026-12-20' });
  const dueToday = makeTask({ dueDate: TODAY });
  const dueTomorrow = makeTask({ dueDate: '2026-12-25' });
  const donePast = makeTask({ dueDate: '2026-12-21', completed: true });
  const tasks = [dueTomorrow, donePast, dueToday, overdue];

  it('opens today with overdue work in the to-do view', () => {
    expect(buildDaySections(tasks, { status: 'todo', priority: 'any' }, TODAY)).toEqual([
      { day: TODAY, tasks: [overdue, dueToday] },
      { day: '2026-12-25', tasks: [dueTomorrow] },
    ]);
  });

  it('keeps every task under its own date in the other views', () => {
    const sections = buildDaySections(tasks, { status: 'all', priority: 'any' }, TODAY);
    expect(sections.map((section) => section.day)).toEqual([
      '2026-12-20',
      '2026-12-21',
      TODAY,
      '2026-12-25',
    ]);
  });

  it('has no sections when nothing matches', () => {
    expect(buildDaySections([], { status: 'todo', priority: 'any' }, TODAY)).toEqual([]);
  });
});

describe('overdue', () => {
  it('means unfinished and due before today', () => {
    expect(isOverdue(makeTask({ dueDate: '2026-12-23' }), TODAY)).toBe(true);
    expect(isOverdue(makeTask({ dueDate: TODAY }), TODAY)).toBe(false);
    expect(isOverdue(makeTask({ dueDate: '2026-12-23', completed: true }), TODAY)).toBe(false);
  });
});
