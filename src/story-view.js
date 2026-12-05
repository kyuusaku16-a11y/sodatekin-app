import { partnerNameOf } from './body-types.js';
const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const paths = {
  bookmark: '<path d="M14 7h20v34l-10-7-10 7Z" fill="currentColor" opacity=".18"/><path d="M14 7h20v34l-10-7-10 7Z"/><path d="m19 17 4 4 7-7"/>',
  leaf: '<path d="M36 9C13 8 6 25 18 34 32 44 42 26 36 9Z" fill="currentColor" opacity=".18"/><path d="M36 9C13 8 6 25 18 34 32 44 42 26 36 9ZM10 42 32 16m-9 12-8-1m12-4 1-7"/>',
  mug: '<path d="M10 18h24v16q0 9-12 9T10 34Z" fill="currentColor" opacity=".18"/><path d="M10 18h24v16q0 9-12 9T10 34ZM34 20h5q8 9-5 12M16 6q-5 5 0 8m9-10q-5 5 0 9"/>',
  ribbon: '<path d="m23 24-12 17 0-10-8-1 15-14m8 8 11 17 0-10 8-1-15-14" fill="currentColor" opacity=".18"/><path d="m23 24-12 17 0-10-8-1 15-14m8 8 11 17 0-10 8-1-15-14"/><circle cx="24" cy="17" r="9"/>',
  compass: '<circle cx="24" cy="26" r="17" fill="currentColor" opacity=".15"/><circle cx="24" cy="26" r="17"/><path d="m31 16-4 13-10 7 4-13ZM20 9V5h8v4"/>',
  lantern: '<path d="M14 17h20l3 25H11Z" fill="currentColor" opacity=".2"/><path d="M14 17h20l3 25H11ZM12 13h24M18 12V8a6 6 0 0 1 12 0v4M17 36h14m-7-14v10m-5-5h10"/>',
  pinwheel: '<path d="M24 24 12 8 5 24Zm0 0L40 12 24 5Zm0 0 12 16 7-16Zm0 0L8 36 24 43Z" fill="currentColor" opacity=".15"/><path d="M24 44V24L12 8 5 24Zm0-20L40 12 24 5Zm0 0 12 16 7-16Zm0 0L8 36 24 43Z"/>',
  flag: '<path d="M13 7h25l-7 9 7 9H13" fill="currentColor" opacity=".2"/><path d="M13 42V7h25l-7 9 7 9H13M7 42h20m-7-27 3 3 5-5"/>',
};
function souvenirIcon(mark) { return `<svg class="souvenir-icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[mark] || paths.bookmark}</svg>`; }
function cover(chapter, small = false) {
  return `<div class="story-cover story-${chapter.color} ${small ? 'is-small' : ''}" aria-hidden="true"><span class="story-sun"></span><span class="story-land hill-back"></span><span class="story-land hill-front"></span><span class="story-cover-mark">${souvenirIcon(chapter.mark)}</span></div>`;
}
export function storySection(chapters) {
  if (!chapters.length) return '';
  const books = chapters.map(chapter => `
    <button type="button" class="story-book" data-action="story" data-id="${chapter.id}">
      ${cover(chapter, true)}<span class="story-book-number">第${chapter.number}話</span><strong>${esc(chapter.title)}</strong>
    </button>`);
  return `<details class="story-section album-shelf" data-journey-section="story">
    <summary><h2>以前に読んだお話<small>${chapters.length}話</small></h2></summary>
    <div class="story-shelf">${books.join('')}</div>
  </details>`;
}

export function storyContent(state, chapters, id) {
  const index = chapters.findIndex(chapter => chapter.id === id);
  if (index < 0) return '';
  const chapter = chapters[index], reply = chapter.selected;
  const exchange = reply ? `
    <section class="story-conversation" aria-label="当時のやり取り">
      <h4>${esc(chapter.question)}</h4>
      <div class="story-response">
        <small>あなた「${esc(reply.label)}」</small>
        <p><b>${esc(partnerNameOf(state.settings))}</b>「${esc(reply.reply)}」</p>
      </div>
    </section>` : '';
  const previous = chapters[index - 1], next = chapters[index + 1];
  const navigation = previous || next ? `
    <nav class="story-page-nav" aria-label="既読のお話を選ぶ">
      ${previous ? `<button type="button" class="text-button" data-action="story" data-id="${previous.id}">← 第${previous.number}話</button>` : '<span></span>'}
      ${next ? `<button type="button" class="text-button" data-action="story" data-id="${next.id}">第${next.number}話 →</button>` : ''}
    </nav>` : '';
  return `<article class="story-reader" data-story-id="${chapter.id}">
    ${cover(chapter)}<p class="story-chapter-number">第${chapter.number}話</p><h3>${esc(chapter.title)}</h3>
    <div class="story-prose">${chapter.paragraphs.map(p => `<p>${esc(p).replaceAll('\n', '<br>')}</p>`).join('')}</div>
    ${exchange}${navigation}
    <button type="button" class="button button-light story-close" data-action="close-modal">閉じる</button>
  </article>`;
}
