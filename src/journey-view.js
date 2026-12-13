import { partnerNameOf } from './body-types.js';
import { exerciseById, exerciseDisplayName, exercisesFor } from './exercise-catalog.js';
import { dayNumber, isPaused, shiftDate, today } from './model.js';
import { recordKindsByDate } from './diet-summary.js';
import { pageTitle } from './home-view.js';
import { weightChartSVG } from './weight-chart.js';
import { mealSlotLabel } from './meal-diary.js';
import { portionLabel } from './foods.js';
import { notebookPages } from './training-notebook.js';
import { notebookShelf } from './training-notebook-view.js';
import { comparisonAt } from './comparison.js';
import { RULES, PARTS } from './rules.js';
import { calendarWorkouts, MONDAY_FIRST, WEEKDAYS, weekdayOf } from './workout-routines.js';
import { characterSVG, icon } from './character.js';
import { collectionSection } from './collection-view.js';
import { readStories } from './story.js';
import { storySection } from './story-view.js';
import { weeklyDigestEntry } from './weekly-digest-view.js';
import { continuityReview } from './continuity.js';
import { ALBUM_ART, GALLERY_PATH, albumNextText, albumProgress, albumThumbnail, albumURL } from './album.js';

const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shortDate = date => `${Number(date.slice(5, 7))}/${Number(date.slice(8))}`;
const fullDate = date => `${date.slice(0, 4)}年${Number(date.slice(5, 7))}月${Number(date.slice(8))}日`;
const dayWithWeekday = new Intl.DateTimeFormat('ja-JP', { year:'numeric', month:'long', day:'numeric', weekday:'short', timeZone:'Asia/Tokyo' });
export const calendarDayLabel = day => dayWithWeekday.format(new Date(day + 'T00:00:00Z'));
const number = n => new Intl.NumberFormat('ja-JP').format(n);

export function historySearchText(record, exercise = null) {
  const { date, kind, memo = '' } = record;
  const dates = `${date} ${date.replaceAll('-', '/')} ${date.slice(0, 4)}/${shortDate(date)} ${fullDate(date)}`;
  let detail;
  if (kind === 'workout') {
    const weight = record.weight != null ? `${record.weight}kg` : exercise?.usesWeight ? '重量未入力' : '';
    detail = `筋トレ ${exercise ? exerciseDisplayName(exercise) : ''} ${record.count}${exercise?.unit || '回'} ${record.sets}セット ${weight}`;
  } else if (kind === 'food') {
    const kcal = record.kcal == null ? 'カロリー未入力' : `${Math.round(record.kcal * (record.portions ?? 1))}kcal`;
    detail = `食事 ${mealSlotLabel(record.mealSlot)} ${record.name} ${portionLabel(record.amount, record.portions) || ''} ${kcal}`;
  } else if (kind === 'weight') {
    detail = `体重 ${record.kg}kg ${record.kg.toFixed(1)}kg`;
  } else {
    detail = '休養';
  }
  return `${detail} ${memo} ${dates}`;
}

export function dayHistoryScrollOffset(button, headerBottom, dialogBottom, noticeTop = button.top) {
  if (button.bottom > dialogBottom) return button.bottom - dialogBottom;
  const top = button.bottom - noticeTop <= dialogBottom - headerBottom ? noticeTop : button.top;
  return Math.min(0, top - headerBottom);
}

