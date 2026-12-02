import { partShape, shapeStage } from './character-mesh.js';
import { PARTS } from './rules.js';
import { femalePoseAnatomy } from './pose-anatomy-female.js';
import { malePoseAnatomy } from './pose-anatomy-male.js';

// Expand across the muscle belly. Joints and the length of each limb stay fixed.
// The abdomen gets most of its definition from the light on the muscle.
const fullness = { shoulders: .53, arms: .60, chest: .21, back: .35, abs: .065, glutes: .34, thighs: .53, calves: .47 };
const smooth = t => t * t * (3 - 2 * t);

export function poseRegions(poseId, bodyType, back) {
  const anatomy = bodyType === 'studio-f' ? femalePoseAnatomy : malePoseAnatomy;
  return anatomy[poseId]?.[back ? 'back' : 'front'] ?? {};
}

export function poseReactionBack(poseId, bodyType, back, gains) {
  const highestVisible = side => {
    const regions = poseRegions(poseId, bodyType, side);
    return gains.reduce((highest, part) => regions[part.id]?.length ? Math.max(highest, part.xp) : highest, 0);
  };
  return highestVisible(!back) > highestVisible(back) ? !back : back;
}

export function poseGainLight(poseId, bodyType, back, gains, width, height) {
  if (!(width > 0 && height > 0)) return '';
  const regions = poseRegions(poseId, bodyType, back);
  const lights = gains.filter(part => part.xp > 0).flatMap(({ id }) =>
    (regions[id] || []).map(([x1, y1, x2, y2, radius]) => {
      const dx = (x2 - x1) * width / 100, dy = (y2 - y1) * height / 100;
      const x = (x1 + x2) * width / 200, y = (y1 + y2) * height / 200;
      const rotation = Math.atan2(dy, dx) * 180 / Math.PI;
      return `<ellipse data-muscle="${id}" rx="${Math.hypot(dx, dy) / 2}" ry="${radius * height / 100}" transform="translate(${x} ${y}) rotate(${rotation})" fill="url(#pose-gain-glow)"/>`;
    }));
  if (!lights.length) return '';
  return `<svg class="pose-gain-light" aria-hidden="true" viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMax meet"><defs><radialGradient id="pose-gain-glow"><stop stop-color="currentColor" stop-opacity=".78"/><stop offset=".5" stop-color="currentColor" stop-opacity=".46"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient></defs>${lights.join('')}</svg>`;
}

export function poseMuscles(poseId, bodyType, back, parts) {
  const view = poseRegions(poseId, bodyType, back);
  return PARTS.flatMap(({ id }) => {
    const position = shapeStage(partShape(parts[id])) / 4;
    if (!position || !view[id]?.length) return [];
    return [{ id, strength: position ** .75, axes: view[id] }];
  });
}

export function growingPoseMarkup(pose, bodyType, back, parts, label, focusId = '') {
  const axes = poseRegions(pose.id, bodyType, back)[focusId];
  const crop = Array.isArray(axes) && axes.length ? ` data-focus-part="${focusId}" data-focus-axes="${JSON.stringify(axes)}"` : '';
  const muscles = poseMuscles(pose.id, bodyType, back, parts);
  const image = back ? pose.rearImage : pose.image;
  const description = String(label).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
  const data = JSON.stringify(muscles).replaceAll('"', '&quot;');
  return `<span class="growing-pose" data-pose="${pose.id}"><img class="studio-home-pose" data-pose="${pose.id}" data-back="${back}" src="${image}" alt="${description}">${muscles.length || crop ? `<canvas aria-hidden="true" data-pose-muscles="${data}"${crop}></canvas>` : ''}</span>`;
}

