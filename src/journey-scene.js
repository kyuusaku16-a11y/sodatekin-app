import { visibleBackgroundId } from './cosmetics.js';
import { continuedDates } from './diet-summary.js';
import { today, validDate, backgroundModeOf } from './model.js';

// The chosen landscape stays put; the sky follows the device's local hour.
export function sceneFor(state, { date = today(), now = new Date(), days } = {}) {
  if (backgroundModeOf(state.settings) !== 'journey' || !validDate(date)) return null;
  const id = visibleBackgroundId(state.settings, days ?? continuedDates(state, date).length);
  if (id === 'studio') return null;
  const hour = now.getHours();
  let period = hour >= 5 && hour < 10 ? 'morning' : hour >= 10 && hour < 16 ? 'day' : hour >= 16 && hour < 19 ? 'evening' : 'night';
  // The home sky follows the active mode. A closed period still includes its
  // last day in condition history, but turning the mode off restores the sky.
  const resting = state.restDays.includes(date) || state.restPeriods.some(period => period.start <= date && period.end === null);
  if (resting && period !== 'night') period = 'evening';
  return { id, period, resting };
}