function exerciseHistoryEntry(days, state) {
  if (!days.length) return '';
  const last = days[0], ex = exerciseById(state, last.exerciseId);
  const prior = days.find(day => day.exerciseId === ex.id && day.date < last.date);
  const lastAmount = `${number(last.volume)}${ex.unit}`;
  const amounts = prior ? `前回 ${number(prior.volume)}${ex.unit} → 直近 ${lastAmount}` : `${shortDate(last.date)} · 合計 ${lastAmount}`;
  return `<button type="button" class="exercise-history-entry" data-action="exercise-history" data-id="${ex.id}"><span><small>種目別の記録 · 1日合計</small><strong>${esc(exerciseDisplayName(ex))}</strong><span>${amounts}</span></span>${icon('chevron')}</button>`;
}
function exerciseTrend(recent, key, unit) {
  const rows = [...recent].reverse();
  const values = rows.map(row => row[key]).filter(value => value != null);
  if (!values.length) return '<p class="chart-empty">この期間は重量の入力がありません。</p>';
  const low = Math.min(...values), high = Math.max(...values);
  const start = dayNumber(rows[0].date), end = dayNumber(rows.at(-1).date);
  const x = row => end === start ? 177 : 54 + 246 * (dayNumber(row.date) - start) / (end - start);
  const y = value => high === low ? 53 : 89 - 72 * (value - low) / (high - low);
  const levels = high === low ? [high] : [high, low];
  const grid = levels.map(value => `<line x1="54" x2="300" y1="${y(value)}" y2="${y(value)}"/><text x="46" y="${y(value) + 4}" text-anchor="end">${number(value)}</text>`).join('');
  let line = '', marks = '';
  rows.forEach((row, i) => {
    const value = row[key];
    if (value == null) return;
    line += `${rows[i - 1]?.[key] != null ? 'L' : 'M'}${x(row)},${y(value)} `;
    marks += `<circle cx="${x(row)}" cy="${y(value)}" r="3.5"><title>${fullDate(row.date)}　${number(value)}${unit}</title></circle>`;
  });
  const dates = start === end ? `<text x="177" y="111" text-anchor="middle">${shortDate(rows[0].date)}</text>`
    : `<text x="54" y="111">${shortDate(rows[0].date)}</text><text x="300" y="111" text-anchor="end">${shortDate(rows.at(-1).date)}</text>`;
  return `<svg class="exercise-trend" viewBox="0 0 312 118" role="img" aria-label="直近${rows.length}実施日の推移（${unit}）。各日の値は下の最近の記録に表示">${grid}<path class="trend-segment" d="${line.trim()}"/>${marks}${dates}</svg>`;
}

export function exerciseHistoryContent(days, id, state) {
  const options = exercisesFor(state).filter(ex => days.some(row => row.exerciseId === ex.id));
  const ex = options.find(option => option.id === id) || options[0];
  if (!ex) return '<p>筋トレを記録すると、種目ごとの実施量がここに残ります。</p>';
  const matches = days.filter(day => day.exerciseId === ex.id).sort((a, b) => b.date.localeCompare(a.date));
  const weighted = matches.some(row => row.weight != null);
  const key = weighted ? 'weight' : 'volume', unit = weighted ? 'kg' : ex.unit;
  const metric = weighted ? (ex.category === 'weighted' ? '最大追加重量' : '最大重量') : ex.unit === '秒' ? '1日の合計秒数' : '1日の合計回数';
  const best = matches.reduce((highest, row) => Math.max(highest, row[key] ?? 0), 0);
  const recent = matches.slice(0, 5);
  return `<label class="field exercise-history-picker"><span class="sr-only">種目を選ぶ</span><select id="history-exercise">${options.map(option => `<option value="${option.id}" ${option.id === ex.id ? 'selected' : ''}>${esc(exerciseDisplayName(option))}</option>`).join('')}</select></label>
    <section class="exercise-best"><h3>自己ベスト <small>${metric}</small></h3><p><b>${number(best)}</b> ${unit}</p></section>
    <section class="exercise-trend-panel"><h3>${metric}の推移 <small>直近${recent.length}実施日</small></h3>${exerciseTrend(recent, key, unit)}</section>
    <div class="exercise-day-totals"><h3>最近の記録 <small>全${matches.length}実施日</small></h3><ul>${recent.map(row => {
      const amount = `${number(row.volume)}${ex.unit}`;
      const primary = weighted ? row.weight == null ? '重量未入力' : `${number(row.weight)} kg` : amount;
      return `<li><time datetime="${row.date}">${fullDate(row.date)}</time><span><strong>${primary}</strong><small>${weighted ? `計${amount} · ` : ''}${number(row.sets)}セット</small></span></li>`;
    }).join('')}</ul><p>同じ日のセットを合計しています。${state?.settings?.recordsOnly ? '' : '食事やゲーム内のXPは含みません。'}</p></div>`;
}
export function journeyPeek(journey) {
  const last = journey.memories[0];
  return `<button class="journey-peek" data-action="journey-peek" data-id="memories">${icon('history')}<span><strong>ふたりのあゆみ</strong><small>${last ? `${shortDate(last.date)}　${esc(last.title)}` : '最初の記録が、ここに残ります。'}</small></span>${icon('chevron')}</button>`;
}

