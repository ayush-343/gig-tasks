import { startOfTomorrow } from 'date-fns';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { toCalendarDay, type CalendarDay } from '../../domain/calendar-day';

/** Today's date. Moves on at midnight, and when the app is reopened on a later day. */
export function useToday(): CalendarDay {
  const [today, setToday] = useState(() => toCalendarDay(new Date()));

  useEffect(() => {
    const refresh = () => setToday(toCalendarDay(new Date()));
    const midnight = setTimeout(refresh, startOfTomorrow().getTime() - Date.now() + 1000);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => {
      clearTimeout(midnight);
      subscription.remove();
    };
  }, [today]);

  return today;
}
