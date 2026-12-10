import { icon } from './character.js';
import { wordsForDay } from './daily-words.js';

const appUrl = 'https://kyuusaku16-a11y.github.io/sodatekin-app/';

// 通算日数から共有内容を組み立てる。記録やプロフィールは受け取らない。
export function dayShareContent(days) {
  const entry = wordsForDay(days);
  if (!entry) return null;
  const { text, author, url, source } = entry;
  const caption = `BODYARCで通算${days}日、記録しました。\n「${text}」 — ${author}` + (url ? `\n出典　${url}` : '');
  const message = `${caption}\n${appUrl}`;
  return {
    days, text, author, source, medal: Boolean(entry.quoted), caption, message, filename: `BODYARC-${days}days.png`,
    xUrl: `https://twitter.com/intent/tweet?text=${encodeURIComponent(caption)}&url=${encodeURIComponent(appUrl)}`,
    lineUrl: `https://line.me/R/share?text=${encodeURIComponent(message)}`,
  };
}

export function socialShareLinks(card) {
  if (!card) return '';
  return `<a href="${card.xUrl}" target="_blank" rel="noopener noreferrer" aria-label="Xで投稿文を開く">
      <span class="share-x-mark"><img src="./src/assets/share/x-logo.svg" width="20" height="21" alt=""></span>X</a>
    <a href="${card.lineUrl}" target="_blank" rel="noopener noreferrer" aria-label="LINEで文章を送る">
      <img class="share-line-mark" src="./src/assets/share/line-round.png" width="40" height="40" alt="">LINE</a>`;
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

// 収まらないときは句読点の後を優先し、残りは長さの近い二行にする。
function quoteLines(ctx, text, width) {
  const fits = part => ctx.measureText(part).width <= width;
  if (fits(text)) return [text];
  const chars = Array.from(text);
  let best, score = Infinity;
  for (let i = 2; i < chars.length - 1; i++) {
    const left = chars.slice(0, i).join(''), right = chars.slice(i).join('');
    if (/^[、。）」』っゃゅょー]/u.test(right) || /[「『（]$/u.test(left) || !fits(left) || !fits(right)) continue;
    const cost = Math.abs(ctx.measureText(left).width - ctx.measureText(right).width)
      + (/[、。]$/u.test(left) ? 0 : width / 3);
    if (cost < score) { score = cost; best = [left, right]; }
  }
  return best || [text];
}

async function renderCardPng(card) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  const style = getComputedStyle(document.documentElement);
  const sans = style.fontFamily;
  const serif = style.getPropertyValue('--mincho').trim();
  const heroHeight = card.medal ? 670 : 580;
  ctx.fillStyle = '#f2eef6';
  ctx.fillRect(0, 0, 1080, 1080);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1080, heroHeight); ctx.clip();
  ctx.lineWidth = 2; ctx.strokeStyle = '#e4ddea';
  for (const radius of [400, 442]) {
    ctx.beginPath(); ctx.arc(1100, 535, radius, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  const logo = new Image();
  logo.src = new URL('./assets/bodyarc-logo.svg', import.meta.url).href;
  try {
    await logo.decode();
    ctx.drawImage(logo, 66, 55, 225, 41);
  } catch {
    ctx.font = `700 36px ${sans}`; ctx.fillStyle = '#293954'; ctx.fillText('BODYARC', 66, 90);
  }
  if (card.medal) {
    drawMedal(ctx, card.days, sans);
  } else {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#514b5b'; ctx.font = `500 32px ${sans}`;
    ctx.fillText('記録した日', 540, 235);
    ctx.fillStyle = '#302d3c'; ctx.font = `500 148px ${sans}`;
    ctx.fillText(String(card.days), 540, 410, 820);
    ctx.font = `500 29px ${sans}`; ctx.fillText('日', 540, 483);
    ctx.textAlign = 'left';
  }

  ctx.fillStyle = '#fff'; ctx.fillRect(0, heroHeight, 1080, 1080 - heroHeight);
  ctx.fillStyle = '#a78051'; ctx.fillRect(68, card.medal ? 714 : 650, 55, 4);
  ctx.fillStyle = '#242c3b'; ctx.font = `600 59px ${serif}`;
  const lines = quoteLines(ctx, card.text, 944);
  const firstBaseline = (lines.length === 1 ? 807 : 764) + (card.medal ? 36 : 0);
  lines.forEach((line, index) => ctx.fillText(line, 68, firstBaseline + index * 84, 944));
  ctx.fillStyle = '#343c4a'; ctx.font = `600 35px ${sans}`;
  ctx.fillText(card.author, 68, 955);
  ctx.fillStyle = '#606675'; ctx.font = `400 26px ${sans}`;
  if (card.source) ctx.fillText(card.source, 68, 1008, 944);
  return new Promise((resolve, reject) => canvas.toBlob(blob =>
    blob ? resolve(blob) : reject(new Error('PNG unavailable')), 'image/png'));
}

export async function openDayShare(dialog, days) {
  const card = dayShareContent(days);
  if (!card || dialog.open) return;
  dialog.classList.toggle('badge-share-milestone', card.medal);
  dialog.innerHTML = `<header class="badge-share-heading"><h2 id="day-share-title">${card.medal ? 'バッジ' : '記録'}をシェア</h2>
      <button type="button" class="day-award-close" aria-label="共有画面を閉じる" autofocus>${icon('close')}</button></header>
    <div class="badge-share-preview"><img width="1080" height="1080" alt="BODYARC 通算${days}日の${card.medal ? 'メダル' : '記録'}。『${card.text}』${card.author}" hidden>
      <span role="status">カードを準備しています…</span></div>
    <div class="badge-image-actions">
      <button type="button" class="button button-light" data-share-file hidden>${icon('share')}画像をシェア</button>
      <a class="button button-light" data-save-image download="${card.filename}" hidden>${icon('download')}画像を保存</a></div>
    <fieldset class="badge-text-actions"><legend>テキストでシェア</legend>
      <div>${socialShareLinks(card)}
      <button type="button" data-copy-message><span class="share-tool-mark">${icon('copy')}</span>コピー</button>
      <button type="button" data-share-text hidden><span class="share-tool-mark">${icon('share')}</span>その他</button></div></fieldset>
    <p class="badge-share-status" role="status"></p>
    <textarea class="badge-share-copy" aria-label="コピーする文章" readonly hidden></textarea>`;
  const get = selector => dialog.querySelector(selector);
  const image = get('.badge-share-preview img'), placeholder = get('.badge-share-preview span');
  const status = get('.badge-share-status'), manualCopy = get('textarea');
  const fileButton = get('[data-share-file]'), saveLink = get('[data-save-image]'), textButton = get('[data-share-text]');
  let imageUrl;
  function releasePreview() {
    // 遅れて届いた前回のcloseイベントで、開き直したプレビューを片付けない。
    if (dialog.open && image.isConnected) return;
    dialog.removeEventListener('close', releasePreview);
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    if (image.isConnected) dialog.replaceChildren();
  }
  dialog.addEventListener('close', releasePreview);
  get('.day-award-close').onclick = () => dialog.close();
  dialog.showModal();

  function shareWith(button, payload) {
    button.onclick = async () => {
      status.textContent = '';
      button.disabled = true;
      try {
        await navigator.share(payload);
      } catch (error) {
        if (error.name !== 'AbortError') status.textContent = '共有先を開けませんでした。画像の保存か文章のコピーをお使いください。';
      } finally { button.disabled = false; }
    };
    button.hidden = false;
  }
  if (typeof navigator.share === 'function') shareWith(textButton, { text: card.caption, url: appUrl });
  get('[data-copy-message]').onclick = async () => {
    try {
      await navigator.clipboard.writeText(card.message);
      status.textContent = '文章をコピーしました。';
    } catch {
      manualCopy.value = card.message;
      manualCopy.hidden = false;
      manualCopy.focus(); manualCopy.select();
      status.textContent = '選択した文章をコピーできます。';
    }
  };

  try {
    const png = await renderCardPng(card);
    if (!dialog.open || !image.isConnected) return;
    imageUrl = URL.createObjectURL(png);
    image.src = saveLink.href = imageUrl;
    image.hidden = saveLink.hidden = false;
    placeholder.hidden = true;
    if (typeof navigator.share === 'function' && typeof navigator.canShare === 'function' && typeof File === 'function') {
      // 送信ボタンを押す前にファイルを用意し、タップの中で直接共有シートを開く。
      const files = [new File([png], card.filename, { type: 'image/png' })];
      if (navigator.canShare({ files })) shareWith(fileButton, { files });
    }
  } catch {
    if (!imageUrl) placeholder.textContent = '画像を準備できませんでした。下のボタンから文章をシェアできます。';
  }
}
