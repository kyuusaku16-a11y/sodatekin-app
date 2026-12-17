import { ALBUM_ART, albumNextText, albumOriginal, albumProgress, albumThumbnail } from './album.js';
import { continuedDates } from './diet-summary.js';
import { STORAGE_KEY, today, validateState } from './model.js';
import { loadSnapshot } from './record-storage.js';

export function rewardCard(art, index) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'card';
  card.dataset.art = art.id;
  card.dataset.src = albumOriginal(art);
  const thumbnail = document.createElement('span');
  thumbnail.className = 'art';
  thumbnail.style.cssText = albumThumbnail(index);
  thumbnail.style.backgroundImage = "url('illustrations/album-previews.webp')";
  const day = document.createElement('small');
  day.textContent = '累計' + art.days + '日';
  const label = document.createElement('strong');
  label.textContent = art.title;
  card.append(thumbnail, day, label);
  return card;
}

export function loadAlbum(onShelfChange) {
  const shelf = document.querySelector('#album-cards');
  const status = document.querySelector('#album-status');
  let renderedDays;

  async function refresh() {
    let days;
    const focused = document.activeElement?.closest('[data-art]')?.dataset.art;
    try {
      const { text: raw } = await loadSnapshot();
      const date = today();
      days = raw === null ? 0 : continuedDates(validateState(JSON.parse(raw), date), date).length;
    } catch {
      renderedDays = undefined;
      shelf.replaceChildren();
      status.textContent = '保存した記録を読み込めませんでした。アプリの設定から保存状態を確認してください。';
      onShelfChange();
      if (focused) document.querySelector('#album-heading').focus();
      return;
    }
    if (days === renderedDays) return;
    renderedDays = days;
    const { earned, next } = albumProgress(days);
    const count = document.createElement('b');
    count.textContent = earned.length + ' / ' + ALBUM_ART.length + '枚';
    const message = document.createElement('span');
    message.textContent = albumNextText(days, next);
    status.replaceChildren(count, message);
    shelf.replaceChildren(...earned.map(rewardCard).reverse());
    onShelfChange();
    if (focused) (shelf.querySelector('[data-art="' + focused + '"]') || document.querySelector('#album-heading')).focus();
  }

  window.addEventListener('storage', event => { if (event.key === STORAGE_KEY || event.key === null) refresh(); });
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  refresh();
}
