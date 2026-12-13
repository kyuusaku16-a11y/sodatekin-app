import { DAY_MILESTONES } from './journey.js';
import { icon } from './character.js';
import { journalArc } from './home-view.js';
import { wordsForDay } from './daily-words.js';
import { dayShareContent, socialShareLinks } from './day-share.js';

const formattedDate = date => date.replace(/^(\d+)-(\d+)-(\d+)$/, (_, y, m, d) => `${y}年${Number(m)}月${Number(d)}日`);

// The dialog and collection already name the milestone for screen readers.
function dayMedal(days) {
  return `<span class="day-medal" aria-hidden="true">
    <span class="day-medal-ribbon"></span><span class="day-medal-loop"></span>
    <span class="day-medal-face"><b class="day-medal-value" data-digits="${String(days).length}">${days}</b><span class="day-medal-unit">DAYS</span></span>
  </span>`;
}

export function dayRecordWords(days, inAward = false) {
  const entry = wordsForDay(days);
  if (!entry) return '';
  const wordsId = inAward ? ' id="day-award-words"' : '';
  const creditId = inAward ? ' id="day-award-credit"' : '';
  const words = entry.quoted
    ? `<blockquote cite="${entry.url}"${wordsId}><span>${entry.text}</span></blockquote>`
    : `<p class="day-words-text"${wordsId}>${entry.text}</p>`;
  const link = entry.url ? `<a href="${entry.url}" target="_blank" rel="noopener noreferrer">${entry.source} <span aria-hidden="true">↗</span></a>` : '';
  const reading = entry.reading
    ? `<a class="day-words-reading" href="${entry.reading.url}" target="_blank" rel="noopener noreferrer">関連記事 · ${entry.reading.source} <span aria-hidden="true">↗</span></a>`
    : '';
  if (inAward) return `<figure class="day-quote">${words}
    <figcaption><span${creditId}>${entry.author}</span>${link}${reading}</figcaption></figure>`;

  const author = `<span class="record-words-author">${entry.author}</span>`;
  let credit = author;
  if (reading) {
    credit = `<details class="record-words-sources"><summary>${author}<span>出典・関連記事</span></summary>
      <div><a href="${entry.url}" target="_blank" rel="noopener noreferrer">出典 · ${entry.source} <span aria-hidden="true">↗</span></a>${reading}</div></details>`;
  } else if (entry.url) {
    credit += `<a href="${entry.url}" target="_blank" rel="noopener noreferrer" aria-label="出典 · ${entry.source}" title="${entry.source}">出典 <span aria-hidden="true">↗</span></a>`;
  }
  return `<figure class="record-day-words">${words}
    <button class="record-share-open" type="button" data-action="share-day" data-id="${days}" aria-haspopup="dialog" aria-label="通算${days}日目の記録をシェア">${icon('share')}</button>
    <figcaption>${credit}</figcaption></figure>`;
}

export function dayAwardContent({ days, date }) {
  return `<button type="button" class="day-award-close" aria-label="バッジを閉じる" autofocus>${icon('close')}</button>
    <header class="day-award-hero">
      ${dayMedal(days)}
      <div><h2 id="day-award-title">通算${days}日</h2>
        <time datetime="${date}">${formattedDate(date)} 獲得</time>${journalArc(true)}</div>
    </header>
    ${dayRecordWords(days, true)}
    <footer class="day-award-sharing">
      <span id="day-award-share-label">シェア</span>
      <div role="group" aria-labelledby="day-award-share-label">
        ${socialShareLinks(dayShareContent(days))}
        <button type="button" data-action="share-day" data-id="${days}" aria-label="その他の共有方法と画像の保存" aria-haspopup="dialog">
          <span class="share-tool-mark">${icon('share')}</span>その他</button>
      </div>
    </footer>`;
}

export function dayBadgeShelf(badges, count) {
  const next = DAY_MILESTONES.find(days => days > count);
  const items = badges.map(({ days, date }) => `<li><button type="button" data-action="day-badge" data-id="${days}" aria-label="通算${days}日のバッジ、${formattedDate(date)}獲得">
    ${dayMedal(days)}<time datetime="${date}">${formattedDate(date)}</time></button></li>`).join('');
  return `<section class="day-badge-shelf"><h3>続いた日のバッジ</h3>
    <p>これまでに記録した日 <strong>${count}日</strong></p>
    ${items ? `<ul>${items}</ul>` : '<p>最初のバッジは通算3日で届きます。</p>'}
    ${items && next ? `<p class="day-badge-next">次のバッジは通算${next}日</p>` : ''}</section>`;
}
