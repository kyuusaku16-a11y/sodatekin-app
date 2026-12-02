import { studioLight } from './studio-character.js';
import { characterMarkup, paintCharacters } from './character-renderer.js';
import { growingPoseMarkup, poseGainLight } from './pose-growth.js';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function viewport() {
  const nav = document.querySelector('.sidebar')?.getBoundingClientRect();
  return { width: innerWidth, bottom: innerWidth <= 760 && nav ? Math.min(innerHeight, nav.top) : innerHeight };
}
function visibleRect(element, area) {
  if (!element?.getClientRects().length) return null;
  const rect = element.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0 || rect.top < 0 || rect.bottom > area.bottom || rect.left < 0 || rect.right > area.width) return null;
  return rect;
}

// This player owns a single finite effect outside #app. Re-rendering the app
// cannot replay it. Every new save replaces the previous generation.
export function createCelebrationPlayer({ onFinish = () => {} } = {}) {
  let generation = 0, timer = null, root = null, inlinePanel = null, nextSetFigure = null;
  const classes = ['record-celebration-running', 'record-celebration-moving', 'record-celebration-static', 'record-celebration-workout', 'record-celebration-level', 'record-celebration-shape'];
  function cancel() {
    generation++;
    clearTimeout(timer); timer = null;
    root?.remove(); root = null;
    if (inlinePanel) {
      if (nextSetFigure) {
        inlinePanel.querySelector('.growth-figure')?.replaceWith(nextSetFigure);
        inlinePanel.dataset.back = nextSetFigure.dataset.back;
        if (nextSetFigure.isConnected) void paintCharacters(nextSetFigure);
        nextSetFigure = null;
      }
      inlinePanel.querySelector('.growth-result')?.remove();
      inlinePanel.classList.remove('growth-confirming');
      inlinePanel = null;
    }
    document.documentElement.classList.remove(...classes);
  }
  function play(effect, { parts, bodyType, pose = null, back = false, reducedMotion = false, inlineGrowth = null } = {}) {
    cancel();
    const ticket = generation;
    const finish = () => {
      if (ticket !== generation) return;
      cancel(); onFinish();
    };
    document.documentElement.classList.add('record-celebration-running', `record-celebration-${effect.kind}`, reducedMotion ? 'record-celebration-static' : 'record-celebration-moving');
    // Let the batch-save and dialog-close handlers finish their synchronous
    // renders before taking target positions. No continuous animation loop.
    queueMicrotask(() => {
      if (ticket !== generation) return;
      if (document.visibilityState !== 'visible') { finish(); return; }
      try {
        root = document.createElement('div');
        root.id = 'record-celebration';
        root.className = `record-celebration effect-${effect.kind}${reducedMotion ? ' is-static' : ''}`;
        root.setAttribute('aria-hidden', 'true');
        root.dataset.kind = effect.kind;
        root.dataset.duration = String(effect.duration);
        document.body.append(root);
        const area = viewport();
        const preview = inlineGrowth && document.querySelector(`.exercise-growth[data-growth-exercise="${inlineGrowth.exerciseId}"]`);
        if (preview && visibleRect(preview, area)) {
          inlinePanel = preview;
          if (inlineGrowth.savedFigure) {
            nextSetFigure = preview.querySelector('.growth-figure');
            nextSetFigure.insertAdjacentHTML('beforebegin', inlineGrowth.savedFigure);
            nextSetFigure.remove();
            const savedFigure = preview.querySelector('.growth-figure');
            preview.dataset.back = savedFigure.dataset.back;
            void paintCharacters(savedFigure);
          }
          preview.classList.add('growth-confirming');
          preview.querySelector('.growth-content').insertAdjacentHTML('beforeend', `<div class="growth-result" aria-hidden="true">${inlineGrowth.result}</div>`);
          timer = setTimeout(finish, effect.duration);
          return;
        }
        if (reducedMotion) { timer = setTimeout(finish, effect.duration); return; }

        const scene = document.querySelector('.partner-scene');
        const character = scene?.querySelector(pose ? '.growing-pose' : '.character');
        const sceneRect = visibleRect(character, area);
        const focus = document.createElement('div');
        focus.className = `celebration-focus${sceneRect ? '' : ' celebration-companion'}`;
        const width = sceneRect ? sceneRect.width : Math.min(180, area.width - 48);
        const height = sceneRect ? sceneRect.height : 240;
        const left = sceneRect ? sceneRect.left : (area.width - width) / 2;
        const top = sceneRect ? sceneRect.top : clamp(area.bottom * .18, 20, Math.max(20, area.bottom - height - 100));
        Object.assign(focus.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });
        root.classList.add('studio-response');
        root.append(focus);
        timer = setTimeout(finish, effect.duration);
        if (pose) {
          focus.classList.add('celebration-pose');
          if (!sceneRect) {
            focus.innerHTML = growingPoseMarkup(pose, bodyType, back, parts, pose.name);
            void paintCharacters(focus);
          }
          const image = (sceneRect ? character : focus).querySelector('img');
          const showLight = () => {
            if (ticket !== generation || !image.isConnected || !focus.isConnected) return;
            focus.insertAdjacentHTML('beforeend', poseGainLight(pose.id, bodyType, back, effect.parts, image.naturalWidth, image.naturalHeight));
          };
          if (image.complete && image.naturalWidth) showLight();
          else void image.decode().then(showLight, () => {});
        } else {
          const portrait = sceneRect ? '' : characterMarkup(parts, { bodyType, back });
          focus.innerHTML = portrait + studioLight(effect.parts, back, bodyType);
          if (!sceneRect) void paintCharacters(focus);
        }
      } catch {
        // A visual effect must never turn a completed save into a failure.
        finish();
      }
    });
  }
  return { play, cancel };
}