function weightSection(weights, date, range, goalKg = null) {
  const hasMeasurement = weights.some(row => row.date <= date);
  const controls = hasMeasurement
    ? `<div class="chart-period" role="group" aria-label="表示期間">${[30, 90, 'all'].map(value => `<button type="button" data-action="chart-range" data-id="${value}" aria-pressed="${range === value}" aria-controls="weight-chart-content">${value === 'all' ? '全期間' : value + '日'}</button>`).join('')}</div>`
    : '<button type="button" class="button button-primary" data-action="weight-entry">最初の体重を記録</button>';
  return `<details class="journey-diet-card calendar-disclosure" id="weight-chart-panel" data-journey-section="chart"><summary id="weight-chart-title">体重グラフ</summary>
    <div class="chart-actions">${controls}</div><div id="weight-chart-content">${weightChartSVG(weights, date, range, { goalKg })}</div></details>`;
}

const shortPart = { chest:'胸', back:'背', shoulders:'肩', arms:'腕', abs:'腹', glutes:'尻', thighs:'脚', calves:'脚' };
const partNames = ids => [...ids].map(id => PARTS.find(p => p.id === id).name).join('・');

function calendarChip(name) {
  return `<span class="calendar-chip" data-part="${name}" aria-hidden="true">${name}</span>`;
}

function calendarPartLabel(parts, planned = false) {
  if (!parts?.size) return '';
  const names = [...new Set([...parts].map(id => shortPart[id]))];
  if (!planned) return `<span class="calendar-parts" aria-hidden="true">${names.map(calendarChip).join('')}</span>`;
  const pair = names.length === 2;
  const extra = names.length > 1 ? `<small class="part-extra">+${names.length - 1}</small>` : '';
  return `<span class="planned-parts${pair ? ' part-pair' : ''}" aria-hidden="true">${names[0]}${extra}${pair ? `<span class="part-second">･${names[1]}</span>` : ''}</span>`;
}

function recordedPartIntervals(state, parts, day) {
  if (!parts.size) return '';
  const previous = new Map();
  const primary = new Map(exercisesFor(state).map(ex => [ex.id, ex.primary]));
  for (const row of state.workouts) {
    if (row.date >= day) continue;
    for (const id of primary.get(row.exerciseId) || []) {
      const name = shortPart[id];
      if (!previous.has(name) || previous.get(name) < row.date) previous.set(name, row.date);
    }
  }
  const ids = [...parts];
  const rows = [...new Set(ids.map(id => shortPart[id]))].map(name => {
    const last = previous.get(name);
    let interval = '初回の記録';
    if (last) {
      const gap = dayNumber(day) - dayNumber(last) - 1;
      interval = `前回 ${shortDate(last)} → ${shortDate(day)} · ${gap ? '中' + gap + '日' : '翌日'}`;
    }
    const fullName = partNames(ids.filter(id => shortPart[id] === name));
    return `<div><dt>${calendarChip(name)}${fullName}</dt><dd>${interval}</dd></div>`;
  });
  return `<section class="calendar-actual-parts" aria-label="記録した部位"><h3>部位ごとの間隔</h3><dl>${rows.join('')}</dl></section>`;
}

export function calendarTrainingDetails(state, day, today) {
  const training = calendarWorkouts(state, day, day, today).get(day);
  if (!training) return { recorded:'', plans:'' };
  const recorded = recordedPartIntervals(state, training.recorded, day);
  const plans = training.routines.map(routine => {
    const exercises = routine.exerciseIds.map(id => exerciseById(state, id));
    const parts = partNames(new Set(exercises.flatMap(ex => ex.primary)));
    return `<div class="calendar-routine"><h3>${esc(routine.name)}</h3><p>${parts}</p>
      <ol>${exercises.map(ex => `<li>${esc(exerciseDisplayName(ex))}</li>`).join('')}</ol></div>`;
  }).join('');
  const heading = day === today ? '<p class="calendar-plan-heading">予定のルーティン</p>' : '';
  return { recorded, plans: plans ? `<section class="calendar-plans" aria-label="予定のルーティン">${heading}${plans}</section>` : '' };
}

const calendarViews = { all:'すべて', food:'食事', workout:'筋トレ', weight:'体重' };

