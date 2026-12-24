import { addDays as addDaysToDate, format, isValid, parse } from 'date-fns';

/**
 * A day on the calendar, written `YYYY-MM-DD`. A due date has no time or time zone,
 * so storing it as a timestamp could move it to the day before. As text it stays
 * put, and it sorts correctly.
 */
export type CalendarDay = string;

const PATTERN = 'yyyy-MM-dd';

export const toCalendarDay = (date: Date): CalendarDay => format(date, PATTERN);

/** Midnight on that day in the phone's own time zone. */
export const toDate = (day: CalendarDay): Date => parse(day, PATTERN, new Date(0));

export const addDays = (day: CalendarDay, amount: number): CalendarDay =>
  toCalendarDay(addDaysToDate(toDate(day), amount));

export const isCalendarDay = (value: string): boolean =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) && isValid(toDate(value));
