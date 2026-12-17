// 保存する正方形のカードは端末内で描画する。幅・高さはともに1080px。
const size = 1080;

// 日数の下に器具が見えるよう、写真ごとに切り取る位置と濃さを指定する。
const photos = [
  { file: 'gym-window.jpg', y: 0.18, opacity: 0.80, zoom: 1.32, x: 0.509 },
  { file: 'gym-rings.jpg', y: 0.384, opacity: 0.67 },
  { file: 'gym-band.jpg', y: 0.43, opacity: 0.835 },
  { file: 'gym-studio.jpg', y: 0.046, opacity: 0.71 },
  { file: 'gym-red-floor.jpg', y: 0.365, opacity: 0.67 },
  { file: 'gym-plates.jpg', y: 0.33, opacity: 0.655 },
  { file: 'gym-light.jpg', y: 0.61, opacity: 0.54, softLight: true },
];

export function cardPhoto(regularIndex) {
  return regularIndex === null ? null : photos[regularIndex % photos.length];
}

async function drawGymPhoto(ctx, { file, y, opacity, zoom = 1, x = 0.5, softLight }) {
  const height = 585;
  const photo = new Image();
  photo.src = new URL('./assets/share/' + file, import.meta.url).href;
  try {
    await photo.decode();
  } catch {
    // 写真が取得できなくても、日数と言葉は共有できるようにする。
    ctx.fillStyle = '#f2eef6';
    ctx.fillRect(0, 0, size, height);
    return;
  }

  const width = Math.max(size, height * photo.naturalWidth / photo.naturalHeight) * zoom;
  const photoHeight = photo.naturalHeight * width / photo.naturalWidth;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, size, height);
  ctx.clip();
  ctx.fillStyle = '#fcfbfa';
  ctx.fillRect(0, 0, size, height);
  ctx.globalAlpha = opacity;
  ctx.drawImage(photo, (size - width) * x, (height - photoHeight) * y, width, photoHeight);
  ctx.globalAlpha = 1;
  const veil = ctx.createLinearGradient(0, 0, 0, height);
  const stops = softLight
    ? [[0, '#fcfbfaf5'], [0.29, '#fcfbfae6'], [0.5, '#fcfbfa89'], [0.7, '#fcfbfa0a'], [0.91, '#fcfbfa00']]
    : [[0, '#fdfcfbfd'], [0.22, '#fdfcfbe6'], [0.39, '#fdfcfbb5'], [0.60, '#fdfcfb32'], [0.86, '#fdfcfb00']];
  for (const [offset, color] of stops) veil.addColorStop(offset, color);
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, size, height);
  ctx.restore();

  const frost = ctx.createLinearGradient(0, height - 58, 0, height);
  frost.addColorStop(0, '#ffffffcc');
  frost.addColorStop(1, '#ffffff');
  ctx.beginPath();
  ctx.moveTo(0, height);
  ctx.quadraticCurveTo(size / 2, height - 116, size, height);
  ctx.lineTo(size, height + 50);
  ctx.lineTo(0, height + 50);
  ctx.closePath();
  ctx.fillStyle = frost;
  ctx.fill();
  ctx.strokeStyle = '#ffffffce';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawMedal(ctx, days, sans) {
  // メダルの中心を原点にし、上部のリボンから下端までをカードに収める。
  ctx.save();
  ctx.translate(540, 415);
  ctx.fillStyle = '#897598';
  ctx.beginPath();
  ctx.moveTo(-110, -344); ctx.lineTo(-65, -344); ctx.lineTo(13, -219); ctx.lineTo(-32, -219);
  ctx.fill();
  ctx.fillStyle = '#bba9cb';
  ctx.beginPath();
  ctx.moveTo(65, -344); ctx.lineTo(110, -344); ctx.lineTo(32, -219); ctx.lineTo(-13, -219);
  ctx.fill();
  ctx.strokeStyle = '#82738a';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.ellipse(0, -216, 22, 15, 0, 0, Math.PI * 2); ctx.stroke();

  const silver = ctx.createLinearGradient(-168, -156, 162, 174);
  silver.addColorStop(0, '#ffffff'); silver.addColorStop(.58, '#efedf3'); silver.addColorStop(1, '#d3ccd8');
  ctx.fillStyle = silver;
  ctx.lineWidth = 3; ctx.strokeStyle = '#b6aabd';
  ctx.beginPath(); ctx.arc(0, 0, 215, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--medal-brass').trim();
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 195, 0, Math.PI * 2); ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#52495b';
  ctx.font = `500 31px ${sans}`;
  ctx.fillText('通算', 0, -97);
  const digits = String(days);
  ctx.font = `500 ${digits.length >= 3 ? 135 : 176}px ${sans}`;
  ctx.fillStyle = '#302d3c';
  ctx.fillText(digits, 0, 56, 345);
  ctx.fillStyle = '#52495b';
  ctx.font = `500 34px ${sans}`;
  ctx.fillText('日', 0, 142);
  ctx.restore();
}