// Sample a smooth inverse displacement field. All trained muscles share one
// continuous source image, including the clothing across their boundaries.
export function poseGrowthField(width, height, muscles) {
  const step = Math.max(2, Math.round(height / 320));
  const cols = Math.ceil((width - 1) / step) + 2, rows = Math.ceil((height - 1) / step) + 2;
  const field = new Float32Array(cols * rows * 3);
  for (const { id, strength, axes } of muscles) {
    for (const [x1, y1, x2, y2, r] of axes) {
      const vx = (x2 - x1) * width / 100, vy = (y2 - y1) * height / 100;
      const length = Math.hypot(vx, vy), radius = r * height / 100;
      if (!length || !radius) continue;
      const ux = vx / length, uy = vy / length, nx = -uy, ny = ux;
      const cx = (x1 + x2) * width / 200, cy = (y1 + y2) * height / 200;
      const halfLength = length / 2;
      // Several poses trace the left and right rectus abdominis separately.
      const pairedAbs = id === 'abs' && axes.length === 2;
      const other = pairedAbs && axes.find(axis => axis[0] !== x1 || axis[1] !== y1);
      const inward = other && Math.sign(((other[0] + other[2]) * width / 200 - cx) * nx + ((other[1] + other[3]) * height / 200 - cy) * ny);
      // Trace lines can sit inside fabric or on the nearer muscle head. Carry
      // the falloff past the actual outer edge, especially on oblique thighs.
      const falloff = id === 'thighs' || id === 'calves' || id === 'arms' ? 2.38 : 2.05;
      const reachX = Math.abs(vx) / 2 + Math.abs(nx) * radius * falloff;
      const reachY = Math.abs(vy) / 2 + Math.abs(ny) * radius * falloff;
      const firstX = Math.max(0, Math.floor((cx - reachX) / step)), lastX = Math.min(cols - 1, Math.ceil((cx + reachX) / step));
      const firstY = Math.max(0, Math.floor((cy - reachY) / step)), lastY = Math.min(rows - 1, Math.ceil((cy + reachY) / step));
      for (let row = firstY; row <= lastY; row++) for (let col = firstX; col <= lastX; col++) {
        const x = col * step - cx, y = row * step - cy;
        const along = (x * ux + y * uy) / halfLength;
        const across = (x * nx + y * ny) / radius;
        const dist = Math.abs(across);
        if (Math.abs(along) >= 1 || dist >= falloff) continue;
        const taper = (1 - along * along) ** 2 * strength;
        const spread = dist <= 1 ? 1 : smooth((falloff - dist) / (falloff - 1));
        const bulge = -taper * across * radius * fullness[id] * spread;
        const index = (row * cols + col) * 3;
        field[index] += nx * bulge;
        field[index + 1] += ny * bulge;
        // Directional reflected light following the existing paint, feathered
        // before the outline so light cannot paint into transparent pixels.
        if (dist < 1) {
          const local = 1 - smooth(dist);
          const litSide = (nx * .85 + ny * .35) * across;
          let light = (.058 - .26 * litSide - .14 * dist * dist) * local;
          if (id === 'arms' || id === 'shoulders' || id === 'back' || id === 'calves') {
            // A soft transition between planes reads on an arm crossed over
            // the chest as well as on a limb with a free silhouette.
            const lit = (nx * .85 + ny * .35) < 0 ? -across : across;
            const plane = lit - .15 * along;
            light += (1 - dist * dist) * (.095 * Math.exp(-((plane + .21) ** 2) * 12)
              - .11 * Math.exp(-((plane - .37) ** 2) * 14));
          }
          if (id === 'thighs') {
            // A shallow diagonal plane separates the front and lateral heads.
            // Mirror it across the two legs, including a seated, oblique thigh.
            const medial = ((width / 2 - cx) * nx >= 0 ? 1 : -1) * across;
            const ridge = medial - (.13 + .28 * along);
            const contour = .10 * Math.exp(-((ridge + .12) ** 2) * 16)
              - .085 * Math.exp(-((ridge - .13) ** 2) * 19);
            light += contour * (1 - dist ** 3);
          }
          if (id === 'abs') {
            // A soft linea alba and paired rectus highlights follow the tilted torso.
            const crease = pairedAbs ? across - .72 * inward : across;
            const midline = Math.exp(-crease * crease * 35);
            const belly = pairedAbs ? Math.exp(-across * across * 3) : Math.exp(-((dist - .43) ** 2) * 15);
            const segmentation = Math.cos(along * 11 + .38 * dist);
            light = (1 - dist ** 3) * (belly * (.055 + .12 * segmentation) - .19 * midline);
            // Preserve a broad oblique plane at the waist instead of an outlined grid.
            light -= .055 * Math.exp(-((dist - .8) ** 2) * 45) * (1 - along * along);
          }
          field[index + 2] += taper * light;
        }
      }
    }
  }
  return { field, cols, rows, step };
}

function resample(source, target, offset, sx, sy, light, width) {
  const left = Math.floor(sx), top = Math.floor(sy);
  const fx = sx - left, fy = sy - top;
  const i = (top * width + left) * 4, j = i + width * 4;
  // Interpolate premultiplied colors to keep fine transparent hair edges clean.
  const a = (1 - fx) * (1 - fy) * source[i + 3], b = fx * (1 - fy) * source[i + 7];
  const c = (1 - fx) * fy * source[j + 3], d = fx * fy * source[j + 7];
  const alpha = a + b + c + d;
  target[offset + 3] = alpha;
  if (!alpha) return;
  const gain = (1 + light) / alpha;
  for (let k = 0; k < 3; k++) target[offset + k] = (source[i + k] * a + source[i + 4 + k] * b + source[j + k] * c + source[j + 4 + k] * d) * gain;
}

