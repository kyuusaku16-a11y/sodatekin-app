import { today, shiftDate, dayNumber } from './model.js';
import { weekdayOf, WEEKDAYS } from './workout-routines.js';
import { continuedDays, recordKindsByDate } from './diet-summary.js';
import { icon, recordMark } from './character.js';
import { calorieComparison } from './calorie-view.js';
import { NUTRIENTS, nutrientText } from './foods.js';

const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const journalRule = '<span class="journal-rule" aria-hidden="true"></span>';

const brandImage = '<img src="./src/assets/bodyarc-logo.svg" width="1477" height="266" alt="BODYARC">';
function brandLink(showReturn) {
  return `<a href="#home" class="brand" data-action="home" aria-label="BODYARC ホームへ">${brandImage}${showReturn ? '<span class="brand-return" aria-hidden="true">‹ 今日</span>' : ''}</a>`;
}
export const homeLogo = brandLink(false);
const headingDate = new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', month: 'long', day: 'numeric', weekday: 'short' });
const clock = new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

export function pageTitle(title, day = today()) {
  const date = headingDate.format(new Date(day + 'T00:00:00+09:00'));
  return `<div class="page-title-row">${brandLink(title !== '今日')}<div class="page-date"><time datetime="${day}">${date}</time></div><h1>${esc(title)}</h1></div>`;
}

export function journalArc(recorded) {
  return `<span class="journal-arc" aria-hidden="true">${recorded ? '<i class="arc-grain"></i>' : ''}</span>`;
}

// Display the calendar in Sunday-first order. Weekly goals still use the original Monday start.
export function calendarStrip(day) {
  const start = shiftDate(day, -weekdayOf(day));
  return WEEKDAYS.map((weekday, i) => ({ date:shiftDate(start, i), weekday }));
}

export function journalHeading(state, day) {
  const days = calendarStrip(day);
  const recorded = recordKindsByDate(state, days[0].date, day);
  const strip = days.map(({ date, weekday }) => {
    const today = date === day, future = date > day;
    const label = `${Number(date.slice(5, 7))}月${Number(date.slice(8))}日（${weekday}）${recorded.has(date) ? '、記録あり' : ''}`;
    const status = recorded.has(date) ? recordMark(true) : today ? '<i class="today-point" aria-hidden="true"></i>' : '';
    const content = `<span>${weekday}</span><b>${Number(date.slice(8))}</b>${status}`;
    if (future) return `<li><time class="journal-day" datetime="${date}">${content}</time></li>`;
    return `<li><button type="button" class="journal-day${recorded.has(date) ? ' is-recorded' : ''}" data-action="calendar-day" data-id="${date}" aria-label="${label}"${today ? ' aria-current="date"' : ''}>${content}</button></li>`;
  }).join('');
  return `<header class="journal-heading">${pageTitle('今日', day)}
    <div class="journal-week-heading"><span>今週</span>${journalRule}${homeReadings(continuedDays(state, day))}${journalArc(recorded.has(day))}</div>
    <ol class="journal-week" aria-label="今週の記録">${strip}</ol></header>`;
}

export function journalTime(record) {
  if (!/[T\s]\d{2}:\d{2}/.test(record.createdAt ?? '')) return '';
  const instant = new Date(record.createdAt);
  if (!Number.isFinite(instant.getTime()) || today(instant) !== record.date) return '';
  return `<time datetime="${instant.toISOString()}" title="記録時刻">${clock.format(instant)}</time>`;
}

export function sakuraMessage(line) {
  return `<span class="manager-reply"><img src="./src/assets/character/manager.webp" width="368" height="480" alt=""><span><strong>サクラ</strong><small>マネージャー</small><span class="manager-line">${esc(line)}</span></span></span>`;
}

