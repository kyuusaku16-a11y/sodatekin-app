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

// 今日の記録がまだ無いときの一言。しばらく空いた人には日数を数えず「おかえり」だけ伝える。
export function emptyTodayMessage({ returning = false, withSakura = false } = {}) {
  const lead = returning ? 'おかえりなさい。体重だけ、食事ひとつだけでも、今日は「続いた日」になります。' : '体重・食事・筋トレのどれか1つで、今日は「続いた日」になります。';
  // カードの中にも入口を置く。初めての人が下のバーを探さずに最初の1件を残せるようにする。
  const starts = [['data-action="weight-entry" data-id="weight" aria-haspopup="dialog"', '体重'], ['data-action="tab" data-id="food"', '食事'], ['data-action="tab" data-id="workout"', '筋トレ']]
    .map(([attrs, label], i) => `<button type="button" class="button ${i === 0 ? 'button-primary' : 'button-light'}" ${attrs}>${label}を記録</button>`).join(''); // 主役のダイエットに合わせ、いちばん手軽な体重を主ボタンにする
  const welcome = returning && withSakura ? sakuraMessage(lead) : `<p class="daily-empty">${lead}</p>`;
  return `${welcome}<div class="daily-starts">${starts}</div>`;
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

// previous：今日まだ測っていない日に、直近の実測を控えめに残す（他の記録がある日だけ。測れなかった日を責めない）。
export function homeMetrics({ weightKg, mealCount, workoutSets }, kcal, trend = null, target = undefined, goal = '', previous = null) {
  const metric = (label, value, unit, note = '', cls = '') => `<div${cls ? ` class="${cls}"` : ''}><dt>${label}</dt><dd>${value}<small>${unit}</small>${note}</dd></div>`;
  const items = [];
  if (weightKg !== null) items.push(metric('体重', weightKg.toFixed(1), 'kg', weightTrendNote(trend, goal)));
  else if (previous && (mealCount || workoutSets)) items.push(metric(`前回の体重 <small>${Number(previous.date.slice(5, 7))}/${Number(previous.date.slice(8))}</small>`, previous.kg.toFixed(1), 'kg', goal ? `<p class="home-metric-note"><span>${goal}</span></p>` : '', 'is-previous'));
  if (mealCount && kcal.value === null) items.push(metric('食事', mealCount, '品'));
  else if (mealCount) items.push(metric(kcal.missing ? '摂取カロリー（入力分）' : '摂取カロリー', Math.round(kcal.value).toLocaleString('ja-JP'), 'kcal', calorieNote(kcal, target)));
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
