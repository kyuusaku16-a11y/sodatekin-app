import { latestWeight } from './weights.js';
import { icon } from './character.js';
import { calorieComparison } from './calorie-view.js';
import { NUTRIENTS, nutrientText } from './foods.js';

const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function sakuraMessage(line) {
  return `<span class="manager-reply"><img src="./src/assets/character/manager.webp" width="282" height="480" alt=""><span><strong>サクラ</strong><small>マネージャー</small><span class="manager-line">${esc(line)}</span></span></span>`;
}

export function sakuraHomeLine(checks, { first, resting }) {
  if (checks.workoutSets) return 'おつかれさま！ 筋トレの「内訳」で、今日のセットを見返せるよ。';
  if (checks.weightKg !== null) return '今日の体重、残せたね。「グラフ」でこれまでの変化を見られるよ。';
  if (checks.mealCount) return '今日の食事、残せたね。量を直したいときは、食品の「編集」を押してね。';
  if (resting) return '今日はゆっくり過ごそう。記録したいものがあれば、いつでも声をかけてね。';
  if (first) return '今日はどれを記録する？ ひとつ選んでね。';
  return '今日は何を残そうか？ ひとつ記録できたら、それで「続いた日」だよ。';
}

export function homeReadings(trend, days) {
  let weight = '';
  if (trend.mode === 'average') {
    const difference = trend.diff === 0 ? '先週と同じ' : trend.diff === null ? ''
      : `先週より ${trend.diff < 0 ? '−' : '+'}${Math.abs(trend.diff).toFixed(1)}`;
    weight = `体重 7日平均<strong>${esc(trend.average.toFixed(1))}<wbr>kg</strong>
      <small>${esc(trend.count)}件${difference ? ` · ${esc(difference)}` : ''}</small>`;
  } else if (trend.mode === 'last') {
    const [, month, day] = trend.last.date.split('-');
    weight = `最後の記録 ${Number(month)}/${Number(day)}<strong>${esc(trend.last.kg.toFixed(1))}<wbr>kg</strong>`;
  }
  let continued = '';
  if (days.thisMonth) continued = `今月の続いた日<strong>${esc(days.thisMonth)}日</strong>`;
  else if (days.lastMonth) continued = `今月はこれから<small>先月 ${esc(days.lastMonth)}日</small>`;
  if (!weight && !continued) return '';
  return `<div class="home-readings">${weight ? `<div>${weight}</div>` : ''}${continued ? `<div>${continued}</div>` : ''}</div>`;
}

export function refreshWeightEntry(form, state) {
  const date = form.elements.date.value;
  const field = form.elements.kg;
  const typed = field.value !== field.defaultValue ? field.value : null;
  const saved = state.weights.find(row => row.date === date);
  const previous = !saved && date ? latestWeight(state, date) : null;
  form.dataset.entryDate = date;
  form.dataset.weightId = saved?.id ?? '';
  form.dataset.savedKg = String(saved?.kg ?? '');
  field.defaultValue = form.dataset.savedKg;
  field.value = typed ?? field.defaultValue;
  form.querySelector('[data-weight-status]').textContent = saved ? `この日の保存値：${saved.kg}kg` : '';
  const reuse = form.querySelector('[data-previous-weight]');
  reuse.hidden = !previous;
  if (previous) {
    reuse.value = previous.kg;
    reuse.textContent = `前回と同じ ${previous.kg}kg を入力（${Number(previous.date.slice(5, 7))}/${Number(previous.date.slice(8))}）`;
  }
  form.querySelector('[type=submit]').textContent = saved ? 'この日の体重を更新' : '体重を記録する';
}

export function recordGlyph(kind) {
  const glyph = { weight:'scale', food:'meal', workout:'dumbbell', rest:'moon' }[kind];
  return `<span class="record-glyph glyph-${kind}" aria-hidden="true">${icon(glyph)}</span>`;
}

export function recordButtons({ weightKg, mealCount, workoutSets }) {
  const actions = [
    ['weight-entry', 'weight', '体重', '測定値を入力', weightKg === null ? null : `${weightKg}kg`],
    ['tab', 'food', '食事', '食品を選ぶ', mealCount ? `${mealCount}件` : null],
    ['workout-sheet', 'workout', '筋トレ', 'セットを入力', workoutSets ? `${workoutSets}セット` : null],
  ];
  return `<div class="record-buttons">${actions.map(([action, kind, name, hint, value]) =>
    `<button type="button" data-action="${action}"${action === 'tab' ? ' data-id="food"' : ''} class="record-button${value ? ' is-recorded' : ''}"><strong>${recordGlyph(kind)}${name}</strong><span>${value ? `<span aria-label="記録済み">✓</span> ${esc(value)}` : hint}</span></button>`
  ).join('')}</div>`;
}

export function calorieCard(nutrition, target, mealCount) {
  const macros = NUTRIENTS.filter(({ key }) => key !== 'kcal');
  const edit = `<button type="button" class="text-button calorie-edit" data-action="calorie-setup">${target === null ? '目安を出す' : '目安を変更'}</button>`;
  const heading = `<div class="calorie-heading"><h2>今日のカロリー</h2>${target !== null || mealCount === 0 ? edit : ''}</div>`;
  if (mealCount === 0) {
    const goal = target === null ? '' : `<small>1日の目安 ${esc(target.toLocaleString('ja-JP'))} kcal</small>`;
    return `<section class="calorie-card">${heading}<div class="calorie-empty"><span>食事の記録はまだありません</span>${goal}</div></section>`;
  }
  return `<section class="calorie-card">${heading}
    <div class="calorie-total">${target === null
      ? `<strong>${esc(nutrientText(nutrition.kcal, 'kcal'))}</strong>${edit}`
      : calorieComparison(nutrition.kcal, target)}</div>
    <dl>${macros.map(({ key, label }) => `<div><dt>${label}</dt><dd>${esc(nutrientText(nutrition[key], key))}</dd></div>`).join('')}</dl></section>`;
}
