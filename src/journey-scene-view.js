import { SCENES, BACKGROUND_DAYS, backgroundAvailable, visibleBackgroundId } from './cosmetics.js';
import { STORY_CHAPTERS } from './story-data.js';

export const JOURNEY_SCENE_ASSETS = Object.freeze(Object.fromEntries(STORY_CHAPTERS.map(({ id }) => [id, `./src/assets/scenes/${id}.webp`])));
const periods = new Set(['morning', 'day', 'evening', 'night']);

const backgrounds = [
  { id: 'studio', name: 'スタジオ', mode: 'studio', thumbnail: 0 },
  ...STORY_CHAPTERS.map(({ id, title }, index) => ({ id, name: title, mode: 'journey', thumbnail: index + 1 })),
  ...SCENES.map(({ id, name }) => ({ id, name, mode: 'souvenir' })),
];
export const BACKGROUNDS = backgrounds.sort((a, b) => BACKGROUND_DAYS[a.id] - BACKGROUND_DAYS[b.id]);

export function selectedBackground(settings = {}, days = 0) {
  const id = visibleBackgroundId(settings, days);
  return BACKGROUNDS.find(background => background.id === id);
}

export function newlyAvailableBackground(settings, beforeDays, days) {
  return BACKGROUNDS.filter(({ id }) => !backgroundAvailable(id, beforeDays, settings) && backgroundAvailable(id, days, settings)).at(-1);
}

function preview({ id, mode, thumbnail }) {
  if (mode === 'souvenir') return `<span class="scene-swatch scene-${id}" aria-hidden="true"></span>`;
  return `<span class="background-thumbnail" aria-hidden="true" style="background-position:${(thumbnail % 3) * 50}% ${Math.floor(thumbnail / 3) * 50}%"></span>`;
}

export function backgroundOptions(settings, days = 0) {
  const current = selectedBackground(settings, days);
  const available = BACKGROUNDS.filter(({ id }) => backgroundAvailable(id, days, settings));
  const next = BACKGROUNDS.find(({ id }) => !backgroundAvailable(id, days, settings));
  const options = available.map(background => {
    const selected = background.id === current.id;
    return `<button type="button" class="background-option" data-action="background-select" data-id="${background.id}" aria-pressed="${selected}">
      <span class="background-preview">${preview(background)}</span><span class="background-label">${background.name}</span>
      ${selected ? '<span class="background-selected" aria-hidden="true">✓ 選択中</span>' : ''}
    </button>`;
  });
  const upcoming = next ? `<div class="background-next"><span class="background-preview">${preview(next)}</span>
    <span class="background-label"><small>次の背景 · あと${BACKGROUND_DAYS[next.id] - days}日</small>${next.name}</span></div>` : '';
  return `<div class="background-grid">${options.join('')}${upcoming}</div>`;
}

export function journeySceneMarkup(scene) {
  if (!scene || typeof scene.id !== 'string' || !Object.hasOwn(JOURNEY_SCENE_ASSETS, scene.id)) return '';
  const period = periods.has(scene.period) ? scene.period : 'day';
  return `<div class="journey-scene journey-scene--${period}${scene.resting ? ' journey-scene--resting' : ''}" data-journey-scene="${scene.id}" aria-hidden="true"><img class="journey-scene-land" src="${JOURNEY_SCENE_ASSETS[scene.id]}" alt="" width="1200" height="800" decoding="async" draggable="false"></div>`;
}