function monthChoices(state, date, month, view) {
  const current = date.slice(0, 7);
  const months = new Set([current, month]);
  const include = day => { if (day <= date) months.add(day.slice(0, 7)); };
  for (const [kind, rows] of [['food',state.meals], ['workout',state.workouts], ['weight',state.weights]]) {
    if (view === 'all' || view === kind) for (const row of rows) include(row.date);
  }
  if (view === 'all') for (const day of state.restDays) include(day);
  if (months.size === 1) return '';
  return `<select id="calendar-month-picker" aria-label="表示する月を選ぶ" aria-controls="calendar-grid">${[...months].sort().reverse().map(value => {
    const [year, number] = value.split('-').map(Number);
    return `<option value="${value}"${value === month ? ' selected' : ''}>${year}年${number}月${value === current ? '（今月）' : ''}</option>`;
  }).join('')}</select>`;
}

function calendarPlanLink(day, routines, today, month) {
  const label = day === today ? '今日の予定' : month === today.slice(0, 7) ? '次の予定' : 'この月の最初の予定';
  return `<button type="button" class="calendar-plan-link" data-action="calendar-plan" data-id="${day}">
    <span><small>${label}　<time datetime="${day}">${shortDate(day)}（${WEEKDAYS[weekdayOf(day)]}）</time></small>
    <strong>${esc(routines[0].name)}${routines.length > 1 ? ` <small>ほか${routines.length - 1}件</small>` : ''}</strong></span>${icon('chevron')}</button>`;
}