export function sakuraHomeLine(checks, { first, resting }) {
  if (checks.workoutSets) return 'おつかれさま！ 筋トレの「内訳」で、今日のセットを見返せるよ。';
  if (checks.weightKg !== null) return '今日の体重、残せたね。「カレンダー」の体重グラフでこれまでの変化を見られるよ。';
  if (checks.mealCount) return '今日の食事、残せたね。量を直したいときは、食品の「編集」を押してね。';
  if (resting) return '今日はゆっくり過ごそう。記録したいものがあれば、いつでも声をかけてね。';
  if (first) return '今日はどれを記録する？ ひとつ選んでね。';
  return '今日は何を残そうか？ ひとつ記録できたら、それで「続いた日」だよ。';
}

export function emptyTodayMessage({ returning = false, withSakura = false, previous = null } = {}) {
  const lead = returning ? 'おかえりなさい。今日もひとつから。' : '食事や筋トレからも始められます。';
  const welcome = returning && withSakura ? sakuraMessage(lead) : `<p class="daily-empty">${lead}</p>`;
  const previousDate = previous && `${Number(previous.date.slice(5,7))}/${Number(previous.date.slice(8))}`;
  return `<div class="daily-starts">
    <button type="button" class="start-weight" data-action="weight-entry" data-id="weight" aria-haspopup="dialog">
      <img class="scale-illustration" src="./src/assets/scale.svg" width="360" height="228" alt="">
      <span class="start-label">体重を記録${icon('arrow')}</span>
    </button>
    ${previous ? `<button class="previous-reading" type="button" data-action="home-reading" data-id="weight" aria-haspopup="dialog">前回 ${previousDate}　${previous.kg.toFixed(1)} kg ${icon('chevron')}</button>` : ''}
    ${returning || !previous ? welcome : ''}
  </div>`;
}

export function homeReadings(days) {
  let continued = '';
  if (days.thisMonth) continued = `今月の記録<strong>${esc(days.thisMonth)}日</strong>`;
  else if (days.lastMonth) continued = `今月はこれから<small>先月 ${esc(days.lastMonth)}日</small>`;
  return continued ? `<div class="home-readings">${continued}</div>` : '';
}

export function recordGlyph(kind) {
  const glyph = { weight:'scale', food:'meal', workout:'dumbbell', rest:'moon' }[kind];
  return `<span class="record-glyph glyph-${kind}" aria-hidden="true">${icon(glyph)}</span>`;
}

// 体重は1日の数字より流れで見る。7日平均が2件以上か、先週と比べられるときだけ添える。
export function weightTrendNote(trend, goal = '') {
  if (!trend || trend.mode !== 'average') return goal ? `<p class="home-metric-note"><span>${goal}</span></p>` : '';
  const { average, count, diff } = trend;
  const change = diff === null ? '' : diff === 0 ? '先週と同じ' : `先週より ${diff > 0 ? '+' : '−'}${Math.abs(diff).toFixed(1)}kg`;
  const parts = [count > 1 ? `7日平均 ${average.toFixed(1)}kg` : '', change, goal].filter(Boolean);
  if (!parts.length) return '';
  return `<p class="home-metric-note">${parts.map(part => `<span>${part}</span>`).join('')}</p>`;
}

// 目安との差は数字の真下に出す。超えた日も事実だけを書き、責める言葉は使わない。
export function calorieNote(kcal, target) {
  if (target === undefined || kcal.value === null) return '';
  if (target === null) return `<p class="home-metric-note"><button type="button" class="text-button" data-action="calorie-setup">目安を出す</button></p>`;
  if (kcal.missing) return `<p class="home-metric-note"><span>目安 ${target.toLocaleString('ja-JP')} kcal</span></p>`;
  const value = Math.round(kcal.value);
  const text = value <= target ? `目安まであと ${(target - value).toLocaleString('ja-JP')}` : `目安より +${(value - target).toLocaleString('ja-JP')}`;
  return `<p class="home-metric-note"><span>${text}</span></p>`;
}

