import { shiftDate } from './model.js';

export const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];
export const MONDAY_FIRST = [1, 2, 3, 4, 5, 6, 0];
export const weekdayOf = date => new Date(date + 'T00:00:00Z').getUTCDay();

export function routineHistory(workouts, date) {
  const byRoutine = new Map();
  for (const row of workouts) {
    if (!row.routineId || row.date > date) continue;
    const history = byRoutine.get(row.routineId) || { lastDate: null, sets: 0 };
    if (!history.lastDate || row.date > history.lastDate) history.lastDate = row.date;
    if (row.date === date) history.sets += row.sets;
    byRoutine.set(row.routineId, history);
  }
  return byRoutine;
}

export function routineOnDay(routine, byRoutine, date, today) {
  const { lastDate = null, sets = 0 } = byRoutine.get(routine.id) || {};
  const { mode, weekdays, restDays } = routine.schedule;
  const nextDate = mode === 'interval' && lastDate ? shiftDate(lastDate, restDays + 1) : null;
  let scheduled = false;
  if (mode === 'weekday') scheduled = weekdays.includes(weekdayOf(date));
  if (mode === 'interval') scheduled = date === today ? !nextDate || nextDate <= date : nextDate === date;
  return { lastDate, sets, nextDate, show: scheduled || sets > 0 };
}