function calendarSection(state, date, month, view) {
  const first = month + '-01';
  const [year, monthNumber] = month.split('-').map(Number);
  const last = new Date(Date.UTC(year, monthNumber, 0)).toISOString().slice(0, 10);
  const through = date < last ? date : last;
  const showWeight = view === 'all' || view === 'weight';
  const showTraining = view === 'all' || view === 'workout';
  const days = showTraining ? recordKindsByDate(state, first, through) : new Map();
  const weights = new Map(showWeight ? state.weights.filter(row => row.date >= first && row.date <= through).map(row => [row.date, row.kg]) : []);
  const mealCounts = new Map();
  if (view === 'food') {
    for (const meal of state.meals) {
      if (meal.date >= first && meal.date <= through) mealCounts.set(meal.date, (mealCounts.get(meal.date) || 0) + 1);
    }
  }
  const rests = new Set(view === 'all' ? state.restDays : []);
  const trainingDays = showTraining ? calendarWorkouts(state, first, last, date) : new Map();
  const marks = {
    meal: [icon('meal', 'calendar-mark-meal'), '食事'],
    rest: [icon('moon', 'calendar-mark-rest'), '休養'],
  };
  const visibleMarks = new Set();
  let firstPlan = '';
  const weekday = MONDAY_FIRST.indexOf(weekdayOf(first));
  const monthLength = Number(last.slice(8));
  const cells = Array.from({ length: monthLength }, (_, i) => {
    const day = shiftDate(first, i);
    const kinds = [];
    if (view === 'all' && days.get(day)?.has('meal')) kinds.push('meal');
    if (view === 'all' && day <= date && (rests.has(day) || isPaused(state, day))) kinds.push('rest');
    for (const kind of kinds) visibleMarks.add(kind);
    const training = trainingDays.get(day);
    const meals = mealCounts.get(day);
    if (!firstPlan && training?.routines.length) firstPlan = day;
    const kg = showWeight ? weights.get(day) : undefined;
    const continued = view === 'all' ? days.has(day) : kg !== undefined || !!training?.recorded.size || !!meals;
    const recorded = continued || (view === 'all' && day <= date && rests.has(day));
    const labels = kinds.map(kind => kind === 'rest' && !rests.has(day) ? '休養モード' : marks[kind][1]);
    if (training?.recorded.size) labels.push('筋トレ ' + partNames(training.recorded));
    if (training?.planned.size) labels.push('予定 ' + partNames(training.planned));
    if (meals) labels.push('食事' + meals + '品');
    if (kg !== undefined) labels.unshift('体重' + kg.toFixed(1) + 'kg');
    const emptyLabel = day > date ? 'これから' : view === 'all' ? '記録なし' : calendarViews[view] + 'の記録なし';
    const label = `${calendarDayLabel(day)} ${labels.join('・') || emptyLabel}`;
    const current = day === date ? ' aria-current="date"' : '';
    const measurement = kg === undefined ? '' : `<span class="calendar-weight" aria-hidden="true">${kg.toFixed(1)}</span>`;
    const symbols = kinds.length ? `<span class="calendar-marks" aria-hidden="true">${kinds.map(kind => marks[kind][0]).join('')}</span>` : '';
    const actual = calendarPartLabel(training?.recorded);
    const sameParts = actual && training.recorded.size === training.planned.size && [...training.planned].every(id => training.recorded.has(id));
    const plan = !actual || (view === 'workout' && !sameParts) ? calendarPartLabel(training?.planned, true) : '';
    const planCaption = plan && view === 'workout' ? '<small class="calendar-plan-caption" aria-hidden="true">予定</small>' : '';
    const mealCount = meals ? `<span class="calendar-meal-count" aria-hidden="true">${meals}品</span>` : '';
    const face = `<span class="calendar-number" aria-hidden="true">${i + 1}</span>${symbols}${actual}${plan}${planCaption}${measurement}${mealCount}`;
    const cell = recorded || training?.routines.length
      ? `<button type="button" class="calendar-date ${continued ? 'calendar-continued' : recorded ? 'calendar-rest' : 'calendar-planned'}" data-action="calendar-day" data-id="${day}" aria-label="${label}${training?.routines.length ? 'の内訳を開く' : 'の記録を開く'}"${current}>${face}</button>`
      : `<span class="calendar-date"${current}><span class="sr-only">${label}</span>${face}</span>`;
    return `<li>${cell}</li>`;
  }).join('');
  const padding = '<li aria-hidden="true" role="presentation"></li>';
  const workoutDays = [...days.values()].filter(kinds => kinds.has('workout')).length;
  const hasWorkouts = showTraining && workoutDays > 0;
  const hasPlans = !!firstPlan;
  const [countLabel, count] = view === 'workout' ? ['実施日数', workoutDays] : view === 'weight' ? ['測定日数', weights.size] : view === 'food' ? ['食事の記録日数', mealCounts.size] : ['続いた日', days.size];
  const hasWeights = showWeight && weights.size > 0;
  const hasEntries = hasWeights || hasWorkouts || mealCounts.size > 0 || (view === 'all' && (days.size > 0 || state.restDays.some(day => day >= first && day <= through)));
  const emptyHint = view === 'workout' ? 'この月の筋トレの記録・予定はありません。' : view === 'weight' ? 'この月の体重の記録はありません。' : view === 'food' ? 'この月の食事の記録はありません。' : 'この月の記録はまだありません。';
  const legend = [
    hasWorkouts && '<span><i class="part-key" aria-hidden="true"></i>実施部位</span>',
    hasPlans && '<span><i class="part-key planned-key" aria-hidden="true"></i>予定部位</span>',
    hasWeights && '<span>体重（kg）</span>',
    ...Object.entries(marks).filter(([kind]) => visibleMarks.has(kind)).map(([, [mark, label]]) => `<span>${mark} ${label}</span>`),
  ].filter(Boolean).join('');
  const picker = monthChoices(state, date, month, view);
  const visibleCount = view === 'food' ? '食事' : countLabel;
  return `<section class="journey-diet-card calendar-card" data-view="${view}" aria-labelledby="calendar-month-title"><div class="diet-card-heading"><div class="calendar-heading-copy"><div class="calendar-month-choice"><h2 id="calendar-month-title" class="calendar-month-title" aria-label="${year}年${monthNumber}月の${countLabel}　${count}日"><span class="calendar-year">${year}年</span><span class="calendar-month-value">${monthNumber}<span>月</span>${picker ? icon('chevron') : ''}</span></h2>${picker}</div><small class="calendar-count">${visibleCount} <strong>${count}日</strong></small></div><div class="month-nav" role="group" aria-label="表示する月">
    <button type="button" data-action="calendar-month" data-id="prev" aria-label="前月" aria-describedby="calendar-month-title">${icon('chevron', 'calendar-prev')}</button>
    <button type="button" data-action="calendar-month" data-id="current" aria-label="今月に戻る" aria-describedby="calendar-month-title">今月</button>
    <button type="button" data-action="calendar-month" data-id="next" aria-label="次月" aria-describedby="calendar-month-title">${icon('chevron')}</button></div></div>
    <div class="calendar-toolbar"><div class="calendar-views" role="group" aria-label="カレンダーの表示">${Object.entries(calendarViews).map(([key, title]) => `<button type="button" data-action="calendar-view" data-id="${key}" aria-pressed="${key === view}" aria-controls="calendar-grid" aria-describedby="calendar-month-title">${title}</button>`).join('')}</div>
    <button type="button" class="text-button chart-jump" data-action="show-weight-chart" aria-controls="weight-chart-panel">体重グラフ <span aria-hidden="true">↓</span></button></div>
    ${view === 'workout' && firstPlan ? calendarPlanLink(firstPlan, trainingDays.get(firstPlan).routines, date, month) : ''}
    <div class="calendar-weekdays" aria-hidden="true">${MONDAY_FIRST.map(day => `<span>${WEEKDAYS[day]}</span>`).join('')}</div>
    <ol class="record-calendar" id="calendar-grid" aria-label="${year}年${monthNumber}月の記録（${calendarViews[view]}）" aria-describedby="calendar-hint">${padding.repeat(weekday)}${cells}${padding.repeat((7 - (weekday + monthLength) % 7) % 7)}</ol>
    ${legend ? `<p class="calendar-key">${legend}</p>` : ''}
    <p class="${hasPlans || hasEntries ? 'sr-only' : 'calendar-hint'}" id="calendar-hint">${hasPlans ? '記録や予定のある日を選ぶと内訳が開きます。' : hasEntries ? '記録のある日を選ぶと内訳が開きます。' : emptyHint}</p></section>`;
}

