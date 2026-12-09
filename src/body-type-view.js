import { GALLERY_PATH } from './album.js';
import { COMPANION_TYPES, bodyTypeOf } from './body-types.js';
import { characterSVG } from './character.js';
import { PARTS } from './rules.js';
import { SHAPE_ANCHORS, SHAPE_NAMES } from './character-mesh.js';
import { studioStageSource } from './studio-character.js';
import { studioPosesFor } from './studio-poses.js';
import { growingPoseMarkup, poseRegions } from './pose-growth.js';
const stageParts = shape => Object.fromEntries(PARTS.map(part => [part.id, { shape }]));
const initial = stageParts(SHAPE_ANCHORS[0]);

export function bodyTypeOptions(selected) {
  return `<fieldset class="body-type-options"><legend>育てるパートナーの姿</legend>${COMPANION_TYPES.map(type =>
    `<label class="body-type-option"><input type="radio" name="bodyType" value="${type.id}" ${selected === type.id ? 'checked' : ''}>
      <span class="body-type-thumb" data-companion="${type.id}" aria-hidden="true"><span class="body-stage-swatch"></span></span>
      <strong>${type.id === 'studio' ? '男性の姿' : '女性の姿'}</strong><small>${type.description}</small></label>`
  ).join('')}</fieldset>`;
}
export function bodyStageOptions() {
  return `<label class="body-stage-choice" for="body-stage">成長の見本<select id="body-stage"><option value="current">いまの記録</option><option value="all">5段階を並べる</option>${SHAPE_ANCHORS.map((shape, i) =>
    `<option value="${shape}">${i + 1}・${SHAPE_NAMES[i]}</option>`).join('')}</select></label>`;
}
export function studioPoseOptions(parts, selected, back = false, bodyType = 'studio-f') {
  const poses = studioPosesFor(bodyType);
  const count = poses.length - 1;
  return `<fieldset class="studio-pose-options" data-back="${back}" data-companion="${bodyType}" style="--pose-sheet-width:${count * 100}%"><legend class="sr-only">ホームで使うポーズ</legend>${poses.map((pose, index) => `<label class="studio-pose-option">
    <input type="radio" name="homePose" value="${pose.id}" ${pose.id === selected ? 'checked' : ''} required>
    <span class="studio-pose-thumb" aria-hidden="true">${pose.image ? `<span class="studio-pose-swatch" style="--pose-x:${100 * (index - 1) / (count - 1)}%"></span>` : characterSVG(parts, { bodyType, preview: true, back })}</span>
    <span>${pose.name}</span></label>`).join('')}</fieldset>
    <p class="pose-gallery-link"><a href="${GALLERY_PATH}?companion=${bodyType === 'studio-f' ? 'female' : 'male'}&amp;side=${back ? 'back' : 'front'}#poses" target="_blank" rel="noopener">ラウンジのひとこま・ポーズを見る <small>（別タブ）</small></a></p>`;
}
export function poseGrowthStages() {
  const choices = [['current', 'いまの成長'], ...SHAPE_ANCHORS.map((value, i) => [value, SHAPE_NAMES[i]])];
  return `<fieldset class="pose-sample-stages"><legend class="sr-only">見本の成長段階</legend>${choices.map(([value, name]) =>
    `<label><input type="radio" name="poseStage" value="${value}" ${value === 'current' ? 'checked' : ''}><span>${name}</span></label>`
  ).join('')}</fieldset>`;
}
export function poseGrowthFigure(pose, bodyType, back, parts, stage, focusId = '') {
  const index = SHAPE_ANCHORS.indexOf(Number(stage));
  const values = index < 0 ? parts : stageParts(SHAPE_ANCHORS[index]);
  const facing = back ? '後ろ姿' : '正面';
  const label = `${pose.name}・${facing}・${index < 0 ? 'いまの成長' : SHAPE_NAMES[index]}`;
  const regions = poseRegions(pose.id, bodyType, back);
  const options = PARTS.filter(part => regions[part.id]?.length);
  const focus = options.find(part => part.id === focusId);
  const zoom = options.length ? `<select name="poseFocus" aria-label="成長を拡大して見る部位"><option value="">全身</option>${options.map(p => `<option value="${p.id}"${p === focus ? ' selected' : ''}>${p.name}を拡大</option>`).join('')}</select>` : '';
  const illustration = pose.image ? growingPoseMarkup(pose, bodyType, back, values, focus ? label + '・' + focus.name : label, focus?.id)
    : characterSVG(values, { bodyType, back, preview: true });
  return `<figcaption>${pose.name}<span> · ${facing}</span>${zoom}</figcaption><div class="pose-sample-art">${illustration}</div>`;
}
export const stageDividerLabel = value => `左の段階が${value}%、右の段階が${100 - value}%`;

