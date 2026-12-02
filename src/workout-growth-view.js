import { bodyTypeOf } from './body-types.js';
import { characterMarkup } from './character-renderer.js';

import { studioGrowthHighlight } from './studio-character.js';

const number = value => value.toLocaleString('ja-JP', { maximumFractionDigits: 1 });
const rearOnly = id => id === 'back' || id === 'glutes';
const frontOnly = id => id === 'chest' || id === 'abs';

function levelChange({ before, after }, confirmed) {
  return after.level > before.level ? `<strong class="growth-level-up">Lv.${after.level}${confirmed ? '到達' : 'へ'}</strong>` : '';
}

function primaryStat(row, confirmed) {
  const { name, before, gain } = row;
  const end = Math.min(before.progress + gain, before.nextXP);
  const progress = gain ? `${number(before.progress)} → ${number(end)}` : number(before.progress);
  return `<div class="growth-stat" data-part="${row.id}">
    <div class="growth-stat-title"><strong>${name}</strong><b>+${number(gain)}<small> XP</small></b></div>
    <div class="growth-scale"><span>Lv.${before.level} ${levelChange(row, confirmed)}</span><span>${progress} / ${number(before.nextXP)}</span></div>
    <div class="growth-track" aria-hidden="true"><i style="width:${100 * end / before.nextXP}%;--growth-start:${100 * before.progress / before.nextXP}%"></i><b style="width:${100 * before.progress / before.nextXP}%"></b></div>
    ${gain === 0 ? '<small class="growth-limit">本日の部位XP上限</small>' : ''}
  </div>`;
}

export function growthContent(rows, confirmed = false) {
  const secondary = rows.filter(row => !row.primary);
  const aux = secondary.map(row => `<span>${row.name} <b>+${number(row.gain)}</b>${levelChange(row, confirmed)}${row.gain === 0 ? '（上限）' : ''}</span>`).join('');
  return `<h3>${confirmed ? '記録したセットの成長' : 'この1セットの成長予告'}</h3>${rows.filter(row => row.primary).map(row => primaryStat(row, confirmed)).join('')}${secondary.length ? `<div class="growth-secondary"><small>補助</small>${aux}</div>` : ''}`;
}

export function growthFigureView(exercise, rows, parts, { bodyType, flipped = false, interactive = true } = {}) {
  const needsFront = rows.some(row => frontOnly(row.id));
  const needsBack = rows.some(row => rearOnly(row.id));
  const mixed = needsFront && needsBack;
  let defaultBack = needsFront === needsBack ? exercise.primary.some(rearOnly) || exercise.primary[0] === 'calves' : needsBack;
  if (mixed) {
    const frontGain = rows.some(row => row.gain > 0 && frontOnly(row.id));
    const backGain = rows.some(row => row.gain > 0 && rearOnly(row.id));
    if (frontGain !== backGain) defaultBack = backGain;
  }
  const back = flipped ? !defaultBack : defaultBack;
  const companion = bodyTypeOf(bodyType);
  const overlay = rows.map(row => studioGrowthHighlight(row, back, companion.id)).join('');
  const upperBody = !rows.some(row => ['glutes', 'thighs', 'calves'].includes(row.id));
  const direction = back ? '後ろ姿' : '正面';
  const figure = `<div class="growth-figure" data-back="${back}"><div class="growth-portrait${upperBody ? ' growth-upper-body' : ''}" aria-hidden="true"><div class="growth-model">${characterMarkup(parts, { bodyType: companion.id, back })}<svg class="growth-overlay" viewBox="0 0 400 552" aria-hidden="true">${overlay}</svg></div></div>
    ${mixed && interactive ? `<button type="button" class="growth-turn" data-action="growth-turn" data-id="${exercise.id}" aria-label="${back ? '正面' : '後ろ姿'}の対象部位を見る">${direction} ⇄</button>` : `<span class="growth-direction">${direction}</span>`}</div>`;
  return { back, figure };
}

export function growthPreviewView(exercise, rows, parts, options) {
  const { back, figure } = growthFigureView(exercise, rows, parts, options);
  return `<section class="exercise-growth" data-growth-exercise="${exercise.id}" data-back="${back}" aria-label="この1セットの成長予告">
    ${figure}<div class="growth-content">${growthContent(rows)}</div></section>`;
}

export function growthSummaryText(rows) {
  return rows.map(row => `${row.name} +${number(row.gain)} XP${row.gain === 0 ? '（上限）' : row.after.level > row.before.level ? `（Lv.${row.after.level}へ）` : ''}`).join('　');
}
