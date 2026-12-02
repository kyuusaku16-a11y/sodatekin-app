// Matched horizontal landmarks keep the edges of a growing arm or leg together
// when two independently drawn silhouettes are mixed. Coordinates use 400 × 552.
const landmarkCount = 15, columns = 41, bands = 138, scanWidth = 200, frameHeight = 552;
const registered = new WeakMap(), grids = new WeakMap();
let scanContext;

function halfLandmarks(pixels, row, right, y) {
  const occupied = [];
  for (let i = 0; i < 100; i++) {
    const x = right ? 199 - i : i;
    if (pixels[(row * scanWidth + x) * 4 + 3] > 150) occupied.push(i);
  }
  // Ignore isolated ink flyaways when tracing the outside edge.
  let first = 0;
  while (first + 1 < occupied.length && occupied[first + 1] - occupied[first] > 1) first++;
  const outer = occupied[first] ?? 99, inner = (occupied.at(-1) ?? 99) + 1;
  const span = inner - outer;
  let arm = outer + span * .29, torso = outer + span * .30, largestGap = 1;
  if (y >= 125 && y < 265) {
    for (let k = first + 2; k < occupied.length - 2; k++) {
      const a = occupied[k - 1] + 1, b = occupied[k];
      if (a > outer + span * .08 && b < inner - span * .12 && b - a > largestGap) {
        arm = a;
        torso = b;
        largestGap = b - a;
      }
    }
  }
  const edges = [0, outer, (outer + arm) / 2, arm, torso, (torso + inner) / 2, inner];
  return edges.map(x => (right ? 200 - x : x) * 2);
}

function portraitLandmarks(image, back) {
  if (!registered.has(image)) registered.set(image, []);
  const views = registered.get(image);
  const face = Number(back);
  if (views[face]) return views[face];
  if (!scanContext) {
    const canvas = document.createElement('canvas');
    canvas.width = scanWidth;
    canvas.height = bands;
    scanContext = canvas.getContext('2d', { willReadFrequently: true });
  }
  scanContext.clearRect(0, 0, scanWidth, bands);
  const h = image.naturalHeight / 2;
  scanContext.drawImage(image, 0, face * h, image.naturalWidth, h, 0, 0, scanWidth, bands);
  const pixels = scanContext.getImageData(0, 0, scanWidth, bands).data;
  const rows = new Float32Array(bands * landmarkCount);
  for (let row = 0; row < bands; row++) {
    const y = row * 4 + 2;
    const left = halfLandmarks(pixels, row, false, y);
    const right = halfLandmarks(pixels, row, true, y).reverse();
    rows.set([...left, 200, ...right], row * landmarkCount);
  }
  views[face] = rows;
  return rows;
}

// First-time alpha scans of several full-resolution WebPs can otherwise form
// a single long task while the user is entering a workout.
export async function prepareStudioLandmarks(images, back, isCurrent) {
  let scanned = false;
  for (const image of images) {
    if (registered.get(image)?.[Number(back)]) continue;
    await yieldToInput();
    if (!isCurrent()) return;
    portraitLandmarks(image, back);
    scanned = true;
  }
  if (scanned) await yieldToInput();
}

function yieldToInput() {
  return globalThis.scheduler?.yield?.() ?? new Promise(resolve => setTimeout(resolve, 0));
}

