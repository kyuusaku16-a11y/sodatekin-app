import { exerciseById, exerciseDisplayName, exercisesFor } from './exercise-catalog.js';
import { dayNumber, isPaused, shiftDate, today, withinInputWindow } from './model.js';
import { recordKindsByDate } from './diet-summary.js';
import { pageTitle } from './home-view.js';
import { weightChartSVG } from './weight-chart.js';
import { mealSlotLabel } from './meal-diary.js';
import { portionLabel } from './foods.js';
import { notebookShelf } from './training-notebook-view.js';
import { PARTS } from './rules.js';
import { calendarWorkouts, WEEKDAYS, weekdayOf } from './workout-routines.js';
import { icon } from './character.js';
import { collectionSection } from './collection-view.js';
import { readStories } from './story.js';
import { storySection } from './story-view.js';
import { weeklyDigestView } from './weekly-digest-view.js';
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
    }).join('')}</ul><p>同じ日のセットを合計しています。</p></div>`;
}
function weightSection(weights, date, range, goalKg = null) {
  const hasMeasurement = weights.some(row => row.date <= date);
  const controls = hasMeasurement
    ? `<div class="chart-period" role="group" aria-label="表示期間">${[30, 90, 'all'].map(value => `<button type="button" data-action="chart-range" data-id="${value}" aria-pressed="${range === value}" aria-controls="weight-chart-content">${value === 'all' ? '全期間' : value + '日'}</button>`).join('')}</div>`
    : '<button type="button" class="button button-primary" data-action="weight-entry">最初の体重を記録</button>';
  return `<details class="journey-diet-card calendar-disclosure" id="weight-chart-panel" data-journey-section="chart"><summary id="weight-chart-title">体重グラフ <span>今日まで</span></summary>
    <div class="chart-actions">${controls}</div><div id="weight-chart-content">${weightChartSVG(weights, date, range, { goalKg })}</div></details>`;
}

const shortPart = { chest:'胸', back:'背', shoulders:'肩', arms:'腕', abs:'腹', glutes:'尻', thighs:'脚', calves:'脚' };
const partNames = ids => [...ids].map(id => PARTS.find(p => p.id === id).name).join('・');

function calendarChip(name) {
  return `<span class="calendar-chip" data-part="${name}" aria-hidden="true">${name}</span>`;
}

const maxCalendarChips = 3;
const calendarPartNames = parts => [...new Set(Array.from(parts, id => shortPart[id]))];

function calendarPartLabel(names, limit, planned = false) {
  if (!names.length) return '';
  const shown = names.slice(0, limit);
  const extra = names.length - shown.length;
  const more = extra ? `<small class="calendar-parts-more">+${extra}</small>` : '';
  return `<span class="calendar-parts${planned ? ' planned-parts' : ''}" aria-hidden="true">${shown.map(calendarChip).join('')}${more}</span>`;
}

function intervalLabel(previous, latest) {
  const gap = dayNumber(latest) - dayNumber(previous) - 1;
  return gap ? `中${gap}日` : '翌日';
}

function latestWorkoutInterval(workouts, monthDates) {
  const latest = monthDates.at(-1);
  if (!latest) return '';
  let previous = monthDates.at(-2);
  if (!previous) {
    for (const { date } of workouts) {
      if (date < latest && (!previous || date > previous)) previous = date;
    }
  }
  if (!previous) return '';
  const previousLabel = previous.slice(0, 4) === latest.slice(0, 4) ? shortDate(previous) : `${previous.slice(0, 4)}/${shortDate(previous)}`;
  return `<span class="calendar-interval"><span>前回 <time datetime="${previous}">${previousLabel}</time> →</span> <span>最新 <time datetime="${latest}">${shortDate(latest)}</time></span> <strong>${intervalLabel(previous, latest)}</strong></span>`;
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
  const rows = calendarPartNames(ids).map(name => {
    const last = previous.get(name);
    let interval = '初回の記録';
    if (last) interval = `前回 ${shortDate(last)} → ${shortDate(day)} · ${intervalLabel(last, day)}`;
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
  const weekday = weekdayOf(first);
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
    const actualNames = training ? calendarPartNames(training.recorded) : [];
    const actual = calendarPartLabel(actualNames, maxCalendarChips);
    let plan = '';
    if (training?.planned.size && (!actual || view === 'workout')) {
      const remaining = [...training.planned].filter(id => !training.recorded.has(id));
      plan = calendarPartLabel(calendarPartNames(remaining), Math.max(0, maxCalendarChips - actualNames.length), true);
    }
    const planCaption = plan && view === 'workout' ? '<small class="calendar-plan-caption" aria-hidden="true">予定</small>' : '';
    const mealCount = meals ? `<span class="calendar-meal-count" aria-hidden="true">${meals}品</span>` : '';
    const face = `<span class="calendar-number" aria-hidden="true">${i + 1}</span>${measurement}${symbols}${actual}${plan}${planCaption}${mealCount}`;
    const cell = recorded || training?.routines.length
      ? `<button type="button" class="calendar-date ${continued ? 'calendar-continued' : recorded ? 'calendar-rest' : 'calendar-planned'}" data-action="calendar-day" data-id="${day}" aria-label="${label}${training?.routines.length ? 'の内訳を開く' : 'の記録を開く'}"${current}>${face}</button>`
      : withinInputWindow(day, date)
      ? `<button type="button" class="calendar-date" data-action="calendar-add" data-id="${day}" aria-label="${label}、記録を追加"${current}>${face}</button>`
      : `<span class="calendar-date"${current}><span class="sr-only">${label}</span>${face}</span>`;
    return `<li>${cell}</li>`;
  }).join('');
  const padding = '<li aria-hidden="true" role="presentation"></li>';
  const workoutDates = [...days.keys()].filter(day => days.get(day).has('workout')).sort();
  const workoutDays = workoutDates.length;
  const hasWorkouts = showTraining && workoutDays > 0;
  const hasPlans = !!firstPlan;
  const [countLabel, count] = view === 'workout' ? ['実施日数', workoutDays] : view === 'weight' ? ['測定日数', weights.size] : view === 'food' ? ['食事の記録日数', mealCounts.size] : ['続いた日', days.size];
  const hasWeights = showWeight && weights.size > 0;
  const hasEntries = hasWeights || hasWorkouts || mealCounts.size > 0 || (view === 'all' && (days.size > 0 || state.restDays.some(day => day >= first && day <= through)));
  const emptyHint = view === 'workout' ? 'この月の筋トレの記録・予定はありません。' : view === 'weight' ? 'この月の体重の記録はありません。' : view === 'food' ? 'この月の食事の記録はありません。' : 'この月の記録はまだありません。';
  const legend = [
    hasWeights && '<span>体重（kg）</span>',
    hasWorkouts && '<span><i class="part-key" aria-hidden="true"></i>主な部位</span>',
    hasPlans && '<span><i class="part-key planned-key" aria-hidden="true"></i>予定部位</span>',
    ...Object.entries(marks).filter(([kind]) => visibleMarks.has(kind)).map(([, [mark, label]]) => `<span>${mark} ${label}</span>`),
  ].filter(Boolean).join('');
  const picker = monthChoices(state, date, month, view);
  const visibleCount = view === 'food' ? '食事' : countLabel;
  const countText = `<small class="calendar-count">${visibleCount} <strong>${count}日</strong></small>`;
  const workoutSummary = view === 'workout'
    ? `<div class="calendar-workout-summary">${countText}${latestWorkoutInterval(state.workouts, workoutDates)}</div>` : '';
  return `<section class="journey-diet-card calendar-card" data-view="${view}" aria-labelledby="calendar-month-title"><div class="diet-card-heading"><div class="calendar-heading-copy"><div class="calendar-month-choice"><h2 id="calendar-month-title" class="calendar-month-title" aria-label="${year}年${monthNumber}月の${countLabel}　${count}日"><span class="calendar-year">${year}年</span><span class="calendar-month-value">${monthNumber}<span>月</span>${picker ? icon('chevron') : ''}</span></h2>${picker}</div>${workoutSummary ? '' : countText}</div><div class="month-nav" role="group" aria-label="表示する月">
    <button type="button" data-action="calendar-month" data-id="prev" aria-label="前月" aria-describedby="calendar-month-title">${icon('chevron', 'calendar-prev')}</button>
    <button type="button" data-action="calendar-month" data-id="current" aria-label="今月に戻る" aria-describedby="calendar-month-title">今月</button>
    <button type="button" data-action="calendar-month" data-id="next" aria-label="次月" aria-describedby="calendar-month-title">${icon('chevron')}</button></div></div>
    ${workoutSummary}<div class="calendar-toolbar"><div class="calendar-views" role="group" aria-label="カレンダーの表示">${Object.entries(calendarViews).map(([key, title]) => `<button type="button" data-action="calendar-view" data-id="${key}" aria-pressed="${key === view}" aria-controls="calendar-grid" aria-describedby="calendar-month-title">${title}</button>`).join('')}</div>
    <button type="button" class="text-button chart-jump" data-action="show-weight-chart" aria-controls="weight-chart-panel">${month === date.slice(0,7) ? '体重グラフ' : '<span>体重グラフ<small>今日まで</small></span>'} <span aria-hidden="true">↓</span></button></div>
    ${view === 'workout' && firstPlan ? calendarPlanLink(firstPlan, trainingDays.get(firstPlan).routines, date, month) : ''}
    <div class="calendar-weekdays" aria-hidden="true">${WEEKDAYS.map(label => `<span>${label}</span>`).join('')}</div>
    <ol class="record-calendar" id="calendar-grid" aria-label="${year}年${monthNumber}月の記録（${calendarViews[view]}）" aria-describedby="calendar-hint">${padding.repeat(weekday)}${cells}${padding.repeat((7 - (weekday + monthLength) % 7) % 7)}</ol>
    ${legend ? `<p class="calendar-key">${legend}</p>` : ''}
    <p class="${hasPlans || hasEntries ? 'sr-only' : 'calendar-hint'}" id="calendar-hint">${hasPlans ? '記録や予定のある日を選ぶと内訳が開きます。' : hasEntries ? '記録のある日を選ぶと内訳が開きます。' : emptyHint}</p></section>`;
}

// 成功の基準（続いた日）を、責めない言い方で4週間ぶん振り返る。
function continuitySection(state, date) {
  const review = continuityReview(state, date);
  if (review.empty) return '';
  const kinds = [['weight', '体重'], ['meal', '食事'], ['workout', '筋トレ']].map(([kind, label]) => `<li><span>${label}</span><b>${review.kinds[kind]}</b><small>日</small></li>`).join('');
  const returned = review.comebacks
    ? `2日以上空いても、<b>${review.comebacks}回</b>戻ってきました。`
    : '';
  const weekdays = review.strongWeekdays.length && review.strongWeekdays.length <= 3 ? `<p class="continuity-note">続きやすいのは<b>${review.strongWeekdays.join('・')}曜日</b>。</p>` : '';
  return `<section class="continuity-card" aria-labelledby="continuity-title"><div class="diet-card-heading"><h2 id="continuity-title">${review.startedInWindow ? 'はじめてからの続け方' : 'この4週間の続け方'}</h2><button type="button" class="text-button" data-action="continuity-copy">文章でコピー</button></div>
    <p class="continuity-total"><span>続いた日</span><strong>${review.continued}日</strong><span>／ ${review.counted}日間</span></p>
    <ul class="continuity-kinds">${kinds}</ul>
    ${returned ? `<p class="continuity-note">${returned}</p>` : ''}${weekdays}</section>`;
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

export function journeyPage(state, journey, week, { date = today(), range = 30, month = date.slice(0, 7), calendarView = 'all' } = {}) {
  return `<header class="journey-heading">${pageTitle('カレンダー', date)}</header>
    ${calendarSection(state, date, month, calendarView)}
    ${weightSection(state.weights, date, range, state.settings?.profile?.goalKg ?? null)}
    <details class="calendar-disclosure journey-diet-card" data-journey-section="week"><summary id="week-title">週の記録</summary>${weeklyDigestView(week)}</details>
    ${continuitySection(state, date)}
    ${state.settings.recordsOnly ? '' : artAlbumCard(journey.days)}`;
}

export function partnerKeepsakes(state, pages, date = today()) {
  return (pages.length ? notebookShelf(pages) : '') +
    storySection(readStories(state, date)) + collectionSection(state.collection);
}
