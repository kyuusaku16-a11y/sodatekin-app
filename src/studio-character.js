import { shapeStage } from './character-mesh.js';
import { registerStudioLayers, drawRegisteredView } from './studio-registration.js';

// Positions are in the shared 400 × 552 character viewport.
const regions = {
  chest:     { x: 0,  y: 153, rx: 70, ry: 45, fieldRx: 53, fieldRy: 35, side: 'front' },
  back:      { x: 0,  y: 151, rx: 76, ry: 65, fieldRx: 54, side: 'back' },
  shoulders: { x: 50, y: 128, rx: 38, ry: 32 },
  arms:      { x: 55, y: 170, rx: 30, ry: 49 },
  abs:       { x: 0,  y: 209, rx: 63, ry: 42, fieldRx: 45, side: 'front' },
  glutes:    { x: 25, y: 262, rx: 49, ry: 44, side: 'back' },
  thighs:    { x: 32, y: 323, rx: 45, ry: 55 },
  calves:    { x: 44, y: 433, rx: 35, ry: 51 },
};

const illustratedRegions = {
  ...regions,
  chest: { ...regions.chest, fieldRx: 43, fieldRy: 29 },
  back: { ...regions.back, fieldRx: 43 },
  abs: { ...regions.abs, fieldRx: 39 },
  shoulders: { ...regions.shoulders, x: 42, y: 131, rx: 26, ry: 24 },
  arms: { ...regions.arms, x: 46, y: 170, rx: 22, ry: 43 },
};

// The relaxed female pose carries the torso slightly to one side of the feet.
// Turning her around moves the torso to the opposite side of the canvas.
function bodyAxis(id, back, bodyType) {
  if (bodyType !== 'studio-f' || id === 'thighs' || id === 'calves') return 200;
  return back ? 196 : 204;
}

function muscleCenters(id, part, back, bodyType) {
  const axis = bodyAxis(id, back, bodyType);
  return part.x ? [axis - part.x, axis + part.x] : [axis];
}

function regionsFor(bodyType) {
  return bodyType === 'studio-f' ? illustratedRegions : regions;
}

function visibleRegions(back, bodyType) {
  return Object.entries(regionsFor(bodyType)).filter(([, part]) => !part.side || part.side === (back ? 'back' : 'front'));
}

export function studioVisibleParts(back) {
  return visibleRegions(back).map(([id]) => id);
}

export function studioLight(parts, back, bodyType) {
  const lights = visibleRegions(back, bodyType).filter(([id]) => parts.some(part => part.id === id && part.xp > 0));
  return '<div class="studio-light" aria-hidden="true"><div class="studio-light-frame">' + lights.map(([id, part]) => {
    const centers = muscleCenters(id, part, back, bodyType);
    return centers.map(x => `<i data-muscle="${id}" style="left:${x / 4}%;top:${part.y / 5.52}%;width:${part.rx / 4}%;height:${part.ry / 5.52}%"></i>`).join('');
  }).join('') + '</div></div>';
}

export function studioGrowthHighlight(row, back, bodyType) {
  const part = regionsFor(bodyType)[row.id];
  if (!part || (part.side && part.side !== (back ? 'back' : 'front'))) return '';
  const centers = muscleCenters(row.id, part, back, bodyType);
  return centers.map(x => `<ellipse class="growth-muscle ${row.primary ? 'is-primary' : 'is-secondary'}" data-muscle="${row.id}"${row.gain === 0 ? ' data-capped' : ''} cx="${x}" cy="${part.y}" rx="${part.rx * .47}" ry="${part.ry * .55}"/>`).join('');
}

export function studioCrop(id, bodyType) {
  const part = regionsFor(bodyType)[id];
  const oneSide = id === 'arms' || id === 'shoulders';
  const width = oneSide ? part.rx * 2.3 : 2 * (part.x + part.rx);
  const height = part.ry * 2.2;
  const center = bodyAxis(id, part.side === 'back', bodyType) + (oneSide ? part.x : 0);
  return { x: center - width / 2, y: part.y - height / 2, width, height };
}

// Keep the chosen view when a leading muscle is visible (e.g. thighs in a
// squat). A back-dominant lift can briefly show the rear during its light.
export function studioReactionBack(parts, back) {
  const highest = Math.max(...parts.map(part => part.xp));
  const leaders = new Set(parts.filter(part => part.xp === highest).map(part => part.id));
  return visibleRegions(back).some(([id]) => leaders.has(id)) ? back : !back;
}

// Each sheet has the same 400 × 552 registration, with its front above its back.
export function studioStageSource(type, stage) {
  if (stage === 1) return type.atlas;
  const series = type.id === 'studio-f' ? 'female' : 'male';
  return './src/assets/character/growth/' + series + '-' + stage + '.webp';
}

