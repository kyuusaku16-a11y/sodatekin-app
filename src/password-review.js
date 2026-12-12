import { ALBUM_ART } from './album.js';
import { rewardCard } from './album-gallery.js';
import { openEnvelope, reviewKey } from './album-review-crypto.js';

function candidateCard(item) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'card';
  card.dataset.src = 'review-media/' + item.file;
  card.dataset.sealedId = item.id;
  const preview = new Image();
  preview.alt = '';
  preview.className = 'art';
  preview.loading = 'lazy';
  preview.src = 'data:image/webp;base64,' + item.thumb;
  const number = document.createElement('small');
  number.textContent = '候補 ' + item.id;
  const title = document.createElement('strong');
  title.textContent = item.title;
  card.append(preview, number, title);
  return card;
}

export function installReview(panel, onLock) {
  const form = panel.querySelector('form');
  const password = form.querySelector('input');
  const submit = form.querySelector('button');
  const status = panel.querySelector('[data-review-status]');
  const sets = panel.querySelector('.review-sets');
  const lockButton = panel.querySelector('[data-lock]');
  const grid = panel.querySelector('#review-cards');
  const candidates = sets.querySelector('[data-set="candidates"]');
  const published = sets.querySelector('[data-set="published"]');
  let key, items, revision = 0;

  function select(group) {
    const showCandidates = group === 'candidates';
    grid.dataset.shelf = showCandidates ? '採用候補' : '公開中の原画';
    candidates.setAttribute('aria-pressed', String(showCandidates));
    published.setAttribute('aria-pressed', String(!showCandidates));
    const cards = showCandidates ? items.map(candidateCard) : ALBUM_ART.map((art, index) => {
      const card = rewardCard(art, index);
      card.removeAttribute('data-art');
      return card;
    });
    grid.replaceChildren(...cards);
  }

  function lock() {
    revision++;
    key = items = null;
    password.value = '';
    grid.replaceChildren();
    sets.hidden = lockButton.hidden = true;
    form.hidden = false;
    status.textContent = '';
    submit.disabled = false;
    onLock();
  }
  lockButton.addEventListener('click', () => { lock(); password.focus(); });
  window.addEventListener('pagehide', lock);
  candidates.addEventListener('click', () => select('candidates'));
  published.addEventListener('click', () => select('published'));

  if (!globalThis.crypto?.subtle) {
    status.textContent = '作品確認はHTTPSで開いてください。';
    return null;
  }
  submit.disabled = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    const attempt = ++revision;
    const pass = password.value.trim();
    submit.disabled = true;
    status.textContent = '作品を読み込み中…';
    try {
      const response = await fetch('review-media/catalog.bin', { cache: 'no-cache' });
      if (!response.ok) throw new Error('catalog');
      const bytes = new Uint8Array(await response.arrayBuffer());
      const derived = await reviewKey(pass, bytes.subarray(0, 16));
      const plain = await openEnvelope(derived, 'catalog', bytes.subarray(16));
      if (attempt !== revision) return;
      items = JSON.parse(new TextDecoder().decode(plain));
      key = derived;
      password.value = '';
      form.hidden = true;
      sets.hidden = lockButton.hidden = false;
      status.textContent = '';
      candidates.textContent = '採用候補 ' + items.length + '枚';
      published.textContent = '公開中 ' + ALBUM_ART.length + '枚';
      select('candidates');
      candidates.focus({ preventScroll: true });
    } catch (error) {
      if (attempt !== revision) return;
      status.textContent = error.name === 'OperationError' ? 'パスワードを確認してください。'
        : '作品を読み込めませんでした。通信を確認してもう一度お試しください。';
      password.focus();
      password.select();
    } finally {
      if (attempt === revision) submit.disabled = false;
    }
  });

  return async function original(card, signal) {
    const activeKey = key;
    if (!activeKey) throw new Error('locked');
    const response = await fetch(card.dataset.src, { signal });
    if (!response.ok) throw new Error('image');
    const bytes = new Uint8Array(await response.arrayBuffer());
    const plain = await openEnvelope(activeKey, card.dataset.sealedId, bytes);
    if (activeKey !== key || signal.aborted) throw new Error('locked');
    return new Blob([plain], { type: 'image/png' });
  };
}