function drawQuote(ctx, card, sans, serif) {
  const { medal, lines, credit, source } = card;
  const x = medal ? 68 : 76, width = size - x * 2;
  const maxSize = medal ? 59 : lines.length === 3 ? 64 : 78;
  ctx.font = '600 ' + maxSize + 'px ' + serif;
  const widest = Math.max(...lines.map(line => ctx.measureText(line).width));
  const px = Math.floor(maxSize * Math.min(1, width / widest));
  ctx.font = '600 ' + px + 'px ' + serif;
  ctx.fillStyle = '#1c2944';
  const middle = medal ? 830 : 738;
  const spacing = px * 1.34;
  const start = middle + px * .35 - (lines.length - 1) * spacing / 2;
  lines.forEach((line, i) => ctx.fillText(line, x, start + spacing * i, width));

  ctx.fillStyle = '#28344d';
  ctx.font = '600 ' + (medal ? 35 : 42) + 'px ' + sans;
  ctx.fillText(credit, x, medal ? 955 : 944, width);
  ctx.fillStyle = '#4b4c65';
  ctx.font = '400 ' + (medal ? 26 : 34) + 'px ' + sans;
  ctx.fillText(source, x, 1008, width);
}

function drawCount(ctx, days, sans) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#202d47';
  const digits = String(days);
  ctx.font = '700 ' + (digits.length > 3 ? 132 : 168) + 'px ' + sans;
  const halfWidth = Math.min(360, ctx.measureText(digits).width) / 2;
  ctx.fillText(digits, 552, 224, 360);
  ctx.font = '600 46px ' + sans;
  ctx.fillText('通算', 552 - halfWidth - 69, 220);
  ctx.fillText('日', 552 + halfWidth + 46, 220);
  ctx.restore();
}

export async function renderCardPng(card) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  const style = getComputedStyle(document.documentElement);
  const sans = style.fontFamily;
  const serif = style.getPropertyValue('--mincho').trim();
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, size, size);
  if (card.medal) {
    ctx.fillStyle = '#f2eef6';
    ctx.fillRect(0, 0, size, 670);
    drawMedal(ctx, card.days, sans);
  } else {
    await drawGymPhoto(ctx, card.photo);
    drawCount(ctx, card.days, sans);
  }
  const logo = new Image();
  logo.src = new URL('./assets/bodyarc-logo.svg', import.meta.url).href;
  try {
    await logo.decode();
    ctx.drawImage(logo, 58, 49, 225, 41);
  } catch {
    ctx.font = '700 36px ' + sans;
    ctx.fillStyle = '#293954';
    ctx.fillText('BODYARC', 58, 85);
  }
  drawQuote(ctx, card, sans, serif);
  return new Promise((resolve, reject) => canvas.toBlob(blob =>
    blob ? resolve(blob) : reject(new Error('PNG unavailable')), 'image/png'));
}
