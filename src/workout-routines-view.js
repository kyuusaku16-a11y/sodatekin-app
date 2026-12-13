import { WEEKDAYS, MONDAY_FIRST, weekdayOf, routineHistory, routineOnDay } from './workout-routines.js';
import { exerciseById, exerciseDisplayName, exercisesFor } from './exercise-catalog.js';
import { exactExercise, findExercises } from './exercise-search.js';
import { PARTS } from './rules.js';

const md = date => date.slice(5).split('-').map(Number).join('/');
const exerciseName = (state, id) => exerciseDisplayName(exerciseById(state, id));

function scheduleLabel({ mode, weekdays, restDays }) {
  if (mode === 'weekday') return '毎週 ' + MONDAY_FIRST.filter(day => weekdays.includes(day)).map(day => WEEKDAYS[day]).join('・');
  if (mode === 'interval') return restDays === 0 ? '毎日' : '中' + restDays + '日';
  return '自分で選ぶ';
}

export function routineOverview({ state, date, today, week, esc, button, help = '' }) {
  const routines = state.settings.workoutRoutines;
  const create = button('routine-new', '＋ ルーティンを作る', { class: 'button button-light' });
  if (!routines.length) return `<section class="routine-overview routine-empty"><h2>今日のルーティン</h2><p>「胸の日」「脚の日」など、まとめて行う種目と曜日を登録すると、その日の分がここに並びます。</p><p class="routine-quiet">作らなくても、「いつもの種目」からそのまま記録できます。</p><div class="routine-empty-actions">${create}${help}</div></section>`;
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
    return `<button type="button" data-action="routine-day" data-id="${day}" aria-pressed="${day === date}" ${day === today ? 'aria-current="date"' : ''} aria-label="${md(day)}（${weekday}）${day === today ? ' 今日' : ''}・ルーティン${count}件"><span>${weekday}</span><b>${Number(day.slice(-2))}</b><i aria-hidden="true" class="${count ? 'has-menu' : ''}"></i></button>`;
  }).join('');
  const title = date === today ? '今日のルーティン' : md(date) + '（' + WEEKDAYS[weekdayOf(date)] + '）のルーティン';
  return `<section class="routine-overview"><div class="routine-topline"><h2>${title}</h2>${create}</div><div class="routine-week" role="group" aria-label="今週の曜日">${days}</div>
    <div class="routine-cards">${cards.join('') || '<p class="routine-quiet">この日の予定はありません。</p>'}</div>
    ${others.length ? `<details class="routine-others" ${cards.length ? '' : 'open'}><summary>ほかのルーティン <span>${others.length}</span></summary><div class="routine-cards">${others.join('')}</div></details>` : ''}${help ? `<div class="routine-help">${help}</div>` : ''}</section>`;
}

export function routineSession(routine, state, { esc, button, quickSetCard, help = '' }) {
  return `<section class="routine-session">${button('routine-back', '‹ ルーティン一覧', { class:'text-button' })}<div class="routine-topline"><h2 tabindex="-1">${esc(routine.name)}</h2>${button('routine-edit', '編集', { id:routine.id, class:'text-button', label:routine.name + 'を編集' })}</div>
    <div class="routine-caption-row"><p class="routine-caption">今日の記録 · ${routine.exerciseIds.length}種目</p>${help}</div>
    <div class="quick-set-grid">${routine.exerciseIds.map(id => quickSetCard(exerciseById(state, id), false, routine)).join('')}</div></section>`;
}

