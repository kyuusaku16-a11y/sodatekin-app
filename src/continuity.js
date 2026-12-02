import { recordKindsByDate } from './diet-summary.js';
import { isPaused, shiftDate, validDate } from './model.js';

const DAY_MS = 86400000;
const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];
const KIND_LABELS = { weight: '体重', meal: '食事', workout: '筋トレ' };
// 1日だけ空く日はふつうにあるので、2日以上続けて空いた後の記録を「戻ってきた」と数える。
export const COMEBACK_GAP = 2;

const daysBetween = (from, to) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);

function firstRecordDate(state, date) {
  let first = null;
  for (const rows of [state.workouts, state.meals, state.weights]) {
    for (const record of rows ?? []) {
      if (validDate(record?.date) && record.date <= date && (!first || record.date < first)) first = record.date;
    }
  }
  return first;
}

/**
 * 直近 `span` 日（今日を含む）の続け方を、保存せずに記録から作る。
 * 使い始める前の日は数えない。休養日・休養モードの日は「空いた日」に含めない。
 */
export function continuityReview(state, date, span = 28) {
  if (!validDate(date)) throw new RangeError('振り返りの日付が正しくありません。');
  const first = firstRecordDate(state, date);
  const windowStart = shiftDate(date, -(span - 1));
  if (!first) return { empty: true, span, from: windowStart, to: date };
  const from = first > windowStart ? first : windowStart;
  const kindsByDate = recordKindsByDate(state, from, date);
  const rests = new Set(state.restDays ?? []);
  const days = Array.from({ length: daysBetween(from, date) + 1 }, (_, index) => {
    const day = shiftDate(from, index);
    const recorded = kindsByDate.get(day);
    const kinds = Object.keys(KIND_LABELS).filter(kind => recorded?.has(kind));
    return { date: day, kinds, rest: rests.has(day) || isPaused(state, day) };
  });

  let gap = 0, longestGap = 0, comebacks = 0;
  for (const day of days) {
    if (day.kinds.length) {
      if (gap >= COMEBACK_GAP) comebacks++;
      gap = 0;
    } else if (!day.rest) {
      gap++;
      longestGap = Math.max(longestGap, gap);
    }
  }

  const kinds = Object.fromEntries(Object.keys(KIND_LABELS).map(kind => [kind, days.filter(day => day.kinds.includes(kind)).length]));
  const weeks = Array.from({ length: Math.ceil(span / 7) }, (_, index) => {
    const start = shiftDate(windowStart, index * 7);
    const end = shiftDate(start, 6) < date ? shiftDate(start, 6) : date;
    const inWeek = days.filter(day => day.date >= start && day.date <= end);
    return { start: inWeek[0]?.date ?? start, end, counted: inWeek.length, continued: inWeek.filter(day => day.kinds.length).length };
  });

  // 曜日ごとの続いた日。差がない（全曜日が同じ）ときや記録が少ないときは出さない。
  const byWeekday = Array(7).fill(0);
  for (const day of days) if (day.kinds.length) byWeekday[new Date(`${day.date}T00:00:00Z`).getUTCDay()]++;
  const continued = days.filter(day => day.kinds.length).length;
  const best = Math.max(...byWeekday);
  const strongWeekdays = continued >= 7 && byWeekday.some(count => count < best)
    ? byWeekday.flatMap((count, weekday) => count === best ? [WEEKDAYS[weekday]] : [])
    : [];

  return {
    empty: false, span, from, to: date,
    counted: days.length, continued, kinds, weeks, comebacks, longestGap, strongWeekdays,
    startedInWindow: first > windowStart, days,
  };
}

/** 貼り付けて共有できる短い文章。体重などの値は含めず、記録した種類だけを書く。 */
export function continuityText(review) {
  if (review.empty) return 'まだ記録がありません。';
  const md = day => `${Number(day.slice(5, 7))}/${Number(day.slice(8))}`;
  const lines = [
    `BODYARC 続け方の振り返り（${md(review.from)}〜${md(review.to)}）`,
    `続いた日 ${review.continued}/${review.counted}日（体重${review.kinds.weight}・食事${review.kinds.meal}・筋トレ${review.kinds.workout}日）`,
    `2日以上空いたあと戻ってきた回数 ${review.comebacks}回、いちばん長く空いた間 ${review.longestGap}日`,
  ];
  for (const day of review.days) {
    const weekday = WEEKDAYS[new Date(`${day.date}T00:00:00Z`).getUTCDay()];
    const kinds = day.kinds.map(kind => KIND_LABELS[kind]).join('・');
    lines.push(`${md(day.date)}(${weekday}) ${kinds || (day.rest ? '休養' : '—')}`);
  }
  return lines.join('\n');
}