function registeredGrid(reference, source) {
  if (!grids.has(reference)) grids.set(reference, new WeakMap());
  const cache = grids.get(reference);
  if (cache.has(source)) return cache.get(source);
  const raw = new Float32Array(bands * columns), grid = new Float32Array(raw.length);
  for (let row = 0; row < bands; row++) {
    let a = row * landmarkCount;
    for (let col = 0; col < columns; col++) {
      const x = col * 10;
      while (a < (row + 1) * landmarkCount - 2 && reference[a + 1] <= x) a++;
      const t = (x - reference[a]) / (reference[a + 1] - reference[a] || 1);
      const displacement = source[a] + t * (source[a + 1] - source[a]) - x;
      raw[row * columns + col] = Math.max(-26, Math.min(26, displacement));
    }
  }
  // Hair tips and tiny gaps can enter or leave a scan line in one drawing.
  // Smooth the measured displacement across adjoining rows before resampling.
  for (let row = 0; row < bands; row++) for (let col = 0; col < columns; col++) {
    let offset = 0, sum = 0;
    for (let dy = -3; dy <= 3; dy++) for (let dx = -1; dx <= 1; dx++) {
      const adjacentRow = Math.max(0, Math.min(bands - 1, row + dy));
      const adjacentCol = Math.max(0, Math.min(columns - 1, col + dx));
      const w = (4 - Math.abs(dy)) * (dx ? 1 : 4);
      offset += w * raw[adjacentRow * columns + adjacentCol]; sum += w;
    }
    const i = row * columns + col;
    grid[i] = col === 0 ? 0 : col === columns - 1 ? 400 : Math.max(grid[i - 1] + .1, col * 10 + offset / sum);
  }
  cache.set(source, grid);
  return grid;
}

// Three points follow the front neckline, armhole and clasp through the five
// drawings. Coordinates are [distance from the torso axis, height] in 400 × 552.
const shoulderTrim = {
  studio: { axis: 201, stages: [
    [[27,108], [30,121], [41,155]], [[27,106], [30,119], [42,154]],
    [[28,105], [30,117], [43,152]], [[29,102], [30,114], [45.5,149]],
    [[31,100], [31,112], [47.5,148]],
  ] },
  'studio-f': { axis: 204, stages: [
    [[15,109], [26.5,132], [38,157]], [[15,109], [26.5,132], [38,157]],
    [[15,109], [26.5,132], [38,157]], [[15,108], [28.2,132], [40,156]],
    [[16,109], [29,132], [41,155]],
  ] },
};
const trimGrids = new WeakMap();

function matchShoulderTrim(grid, type, referenceStage, stage) {
  if (trimGrids.has(grid)) return trimGrids.get(grid);
  const { axis, stages } = shoulderTrim[type];
  const from = stages[referenceStage - 1], to = stages[stage - 1];
  const horizontal = grid.slice(), vertical = new Float32Array(grid.length);
  for (let row = 0; row < bands; row++) {
    const y = row * 4 + 2;
    const heightWeight = Math.max(0, Math.min(1, (y - from[0][1] + 14) / 12, (from[2][1] + 20 - y) / 15));
    if (!heightWeight) continue;
    const k = y < from[1][1] ? 0 : 1;
    const t = Math.max(0, Math.min(1, (y - from[k][1]) / (from[k + 1][1] - from[k][1])));
    const fromX = from[k][0] + t * (from[k + 1][0] - from[k][0]);
    const toX = to[k][0] + t * (to[k + 1][0] - to[k][0]);
    const topShift = to[k][1] - from[k][1], bottomShift = to[k + 1][1] - from[k + 1][1];
    const shiftY = topShift + t * (bottomShift - topShift);
    for (let col = 1; col < columns - 1; col++) {
      const x = col * 10, i = row * columns + col;
      const distance = Math.abs(Math.abs(x - axis) - fromX);
      const fade = Math.max(0, Math.min(1, (26 - distance) / 13));
      const weight = heightWeight * fade * fade * (3 - 2 * fade);
      const trimX = x + Math.sign(x - axis) * (toX - fromX);
      horizontal[i] = Math.max(horizontal[i - 1] + .1, grid[i] + weight * (trimX - grid[i]));
      vertical[i] = weight * shiftY;
    }
  }
  const result = { horizontal, vertical };
  trimGrids.set(grid, result);
  return result;
}

