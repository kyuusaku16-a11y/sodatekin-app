import { dayNumber, shiftDate } from './model.js';
import { weightTrend } from './diet-summary.js';
import { latestWeight } from './weights.js';

export function weightChartSVG(weights, date, range) {
  const from = range === 'all' ? '' : shiftDate(date, 1 - range);
  const rows = weights.filter(row => row.date >= from && row.date <= date)
    .sort((a, b) => a.date.localeCompare(b.date));
  if (!rows.length) {
    const previous = latestWeight({weights}, date);
    if (!previous) return '<p class="chart-empty">体重を記録すると、ここにグラフが出ます。</p>';
    return `<p class="chart-empty">この期間に体重の記録はありません。<br>最後の実測は <time datetime="${previous.date}">${previous.date.replaceAll('-', '/')}</time> の ${previous.kg.toFixed(1)}kgです。</p>`;
  }

  // Show the selected window once it has history. On a first week, use the
  // actual first measurement so six days do not collapse into the right edge.
  const hasOlderWeights = from && weights.some(row => row.date < from);
  const start = hasOlderWeights ? from : rows[0].date;
  const firstDay = dayNumber(start), span = dayNumber(date) - firstDay;
  // 体重は1日1件。表示開始日の平均にも、その直前6暦日の実測値を使う。
  const priorStart = shiftDate(start, -6);
  const history = weights.filter(row => row.date < start && row.date >= priorStart)
    .sort((a, b) => a.date.localeCompare(b.date));
  let min = Infinity, max = -Infinity;
  const samples = rows.map(row => {
    history.push(row);
    if (history.length > 7) history.shift();
    const { average, count } = weightTrend(history, row.date);
    min = Math.min(min, row.kg, average);
    max = Math.max(max, row.kg, average);
    return { ...row, average, count };
  });
  // Use tenths of a kg so each labelled gridline is at its exact displayed value.
  const low = Math.round(min * 10), high = Math.round(max * 10);
  const middle = Math.round((low + high) / 2), halfRange = Math.max(10, Math.ceil((high - low) / 2));
  const left = 57, right = 299, top = 14, bottom = 106;
  const x = day => (span ? left + (right - left) * (dayNumber(day) - firstDay) / span : (left + right) / 2).toFixed(2);
  const y = kg => (bottom - (bottom - top) * (Math.round(kg * 10) - middle + halfRange) / (2 * halfRange)).toFixed(2);
  const segments = [];
  const dots = samples.map((row, i) => {
    const point = { x:x(row.date), measured:y(row.kg), average:y(row.average) };
    if (!i || dayNumber(row.date) - dayNumber(samples[i - 1].date) > 7) segments.push([]);
    segments.at(-1).push(point);
    return `<circle cx="${point.x}" cy="${point.measured}" r="3.2"><title>${row.date} · ${row.kg.toFixed(1)}kg</title></circle>`;
  });
  const runs = segments.filter(points => points.length > 1);
  const lines = series => runs.map(points => `<polyline points="${points.map(p => p.x + ',' + p[series]).join(' ')}"/>`).join('');
  const levels = [middle + halfRange, middle, middle - halfRange].map(tenths => tenths / 10);
  const grid = levels.map(kg => `<line x1="${left}" x2="${right}" y1="${y(kg)}" y2="${y(kg)}"/>`).join('');
  const weightLabels = levels.map(kg => `<text x="${left - 9}" y="${y(kg)}" dy=".35em" text-anchor="end">${kg.toFixed(1)}</text>`).join('');
  const dates = [start];
  if (span >= 2) dates.push(shiftDate(start, Math.round(span / 2)));
  if (span) dates.push(date);
  const showYears = start.slice(0, 4) !== date.slice(0, 4);
  const dateTicks = dates.map(day => {
    const position = x(day), label = Number(day.slice(5, 7)) + '/' + Number(day.slice(8));
    const year = showYears ? `<tspan x="${position}" dy="1.1em">${day.slice(0, 4)}年</tspan>` : '';
    return `<line class="chart-axis" stroke="currentColor" x1="${position}" x2="${position}" y1="${bottom}" y2="${bottom + 4}"/><text x="${position}" y="${bottom + 21}" text-anchor="middle">${label}${year}</text>`;
  }).join('');
  const latest = samples.at(-1);
  const period = range === 'all' ? '全期間' : `${range}日`;
  const description = `${period}（${start}〜${date}）。最新 ${latest.date}、${latest.kg.toFixed(1)}kg。${latest.count > 1 ? `最新記録日の7日平均 ${latest.average.toFixed(1)}kg。` : ''}`;
  const { diff } = weightTrend(weights, latest.date);
  const change = diff === null ? '' : diff === 0 ? '先週と同じ' : `先週より ${diff > 0 ? '+' : '−'}${Math.abs(diff).toFixed(1)}kg`;
  const reading = `<p class="weight-reading"><span><time datetime="${latest.date}">${latest.date.replaceAll('-', '/')}</time>の実測 <strong>${latest.kg.toFixed(1)}kg</strong></span>${latest.count > 1 ? `<span>7日平均 <b>${latest.average.toFixed(1)}kg</b>（${latest.count}件）</span>` : ''}${change ? `<span>7日平均の比較 · ${change}</span>` : ''}</p>`;
  return reading + `<svg xmlns="http://www.w3.org/2000/svg" class="weight-chart" viewBox="0 0 330 ${showYears ? 154 : 134}" role="img" aria-label="${description}">
    <title>${description}</title>
    <g class="chart-axis" stroke="currentColor">${grid}</g>
    <g class="chart-label" fill="currentColor">${weightLabels}${dateTicks}</g>
    <g class="chart-measured" fill="none" stroke="currentColor" stroke-width="1.8">${lines('measured')}</g>
    <g class="chart-average" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="5 4">${lines('average')}</g>
    <g class="weight-points" fill="currentColor">${dots.join('')}</g></svg>
    <p class="chart-key"><span><i class="measured-key" aria-hidden="true"></i>実測（kg）</span>${runs.length ? '<span><i class="average-key" aria-hidden="true"></i>7日平均</span>' : ''}</p>`;
}