// Each muscle blends only its two neighboring drawings. The common minimum
// supplies hair, clothes and joints that don't belong to a particular muscle.
export function studioStageLayers(values, back, bodyType) {
  const parts = visibleRegions(back, bodyType).map(([id]) => ({ id, position: shapeStage(values[id]) + 1 }));
  const common = Math.min(...parts.map(part => part.position));
  const weight = (position, stage) => Math.max(0, 1 - Math.abs(position - stage));
  const layers = [];
  for (let stage = 1; stage <= 5; stage++) {
    const base = weight(common, stage);
    const local = parts.map(({ id, position }) => ({ id, difference: weight(position, stage) - base }))
      .filter(part => part.difference !== 0);
    if (base || local.length) layers.push({ stage, base, local });
  }
  return layers;
}

const maskWidth = 100, maskHeight = 138;
const muscleFields = new Map();

// Smooth, normalized anatomical masks partition a pixel across neighboring
// muscles. Their layer alphas sum to one, including on a transparent outline.
export function studioMuscleFields(back, bodyType) {
  const key = bodyType + ':' + back;
  if (muscleFields.has(key)) return muscleFields.get(key);
  const parts = visibleRegions(back, bodyType);
  const fields = Object.fromEntries(parts.map(([id]) => [id, new Float32Array(maskWidth * maskHeight)]));
  for (let y = 0; y < maskHeight; y++) for (let x = 0; x < maskWidth; x++) {
    const pixel = y * maskWidth + x;
    let total = 0;
    for (const [id, region] of parts) {
      const py = (y + .5) * 4;
      // The light marks the biceps. Its drawing also includes the forearm,
      // which follows a slight diagonal down to the wrist.
      const arm = id === 'arms';
      const centerX = arm ? region.x + (py - region.y) * (bodyType === 'studio-f' ? .28 : .18) : region.x;
      const axis = bodyAxis(id, back, bodyType);
      // Crops include nearby anatomy for context. A torso drawing must end at
      // the armhole to keep chest and back training out of the biceps.
      const dx = (Math.abs((x + .5) * 4 - axis) - centerX) / (arm ? 32 : region.fieldRx ?? region.rx);
      const dy = (py - (arm ? 201 : region.y)) / (arm ? 68 : region.fieldRy ?? region.ry);
      const distance = Math.hypot(dx, dy);
      const t = Math.min(1, Math.max(0, (1.25 - distance) / .63));
      const strength = (t * t * (3 - 2 * t)) ** 3;
      fields[id][pixel] = strength;
      total += strength;
    }
    if (total > 1) for (const [id] of parts) fields[id][pixel] /= total;
  }
  muscleFields.set(key, fields);
  return fields;
}

function drawView(context, atlas, back) {
  const frame = atlas.naturalHeight / 2;
  context.drawImage(atlas, 0, back ? frame : 0, atlas.naturalWidth, frame, 0, 0, context.canvas.width, context.canvas.height);
}

let maskContext, figureContext;
function drawLocalLayer(target, image, back, layer, fields, mesh, index) {
  if (!maskContext) {
    const mask = document.createElement('canvas');
    mask.width = maskWidth;
    mask.height = maskHeight;
    maskContext = mask.getContext('2d');
    figureContext = document.createElement('canvas').getContext('2d');
  }
  const rgba = maskContext.createImageData(maskWidth, maskHeight);
  const adjustments = layer.local.map(({ id, difference }) => ({ field: fields[id], difference }));
  for (let i = 0; i < maskWidth * maskHeight; i++) {
    let alpha = layer.base;
    for (const { field, difference } of adjustments) alpha += field[i] * difference;
    rgba.data[i * 4 + 3] = Math.round(alpha * 255);
  }
  maskContext.putImageData(rgba, 0, 0);
  const figure = figureContext.canvas;
  if (figure.width !== target.canvas.width) figure.width = target.canvas.width;
  if (figure.height !== target.canvas.height) figure.height = target.canvas.height;
  figureContext.clearRect(0, 0, figure.width, figure.height);
  drawRegisteredView(figureContext, image, back, mesh.sources[index], mesh.target, mesh.sourceYOffsets?.[index], mesh.targetYOffsets);
  figureContext.save();
  figureContext.globalCompositeOperation = 'destination-in';
  figureContext.drawImage(maskContext.canvas, 0, 0, figure.width, figure.height);
  figureContext.restore();
  target.drawImage(figure, 0, 0);
}

export function paintStudioStages(context, images, layers, back, bodyType) {
  context.save();
  context.clearRect(0, 0, context.canvas.width, context.canvas.height);
  context.globalCompositeOperation = 'lighter';
  const fields = layers.length > 1 && studioMuscleFields(back, bodyType);
  const mesh = fields && registerStudioLayers(images, layers, back, fields, bodyType);
  for (const [i, layer] of layers.entries()) {
    if (layer.local.length) {
      context.globalAlpha = 1;
      drawLocalLayer(context, images[i], back, layer, fields, mesh, i);
    } else {
      context.globalAlpha = layer.base;
      if (mesh) drawRegisteredView(context, images[i], back, mesh.sources[i], mesh.target, mesh.sourceYOffsets?.[i], mesh.targetYOffsets);
      else drawView(context, images[i], back);
    }
  }
  context.restore();
}
