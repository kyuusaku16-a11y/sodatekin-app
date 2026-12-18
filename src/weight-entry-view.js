import { goalNote, latestWeight, parseWeightText } from './weights.js';
import { shiftDate, STORAGE_KEY, today, withinInputWindow } from './model.js';
import { weightTrend } from './diet-summary.js';
import { weightChartSVG, weightReading } from './weight-chart.js';

// The open form keeps raw values across date switches, including a concurrent save.
const draftsByForm = new WeakMap();
const persistentDrafts = new WeakMap();

export function createWeightDrafts(storage, now = today) {
  const key = STORAGE_KEY + '.weight-drafts.v1';
  const entries = new Map();
  let day = now();
  try {
    const saved = JSON.parse(storage?.getItem(key) ?? 'null');
    if (Array.isArray(saved?.entries)) {
      for (const row of saved.entries) {
        if (row && withinInputWindow(row.date, day) && ['text','weightId','savedKg'].every(field => typeof row[field] === 'string')) {
          entries.set(row.date, row);
        }
      }
      if (saved.day !== day || entries.size !== saved.entries.length) persist();
    }
  } catch { /* Storage is optional. */ }

  function persist() {
    try {
      if (entries.size) storage?.setItem(key, JSON.stringify({day, entries:[...entries.values()]}));
      else storage?.removeItem(key);
    } catch {
      try { storage?.removeItem(key); } catch { /* Continue in memory. */ }
    }
  }
  function currentDay() {
    const current = now();
    if (day === current) return;
    day = current;
    for (const date of entries.keys()) {
      if (!withinInputWindow(date, day)) entries.delete(date);
    }
    persist();
  }
  return {
    get(date) { currentDay(); return entries.get(date); },
    lastDate() { currentDay(); return [...entries.keys()].at(-1); },
    remove(date) { if (entries.delete(date)) persist(); },
    clear() { entries.clear(); persist(); },
    remember(date, text, weightId, savedKg) {
      currentDay();
      if (!withinInputWindow(date, day)) return;
      const last = entries.get(date);
      if (last?.text === text && last.weightId === weightId && last.savedKg === savedKg) return;
      entries.delete(date);
      entries.set(date, {date,text,weightId,savedKg});
      persist();
    },
    reconcile(weights) {
      currentDay();
      if (!entries.size) return;
      let changed = false;
      for (const [date, entry] of entries) {
        const saved = weights.find(row => row.date === date);
        if ((saved?.id ?? '') !== entry.weightId || String(saved?.kg ?? '') !== entry.savedKg) {
          entries.delete(date); changed = true;
        }
      }
      if (changed) persist();
    },
  };
}

export function startWeightEntry(form, state, store, entryDay = null) {
  store.reconcile(state.weights);
  persistentDrafts.set(form, store);
  form.elements.date.value = entryDay ?? store.lastDate() ?? form.elements.date.value;
  const reset = document.createElement('button');
  reset.type = 'button';
  reset.className = 'text-button weight-reset-draft';
  reset.dataset.weightDiscard = '';
  reset.textContent = '下書きを破棄';
  form.querySelector('.weight-field-heading').after(reset);
  reset.addEventListener('click', () => {
    draftsByForm.get(form).delete(form.dataset.entryDate);
    store.remove(form.dataset.entryDate);
    delete form.dataset.restoredValue;
    form.elements.kg.value = form.elements.kg.defaultValue;
    form.elements.kg.dispatchEvent(new Event('input', {bubbles:true}));
    form.elements.kg.focus();
    form.elements.kg.select();
  });
  refreshWeightEntry(form, state);
}

// 桁の打ち間違い（62.4→26.4 など）に気付けるよう、前回の実測から大きく離れた値だけ
// 差を中立に示す。増減の向きは評価せず、保存も止めない。
const TYPO_GAP_KG = 5;
function typoHint(text, previousKg, label = '前回') {
  if (!previousKg) return '';
  let kg;
  try { kg = parseWeightText(text); } catch { return ''; }
  const gap = Math.abs(Math.round(kg * 10) - Math.round(Number(previousKg) * 10)) / 10;
  return gap >= TYPO_GAP_KG ? `${label} ${previousKg} kg から ${gap.toFixed(1)} kg 差。数字を確かめてください` : '';
}

