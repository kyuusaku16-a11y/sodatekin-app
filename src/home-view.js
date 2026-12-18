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

export function pageTitle(title, day = today(), showTitle = true) {
  const date = headingDate.format(new Date(day + 'T00:00:00+09:00'));
  return `<div class="page-title-row">${brandLink(title !== '今日')}<div class="page-date"><time datetime="${day}">${date}</time></div>${showTitle ? `<h1>${esc(title)}</h1>` : ''}</div>`;
}

export function journalArc(recorded) {
  return `<span class="journal-arc" aria-hidden="true">${recorded ? '<i class="arc-grain"></i>' : ''}</span>`;
}

// Display the calendar in Sunday-first order. Weekly goals still use the original Monday start.
export function calendarStrip(day) {
  const start = shiftDate(day, -weekdayOf(day));
  return WEEKDAYS.map((weekday, i) => ({ date:shiftDate(start, i), weekday }));
}

// 日本時間で1日1枚。写真の順序は記録の有無に依存しない。
export const homePhotos = [
  { id: '2408739', height: 92, x: 50, y: 100, fade: 50 },
  { id: '8242995', height: 100, x: 50, y: 61, fade: 50 },
  { id: '6133456', height: 68, x: 50, y: 54, fade: 38 },
  { id: '7248653', height: 100, x: 50, y: 62, fade: 50 },
  { id: '2618792', height: 78, x: 65, y: 50, fade: 42 },
  { id: '16661738', height: 100, x: 50, y: 70, fade: 50 },
  { id: '18490341', height: 89, x: 50, y: 51, fade: 50 },
  { id: '37637862', height: 70, x: 50, y: 50, fade: 40 },
  { id: '1088607', height: 74, x: 50, y: 50, fade: 40 },
  { id: '5923340', height: 68, x: 50, y: 50, fade: 40 },
  { id: '19493113', height: 74, x: 50, y: 51, fade: 40 },
  { id: '35094519', height: 66, x: 50, y: 53, fade: 40 },
  { id: '13600149', height: 98, x: 50, y: 90, fade: 40 },
  { id: '11618177', height: 66, x: 50, y: 54, fade: 40 },
  { id: '31721500', height: 65, x: 50, y: 50, fade: 40 },
  { id: '32055280', height: 83, x: 50, y: 82, fade: 40 },
  { id: '30944087', height: 79, x: 50, y: 60, fade: 40 },
  { id: '28121264', height: 71, x: 50, y: 50, fade: 40 },
  { id: '37745273', height: 78, x: 50, y: 60, fade: 40 },
  { id: '18502968', height: 66, x: 50, y: 50, fade: 40 },
  { id: '34797460', height: 95, x: 50, y: 97, fade: 40 },
  { id: '36417032', height: 71, x: 50, y: 61, fade: 40 },
  { id: '4162931', height: 65, x: 50, y: 56, fade: 40 },
  { id: '737552', height: 78, x: 50, y: 50, fade: 40 },
  { id: '35888461', height: 75, x: 50, y: 50, fade: 40 },
  { id: '10682797', height: 96, x: 50, y: 100, fade: 40 },
  { id: '12520108', height: 91, x: 50, y: 72, fade: 40 },
  { id: '4164525', height: 81, x: 50, y: 42, fade: 40 },
  { id: '5420369', height: 77, x: 50, y: 57, fade: 40 },
  { id: '6271713', height: 99, x: 50, y: 96, fade: 40 },
  { id: '25245099', height: 87, x: 50, y: 59, fade: 40 },
];

export function homePhotoForDay(day) {
  const offset = dayNumber(day) - dayNumber('2026-12-14');
  return homePhotos[((offset % homePhotos.length) + homePhotos.length) % homePhotos.length];
}

function photoWeight(kg, trend, previous, chart) {
  const measured = kg != null;
  const last = previous && `前回　${Number(previous.date.slice(5,7))}/${Number(previous.date.slice(8))}　${previous.kg.toFixed(1)} kg`;
  const average = chart && trend?.average != null;
  return `<div class="photo-weight">
    <button type="button" data-action="${measured ? 'home-reading' : 'weight-entry'}" data-id="weight" aria-haspopup="dialog">
      ${measured ? `<span>今日の体重${icon('chevron')}</span><strong>${kg.toFixed(1)}<small>kg</small></strong>`
        : `<strong class="photo-start">${icon('plus')}体重を記録</strong>`}
    </button>
    ${!measured && last ? `<button type="button" class="photo-last" data-action="home-reading" data-id="weight" aria-haspopup="dialog">${last}${icon('chevron')}</button>` : ''}
    ${average ? `<button class="photo-average" data-action="home-reading" data-id="weight" aria-haspopup="dialog" type="button">
      <span>7日平均 <b>${trend.average.toFixed(1)}</b> kg ${icon('chevron')}</span>${chart}</button>` : ''}
  </div>`;
}

