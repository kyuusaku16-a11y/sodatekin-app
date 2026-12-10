import { latestWeight } from './weights.js';
import { weightChartSVG } from './weight-chart.js';

// Keep unsaved measurements with their day for the lifetime of this form.
const draftsByForm = new WeakMap();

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
  form.querySelector('[data-weight-status]').textContent = saved ? `保存済み ${saved.kg} kg` : '';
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
  if (!sorted.length) return '<p class="chart-empty">体重を1回記録すると、ここでグラフと実測値を見返せます。</p>';
  const rows = sorted.slice(0, 5).map(row =>
    `<li><time datetime="${row.date}">${row.date.replaceAll('-', '/')}</time><span><b>${row.kg.toFixed(1)}</b> kg</span></li>`).join('');
  return `<h3>直近30日の体重</h3>${weightChartSVG(weights, date, 30)}
    <h3>最近の記録 <small>${Math.min(5, sorted.length)}件</small></h3><ul class="weight-history-list">${rows}</ul>`;
}
