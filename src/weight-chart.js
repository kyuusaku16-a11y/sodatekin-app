import { dayNumber, shiftDate } from './model.js';
import { weightTrend } from './diet-summary.js';
import { latestWeight } from './weights.js';

function weightLevels(min, max) {
  const low = Math.round(min * 10), high = Math.round(max * 10);
  if (low === high) return [high + 10, high, high - 10];
  // Integer tenths keep every tick and point on exactly the same scale.
  const step = [5, 10, 20, 25, 50, 100, 200, 250, 500, 1000].find(value => value * 5 >= high - low);
  const center = Math.round((low + high) / (2 * step)) * step;
  const padding = high - low < 20 ? 10 : 0;
  const bottom = Math.min(center - padding, Math.floor(low / step) * step);
  const top = Math.max(center + padding, Math.ceil(high / step) * step);
  return Array.from({ length: 1 + (top - bottom) / step }, (_, i) => top - i * step);
}

export function weightReading(latest, trend, edit = '') {
  const { average, count, diff } = trend ?? { count:0, diff:null };
  const change = diff === null ? '' : diff === 0 ? '先週と同じ' : `先週より ${diff > 0 ? '+' : '−'}${Math.abs(diff).toFixed(1)}kg`;
  return `<dl class="weight-reading"><div><dt>最新の実測${edit}</dt><dd><strong>${latest.kg.toFixed(1)}<small> kg</small></strong><time datetime="${latest.date}">${latest.date.replaceAll('-', '/')}</time></dd></div>${count > 1 || change ? `<div><dt>7日平均 <small>（${count}件）</small></dt><dd><b>${average.toFixed(1)}<small> kg</small></b>${change ? `<span>${change}</span>` : ''}</dd></div>` : ''}</dl>`;
}

