import { WEEKDAYS, MONDAY_FIRST, weekdayOf, routineHistory, routineOnDay } from './workout-routines.js';
import { exerciseById, exerciseDisplayName, exercisesFor } from './exercise-catalog.js';
import { PARTS } from './rules.js';

const md = date => date.slice(5).split('-').map(Number).join('/');
const exerciseName = (state, id) => exerciseDisplayName(exerciseById(state, id));

function scheduleLabel({ mode, weekdays, restDays }) {
  if (mode === 'weekday') return '毎週 ' + MONDAY_FIRST.filter(day => weekdays.includes(day)).map(day => WEEKDAYS[day]).join('・');
  if (mode === 'interval') return restDays === 0 ? '毎日' : '中' + restDays + '日';
  return '自分で選ぶ';
}

export function routineOverview({ state, date, today, week, esc, button }) {
  const routines = state.settings.workoutRoutines;
  const create = button('routine-new', '＋ メニューを作る', { class: 'button button-light' });
  if (!routines.length) return `<section class="routine-overview routine-empty"><h2>今日のメニュー</h2><p>「胸の日」「脚の日」など、まとめて行う種目を登録できます。</p>${create}</section>`;
  const history = routineHistory(state.workouts, date);
  const cards = [], others = [];
  for (const routine of routines) {
    const { lastDate, sets, nextDate, show } = routineOnDay(routine, history, date, today);
    const info = [scheduleLabel(routine.schedule)];
    if (sets) info.push('この日 ' + sets + 'セット記録');
    else if (lastDate) info.push('前回 ' + md(lastDate));
    else if (routine.schedule.mode === 'interval') info.push('初回');
    if (nextDate && nextDate > date) info.push('次回 ' + md(nextDate));
    const label = sets && date === today ? 'つづける' : date === today ? '始める' : '今日行う';
    const names = routine.exerciseIds.map(id => exerciseName(state, id));
    const preview = names.slice(0, 3).join('・') + (names.length > 3 ? ' ほか' : '');
    const card = `<article class="routine-card"><div class="routine-card-body"><small>${esc(info.join('　·　'))}</small><h3>${esc(routine.name)}</h3><p>${names.length}種目　${esc(preview)}</p></div>
      <div class="routine-actions">${button('routine-start', label, { id: routine.id, class:'button button-primary', label:routine.name + 'を今日行う' })}${button('routine-edit', '編集', { id:routine.id, class:'text-button', label:routine.name + 'を編集' })}</div></article>`;
    (show ? cards : others).push(card);
  }
  const days = week.map(({date: day}) => {
    const dayHistory = day === date ? history : routineHistory(state.workouts, day);
    const count = routines.filter(routine => routineOnDay(routine, dayHistory, day, today).show).length;
    const weekday = WEEKDAYS[weekdayOf(day)];
    return `<button type="button" data-action="routine-day" data-id="${day}" aria-pressed="${day === date}" ${day === today ? 'aria-current="date"' : ''} aria-label="${md(day)}（${weekday}）${day === today ? ' 今日' : ''}・メニュー${count}件"><span>${weekday}</span><b>${Number(day.slice(-2))}</b><i aria-hidden="true" class="${count ? 'has-menu' : ''}"></i></button>`;
  }).join('');
  const title = date === today ? '今日のメニュー' : md(date) + '（' + WEEKDAYS[weekdayOf(date)] + '）のメニュー';
  return `<section class="routine-overview"><div class="routine-topline"><h2>${title}</h2>${create}</div><div class="routine-week" role="group" aria-label="今週の曜日">${days}</div>
    <div class="routine-cards">${cards.join('') || '<p class="routine-quiet">この日の予定はありません。</p>'}</div>
    ${others.length ? `<details class="routine-others" ${cards.length ? '' : 'open'}><summary>ほかのメニュー <span>${others.length}</span></summary><div class="routine-cards">${others.join('')}</div></details>` : ''}</section>`;
}

export function routineSession(routine, state, { esc, button, quickSetCard }) {
  return `<section class="routine-session">${button('routine-back', '‹ メニュー一覧', { class:'text-button' })}<div class="routine-topline"><h2 tabindex="-1">${esc(routine.name)}</h2>${button('routine-edit', '編集', { id:routine.id, class:'text-button', label:routine.name + 'を編集' })}</div>
    <p class="routine-caption">今日の記録 · ${routine.exerciseIds.length}種目</p>
    <div class="quick-set-grid">${routine.exerciseIds.map(id => quickSetCard(exerciseById(state, id), false, routine)).join('')}</div></section>`;
}

export function routineEditor(routine, state, { esc, button, formActions, today }) {
  const schedule = routine?.schedule || { mode:'weekday', weekdays:[weekdayOf(today)] };
  const catalog = exercisesFor(state);
  const options = PARTS.map(part => {
    const group = catalog.filter(ex => ex.primary[0] === part.id);
    return group.length ? `<optgroup label="${esc(part.name)}">${group.map(ex => `<option value="${esc(ex.id)}">${esc(exerciseDisplayName(ex))}</option>`).join('')}</optgroup>` : '';
  }).join('');
  const weekdays = MONDAY_FIRST.map(day => `<label><input type="checkbox" name="weekday" value="${day}" ${schedule.weekdays?.includes(day) ? 'checked' : ''}><span>${WEEKDAYS[day]}</span></label>`).join('');
  const modes = [['weekday','曜日で決める'],['interval','中○日で繰り返す'],['manual','自分で選ぶ']];
  return `<form id="routine-form"><label class="field">メニュー名<input name="name" required maxlength="60" placeholder="例：胸の日" value="${esc(routine?.name || '')}"></label>
    <label class="field">予定の決め方<select name="mode">${modes.map(([value,label]) => `<option value="${value}" ${value === schedule.mode ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
    <fieldset class="routine-days-field" data-mode="weekday"><legend>行う曜日</legend><div>${weekdays}</div></fieldset>
    <label class="field" data-mode="interval">空ける日数<input type="number" name="restDays" min="0" max="365" step="1" required value="${schedule.restDays ?? 2}" inputmode="numeric"><small>中2日なら、月曜に記録した次の予定は木曜です。</small></label>
    <label class="field">種目を追加<select name="exercise"><option value="">部位から種目を選ぶ</option>${options}</select></label>
    <ol class="routine-order" aria-label="実施する順番"></ol>
    ${formActions('メニューを保存')}${routine ? button('routine-delete','メニューを削除',{id:routine.id,class:'text-button'}) : ''}</form>`;
}

export function syncScheduleFields(form) {
  for (const field of form.querySelectorAll('[data-mode]')) {
    field.hidden = field.dataset.mode !== form.elements.mode.value;
    for (const input of field.querySelectorAll('input')) input.disabled = field.hidden;
  }
}

export function updateRoutineOrder(form, ids, state, esc) {
  form.querySelector('.routine-order').innerHTML = ids.map((id, i) => {
    const exercise = exerciseById(state, id);
    const name = esc(exercise ? exerciseDisplayName(exercise) : '削除された種目');
    return `<li data-exercise-id="${esc(id)}"><span>${name}</span><div><button type="button" data-action="routine-up" aria-label="${name}を上へ" ${i === 0 ? 'disabled' : ''}>↑</button><button type="button" data-action="routine-down" aria-label="${name}を下へ" ${i === ids.length - 1 ? 'disabled' : ''}>↓</button><button type="button" data-action="routine-remove" aria-label="${name}を外す">×</button></div></li>`;
  }).join('');
  for (const option of form.elements.exercise.options) option.disabled = !!option.value && ids.includes(option.value);
}
