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
  if (max - min < 2) {
    const lower = Math.floor(((min + max) / 2 - 1) * 2) / 2;
    max = Math.max(lower + 2, Math.ceil(max * 2) / 2);
    min = lower;
  }
  const x = day => span ? (44 + 278 * (dayNumber(day) - firstDay) / span).toFixed(2) : '183';
  const y = kg => (104 - 86 * (kg - min) / (max - min)).toFixed(2);
  const segments = [];
  let previousDay = null;
  for (const row of samples) {
    const day = dayNumber(row.date);
    if (previousDay === null || day - previousDay > 7) segments.push([]);
    segments.at(-1).push(`${x(row.date)},${y(row.average)}`);
    previousDay = day;
  }
  const hasLine = segments.some(points => points.length > 1);
  const latest = samples.at(-1);
  const period = range === 'all' ? '全期間' : `${range}日`;
  const description = `${period}（${start}〜${date}）。最新 ${latest.date}、${latest.kg.toFixed(1)}kg。${latest.count > 1 ? `最新記録日の7日平均 ${latest.average.toFixed(1)}kg。` : ''}`;
  const reading = `<p class="weight-reading"><span><time datetime="${latest.date}">${latest.date.replaceAll('-', '/')}</time>の実測 <strong>${latest.kg.toFixed(1)}kg</strong></span>${latest.count > 1 ? `<span>7日平均 <b>${latest.average.toFixed(1)}kg</b>（${latest.count}件）</span>` : ''}</p>`;
  return reading + `<svg xmlns="http://www.w3.org/2000/svg" class="weight-chart" viewBox="0 0 330 154" role="img" aria-label="${description}">
    <title>${description}</title>
    <path class="chart-axis" d="M44 18H322 M44 104H322" fill="none" stroke="currentColor"/>
    <g class="chart-label" fill="currentColor"><text x="0" y="22">${max.toFixed(1)}</text><text x="0" y="108">${min.toFixed(1)}</text>
    ${span ? `<text x="44" y="127">${start.replaceAll('-','/')}</text><text x="322" y="127" text-anchor="end">${date.replaceAll('-','/')}</text>` : `<text x="183" y="127" text-anchor="middle">${date.replaceAll('-','/')}</text>`}</g>
    ${segments.map(points => `<polyline points="${points.join(' ')}" fill="none" stroke="currentColor" stroke-width="2"/>`).join('')}
    <g class="weight-points" fill="currentColor">${samples.map(row => `<circle cx="${x(row.date)}" cy="${y(row.kg)}" r="3"><title>${row.date} · ${row.kg.toFixed(1)}kg</title></circle>`).join('')}</g>
  <text class="chart-key" x="44" y="149" fill="currentColor">点：実測（kg）${hasLine ? '　線：7日平均' : ''}</text>
  </svg>`;
}
