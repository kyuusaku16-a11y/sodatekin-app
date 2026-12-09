import { DAY_MILESTONES } from './journey.js';

// dates is the sorted list of distinct days returned by continuedDates.
export function earnedDayBadges(dates) {
  return DAY_MILESTONES.filter(days => days <= dates.length)
    .map(days => ({ days, date: dates[days - 1] })).reverse();
}

export function dailyPraise(previousJourney, dates, result, today, praisedOn) {
  if (!result || !['weight', 'meal', 'workout'].includes(result.kind) || result.date !== today ||
      praisedOn === today || previousJourney.lastDate === today ||
      dates.at(-1) !== today || dates.length !== previousJourney.days + 1) return null;
  const days = dates.length;
  return { days, date: today, kind: result.kind, milestone: DAY_MILESTONES.includes(days) };
}

export function dailyPraiseLine(days) {
  return `通算${days}日目`;
}