export function registerStudioLayers(images, layers, back, fields, bodyType) {
  const landmarks = images.map(image => portraitLandmarks(image, back));
  const fitTrim = !back && shoulderTrim[bodyType] && layers.some(layer => layer.local.some(part => part.id === 'shoulders'));
  const sourceYOffsets = fitTrim ? [] : null;
  const sources = landmarks.map((source, i) => {
    const grid = registeredGrid(landmarks[0], source);
    if (!fitTrim || i === 0) return grid;
    const trim = matchShoulderTrim(grid, bodyType, layers[0].stage, layers[i].stage);
    sourceYOffsets[i] = trim.vertical;
    return trim.horizontal;
  });
  const target = new Float32Array(bands * columns);
  const targetYOffsets = fitTrim ? new Float32Array(target.length) : null;
  for (let row = 0; row < bands; row++) for (let col = 0; col < columns; col++) {
    const i = row * columns + col, pixel = row * 100 + Math.min(99, Math.floor(col * 10 / 4));
    let position = 0;
    for (let k = 0; k < layers.length; k++) {
      const { base, local } = layers[k];
      let weight = base;
      for (const { id, difference } of local) weight += difference * fields[id][pixel];
      position += sources[k][i] * weight;
      if (sourceYOffsets?.[k]) targetYOffsets[i] += sourceYOffsets[k][i] * weight;
    }
    target[i] = col ? Math.max(target[i - 1] + .1, position) : 0;
  }
  return { sources, target, sourceYOffsets, targetYOffsets };
}

// Keep at most the five drawings a single mixed view can need. A cached frame
// has the destination resolution and one camera angle, for about 5.3 MiB.
const frameCache = [];
let frameContext, outputFrame;

function alphaBounds(pixels, width, height) {
  const edges = Array.from({ length: bands }, () => [width, -1]);
  for (let y = 0; y < height; y++) {
    const edge = edges[Math.floor(y * bands / height)], start = y * width * 4;
    for (let x = 0; x < edge[0]; x++) {
      if (pixels[start + 4 * x + 3]) { edge[0] = x; break; }
    }
    for (let x = width - 1; x > edge[1]; x--) {
      if (pixels[start + 4 * x + 3]) { edge[1] = x; break; }
    }
  }
  // Include adjacent rows for the raised neckline and both horizontal
  // samples at the silhouette. Stray, partially transparent hairs count too.
  return edges.map((edge, row) => {
    let [left, right] = edge;
    for (let k = Math.max(0, row - 4); k <= Math.min(bands - 1, row + 4); k++) {
      left = Math.min(left, edges[k][0]);
      right = Math.max(right, edges[k][1]);
    }
    return [left - 2, right + 2];
  });
}

function readFrame(image, back, width, height) {
  const found = frameCache.findIndex(frame => frame.image === image && frame.back === back && frame.width === width && frame.height === height);
  if (found !== -1) {
    const [frame] = frameCache.splice(found, 1);
    frameCache.push(frame);
    return frame;
  }
  const sourceHeight = image.naturalHeight / 2;
  frameContext.clearRect(0, 0, width, height);
  frameContext.drawImage(image, 0, back ? sourceHeight : 0, image.naturalWidth, sourceHeight, 0, 0, width, height);
  const pixels = frameContext.getImageData(0, 0, width, height).data;
  const frame = { image, back, width, height, pixels, bounds: alphaBounds(pixels, width, height) };
  frameCache.push(frame);
  if (frameCache.length > 5) frameCache.shift();
  return frame;
}

function blendRows(original, output, width, height, left, right, fractionX, sampleY, pixel) {
  const y = Math.max(0, Math.min(height - 1, sampleY)), top = Math.floor(y);
  const bottom = Math.min(height - 1, top + 1), fractionY = y - top;
  const a = (top * width + left) * 4, b = (top * width + right) * 4;
  const c = (bottom * width + left) * 4, d = (bottom * width + right) * 4;
  const topLeft = original[a + 3] * (1 - fractionX) * (1 - fractionY);
  const topRight = original[b + 3] * fractionX * (1 - fractionY);
  const bottomLeft = original[c + 3] * (1 - fractionX) * fractionY;
  const bottomRight = original[d + 3] * fractionX * fractionY;
  const alpha = topLeft + topRight + bottomLeft + bottomRight;
  output[pixel + 3] = alpha;
  if (alpha < .5) return;
  for (let channel = 0; channel < 3; channel++) {
    output[pixel + channel] = (topLeft * original[a + channel] + topRight * original[b + channel]
      + bottomLeft * original[c + channel] + bottomRight * original[d + channel]) / alpha;
  }
}

