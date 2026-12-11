import { latestWeight } from './weights.js';
import { shiftDate } from './model.js';
import { weightTrend } from './diet-summary.js';
import { weightChartSVG, weightReading } from './weight-chart.js';

// Keep unsaved measurements with their day for the lifetime of this form.
const draftsByForm = new WeakMap();

export function refreshWeightStatus(form) {
  const saved = form.dataset.savedKg;
  const changed = form.elements.kg.value !== form.elements.kg.defaultValue;
  form.dataset.entryStatus = saved && !changed ? 'saved' : '';
  const status = form.querySelector('[data-weight-status]');
  const message = !saved ? '' : changed ? `保存値 ${saved} kg` : '保存済み';
  if (status.textContent !== message) status.textContent = message;
}

export function refreshWeightEntry(form, state) {
  const date = form.elements.date.value;
  const field = form.elements.kg;
  const previousDate = form.dataset.entryDate;
  if (!draftsByForm.has(form)) draftsByForm.set(form, new Map());
  const drafts = draftsByForm.get(form);
  if (previousDate) {
    if (field.value === field.defaultValue) drafts.delete(previousDate);
    else drafts.set(previousDate, field.value);
  }

  const saved = state.weights.find(row => row.date === date);
  const previous = !saved && date ? latestWeight(state, date) : null;
  form.dataset.entryDate = date;
  form.dataset.weightId = saved?.id ?? '';
  form.dataset.savedKg = String(saved?.kg ?? '');
  field.defaultValue = form.dataset.savedKg;
  field.value = drafts.get(date) ?? field.defaultValue;
  refreshWeightStatus(form);
  const reuse = form.querySelector('[data-previous-weight]');
  reuse.hidden = !previous;
  if (previous) {
    reuse.value = previous.kg;
    const when = previous.date.slice(0, 4) === date.slice(0, 4) ? previous.date.slice(5) : previous.date;
    reuse.textContent = `${when.replaceAll('-', '/')}の ${previous.kg} kg を使う`;
  }
  const day = date ? `${Number(date.slice(5, 7))}月${Number(date.slice(8))}日の` : '';
  form.querySelector('[type=submit]').textContent = day + '体重を' + (saved ? '更新' : '記録');
}

export function weightReview(weights, date) {
  const sorted = weights.filter(row => row.date <= date).sort((a, b) => b.date.localeCompare(a.date));
  if (!sorted.length) return `<div class="weight-review-empty"><h3>まだ体重の記録がありません</h3>
    <p>測った体重を保存すると、ここで見返せます。</p>
    <button type="button" class="button button-primary" data-weight-start>体重を入力する</button></div>`;

  const latest = sorted[0];
  const from = shiftDate(date, -29);
  const recentCount = sorted.filter(row => row.date >= from).length;
  const reading = weightReading(latest, recentCount > 1 ? weightTrend(sorted, latest.date) : null);
  const plot = recentCount > 1
    ? `<section class="weight-period"><h3>直近30日の推移 <small>${recentCount}日分</small></h3>
        ${weightChartSVG(sorted, date, 30, { includeReading:false })}</section>`
    : `<p class="weight-period-note">${recentCount ? '直近30日に2日分記録すると、グラフが出ます。' : '直近30日の体重の記録はありません。'}</p>`;
  const previous = sorted.slice(1, 5);
  if (!previous.length) return reading + plot;
  const rows = previous.map(row => {
    const year = row.date.slice(0, 4) === date.slice(0, 4) ? '' : row.date.slice(0, 4) + '年';
    const day = year + Number(row.date.slice(5, 7)) + '月' + Number(row.date.slice(8)) + '日';
    const weekday = '日月火水木金土'[new Date(row.date + 'T00:00:00Z').getUTCDay()];
    return `<li><time datetime="${row.date}">${day}<small>（${weekday}）</small></time><span><b>${row.kg.toFixed(1)}</b> <small>kg</small></span></li>`;
  }).join('');
  return `${reading}${plot}<section class="weight-past"><h3>前の記録${sorted.length > 5 ? ' <small>直近4件</small>' : ''}</h3><ul class="weight-history-list">${rows}</ul></section>`;
}