// Keep missing days at their actual distance. Avoid magnifying a change of a few hundred grams.
export function weightSparkline(weights, day) {
  const start = shiftDate(day, -6);
  const rows = weights.filter(row => row.date >= start && row.date <= day).sort((a,b) => a.date.localeCompare(b.date));
  if (rows.length < 2) return '';
  const values = rows.map(row => row.kg);
  const high = Math.max(...values), low = Math.min(...values);
  const scale = 44 / Math.max(1, high - low);
  const points = rows.map(row => ({
    x: 8 + 20 * (dayNumber(row.date) - dayNumber(start)),
    y: +(31 + ((high + low) / 2 - row.kg) * scale).toFixed(2),
  }));
  const line = points.map(({x,y}) => x + ' ' + y).join(' L');
  const end = points.at(-1);
  return `<svg class="weight-sparkline" viewBox="0 0 136 68" aria-hidden="true" focusable="false">
    <defs><linearGradient id="weight-wash" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".21"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
    <path fill="url(#weight-wash)" d="M${line} V67 H${points[0].x}Z"/>
    <path fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" d="M${line}"/>
    ${points.slice(0,-1).map(p => `<circle cx="${p.x}" cy="${p.y}" r="2.7" fill="currentColor"/>`).join('')}
    <circle cx="${end.x}" cy="${end.y}" r="5" fill="var(--medal-brass)" stroke="white" stroke-width="2"/>
  </svg>`;
}

export function homeMetrics({ weightKg, mealCount, workoutSets }, kcal, trend = null, target = undefined, goal = '', previous = null, chart = '') {
  const items = [];
  function metric(kind, label, value, unit, note = '', visual = '') {
    const hint = kind === 'weight' ? '推移と履歴' : kind === 'food' ? '食事の内訳' : 'セットの内訳';
    return `<div class="reading reading-${kind}${kind === 'weight' && weightKg === null ? ' is-previous' : ''}">
      <button type="button" data-action="home-reading" data-id="${kind}" aria-haspopup="dialog">
        <span class="reading-label">${recordGlyph(kind)}${label}${icon('chevron')}</span>
        <span class="reading-value">${value}<small>${unit}</small></span>${visual}
        <span class="sr-only">${hint}を開く</span>
      </button>${note}</div>`;
  }
  if (weightKg !== null) items.push(metric('weight', '体重', weightKg.toFixed(1), 'kg', weightTrendNote(trend, goal), chart));
  else if (previous && (mealCount || workoutSets)) {
    const date = Number(previous.date.slice(5,7)) + '/' + Number(previous.date.slice(8));
    items.push(metric('weight', '前回の体重 ' + date, previous.kg.toFixed(1), 'kg', weightTrendNote(null, goal), chart));
  }
  if (mealCount && kcal.value === null) items.push(metric('food', '食事', mealCount, '品'));
  else if (mealCount) items.push(metric('food', kcal.missing ? '摂取カロリー（入力分）' : '摂取カロリー', Math.round(kcal.value).toLocaleString('ja-JP'), 'kcal', calorieNote(kcal, target)));
  if (workoutSets) items.push(metric('workout', '筋トレ', workoutSets, 'セット'));
  return items.length ? `<div class="home-metrics">${items.join('')}</div>` : '';
}

export function macroBreakdown(nutrition) {
  const macros = NUTRIENTS.filter(({ key }) => key !== 'kcal');
  return `<dl class="macro-breakdown">${macros.map(({ key, label }) => `<div><dt>${label}</dt><dd>${esc(nutrientText(nutrition[key], key))}</dd></div>`).join('')}</dl>`;
}

export function calorieCard(nutrition, target, mealCount) {
  if (mealCount === 0) return '';
  const edit = `<button type="button" class="text-button calorie-edit" data-action="calorie-setup">${target === null ? '目安を出す' : '目安を変更'}</button>`;
  const heading = `<div class="calorie-heading"><h3>今日の摂取カロリー</h3>${journalRule}${edit}</div>`;
  return `<section class="calorie-card">${heading}
    <div class="calorie-total">${calorieComparison(nutrition.kcal, target)}</div>
    ${macroBreakdown(nutrition)}</section>`;
}