export function refreshWeightStatus(form) {
  const saved = form.dataset.savedKg;
  const kg = form.elements.kg;
  let changed = kg.value !== kg.defaultValue;
  if (saved && changed) {
    try { changed = parseWeightText(kg.value) !== Number(saved); } catch { /* Keep unfinished text. */ }
  }
  const original = form.elements.date.dataset?.originalDate;
  const moved = original && form.elements.date.value !== original;
  const store = persistentDrafts.get(form);
  if (store && form.dataset.entryDate) {
    if (changed) store.remember(form.dataset.entryDate, kg.value, form.dataset.weightId, saved);
    else store.remove(form.dataset.entryDate);
    if (!changed) delete form.dataset.restoredValue;
    form.querySelector('[data-weight-discard]').hidden = form.dataset.restoredValue === undefined;
  }
  form.dataset.entryStatus = saved && !changed && !moved ? 'saved' : '';
  const status = form.querySelector('[data-weight-status]');
  const check = saved ? (changed && typoHint(kg.value, saved, '保存値')) : typoHint(kg.value, form.dataset.previousKg);
  let message = check || (saved ? changed ? `保存値 ${saved} kg` : '保存済み' : '');
  if (moved) message = [`元の記録 ${original.replaceAll('-', '/')}`, check].filter(Boolean).join(' · ');
  else if (form.dataset.restoredValue !== undefined) message = ['下書き', message].filter(Boolean).join(' · ');
  if (status.textContent !== message) status.textContent = message;
  status.toggleAttribute?.('data-check', Boolean(check));
}

// 前の記録との差。増減で色や言葉を変えず、符号だけで示す。
function weightDiffText(kg, olderKg) {
  const tenths = Math.round(kg * 10) - Math.round(olderKg * 10);
  return (tenths > 0 ? '+' : tenths < 0 ? '−' : '±') + (Math.abs(tenths) / 10).toFixed(1);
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
  form.dataset.previousKg = String(previous?.kg ?? '');
  field.defaultValue = form.dataset.savedKg;
  const kept = persistentDrafts.get(form)?.get(date);
  const matches = kept && kept.weightId === form.dataset.weightId && kept.savedKg === form.dataset.savedKg;
  field.value = drafts.get(date) ?? (matches ? kept.text : field.defaultValue);
  if (matches && field.value === kept.text) form.dataset.restoredValue = kept.text;
  else delete form.dataset.restoredValue;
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

// 保存直後の確認に添える、1つ前の実測との差。前回がなければ何も添えない。
export function weightChangeNote(weights, recordId) {
  const record = weights.find(row => row.id === recordId);
  if (!record) return '';
  const older = latestWeight({ weights }, shiftDate(record.date, -1));
  return older ? `（前回比 ${weightDiffText(record.kg, older.kg)}kg）` : '';
}

const periods = [[30, '30日'], [90, '90日'], ['all', '全期間']];
const attr = text => String(text).replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);

function editAttributes(record) {
  return `data-action="weight-history" data-id="${attr(record.id)}" aria-label="${record.date.replaceAll('-', '/')}、${record.kg.toFixed(1)} kgの記録を編集"`;
}

const reviewStates = new WeakMap();

export function renderWeightReview(panel, weights, date, goalKg) {
  const prior = reviewStates.get(panel);
  if (prior?.weights === weights && prior.date === date && prior.goalKg === goalKg) return;
  const view = {weights, date, goalKg, range:prior?.range};
  reviewStates.set(panel, view);

  function display(range) {
    const active = panel.contains(document.activeElement) ? document.activeElement.closest('button') : null;
    view.range = range;
    panel.innerHTML = weightReview(weights, date, goalKg, range);
    const controls = panel.querySelector('.weight-period-options');
    if (!controls) view.range = undefined;
    controls?.addEventListener('click', event => {
      const choice = event.target.closest('[data-weight-range]');
      if (!choice || choice.getAttribute('aria-pressed') === 'true') return;
      const next = periods.find(([value]) => String(value) === choice.dataset.weightRange);
      if (next) {
        display(next[0]);
        panel.querySelector('[data-weight-range][aria-pressed="true"]').focus({preventScroll:true});
      }
    });
    if (active) {
      const next = [...panel.querySelectorAll('button')].find(button => button.dataset.weightRange === active.dataset.weightRange &&
        button.dataset.action === active.dataset.action && button.dataset.id === active.dataset.id);
      (next || panel.querySelector('[data-action="weight-history"]:not([data-id]), [data-weight-start]'))?.focus({preventScroll:true});
    }
  }
  display(view.range);
}