// 成功の基準（続いた日）を、責めない言い方で4週間ぶん振り返る。
export function continuitySection(state, date) {
  const review = continuityReview(state, date);
  if (review.empty) return '';
  const md = day => `${Number(day.slice(5, 7))}/${Number(day.slice(8))}`;
  const kinds = [['weight', '体重'], ['meal', '食事'], ['workout', '筋トレ']].map(([kind, label]) => `<li><span>${label}</span><b>${review.kinds[kind]}</b><small>日</small></li>`).join('');
  const weeks = review.weeks.filter(week => week.counted).map(week => `<li aria-label="${md(week.start)}から${md(week.end)} 続いた日${week.continued}日（${week.counted}日中）"><i style="height:${Math.round(week.continued / 7 * 100)}%"></i><span aria-hidden="true">${week.continued}日</span><small aria-hidden="true">${md(week.start)}〜</small></li>`).join('');
  const returned = review.comebacks
    ? `2日以上空いても、<b>${review.comebacks}回</b>戻ってきました。`
    : review.longestGap >= 2 ? `いまは${review.longestGap >= 7 ? 'ひと休み中' : 'すこし間が空いています'}。1つ記録すれば、また続いた日になります。` : '';
  const weekdays = review.strongWeekdays.length && review.strongWeekdays.length <= 3 ? `<p class="continuity-note">続きやすいのは<b>${review.strongWeekdays.join('・')}曜日</b>。</p>` : '';
  return `<section class="continuity-card" aria-labelledby="continuity-title"><div class="diet-card-heading"><h2 id="continuity-title">${review.startedInWindow ? 'はじめてからの続け方' : 'この4週間の続け方'}</h2><button type="button" class="text-button" data-action="continuity-copy">文章でコピー</button></div>
    <p class="continuity-total"><span>続いた日</span><strong>${review.continued}日</strong><span>／ ${review.counted}日間</span></p>
    <ul class="continuity-kinds">${kinds}</ul>
    <details class="continuity-details" data-journey-section="continuity"><summary>週ごとの内訳</summary>
    <ol class="continuity-weeks">${weeks}</ol>
    ${returned ? `<p class="continuity-note">${returned}</p>` : ''}${weekdays}</details></section>`;
}

function artAlbumCard(days) {
  const { earned, latest, next } = albumProgress(days);
  const cover = latest
    ? `<span class="album-cover earned" style="${albumThumbnail(earned.length - 1)}" role="img" aria-label="${latest.title}"></span>`
    : '<span class="album-cover first" aria-hidden="true"></span>';
  return `<details class="journey-diet-card calendar-disclosure" data-journey-section="art"><summary>ラウンジのひとこま<span>画集</span></summary>
    <div class="art-album"><div>${cover}</div><div><p class="album-count">届いた原画 <b>${earned.length}</b> / ${ALBUM_ART.length}枚</p>
    <p>${albumNextText(days, next)}</p><a href="${latest ? albumURL() : GALLERY_PATH + '?from=calendar#illustrations'}" target="_blank" rel="noopener">${latest ? '届いた原画を見る' : 'ラウンジ原画を見る'} <small>（新しいタブ）</small></a></div></div></details>`;
}

