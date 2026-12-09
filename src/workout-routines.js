import { shiftDate } from './model.js';
import { exercisesFor } from './exercise-catalog.js';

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

function intervalNextDate(schedule, lastDate) {
  return schedule.mode === 'interval' && lastDate ? shiftDate(lastDate, schedule.restDays + 1) : null;
}

function isScheduled(schedule, day, weekday, today, nextDate) {
  if (schedule.mode === 'weekday') return schedule.weekdays.includes(weekday);
  if (schedule.mode === 'interval') return day === today ? !nextDate || nextDate <= day : nextDate === day;
  return false;
}

export function routineOnDay(routine, byRoutine, date, today) {
  const { lastDate = null, sets = 0 } = byRoutine.get(routine.id) || {};
  const nextDate = intervalNextDate(routine.schedule, lastDate);
  const scheduled = isScheduled(routine.schedule, date, weekdayOf(date), today, nextDate);
  return { lastDate, sets, nextDate, show: scheduled || sets > 0 };
}

export function calendarWorkouts(state, first, last, today) {
  const days = new Map();
  const partsByExercise = new Map(exercisesFor(state).map(ex => [ex.id, ex.primary]));
  function entry(date) {
    if (!days.has(date)) days.set(date, { recorded: new Set(), planned: new Set(), routines: [] });
    return days.get(date);
  }
  for (const row of state.workouts) {
    if (row.date < first || row.date > last || row.date > today) continue;
    const recorded = entry(row.date).recorded;
    for (const part of partsByExercise.get(row.exerciseId)) recorded.add(part);
  }
  const routines = state.settings.workoutRoutines.filter(r => r.schedule.mode !== 'manual');
  if (last < today || !routines.length) return days;
  const history = routineHistory(state.workouts, today);
  const plans = routines.map(routine => ({
    routine,
    nextDate: intervalNextDate(routine.schedule, history.get(routine.id)?.lastDate),
    parts: new Set(routine.exerciseIds.flatMap(id => partsByExercise.get(id))),
  }));
  for (let day = first < today ? today : first; day <= last; day = shiftDate(day, 1)) {
    const weekday = weekdayOf(day);
    for (const { routine, parts, nextDate } of plans) {
      if (!isScheduled(routine.schedule, day, weekday, today, nextDate)) continue;
      const training = entry(day);
      training.routines.push(routine);
      for (const part of parts) training.planned.add(part);
    }
  }
  return days;
}