export function drawRegisteredView(context, image, back, source, target, sourceYOffsets, targetYOffsets) {
  const { width, height } = context.canvas;
  if (!frameContext) frameContext = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const surface = frameContext.canvas;
  if (!outputFrame || surface.width !== width || surface.height !== height) {
    surface.width = width;
    surface.height = height;
    outputFrame = frameContext.createImageData(width, height);
  }
  const { pixels: original, bounds } = readFrame(image, back, width, height);
  const output = outputFrame.data;
  output.set(original);
  const scaleX = width / 400, scaleY = height / frameHeight;
  // The silhouette landmarks sit at the centers of their scan bands. Interpolate
  // them on every output row so the enlarged shoulder retains a continuous edge.
  // Heads and shoes lie outside the muscle controls and keep their source pixels.
  const start = Math.ceil(98 * height / frameHeight);
  const end = Math.ceil(490 * height / frameHeight);
  for (let y = start; y < end; y++) {
    const band = (y + .5) * bands / height - .5;
    const row = Math.floor(band), fractionY = band - row;
    const [visibleLeft, visibleRight] = bounds[row];
    // Outside the garment and its feathered edge the warp is purely horizontal.
    const canLift = targetYOffsets && row >= 20 && row < 47;
    let sourceLeft = 0, targetLeft = 0, leftLift = 0;
    for (let col = 1; col < columns; col++) {
      const point = row * columns + col;
      const sourceRight = (source[point] + (source[point + columns] - source[point]) * fractionY) * scaleX;
      const targetRight = (target[point] + (target[point + columns] - target[point]) * fractionY) * scaleX;
      let rightLift = 0;
      if (canLift) {
        const upper = (sourceYOffsets?.[point] ?? 0) - targetYOffsets[point];
        const lower = (sourceYOffsets?.[point + columns] ?? 0) - targetYOffsets[point + columns];
        rightLift = (upper + (lower - upper) * fractionY) * scaleY;
      }
      const lifted = Math.abs(leftLift) > .06 || Math.abs(rightLift) > .06;
      const occupied = Math.max(sourceRight, targetRight) >= visibleLeft && Math.min(sourceLeft, targetLeft) <= visibleRight;
      if (occupied && (lifted || Math.abs(sourceLeft - targetLeft) > .06 || Math.abs(sourceRight - targetRight) > .06)) {
        const ratio = (sourceRight - sourceLeft) / (targetRight - targetLeft);
        const first = Math.max(0, Math.ceil(targetLeft - .5)), last = Math.min(width, Math.ceil(targetRight - .5));
        let sample = sourceLeft + (first + .5 - targetLeft) * ratio - .5;
        for (let x = first; x < last; x++, sample += ratio) {
          const left = Math.max(0, Math.min(width - 1, Math.floor(sample))), right = Math.min(width - 1, left + 1);
          const fraction = Math.max(0, Math.min(1, sample - left));
          const a = (y * width + left) * 4, b = (y * width + right) * 4, pixel = (y * width + x) * 4;
          if (lifted) {
            const progress = (x + .5 - targetLeft) / (targetRight - targetLeft);
            blendRows(original, output, width, height, left, right, fraction, y + leftLift + progress * (rightLift - leftLift), pixel);
            continue;
          }
          const alphaRight = original[b + 3] * fraction;
          const alpha = original[a + 3] * (1 - fraction) + alphaRight;
          output[pixel + 3] = alpha;
          if (alpha < .5) continue;
          // Blend in premultiplied alpha so transparent texels cannot tint hair or skin.
          const colorWeight = alphaRight / alpha;
          output[pixel] = original[a] + (original[b] - original[a]) * colorWeight;
          output[pixel + 1] = original[a + 1] + (original[b + 1] - original[a + 1]) * colorWeight;
          output[pixel + 2] = original[a + 2] + (original[b + 2] - original[a + 2]) * colorWeight;
        }
      }
      sourceLeft = sourceRight;
      targetLeft = targetRight;
      leftLift = rightLift;
    }
  }
  frameContext.putImageData(outputFrame, 0, 0);
  context.drawImage(surface, 0, 0);
}
