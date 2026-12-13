import { earnedBadges } from './badges.js';
import { continuedDates } from './diet-summary.js';
import { today } from './model.js';
import { weeklyDigest } from './weekly-digest.js';

export const DAY_MILESTONES = [3, 7, 14, 30, 50, 100, 250, 365, 500, 1000];

export function newestHistoryFirst(a, b) {
  const byDay = b.date.localeCompare(a.date);
  if (byDay) return byDay;
  if (a.kind === 'rest' || b.kind === 'rest') return Number(a.kind === 'rest') - Number(b.kind === 'rest');
  return Date.parse(b.createdAt) - Date.parse(a.createdAt);
}

export function journeyOf(state, date = today()) {
  const dates = continuedDates(state, date);
  return {
    badges: earnedBadges(state, date), days: dates.length,
    firstDate: dates[0] ?? null, lastDate: dates.at(-1) ?? null,
  };
}

export function weekOf(state, date = today()) {
  return weeklyDigest(state, { today: date });
}
