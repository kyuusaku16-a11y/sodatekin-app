import { continuedRecords } from './diet-summary.js';

const BADGES = [
  { id: 'weight-line', name: '点が線になった', detail: '体重を2日分記録', icon: 'badgeLine' },
  { id: 'weekly-table', name: '食卓の一週間', detail: '食事を7日分記録', icon: 'meal' },
  { id: 'familiar-exercise', name: 'おなじみの種目', detail: '同じ種目を3日分記録', icon: 'badgeExercise' },
];

const thresholdDate = (dates, count) => dates.size >= count ? [...dates].sort()[count - 1] : null;

export function earnedBadges(state, date) {
  const weights = new Set(), meals = new Set(), exercises = new Map();
  for (const { record, kind } of continuedRecords(state, '', date)) {
    if (kind === 'weight') weights.add(record.date);
    if (kind === 'meal') meals.add(record.date);
    if (kind === 'workout') {
      if (!exercises.has(record.exerciseId)) exercises.set(record.exerciseId, new Set());
      exercises.get(record.exerciseId).add(record.date);
    }
  }
  const exerciseDate = [...exercises.values()].map(days => thresholdDate(days, 3)).filter(Boolean).sort()[0];
  const dates = { 'weight-line': thresholdDate(weights, 2), 'weekly-table': thresholdDate(meals, 7), 'familiar-exercise': exerciseDate };
  return BADGES.filter(badge => dates[badge.id]).map(badge => ({ ...badge, date: dates[badge.id] }))
    .sort((a, b) => b.date.localeCompare(a.date));
}