function paintMuscles(canvas, image, muscles) {
  const scale = Math.min(1, 1600 / Math.max(image.naturalHeight, image.naturalWidth));
  const width = canvas.width = Math.round(image.naturalWidth * scale);
  const height = canvas.height = Math.round(image.naturalHeight * scale);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, width, height);
  const pixels = ctx.getImageData(0, 0, width, height);
  const source = pixels.data.slice(), target = pixels.data;
  const { field, cols, step } = poseGrowthField(width, height, muscles);
  for (let y = 0; y < height; y++) {
    const row = Math.floor(y / step), fy = y / step - row;
    for (let x0 = 0; x0 < width; x0 += step) {
      const i = (row * cols + x0 / step) * 3, j = i + cols * 3;
      let dx = field[i] * (1 - fy) + field[j] * fy;
      let dy = field[i + 1] * (1 - fy) + field[j + 1] * fy;
      let light = field[i + 2] * (1 - fy) + field[j + 2] * fy;
      const endX = field[i + 3] * (1 - fy) + field[j + 3] * fy;
      const endY = field[i + 4] * (1 - fy) + field[j + 4] * fy;
      const endLight = field[i + 5] * (1 - fy) + field[j + 5] * fy;
      if (!dx && !dy && !light && !endX && !endY && !endLight) continue;
      const incX = (endX - dx) / step, incY = (endY - dy) / step, incLight = (endLight - light) / step;
      for (let x = x0; x < Math.min(width, x0 + step); x++, dx += incX, dy += incY, light += incLight) {
        resample(source, target, (y * width + x) * 4,
          Math.min(width - 2, Math.max(0, x + dx)), Math.min(height - 2, Math.max(0, y + dy)), light, width);
      }
    }
  }
  ctx.putImageData(pixels, 0, 0);
}

// Use a fixed anatomical frame at every stage so a change of camera never
// passes for growth. On crossed or seated limbs, frame the more visible belly.
export function poseFocusBox(id, axes, width, height) {
  const bellies = axes.map(([x1,y1,x2,y2,r]) => {
    const x = (x1+x2)*width/200, y = (y1+y2)*height/200;
    const halfWidth = r*height/100;
    const dx = Math.abs(x2-x1)*width/200, dy = Math.abs(y2-y1)*height/200;
    return { x, y, dx:dx+halfWidth, dy:dy+halfWidth, area:Math.hypot(dx,dy)*halfWidth };
  });
  const paired = ['chest','abs','back','glutes'].includes(id);
  const visible = paired ? bellies : [bellies.reduce((a,b) => a.area >= b.area ? a : b)];
  const left = Math.min(...visible.map(b=>b.x-b.dx)), right = Math.max(...visible.map(b=>b.x+b.dx));
  const top = Math.min(...visible.map(b=>b.y-b.dy)), bottom = Math.max(...visible.map(b=>b.y+b.dy));
  const size = Math.min(width,height,Math.max(height*.22,(right-left)*1.5,(bottom-top)*1.4));
  return { x:Math.max(0,Math.min(width-size,(left+right-size)/2)), y:Math.max(0,Math.min(height-size,(top+bottom-size)/2)), size };
}

// Home rerenders also happen when unrelated records change. Keep only the last
// three rendered poses, never all the high-resolution frames in a long session.
const recent = new Map(), pending = new WeakMap();
async function paintPose(canvas) {
  const frame = canvas.parentElement, image = frame.querySelector('img');
  try {
    await image.decode();
    if (!canvas.isConnected) return;
    const muscles = JSON.parse(canvas.dataset.poseMuscles);
    let picture = image;
    if (muscles.length) {
      const key = image.src + canvas.dataset.poseMuscles;
      let cached = recent.get(key);
      if (!cached) {
        cached = document.createElement('canvas');
        paintMuscles(cached, image, muscles);
      }
      recent.delete(key);
      recent.set(key, cached);
      if (recent.size > 3) recent.delete(recent.keys().next().value);
      picture = cached;
    }
    const width = picture.naturalWidth || picture.width, height = picture.naturalHeight || picture.height;
    const ctx = canvas.getContext('2d');
    if (canvas.dataset.focusPart) {
      const crop = poseFocusBox(canvas.dataset.focusPart, JSON.parse(canvas.dataset.focusAxes), width, height);
      canvas.width = canvas.height = Math.round(crop.size);
      ctx.drawImage(picture, crop.x, crop.y, crop.size, crop.size, 0, 0, canvas.width, canvas.height);
    } else {
      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(picture, 0, 0);
    }
    frame.dataset.grown = 'true';
  } catch {
    // The original art remains visible if this device cannot paint the frame.
  }
}

export function paintGrowingPoses(root) {
  return Promise.all([...root.querySelectorAll('canvas[data-pose-muscles]')].map(canvas => {
    if (!pending.has(canvas)) pending.set(canvas, paintPose(canvas));
    return pending.get(canvas);
  }));
}
