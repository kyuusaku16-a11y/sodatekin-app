import { today } from './model.js';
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

export function journalHeading(state, day, week) {
  const recorded = recordKindsByDate(state, week.start, day);
  const strip = week.days.map(({ date, today, future }, i) => {
    const weekday = '月火水木金土日'[i];
    const label = `${Number(date.slice(5, 7))}月${Number(date.slice(8))}日（${weekday}）${recorded.has(date) ? '、記録あり' : ''}`;
    const content = `<span>${weekday}</span><b>${Number(date.slice(8))}</b>${recorded.has(date) ? recordMark(true) : ''}`;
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

export function homeMetrics({ weightKg, mealCount, workoutSets }, kcal) {
  const metric = (label, value, unit) => `<div><dt>${label}</dt><dd>${value}<small>${unit}</small></dd></div>`;
  const items = [];
  if (weightKg !== null) items.push(metric('体重', weightKg.toFixed(1), 'kg'));
  if (mealCount && kcal.value === null) items.push(metric('食事', mealCount, '品'));
  else if (mealCount) items.push(metric(kcal.missing ? '摂取カロリー（入力分）' : '摂取カロリー', Math.round(kcal.value).toLocaleString('ja-JP'), 'kcal'));
  if (workoutSets) items.push(metric('筋トレ', workoutSets, 'セット'));
  return items.length ? `<dl class="home-metrics">${items.join('')}</dl>` : '';
}

export function calorieCard(nutrition, target, mealCount) {
  if (mealCount === 0) return '';
  const macros = NUTRIENTS.filter(({ key }) => key !== 'kcal');
  const edit = `<button type="button" class="text-button calorie-edit" data-action="calorie-setup">${target === null ? '目安を出す' : '目安を変更'}</button>`;
  const heading = `<div class="calorie-heading"><h3>今日の摂取カロリー</h3>${journalRule}${edit}</div>`;
  return `<section class="calorie-card">${heading}
    <div class="calorie-total">${calorieComparison(nutrition.kcal, target)}</div>
    <details><summary>栄養の内訳</summary><dl>${macros.map(({ key, label }) => `<div><dt>${label}</dt><dd>${esc(nutrientText(nutrition[key], key))}</dd></div>`).join('')}</dl></details></section>`;
}
