import { continuedRecords } from './diet-summary.js';
import { exerciseById } from './exercise-catalog.js';
import { isPaused, shiftDate, today as currentDate, validDate } from './model.js';
import { PARTS } from './rules.js';

export function weeklyDigest(state, { weekOffset = 0, today = currentDate() } = {}) {
  if (!validDate(today)) throw new RangeError('振り返りの日付が正しくありません。');
  if (weekOffset !== 0 && weekOffset !== -1) throw new RangeError('今週か先週を選んでください。');
  const weekday = new Date(`${today}T00:00:00Z`).getUTCDay();
  const start = shiftDate(today, -((weekday + 6) % 7) + weekOffset * 7);
  const end = shiftDate(start, 6);
  const through = end < today ? end : today;
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = shiftDate(start, i);
    const future = date > today;
    return {
      date, future, today: date === today, weight: false, meal: false, trained: false, sets: 0,
      rest: !future && (state.restDays.includes(date) || isPaused(state, date)),
    };
  });
  const byDate = new Map(days.map(day => [day.date, day]));
  const setsByPart = new Map();
  const partDays = new Map();
  for (const { kind, record } of continuedRecords(state, start, through)) {
    const day = byDate.get(record.date);
    if (kind === 'workout') {
      day.trained = true;
      day.sets += record.sets;
      const exercise = exerciseById(state, record.exerciseId);
      for (const id of new Set([...exercise.primary, ...exercise.secondary])) {
        setsByPart.set(id, (setsByPart.get(id) ?? 0) + record.sets);
        if (!partDays.has(id)) partDays.set(id, new Map());
        const dates = partDays.get(id);
        const row = dates.get(record.date) ?? {date:record.date, primary:0, secondary:0};
        row[exercise.primary.includes(id) ? 'primary' : 'secondary'] += record.sets;
        dates.set(record.date, row);
      }
    } else {
      day[kind] = true;
    }
  }
  const continuedDays = days.filter(day => day.trained || day.meal || day.weight).length;
  const restDays = days.filter(day => day.rest).length;
  return {
    weekOffset, start, end, through, days, continuedDays, restDays,
    isCurrent: weekOffset === 0, partial: through < end,
    sets: days.reduce((total, day) => total + day.sets, 0),
    parts: PARTS.map(part => ({
      ...part, sets: setsByPart.get(part.id) ?? 0,
      breakdown: days.flatMap(day => partDays.get(part.id)?.get(day.date) ?? []),
    })),
    trainedDays: days.filter(day => day.trained).length,
    mealDays: days.filter(day => day.meal).length,
    weightDays: days.filter(day => day.weight).length,
    goal: state.settings.weeklyGoal ?? null,
  };
}
