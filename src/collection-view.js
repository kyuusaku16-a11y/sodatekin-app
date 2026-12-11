import { SPEECH_CATALOG } from './speech-catalog.js';
import { bodyTypeOf } from './body-types.js';
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function collectionSection(collection) {
  const heard = new Map((collection?.heard || []).map(row => [row.id, row]));
  const visible = SPEECH_CATALOG.filter(item => heard.has(item.id));
  if (!visible.length) return '';
  return `<details class="words-collection album-shelf" data-journey-section="words"><summary><h2>相棒のことば<small>これまでに聞いたことば · ${visible.length}件</small></h2></summary><div class="words-grid">${visible.map(item => {
    const row = heard.get(item.id);
    return `<article class="word-card heard" data-speech-id="${item.id}"><span class="word-group">${item.group} · ${row.speaker ? bodyTypeOf(row.speaker).name : '当時のことば'}</span><p>${esc(row.text)}</p><time datetime="${row.date}">初めて聞いた日 ${row.date.replaceAll('-','/')}</time></article>`;
  }).join('')}</div></details>`;
}
