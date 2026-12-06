import { ALBUM_ART, albumNextText, albumOriginal, albumProgress, albumThumbnail } from './album.js';
import { continuedDates } from './diet-summary.js';
import { STORAGE_KEY, today, validateState } from './model.js';

const shelf = document.querySelector('#album-cards');
const status = document.querySelector('#album-status');
const viewer = document.querySelector('#viewer');
const turns = viewer.querySelector('.album-turns');
let earned = [];
let renderedDays;
let openArt;

function updateTurns() {
  const focused = turns.querySelector('button:focus');
  const index = earned.findIndex(art => art.id === openArt);
  const position = earned.length - index;
  turns.hidden = index < 0 || earned.length < 2;
  turns.querySelector('output').textContent = position + ' / ' + earned.length + '枚';
  turns.querySelector('[data-turn="-1"]').disabled = position === 1;
  turns.querySelector('[data-turn="1"]').disabled = index === 0;
  if (focused && (focused.disabled || turns.hidden)) {
    const target = turns.hidden ? viewer.querySelector('.dismiss') : turns.querySelector('button:enabled');
    target?.focus({ preventScroll:true });
  }
}
function turnPage(step) {
  const index = earned.findIndex(art => art.id === openArt);
  // The shelf starts with the newest reward.
  const art = earned[index - step];
  if (index >= 0 && art) openOriginal(art);
}

function openOriginal(art) {
  const src = albumOriginal(art);
  const image = new Image();
  image.className = 'album-original';
  image.src = src;
  image.alt = art.title;
  document.querySelector('#title').textContent = art.title + ' · 累計' + art.days + '日';
  const link = document.querySelector('#original');
  link.href = src;
  link.textContent = '原画を開く ↗';
  document.querySelector('#large').replaceChildren(image);
  openArt = art.id;
  updateTurns();
  if (!viewer.open) viewer.showModal();
}

function rewardCard(art, index) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'card illustration';
  card.dataset.art = art.id;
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

function refresh() {
  let days;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const date = today();
    days = raw === null ? 0 : continuedDates(validateState(JSON.parse(raw), date), date).length;
  } catch {
    renderedDays = undefined;
    earned = [];
    if (openArt && viewer.open) viewer.close();
    shelf.replaceChildren();
    status.textContent = '保存した記録を読み込めませんでした。アプリの設定から保存状態を確認してください。';
    return;
  }
  if (days === renderedDays) return;
  renderedDays = days;
  const progress = albumProgress(days);
  earned = progress.earned;
  const focusId = document.activeElement?.closest('[data-art]')?.dataset.art;
  const closing = openArt && viewer.open && !earned.some(art => art.id === openArt);
  if (closing) viewer.close();
  else if (openArt && viewer.open) updateTurns();
  const count = document.createElement('b');
  count.textContent = earned.length + ' / ' + ALBUM_ART.length + '枚';
  const next = document.createElement('span');
  next.textContent = albumNextText(days, progress.next);
  status.replaceChildren(count, next);
  shelf.replaceChildren(...earned.map(rewardCard).reverse());
  if (closing || focusId) (shelf.querySelector('[data-art="' + (focusId || '') + '"]') || document.querySelector('#album-heading')).focus({preventScroll:true});
}

shelf.addEventListener('click', event => {
  const id = event.target.closest('[data-art]')?.dataset.art;
  const art = earned.find(item => item.id === id);
  if (art) openOriginal(art);
});
turns.addEventListener('click', event => {
  const button = event.target.closest('[data-turn]');
  if (button) turnPage(Number(button.dataset.turn));
});
viewer.addEventListener('keydown', event => {
  if (!openArt || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    turnPage(event.key === 'ArrowRight' ? 1 : -1);
  }
});
viewer.addEventListener('close', () => {
  if (viewer.open) return;
  if (openArt) shelf.querySelector('[data-art="' + openArt + '"]')?.focus();
  openArt = null;
  turns.hidden = true;
});
window.addEventListener('storage', event => { if (event.key === STORAGE_KEY || event.key === null) refresh(); });
window.addEventListener('pageshow', refresh);
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
refresh();
const requested = new URLSearchParams(location.search).get('art');
// Older bookmarks open the replacement for the same earned milestone.
const replacement = { 'stage-peace': 'window-ribbon', rainwalk: 'monochrome-duet' };
const initial = earned.find(art => art.id === (replacement[requested] ?? requested));
if (initial) {
  shelf.querySelector('[data-art="' + initial.id + '"]').focus({preventScroll:true});
  openOriginal(initial);
}