export function badgeCollection(badges) {
  if (!badges.length) return '';
  const items = badges.map(badge => `<li class="earned-badge" data-badge="${badge.id}">
    <span class="badge-emblem">${icon(badge.icon)}</span><div><strong>${badge.name}</strong><span>${badge.detail}</span>
    <time datetime="${badge.date}">${fullDate(badge.date)}</time></div></li>`);
  return `<section class="memory-badges"><h3>記録のバッジ <small>${badges.length}個</small></h3><ul>${items.join('')}</ul></section>`;
}

function weeklyPace(week, digest) {
  const max = Math.max(1, ...week.parts.map(p => p.sets));
  return `<section class="week-card" aria-labelledby="week-title"><div class="section-heading"><div><h2 id="week-title" tabindex="-1">今週のペース</h2><p>${shortDate(week.start)} — ${shortDate(week.end)}</p></div><button class="text-button" data-action="weekly-goal">${week.goal ? '目標を変更' : '目標を決める'}</button></div>
      <div class="week-summary"><strong>${week.trainedDays}<small>${week.goal ? ` / ${week.goal}日` : ' 日の筋トレ'}</small></strong><span>${week.goal && week.trainedDays >= week.goal ? '今週の目標、達成！' : week.goal ? '自分で決めたペースで。' : '目標は、決めなくても大丈夫。'}</span></div>
      <div class="week-days">${week.days.map((d, i) => `<div class="week-day ${d.trained ? 'is-trained' : d.rest ? 'is-rest' : ''} ${d.today ? 'is-today' : ''} ${d.future ? 'is-future' : ''}" aria-label="${fullDate(d.date)} ${d.trained ? `筋トレ${d.sets}セット` : d.rest ? '休養' : d.future ? 'これから' : '記録なし'}${d.trained && d.rest ? '・休養も記録' : ''}"><span>${['月','火','水','木','金','土','日'][i]}</span><b>${d.trained ? icon('check') : d.rest ? icon('moon') : Number(d.date.slice(8))}</b>${d.today ? '<small>今日</small>' : '<small></small>'}</div>`).join('')}</div>
      <div class="week-legend"><span>${icon('check')}筋トレ</span><span>${icon('moon')}休養</span><span>空白の日も、積み重ねは残ります。</span></div>
      ${week.sets ? `<details class="weekly-details" data-journey-section="week"><summary>今週の${week.sets}セットを振り返る</summary><div class="part-bars">${week.parts.map(p => `<div class="part-bar"><span>${p.name}</span><div><i style="width:${p.sets / max * 100}%"></i></div><b>${p.sets}</b></div>`).join('')}</div><p>関連する部位ごとのセット数。1種目が複数の部位に含まれます。</p></details>` : '<p class="week-empty">記録した筋トレや休養日が、ここに並びます。</p>'}
      ${digest ? weeklyDigestEntry(digest) : ''}
    </section>`;
}