export function weightReview(weights, date, goalKg = null, range) {
  const sorted = weights.filter(row => row.date <= date).sort((a, b) => b.date.localeCompare(a.date));
  if (!sorted.length) return `<div class="weight-review-empty"><h3>まだ体重の記録がありません</h3>
    <p>測った体重を保存すると、ここで見返せます。</p>
    <button type="button" class="button button-primary" data-weight-start>体重を入力する</button></div>`;

  const latest = sorted[0];
  const moreThan30Days = sorted.length > 1 && sorted.at(-1).date < shiftDate(date, -29);
  if (!moreThan30Days || (!range && sorted[1].date >= shiftDate(date, -29))) range = 30;
  else if (!range) range = sorted[1].date >= shiftDate(date, -89) ? 90 : 'all';
  const period = range === 'all' ? '全期間' : `直近${range}日`;
  const from = range === 'all' ? '' : shiftDate(date, 1 - range);
  const recentCount = sorted.filter(row => row.date >= from).length;
  const goal = goalNote(latest.kg, goalKg);
  const edit = latest.id ? `<button type="button" class="weight-latest-edit" ${editAttributes(latest)}>編集</button>` : '';
  const reading = weightReading(latest, weightTrend(sorted, latest.date), edit)
    + (goal ? `<p class="weight-goal">${goal}</p>` : '');
  const controls = moreThan30Days ? `<div class="weight-period-options" role="group" aria-label="体重グラフの期間">${periods.map(([value,label]) =>
    `<button type="button" data-weight-range="${value}" aria-pressed="${value === range}">${label}</button>`).join('')}</div>` : '';
  const plot = recentCount > 1
    ? `<section class="weight-period"><h3>${period}の推移 <small>${recentCount}日分</small></h3>${controls}
        ${weightChartSVG(sorted, date, range, { includeReading:false, goalKg })}</section>`
    : `<section class="weight-period"><h3>${period}の推移</h3>${controls}<p class="weight-period-note">${recentCount ? period + 'に2日分記録すると、グラフが出ます。' : period + 'の体重の記録はありません。'}</p></section>`;
  const previous = sorted.slice(1, 5);
  const rows = previous.map((row, i) => {
    const older = sorted[i + 2];
    const diff = older ? `<small class="weight-history-diff">前回比 ${weightDiffText(row.kg, older.kg)}</small>` : '';
    const year = row.date.slice(0, 4) === date.slice(0, 4) ? '' : row.date.slice(0, 4) + '年';
    const day = year + Number(row.date.slice(5, 7)) + '月' + Number(row.date.slice(8)) + '日';
    const weekday = '日月火水木金土'[new Date(row.date + 'T00:00:00Z').getUTCDay()];
    const content = `<time datetime="${row.date}">${day}<small>（${weekday}）</small></time><span><b>${row.kg.toFixed(1)}</b> <small>kg</small>${diff}</span>`;
    return `<li><button type="button" class="weight-history-row" ${editAttributes(row)}>${content}<span aria-hidden="true">›</span></button></li>`;
  }).join('');
  const past = rows ? `<section class="weight-past"><h3>前の記録${sorted.length > 5 ? ' <small>直近4件</small>' : ''}</h3><ul class="weight-history-list">${rows}</ul></section>` : '';
  return reading + plot + past + `<button type="button" class="text-button weight-history-all" data-action="weight-history">すべての記録を見る <small>（体重 ${sorted.length}件）</small></button>`;
}

// Use integer ticks so repeated 0.1 kg adjustments stay exact.
export function steppedWeight(value, ticks) {
  const current = Math.round(parseWeightText(value) * 10);
  return (Math.max(200, Math.min(3000, current + ticks)) / 10).toFixed(1);
}

export function mountWeightRuler(form) {
  const field = form.elements.kg;
  const box = form.querySelector('.weight-value');
  box.insertAdjacentHTML('beforebegin', '<div class="weight-adjust"><button type="button" aria-label="0.1kg減らす">−</button><button type="button" aria-label="0.1kg増やす">＋</button></div><div class="weight-ruler" aria-hidden="true"></div>');
  const [down, up] = form.querySelectorAll('.weight-adjust button');
  up.before(box);
  const ruler = form.querySelector('.weight-ruler');
  function current() {
    const raw = field.value || (form.dataset.restoredValue === undefined ? form.dataset.previousKg : '');
    try { return steppedWeight(raw, 0); } catch { return null; }
  }
  function draw() {
    const value = current();
    down.disabled = !value || Number(value) <= 20;
    up.disabled = !value || Number(value) >= 300;
    ruler.hidden = !value;
    if (!value) return;
    const center = Math.round(Number(value) * 10);
    const ticks = [];
    for (let tick = center - 18; tick <= center + 18; tick++) {
      if (tick < 200 || tick > 3000) continue;
      const major = tick % 10 === 0;
      ticks.push(`<i style="left:${50 + (tick-center)*3.4}%" class="${major ? 'major' : tick%5 ? '' : 'middle'}">${major ? '<b>'+tick/10+'</b>' : ''}</i>`);
    }
    ruler.innerHTML = ticks.join('');
  }
  function change(from, delta) {
    if (!from) return;
    const next = steppedWeight(from, delta);
    if (field.value === next) return;
    field.value = next;
    field.dispatchEvent(new Event('input', {bubbles:true}));
  }
  down.onclick = () => change(current(), -1);
  up.onclick = () => change(current(), 1);
  let drag;
  ruler.onpointerdown = e => {
    if (e.button || !e.isPrimary || !current()) return;
    ruler.setPointerCapture(e.pointerId);
    drag = {id:e.pointerId, x:e.clientX, start:current(), step:ruler.clientWidth * .034};
  };
  ruler.onpointermove = e => {
    if (drag?.id !== e.pointerId) return;
    const ticks = Math.round((drag.x-e.clientX) / drag.step);
    if (ticks || drag.moved) { drag.moved = true; change(drag.start, ticks); }
  };
  ruler.onlostpointercapture = () => { drag = null; };
  field.addEventListener('input',draw);
  form.elements.date.addEventListener('input',draw);
  form.elements.date.addEventListener('change',draw);
  draw();
}
