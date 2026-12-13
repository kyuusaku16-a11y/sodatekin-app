import { SCENES, visibleBackgroundId } from './cosmetics.js';
import { STORY_CHAPTERS } from './story-data.js';

export const JOURNEY_SCENE_ASSETS = Object.freeze(Object.fromEntries(STORY_CHAPTERS.map(({ id }) => [id, `./src/assets/scenes/${id}.webp`])));
const periods = new Set(['morning', 'day', 'evening', 'night']);

const backgrounds = [
  { id: 'studio', name: 'スタジオ', mode: 'studio' },
  ...STORY_CHAPTERS.map(({ id, title }) => ({ id, name: title, mode: 'journey' })),
  ...SCENES.map(scene => ({ ...scene, mode: 'souvenir' })),
];

export function selectedBackground(settings = {}, days = 0) {
  const id = visibleBackgroundId(settings, days);
  return backgrounds.find(background => background.id === id);
}

export function journeySceneMarkup(scene) {
  if (!scene || typeof scene.id !== 'string' || !Object.hasOwn(JOURNEY_SCENE_ASSETS, scene.id)) return '';
  const period = periods.has(scene.period) ? scene.period : 'day';
  return `<div class="journey-scene journey-scene--${period}${scene.resting ? ' journey-scene--resting' : ''}" data-journey-scene="${scene.id}" aria-hidden="true"><img class="journey-scene-land" src="${JOURNEY_SCENE_ASSETS[scene.id]}" alt="" width="1200" height="800" decoding="async" draggable="false"></div>`;
}
