import { z } from 'zod';

import { isCalendarDay } from '../domain/calendar-day';
import { DESCRIPTION_MAX_LENGTH, PRIORITIES, TITLE_MAX_LENGTH, type TaskDraft } from '../domain/task';

export const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Enter a title.')
    .max(TITLE_MAX_LENGTH, `Keep the title under ${TITLE_MAX_LENGTH + 1} characters.`),
  description: z
    .string()
    .trim()
    .max(DESCRIPTION_MAX_LENGTH, `Keep the description under ${DESCRIPTION_MAX_LENGTH + 1} characters.`),
  dueDate: z.string().refine(isCalendarDay, 'Choose a due date.'),
  priority: z.enum(PRIORITIES),
}) satisfies z.ZodType<TaskDraft>;