export function routineEditor(routine, state, { esc, button, formActions, today, selectedDate = today }) {
  const schedule = routine?.schedule || { mode:'weekday', weekdays:[weekdayOf(selectedDate)] };
  const catalog = exercisesFor(state);
  const favorites = new Set(state.settings.favorites);
  const option = ex => `<option value="${esc(ex.id)}">${esc(exerciseDisplayName(ex))}</option>`;
  const groups = PARTS.map(part => {
    const group = catalog.filter(ex => !favorites.has(ex.id) && ex.primary[0] === part.id);
    return group.length ? `<optgroup label="${esc(part.name)}">${group.map(option).join('')}</optgroup>` : '';
  }).join('');
  const favoriteOptions = state.settings.favorites.map(id => option(exerciseById(state, id))).join('');
  const weekdays = MONDAY_FIRST.map(day => `<label><input type="checkbox" name="weekday" value="${day}" ${schedule.weekdays?.includes(day) ? 'checked' : ''}><span>${WEEKDAYS[day]}</span></label>`).join('');
  const modes = [['weekday','曜日で決める'],['interval','中○日で繰り返す'],['manual','自分で選ぶ']];
  return `<form id="routine-form"><label class="field">ルーティン名<input name="name" required maxlength="60" placeholder="例：胸の日" value="${esc(routine?.name || '')}"></label>
    <label class="field">予定の決め方<select name="mode">${modes.map(([value,label]) => `<option value="${value}" ${value === schedule.mode ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
    <fieldset class="routine-days-field" data-mode="weekday"><legend>行う曜日</legend><div>${weekdays}</div></fieldset>
    <label class="field" data-mode="interval">空ける日数<input type="number" name="restDays" min="0" max="365" step="1" required value="${schedule.restDays ?? 2}" inputmode="numeric"><small>中2日なら、月曜に記録した次の予定は木曜です。</small></label>
    <label class="field" data-routine-search hidden>種目を探す<input type="search" name="exerciseQuery" placeholder="種目名・部位・器具" enterkeyhint="search" autocomplete="off"></label>
    <p class="field-help" data-routine-results role="status" hidden></p>
    <button type="button" name="addMatch" class="button button-light routine-add-match" hidden></button>
    <label class="field">種目を追加<select name="exercise"><option value="">${favoriteOptions ? 'いつもの種目・部位から選ぶ' : '部位から選ぶ'}</option>${favoriteOptions ? `<optgroup label="いつもの種目">${favoriteOptions}</optgroup>` : ''}${groups}</select></label>
    <ol class="routine-order" aria-label="実施する順番"></ol>
    ${formActions('ルーティンを保存')}${routine ? button('routine-delete','ルーティンを削除',{id:routine.id,class:'text-button'}) : ''}</form>`;
}

export function bindRoutineExerciseSearch(form, state) {
  const { exercise: select, exerciseQuery: query, addMatch } = form.elements;
  const allOptions = [...select.children];
  const status = form.querySelector('[data-routine-results]');
  query.closest('label').hidden = false;
  function search() {
    const filtering = Boolean(query.value.trim());
    const matches = filtering ? findExercises(query.value, '', state) : [];
    const preferred = matches.length === 1 ? matches[0] : exactExercise(matches, query.value);
    if (filtering) {
      const options = document.createDocumentFragment();
      options.append(new Option('候補から選ぶ', ''));
      for (const ex of matches) options.append(new Option(exerciseDisplayName(ex), ex.id));
      select.replaceChildren(options);
    } else {
      select.replaceChildren(...allOptions);
    }
    select.value = '';
    addMatch.value = preferred?.id || '';
    addMatch.hidden = !preferred;
    select.closest('label').hidden = filtering && matches.length <= 1;
    status.hidden = !filtering;
    status.textContent = filtering ? matches.length ? `${matches.length}種目` : '一致する種目がありません。種目名・部位・器具で探せます。' : '';
    syncRoutineChoices(form, new Set([...form.querySelectorAll('.routine-order [data-exercise-id]')].map(row => row.dataset.exerciseId)));
  }
  query.addEventListener('input', search);
  query.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    if (!addMatch.hidden && !addMatch.disabled) addMatch.focus();
    else if (!select.closest('label').hidden) select.focus();
  });
  addMatch.addEventListener('click', () => {
    if (!addMatch.value || addMatch.disabled) return;
    select.value = addMatch.value;
    select.dispatchEvent(new Event('change', { bubbles:true }));
    query.focus({ preventScroll:true });
  });
}

function syncRoutineChoices(form, selected) {
  const { exercise, addMatch } = form.elements;
  for (const option of exercise.options) option.disabled = selected.has(option.value);
  if (!addMatch.value) return;
  const name = Array.from(exercise.options).find(option => option.value === addMatch.value)?.textContent;
  addMatch.disabled = selected.has(addMatch.value);
  addMatch.textContent = addMatch.disabled ? `${name}（追加済み）` : `＋ ${name}を追加`;
}

export function syncScheduleFields(form) {
  for (const field of form.querySelectorAll('[data-mode]')) {
    field.hidden = field.dataset.mode !== form.elements.mode.value;
    for (const input of field.querySelectorAll('input')) input.disabled = field.hidden;
  }
}

export function updateRoutineOrder(form, ids, state, esc) {
  const rows = ids.map((id, i) => {
    const exercise = exerciseById(state, id);
    const name = esc(exercise ? exerciseDisplayName(exercise) : '削除された種目');
    return `<li data-exercise-id="${esc(id)}"><span>${name}</span><div><button type="button" data-action="routine-up" aria-label="${name}を上へ" ${i === 0 ? 'disabled' : ''}>↑</button><button type="button" data-action="routine-down" aria-label="${name}を下へ" ${i === ids.length - 1 ? 'disabled' : ''}>↓</button><button type="button" data-action="routine-remove" aria-label="${name}を外す">×</button></div></li>`;
  }).join('');
  form.querySelector('.routine-order').innerHTML = rows || '<li class="routine-order-empty">まだ種目がありません。「種目を追加」で選ぶと、行う順に並びます。</li>';
  syncRoutineChoices(form, new Set(ids));
}
