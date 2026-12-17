import { icon } from './character.js';
import { WEEKDAYS, weekdayOf } from './workout-routines.js';

const shortDate = date => `${Number(date.slice(5, 7))}/${Number(date.slice(8))}`;
function weekDate(date, showYear) {
  const year = showYear ? date.slice(0, 4) + '/' : '';
  return `<time datetime="${date}">${year}${shortDate(date)}（${WEEKDAYS[weekdayOf(date)]}）</time>`;
}

function partBreakdown(parts) {
  const rows = parts.map(part => `<div><dt>${part.name}</dt><dd>${part.breakdown.map(row => {
    const amounts = [row.primary && '主 ' + row.primary, row.secondary && '補助 ' + row.secondary].filter(Boolean);
    return `<div>${weekDate(row.date, false)}<span>${amounts.join('・')}</span></div>`;
  }).join('')}</dd></div>`).join('');
  return `<details class="part-breakdown"><summary>日別の内訳を見る</summary>
    <p>「主」は月間カレンダーに表示する部位です。1セットで複数の部位を鍛えた場合は、それぞれに1セットを数えます。</p>
    <dl>${rows}</dl></details>`;
}

export function weeklyDigestView(digest) {
  const spansYears = digest.start.slice(0, 4) !== digest.end.slice(0, 4);
  const label = digest.isCurrent ? '今週' : '先週';
  const trained = digest.parts.filter(part => part.sets > 0);
  const max = Math.max(1, ...trained.map(part => part.sets));
  const facts = [
    [digest.weightDays, 'scale', `体重 ${digest.weightDays}日`],
    [digest.mealDays, 'meal', `食事 ${digest.mealDays}日`],
    [digest.trainedDays, 'dumbbell', `筋トレ ${digest.trainedDays}日・${digest.sets}セット`],
    [digest.restDays, 'moon', `休養 ${digest.restDays}日`],
  ].filter(([count]) => count > 0);
  return `<article class="weekly-digest" data-week-offset="${digest.weekOffset}">
    <nav class="weekly-digest-weeks" aria-label="振り返る週を選ぶ">${[[0, '今週'], [-1, '先週']].map(([offset, text]) => `<button type="button" data-action="weekly-digest-week" data-id="${offset}" aria-pressed="${digest.weekOffset === offset}">${text}</button>`).join('')}</nav>
    <header class="weekly-digest-heading"><p>${weekDate(digest.start, true)} 〜 ${weekDate(digest.end, spansYears)}</p><h3>${label}の続いた日　${digest.continuedDays}日</h3>${digest.partial ? `<small>${shortDate(digest.through)}までの記録</small>` : ''}</header>
    ${facts.length ? `<ul class="weekly-digest-facts">${facts.map(([, glyph, text]) => `<li>${icon(glyph)}${text}</li>`).join('')}</ul>` : `<p class="weekly-digest-empty">${label}の記録はありません。</p>`}
    ${trained.length ? `<section class="weekly-details"><h4>鍛えた部位 <small>補助を含むセット数</small></h4><div class="part-bars">${trained.map(part => `<div class="part-bar"><span>${part.name}</span><div><i style="width:${part.sets / max * 100}%"></i></div><b>${part.sets}</b></div>`).join('')}</div>${partBreakdown(trained)}</section>` : ''}
    ${digest.isCurrent ? `<div class="weekly-goal">${digest.goal ? `<span>筋トレ ${digest.trainedDays}日 ／ 目標 ${digest.goal}日</span>` : ''}
      <button type="button" class="text-button" data-action="weekly-goal">筋トレの目標を${digest.goal ? '変更' : '決める'}</button></div>` : ''}
  </article>`;
}