export function weightChartSVG(weights, date, range, { includeReading = true, goalKg = null } = {}) {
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
  const end = range === 'all' ? rows.at(-1).date : date;
  const firstDay = dayNumber(start), span = dayNumber(end) - firstDay;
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
    return { ...row, day:dayNumber(row.date), average, count };
  });
  let levels = weightLevels(min, max);
  // 目標は目盛り1つ分の外側までなら範囲に含める。それより遠ければ線を省き、推移を潰さない。
  const goal = goalKg == null ? null : Math.round(goalKg * 10);
  const step = levels[0] - levels[1];
  if (goal !== null && goal >= levels.at(-1) - step && goal <= levels[0] + step) {
    levels = weightLevels(Math.min(min, goal / 10), Math.max(max, goal / 10));
  }
  const showGoal = goal !== null && goal >= levels.at(-1) && goal <= levels[0];
  const low = levels.at(-1), high = levels[0];
  const left = 48, right = 303, top = 13, bottom = 139;
  const dayWidth = (right - left) / Math.max(1, span);
  const x = day => (span ? left + dayWidth * (day - firstDay) : (left + right) / 2).toFixed(2);
  const y = kg => (bottom - (bottom - top) * (Math.round(kg * 10) - low) / (high - low)).toFixed(2);
  const segments = [];
  const dots = samples.map((row, i) => {
    const point = { x:x(row.day), measured:y(row.kg), average:y(row.average) };
    const previousGap = i ? row.day - samples[i - 1].day : Infinity;
    const nextGap = samples[i + 1] ? samples[i + 1].day - row.day : Infinity;
    if (previousGap > 7) segments.push([]);
    segments.at(-1).push(point);
    const radius = Math.min(2.8, Math.max(0.85, Math.min(previousGap, nextGap) * dayWidth / 3));
    const marker = i === samples.length - 1 ? 'r="3.9" class="latest-point"' : `r="${radius.toFixed(2)}"`;
    return `<circle cx="${point.x}" cy="${point.measured}" ${marker}><title>${row.date} · ${row.kg.toFixed(1)}kg</title></circle>`;
  });
  const runs = segments.filter(points => points.length > 1);
  const lines = series => runs.map(points => `<polyline points="${points.map(p => p.x + ',' + p[series]).join(' ')}"/>`).join('');
  const grid = levels.map(level => `<line x1="${left}" x2="${right}" y1="${y(level / 10)}" y2="${y(level / 10)}"/>`).join('');
  const weightLabels = levels.map(level => `<text x="${left - 6}" y="${y(level / 10)}" dy=".35em" text-anchor="end">${(level / 10).toFixed(1)}</text>`).join('');
  const dates = [start];
  if (span >= 7) dates.push(shiftDate(start, Math.round(span / 3)), shiftDate(start, Math.round(2 * span / 3)));
  else if (span >= 2) dates.push(shiftDate(start, Math.round(span / 2)));
  if (span) dates.push(end);
  const showYears = start.slice(0, 4) !== end.slice(0, 4);
  const dateTicks = dates.map(day => {
    const position = x(dayNumber(day)), label = Number(day.slice(5, 7)) + '/' + Number(day.slice(8));
    const year = showYears ? `<tspan x="${position}" dy="1.1em">${day.slice(0, 4)}年</tspan>` : '';
    return `<line class="chart-axis" stroke="currentColor" x1="${position}" x2="${position}" y1="${bottom}" y2="${bottom + 4}"/><text x="${position}" y="${bottom + 21}" text-anchor="middle">${label}${year}</text>`;
  }).join('');
  // ラベルは最新点のある右端を避けて左端の内側へ。左端付近の点・平均線が線のすぐ上にあれば下側へ回す。
  const goalY = Number(y(goal / 10));
  const crowdedAbove = showGoal && goalY < bottom - 14 && samples.some(row => Number(x(row.day)) < left + 40
    && [row.kg, row.average].some(kg => { const gap = goalY - Number(y(kg)); return gap >= -4 && gap < 16; }));
  const goalLine = showGoal ? `<g class="chart-goal" fill="currentColor"><line x1="${left}" x2="${right}" y1="${goalY.toFixed(2)}" y2="${goalY.toFixed(2)}" stroke="currentColor" stroke-width="1" stroke-dasharray="2 3"/><text x="${left + 4}" y="${goalY.toFixed(2)}" dy="${crowdedAbove ? '1.1em' : '-.4em'}" text-anchor="start">目標</text></g>` : '';
  const latest = samples.at(-1);
  const period = range === 'all' ? '全期間' : `${range}日`;
  const description = `${period}（${start}〜${end}）。最新 ${latest.date}、${latest.kg.toFixed(1)}kg。${latest.count > 1 ? `最新記録日の7日平均 ${latest.average.toFixed(1)}kg。` : ''}${showGoal ? `目標 ${(goal / 10).toFixed(1)}kg。` : ''}`;
  const reading = includeReading ? weightReading(latest, weightTrend(weights, latest.date)) : '';
  const legend = `<p class="chart-key"><span><i class="measured-key" aria-hidden="true"></i>実測（kg）</span>${runs.length ? '<span><i class="average-key" aria-hidden="true"></i>7日平均</span>' : ''}</p>`;
  return reading + `<div class="weight-plot">${legend}<svg xmlns="http://www.w3.org/2000/svg" class="weight-chart" viewBox="0 0 330 ${showYears ? 187 : 167}" role="img" aria-label="${description}">
    <title>${description}</title>
    <g class="chart-axis" stroke="currentColor">${grid}</g>
    <g class="chart-label" fill="currentColor">${weightLabels}${dateTicks}</g>${goalLine}
    <g class="chart-measured" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">${lines('measured')}</g>
    <g class="chart-average" fill="none" stroke="currentColor" stroke-width="2.2" stroke-dasharray="5 3" stroke-linejoin="round">${lines('average')}</g>
    <g class="weight-points" fill="currentColor">${dots.join('')}</g></svg></div>`;
}