function stageOverlay(companion, back, index, split) {
  const title = i => (i + 1) + '・' + SHAPE_NAMES[i];
  const picture = (i, side) => `<span class="body-overlay-slice body-overlay-${side}"><img src="${studioStageSource(companion, i + 1)}" alt=""></span>`;
  return `<figure class="body-overlay" data-back="${back}" style="--split:${split}%">
    <figcaption>${companion.name} · ${back ? '後ろ姿' : '正面'}</figcaption>
    <div class="body-overlay-art" role="img" aria-label="左が${title(index - 1)}、右が${title(index)}">
      ${picture(index - 1, 'before')}${picture(index, 'after')}<i aria-hidden="true"></i>
    </div>
    <label for="body-stage-divider">左右の境目</label>
    <input id="body-stage-divider" type="range" min="0" max="100" value="${split}" aria-valuetext="${stageDividerLabel(split)}">
    <div class="body-overlay-sides">
      <button type="button" data-action="body-stage-solo" data-id="100" aria-pressed="${split === 100}" aria-label="${title(index - 1)}だけを全身で見る">左 · ${title(index - 1)}</button>
      <button type="button" data-action="body-stage-solo" data-id="0" aria-pressed="${split === 0}" aria-label="${title(index)}だけを全身で見る">右 · ${title(index)}</button>
    </div>
  </figure>`;
}
export function bodyTypePreview(parts, type, back, hasRecords, stage = 'current', split = null) {
  const companion = bodyTypeOf(type);
  const index = SHAPE_ANCHORS.indexOf(Number(stage));
  const comparing = index === -1 && hasRecords;
  const portrait = !back ? ` <a class="portrait-link" href="${companion.portrait}" target="_blank" rel="noopener" aria-label="表情を拡大（別タブで開く）">表情を拡大 ↗</a>` : '';
  if (stage === 'all') {
    const choices = SHAPE_ANCHORS.map((shape, i) => `<li><button type="button" class="body-stage-card" data-action="body-stage-open" data-id="${shape}" aria-label="${i + 1}・${SHAPE_NAMES[i]}を拡大">
      <span class="body-stage-art" aria-hidden="true"><span class="body-stage-swatch" style="--stage-x:${100 * i / (SHAPE_ANCHORS.length - 1)}%"></span></span>
      <span>${i + 1} · ${SHAPE_NAMES[i]}</span></button></li>`).join('');
    return `<ol class="body-stage-strip" aria-label="成長の5段階" data-companion="${companion.id}" data-back="${back}">${choices}</ol><p class="body-type-label">${companion.name} · ${back ? '後ろ姿' : '正面'} · タップで段階を拡大</p>`;
  }
  const caption = index >= 0 ? `成長の見本 ${index + 1} / 5 · ${SHAPE_NAMES[index]}` : hasRecords ? 'いまの記録で育った姿' : 'いまの姿';
  const listLink = index >= 0 ? ` <button type="button" class="body-stage-return" data-action="body-stage-list" data-id="${SHAPE_ANCHORS[index]}">5段階一覧へ</button>` : '';
  if (index > 0 && split !== null) {
    return stageOverlay(companion, back, index, split) + `<p class="body-type-label"><button type="button" class="body-stage-return" data-action="body-stage-overlay">一枚で見る</button>${listLink}</p>`;
  }
  const compareLink = index > 0 ? '<button type="button" class="body-stage-return" data-action="body-stage-overlay">前の段階と重ねる</button>' : '';
  const figure = (label, values) => `<figure><figcaption>${label}</figcaption>${characterSVG(values, { bodyType: companion.id, back, preview: true })}</figure>`;
  return `<div class="body-type-comparison ${comparing ? '' : 'single'}">${comparing ? figure('はじめの姿', initial) : ''}${figure(caption, index >= 0 ? stageParts(SHAPE_ANCHORS[index]) : parts)}</div>
    <p class="body-type-label">${companion.name} · ${back ? '後ろ姿' : '正面'}${portrait}${compareLink}${listLink}</p>`;
}