export function journalHeading(state, day, { weightKg, trend, previous } = {}) {
  const photo = homePhotoForDay(day);
  const first = weightKg == null && !state.weights.length && !state.meals.length && !state.workouts.length;
  const headline = first ? '<p class="photo-motto">積み重ねは、<br>消えない<span>。</span></p>' :
    photoWeight(weightKg, trend, previous, weightSparkline(state.weights, day));
  const src = new URL('./assets/home/' + photo.id + '.jpg', import.meta.url).href;
  const days = calendarStrip(day);
  const recorded = recordKindsByDate(state, days[0].date, day);
  const month = continuedDays(state, day);
  const counts = recorded.size || month.thisMonth || month.lastMonth
    ? `<span>今週の記録 <strong>${recorded.size}日</strong></span><span>${month.thisMonth ? `今月 <strong>${month.thisMonth}日</strong>` : `先月 ${month.lastMonth}日`}</span>`
    : '';
  const strip = days.map(({ date, weekday }) => {
    const today = date === day, future = date > day;
    const label = `${Number(date.slice(5, 7))}月${Number(date.slice(8))}日（${weekday}）${recorded.has(date) ? '、記録あり' : ''}`;
    const content = `${recordMark(recorded.has(date))}<span>${today ? '今日' : weekday}</span><b>${Number(date.slice(8))}</b>`;
    if (future) return `<li><time class="journal-day" datetime="${date}">${content}</time></li>`;
    return `<li><button type="button" class="journal-day${recorded.has(date) ? ' is-recorded' : ''}" data-action="calendar-day" data-id="${date}" aria-label="${label}"${today ? ' aria-current="date"' : ''}>${content}</button></li>`;
  }).join('');
  return `<header class="journal-heading photo-journal" style="--scene:url('${esc(src)}');--image-height:${photo.height * 1.05}cqw;--crop:${photo.x}% ${photo.y}%;--fade:${photo.fade ?? 40}%">
    <div class="photo-scene">${pageTitle('今日', day)}${headline}</div>
    <div class="photo-week">
      <div class="photo-mist" aria-hidden="true"></div>
      <svg class="week-curve" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 Q50 -100 100 100"/></svg>
      <ol class="journal-week" aria-label="今週の記録">${strip}</ol>
      <div class="photo-counts">${counts}</div>
    </div>
  </header>`;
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
export function weightTrendNote(trend, goal = '', tag = 'p') {
  if (!trend || trend.mode !== 'average') return goal ? `<p class="home-metric-note"><span>${goal}</span></p>` : '';
  const { average, count, diff } = trend;
  const change = diff === null ? '' : diff === 0 ? '先週と同じ' : `先週より ${diff > 0 ? '+' : '−'}${Math.abs(diff).toFixed(1)}kg`;
  const parts = [count > 1 ? `7日平均 ${average.toFixed(1)}kg` : '', change, goal].filter(Boolean);
  if (!parts.length) return '';
  return `<${tag} class="home-metric-note">${parts.map(part => `<span>${part}</span>`).join('')}</${tag}>`;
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

function metric(kind, label, value, unit, note = '', visual = '', isPrevious = false) {
  const hint = kind === 'weight' ? '推移と履歴' : kind === 'food' ? '食事の内訳' : 'セットの内訳';
  return `<div class="reading reading-${kind}${isPrevious ? ' is-previous' : ''}">
    <button type="button" data-action="home-reading" data-id="${kind}" aria-haspopup="dialog">
      <span class="reading-label">${recordGlyph(kind)}${label}${icon('chevron')}</span>
      <span class="reading-value">${value}<small>${unit}</small></span>${visual}
      <span class="sr-only">${hint}を開く</span>
    </button>${note}</div>`;
}

export function activityReadings({ mealCount, workoutSets }, kcal, target, includeEmpty = true) {
  const items = [];
  function entry(kind, label) {
    return `<div class="reading reading-${kind}"><button type="button" data-action="tab" data-id="${kind}">
      <span class="reading-label">${recordGlyph(kind)}${label}${icon('chevron')}</span>
      <span class="reading-value add-reading">記録する</span></button></div>`;
  }
  if (mealCount && kcal.value === null) items.push(metric('food', '食事', mealCount, '品'));
  else if (mealCount) items.push(metric('food', kcal.missing ? '摂取カロリー（入力分）' : '摂取カロリー', Math.round(kcal.value).toLocaleString('ja-JP'), 'kcal', calorieNote(kcal, target)));
  else if (includeEmpty) items.push(entry('food', '食事'));
  if (workoutSets) items.push(metric('workout', '筋トレ', workoutSets, 'セット'));
  else if (includeEmpty) items.push(entry('workout', '筋トレ'));
  return items.join('');
}

export function homeMetrics({ weightKg, mealCount, workoutSets }, kcal, trend = null, target = undefined, goal = '', previous = null, chart = '') {
  const items = [];
  if (weightKg !== null) items.push(metric('weight', '体重', weightKg.toFixed(1), 'kg', weightTrendNote(trend, goal), chart));
  else if (previous && (mealCount || workoutSets)) {
    const date = Number(previous.date.slice(5,7)) + '/' + Number(previous.date.slice(8));
    items.push(metric('weight', '前回の体重 ' + date, previous.kg.toFixed(1), 'kg', weightTrendNote(null, goal), chart, true));
  }
  items.push(activityReadings({ mealCount, workoutSets }, kcal, target, false));
  return items.some(Boolean) ? `<div class="home-metrics">${items.join('')}</div>` : '';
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
