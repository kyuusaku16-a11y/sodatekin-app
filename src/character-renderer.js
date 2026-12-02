import { prepareStudioLandmarks } from './studio-registration.js';
import { MESH_WIDTH, MESH_HEIGHT, partShape, SHAPE_ANCHORS, SHAPE_NAMES } from './character-mesh.js';
import { studioStageLayers, studioStageSource, paintStudioStages } from './studio-character.js';
import { paintGrowingPoses } from './pose-growth.js';
import { PARTS } from './rules.js';
import { bodyTypeOf } from './body-types.js';

const atlases = new Map(), paintRequests = new WeakMap(), lastRendered = new WeakMap();

function loadAtlas(src) {
  if (!atlases.has(src)) {
    const promise = new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => {
        atlases.delete(src);
        reject(new Error('相棒の原画を読み込めませんでした。'));
      };
      image.src = src;
    });
    atlases.set(src, promise);
  }
  return atlases.get(src);
}

export function characterMarkup(parts, { back = false, preview = false, bodyType = 'studio' } = {}) {
  const type = bodyTypeOf(bodyType);
  const values = Object.fromEntries(PARTS.map(p => [p.id, partShape(parts[p.id])]));
  const data = JSON.stringify({ values, back, bodyType: type.id }).replaceAll('"', '&quot;');
  const stageOf = value => SHAPE_ANCHORS.findLastIndex(anchor => value >= anchor - 1e-8);
  const stages = PARTS.map(part => stageOf(values[part.id]));
  const description = stages.every(stage => stage === stages[0])
    ? `全身の体形は5段階中${stages[0] + 1}の${SHAPE_NAMES[stages[0]]}。`
    : `部位ごとの体形は5段階中、${PARTS.map((part, i) => part.name + (stages[i] + 1)).join('、')}。`;
  const label = `${type.name}・${back ? '後ろ姿' : '正面'}。${type.description}。${preview ? '体形の試着。' : ''}${description}`;
  const scale = type.renderScale ?? 2.5;
  return `<div class="character raster-character studio-character" role="img" aria-label="${label}"><canvas class="character-body" width="${MESH_WIDTH * scale}" height="${MESH_HEIGHT * scale}" data-character="${data}" aria-hidden="true"></canvas><span class="character-load">相棒を読み込み中…</span></div>`;
}

export async function paintCharacters(root = document) {
  const canvases = [...root.querySelectorAll('canvas[data-character]')];
  const drawings = canvases.map(async canvas => {
    const request = {}, serialized = canvas.dataset.character;
    paintRequests.set(canvas, request);
    if (lastRendered.get(canvas) === serialized && canvas.dataset.rendered === 'mesh') return;
    const notice = canvas.parentElement.querySelector('.character-load');
    try {
      const { values, back, bodyType } = JSON.parse(serialized);
      const type = bodyTypeOf(bodyType);
      const layers = studioStageLayers(values, back, type.id);
      const images = await Promise.all(layers.map(layer => loadAtlas(studioStageSource(type, layer.stage))));
      const isCurrent = () => canvas.isConnected && paintRequests.get(canvas) === request;
      if (!isCurrent()) return;
      if (layers.length > 1 && canvas.closest('.growth-portrait')) {
        await prepareStudioLandmarks(images, back, isCurrent);
        if (!isCurrent()) return;
      }
      paintStudioStages(canvas.getContext('2d'), images, layers, back, type.id);
      lastRendered.set(canvas, serialized);
      canvas.dataset.rendered = 'mesh';
      notice.hidden = true;
      notice.classList.remove('character-error');
    } catch (error) {
      if (!canvas.isConnected || paintRequests.get(canvas) !== request) return;
      notice.hidden = false;
      notice.textContent = '相棒を表示できませんでした。再読み込みしてください。';
      notice.classList.add('character-error');
      canvas.dataset.rendered = 'error';
      console.error('Character rendering failed:', error);
    }
  });
  await Promise.all([...drawings, paintGrowingPoses(root)]);
}