export function journeyPage(state, summary, journey, week, back = false, memoryLimit = 12, digest = null, trainingDays = [], { partGrid = '', before = null, compareBefore = false, date = today(), range = 30, month = date.slice(0, 7), calendarView = 'all' } = {}) {
  const overview = `<header class="journey-heading">${pageTitle('カレンダー', date)}</header>
    ${calendarSection(state, date, month, calendarView)}
    ${weightSection(state.weights, date, range, state.settings?.profile?.goalKg ?? null)}
    ${continuitySection(state, date)}`;
  if (state.settings.recordsOnly) return overview + exerciseHistoryEntry(trainingDays, state) + weeklyPace(week, null);
  const baseline = comparisonAt(compareBefore && before ? 'before' : 'initial', summary, before);
  const grown = journey.grownParts;
  const topXP = Math.max(0, ...grown.map(p => summary.parts[p.id].xp));
  const leaders = grown.filter(p => summary.parts[p.id].xp === topXP);
  const growthCaption = leaders.length
    ? `XPが最も多い部位は${leaders.map(p => p.name).join('・')}。累計 ${number(topXP)} XP`
    : '最初の筋トレで、鍛えた部位にXPが届きます。';
  return `${overview}
    <details class="journey-diet-card calendar-disclosure" data-journey-section="growth"><summary id="comparison-title">${esc(partnerNameOf(state.settings))}の成長</summary>
    <section class="comparison-card" aria-labelledby="comparison-title">
      <div class="growth-facing"><button class="facing-button" data-action="compare-turn" aria-pressed="${back}">${icon('turn')}${back ? '正面を見る' : '後ろ姿を見る'}</button></div>
      ${before ? `<div class="home-comparison" role="group" aria-label="いまの姿と比較する時点を選ぶ">${[['initial', 'はじめ'], ['before', 'この記録の前']].map(([id, label]) => `<button type="button" data-action="journey-compare" data-id="${id}" aria-pressed="${baseline.mode === id}">${label}</button>`).join('')}</div>` : ''}
      <div class="comparison-pair"><figure><figcaption>${baseline.label}の姿<span>Lv.${baseline.level}</span></figcaption><div class="comparison-figure">${characterSVG(baseline.parts, { back, bodyType: state.settings.bodyType })}</div></figure><span class="compare-arrow" aria-hidden="true">→</span><figure class="current-figure"><figcaption>いまの姿<span>Lv.${summary.level}</span></figcaption><div class="comparison-figure">${characterSVG(summary.parts, { back, bodyType: state.settings.bodyType })}</div></figure></div>
      <p class="comparison-caption">総合レベル <strong>Lv.${summary.level}</strong> · 次のレベルまで ${number(RULES.totalXP - summary.progress)} XP · 一緒に鍛えた日 累計${summary.workoutDays}日</p>
      <p class="comparison-caption">${growthCaption}</p>
      <div class="comparison-foot"><span>同じ大きさ・同じ向きで比較しています。</span><button class="text-button" data-action="preview">成長イメージを試す →</button></div>
    </section>
    ${partGrid}</details>
    ${artAlbumCard(journey.days)}
    <details class="partner-archive" data-journey-section="archive"><summary>相棒との記録</summary>
    <div class="archive-links"><button type="button" class="text-button" data-action="weekly-digest">今週の記録</button></div>
    ${weeklyPace(week, digest)}
    ${exerciseHistoryEntry(trainingDays, state)}
    ${notebookShelf(notebookPages(trainingDays, state))}
    ${storySection(readStories(state, date))}
    ${collectionSection(state.collection)}
    <details class="memories-section album-shelf" data-journey-section="memories"><summary><h2>相棒との思い出<small>${journey.memories.length ? `${journey.memories.length}枚 · ${esc(journey.memories[0].title)}` : '最初の記録でアルバムが始まります'}${journey.nextMilestone ? ` · 次の節目は累計${journey.nextMilestone}日` : ''}</small></h2></summary>
      ${badgeCollection(journey.badges)}
      ${journey.memories.length ? `<div class="memory-list">${journey.memories.slice(0, memoryLimit).map((m, i) => `<article class="memory-card ${m.first ? 'first-memory' : ''}"><div class="memory-symbol">${icon(m.first ? 'sprout' : m.milestone ? 'star' : 'dumbbell')}</div><div class="memory-body"><time datetime="${m.date}">${fullDate(m.date)}</time><h3>${esc(m.title)}</h3><p>${esc(m.detail)}</p>${m.changes.length ? `<div class="memory-parts">${m.changes.map(p => `<span>${p.name} <b>Lv.${p.level}</b></span>`).join('')}</div>` : ''}${m.first && m.changes.length ? '<small class="memory-note">最初の記録で、体形にも変化が生まれました。</small>' : ''}</div><span class="memory-number">${String(journey.memories.length - i).padStart(2, '0')}</span></article>`).join('')}</div>${journey.memories.length > memoryLimit ? `<button class="button button-light memory-more" data-action="more-memories">さらに思い出を見る（残り${journey.memories.length - memoryLimit}枚）</button>` : ''}<p class="memory-disclaimer">思い出は今ある記録から作られます。編集や削除をすると、日付や内容も変わります。</p>` : `<div class="memory-empty">${icon('sprout')}<h3>まだ、まっさらなアルバム。</h3><p>最初の記録、育った部位、積み重ねた日数。<br>ひとつずつ、ふたりの思い出になります。</p><button class="button button-primary" data-action="tab" data-id="workout">筋トレを記録する ${icon('arrow')}</button></div>`}
    </details></details>`;
}
