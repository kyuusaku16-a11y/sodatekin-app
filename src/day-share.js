import { cardPhoto, renderCardPng } from './day-card.js';
import { icon } from './character.js';
import { wordsForDay } from './daily-words.js';

const appUrl = 'https://kyuusaku16-a11y.github.io/sodatekin-app/';

// 通算日数から共有内容を組み立てる。記録やプロフィールは受け取らない。
export function dayShareContent(days) {
  const entry = wordsForDay(days);
  if (!entry) return null;
  const { text, author, credit, url, source, regularIndex } = entry;
  const caption = `BODYARCで通算${days}日、記録しました。\n「${text}」 — ${credit}\n出典　${source}\n${url}`;
  const message = `${caption}\n${appUrl}`;
  return {
    days, text, lines: entry.cardLines, author, credit, source,
    medal: regularIndex === null, photo: cardPhoto(regularIndex),
    caption, message, filename: `BODYARC-${days}days.png`,
    xUrl: `https://twitter.com/intent/tweet?text=${encodeURIComponent(caption)}&url=${encodeURIComponent(appUrl)}`,
    lineUrl: `https://line.me/R/share?text=${encodeURIComponent(message)}`,
  };
}

export function socialShareLinks(card, iconsOnly = false) {
  if (!card) return '';
  return `<a href="${card.xUrl}" target="_blank" rel="noopener noreferrer" aria-label="Xで投稿文を開く">
      <span class="share-x-mark"><img src="./src/assets/share/x-logo.svg" width="20" height="21" alt=""></span>${iconsOnly ? '' : 'X'}</a>
    <a href="${card.lineUrl}" target="_blank" rel="noopener noreferrer" aria-label="LINEで文章を送る">
      <img class="share-line-mark" src="./src/assets/share/line-round.png" width="40" height="40" alt="">${iconsOnly ? '' : 'LINE'}</a>`;
}

export async function openDayShare(dialog, days) {
  const card = dayShareContent(days);
  if (!card || dialog.open) return;
  dialog.innerHTML = `<h2 class="sr-only" id="day-share-title">${card.medal ? 'バッジ' : '記録'}をシェア</h2>
    <button type="button" class="day-award-close" aria-label="共有画面を閉じる" autofocus>${icon('close')}</button>
    <div class="badge-share-preview"><img width="1080" height="1080" alt="BODYARC 通算${days}日の${card.medal ? 'メダル' : '記録'}。『${card.text}』${card.credit}　出典 ${card.source}" hidden>
      <span role="status">カードを準備しています…</span></div>
    <div class="badge-share-actions" role="group" aria-label="シェア">
      ${socialShareLinks(card, true)}
      <button type="button" data-copy-message aria-label="文章をコピー" title="文章をコピー"><span class="share-tool-mark">${icon('copy')}</span></button>
      <button type="button" data-more aria-label="その他" title="その他" aria-controls="day-share-options" aria-expanded="false">
        <span class="share-tool-mark" aria-hidden="true"><svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></span>
      </button>
    </div>
    <div id="day-share-options" hidden>
      <a data-save-image download="${card.filename}" hidden>${icon('download')}画像を保存</a>
      <button type="button" data-share-file hidden>${icon('share')}画像をシェア</button>
      <button type="button" data-share-text hidden>${icon('share')}文章をシェア</button>
    </div>
    <p class="badge-share-status" role="status"></p>
    <textarea class="badge-share-copy" aria-label="コピーする文章" readonly hidden></textarea>`;
  const get = selector => dialog.querySelector(selector);
  const image = get('.badge-share-preview img'), placeholder = get('.badge-share-preview span');
  const status = get('.badge-share-status'), manualCopy = get('textarea');
  const fileButton = get('[data-share-file]'), saveLink = get('[data-save-image]'), textButton = get('[data-share-text]');
  const more = get('[data-more]'), options = get('#day-share-options');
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
  more.onclick = () => {
    options.hidden = !options.hidden;
    more.setAttribute('aria-expanded', String(!options.hidden));
    if (!options.hidden) options.scrollIntoView({ block: 'nearest' });
  };
  dialog.showModal();
  dialog.scrollTop = 0;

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
  more.disabled = textButton.hidden;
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
    more.disabled = false;
    placeholder.hidden = true;
    if (typeof navigator.share === 'function' && typeof navigator.canShare === 'function' && typeof File === 'function') {
      // 送信ボタンを押す前にファイルを用意し、タップの中で直接共有シートを開く。
      const files = [new File([png], card.filename, { type: 'image/png' })];
      if (navigator.canShare({ files })) shareWith(fileButton, { files });
    }
  } catch {
    if (!imageUrl) {
      placeholder.textContent = `通算${days}日\n「${card.text}」\n${card.credit}　${card.source}`;
      status.textContent = '画像を作成できませんでした。文章をシェアできます。';
    }
  }
}
