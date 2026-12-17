import { isRetailProduct, officialFoodSource } from './food-products.js';
import { normalizeFoodName, foodSearchTerms, foodSearchQuantity } from './food-search.js';
import { calorieComparison } from './calorie-view.js';
import { FOODS, NUTRIENTS, PORTIONS, mealNutrition, nutrientText, portionLabel, servingGrams, servingMillilitres, weighedServing } from './foods.js';
import { INGREDIENT_TABLE } from './ingredient-table.js';
import { DISH_GROUPS, homeOf, outOf } from './food-catalog.js';
import { icon, recordMark } from './character.js';
import { MEAL_SLOTS, mealSlotLabel, alreadyLoggedPortions } from './meal-diary.js';

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const aliases = {
  'white-rice': '白米 白飯 ご飯 はくまい ライス', 'brown-rice': '玄米 ご飯 げんまい',
  egg: 'たまご 玉子 生卵', 'boiled-egg': 'ゆでたまご たまご 玉子', natto: 'なっとう',
  bread: 'しょくぱん 食パン6枚切り 6枚切り食パン', chicken: '鶏肉 とり肉', 'grilled-chicken': '鶏胸肉 とりむね',
  milk: 'ぎゅうにゅう ミルク', 'soy-milk': 'とうにゅう', 'firm-tofu': 'とうふ', 'silken-tofu': 'とうふ',
  pasta: 'パスタ', salmon: 'さけ しゃけ サーモン 鮭の塩焼き 塩鮭 塩さけ 塩ざけ', mackerel: '鯖', spinach: 'ほうれんそう',
  'mext-18002': '餃子 ギョウザ ギョーザ', 'mext-17050': '味噌汁 みそしる',
  'mext-12021': 'めだまやき 目玉焼', 'mext-10468': '海老 エビ',
  rice: '塩むすび 塩おにぎり おむすび', 'mext-16045': 'ブラックコーヒー アイスコーヒー ホットコーヒー 珈琲',
};
const originalGroups = {
  'ごはん・麺・パン': 'rice white-rice brown-rice bread oats udon soba pasta cereal',
  '主菜・おかず': 'chicken natto egg firm-tofu silken-tofu boiled-egg grilled-chicken salmon mackerel tuna ham mext-11186 mext-10468 mext-18002 mext-12021',
  '副菜・汁物': 'edamame broccoli cabbage tomato spinach potato sweet-potato mext-02067 mext-04002 mext-06176 mext-06055 mext-06312 mext-06049 mext-06065 mext-06135 mext-06215 mext-06008 mext-06150 mext-06153 mext-06245 mext-06011 mext-08039 mext-08001 mext-08031 mext-17050 mext-18005',
  '果物・おやつ': 'banana apple kiwi almond mext-15116 mext-15098 mext-01136 mext-15086 mext-13043 mext-05005 mext-05014 mext-07006 mext-07012 mext-07124 mext-07146 mext-07132 mext-07097 mext-07178 mext-07077',
  '乳製品・飲み物': 'protein yogurt soy-milk milk cheese mext-16045 mext-16037',
};
const groupsById = new Map();
for (const [group, ids] of Object.entries(originalGroups)) {
  for (const id of ids.split(' ')) groupsById.set(id, group);
}
const dishIds = new Set();
const recipes = new Map();
for (const [group, dishes] of Object.entries(DISH_GROUPS)) {
  for (const dish of dishes) {
    const id = dish[0], keywords = dish[7];
    groupsById.set(id, group);
    dishIds.add(id);
    if (dish[8]) recipes.set(id, dish);
    if (keywords) aliases[id] = keywords;
  }
}
const presetNames = new Map(FOODS.map(f => [f.id, f.name]));
const firstSuggestions = ['white-rice', 'mext-18054', 'dish-beef-curry-rice', 'dish-gyudon', 'dish-tofu-miso-soup', 'protein']
  .flatMap(id => outOf(id) ? [outOf(id), id] : [id]);
export const customGroup = '自分の食品';
const ingredientNames = new Map(INGREDIENT_TABLE.map(([code, name]) => [code, name]));

export function foodRecipeView(food) {
  const recipe = recipes.get(food.id);
  if (!recipe || [food.name, food.amount, food.kcal, food.protein, food.fat, food.carbs].some((value, i) => value !== recipe[i + 1])) return '';
  const rows = recipe[8].map(([code, grams]) => `<div><dt>${esc(ingredientNames.get(code))}</dt><dd data-base-grams="${grams}">${grams}g</dd></div>`).join('');
  return `<details class="food-details recipe-detail"><summary>この料理に含まれる食材</summary>
    <p data-recipe-amount>基準量 ${esc(food.amount)} の配合例です。</p><dl>${rows}</dl>
    <p>材料と栄養の目安は文部科学省「日本食品標準成分表（八訂）増補2023年」をもとにしています。</p></details>`;
}

export function updateRecipePortion(details, baseAmount, label, fraction) {
  if (!details) return;
  const valid = Number.isFinite(fraction) && fraction > 0;
  const description = label === baseAmount ? `基準量 ${baseAmount} の配合例です。` : `今回の ${label} に換算した目安です（基準量 ${baseAmount}）。`;
  details.querySelector('[data-recipe-amount]').textContent = valid ? description : '食べた量を入力すると、食材の重さが表示されます。';
  for (const cell of details.querySelectorAll('[data-base-grams]')) {
    const grams = Number(cell.dataset.baseGrams) * fraction;
    cell.textContent = !valid ? '—' : grams < 0.1 ? '0.1g未満' : Number(grams.toFixed(1)) + 'g';
  }
}

export function foodGroup(food) {
  return presetNames.get(food.id) === food.name ? groupsById.get(food.id) || customGroup : customGroup;
}
export function foodFilters(foods, active, elementId = 'food-category') {
  const groups = ['', ...Object.keys(DISH_GROUPS)];
  if (active === customGroup || foods.some(f => foodGroup(f) === customGroup)) groups.push(customGroup);
  return `<select id="${esc(elementId)}" aria-label="料理の種類で絞り込む" aria-controls="food-results">${groups.map(group =>
    `<option value="${esc(group)}"${group === active ? ' selected' : ''}>${esc(group || 'すべての種類')}</option>`).join('')}</select>`;
}
// 旧データでは外食版が末尾に追加される。両方が候補なら家庭版の位置でまとめる。
function pairedFoodOrder(foods) {
  const presets = new Map(foods.filter(f => presetNames.get(f.id) === f.name).map(f => [f.id, f]));
  return foods.flatMap(food => {
    if (!presets.has(food.id)) return [food];
    if (presets.has(homeOf(food.id))) return [];
    const outside = presets.get(outOf(food.id));
    return outside ? [outside, food] : [food];
  });
}
export function groupedFoodOptions(foods) {
  const options = new Map([...Object.keys(DISH_GROUPS), customGroup].map(group => [group, []]));
  const indices = new Map(foods.map((f, i) => [f.id, i]));
  const nameCounts = new Map();
  for (const food of foods) nameCounts.set(food.name, (nameCounts.get(food.name) || 0) + 1);
  for (const food of pairedFoodOrder(foods)) {
    const label = nameCounts.get(food.name) === 1 ? food.name
      : [food.name, food.amount, food.kcal == null ? 'kcal未入力' : nutrientText({ value:food.kcal }, 'kcal')].filter(Boolean).join(' · ');
    options.get(foodGroup(food)).push(`<option value="${indices.get(food.id)}">${esc(label)}</option>`);
  }
  return [...options].filter(([, rows]) => rows.length).map(([group, rows]) => `<optgroup label="${group}">${rows.join('')}</optgroup>`).join('');
}
const exactAliases = new Map(Object.entries(aliases).map(([id, names]) => [id, new Set(normalizeFoodName(names).split(/\s+/))]));
const presetSearchText = new Map(FOODS.map(food => [food.id, normalizeFoodName(food.name + ' ' + (aliases[food.id] || ''))]));
function searchText(food) {
  return presetNames.get(food.id) === food.name ? presetSearchText.get(food.id) : normalizeFoodName(food.name);
}
function matchesWords(food, words) {
  const text = searchText(food);
  return words.every(word => text.includes(word));
}
function fromShop(food, shop) {
  const name = isRetailProduct(food.id) ? searchText(food) : normalizeFoodName(food.name);
  return shop.some(alias => name.includes(alias));
}
function genericFood(food) {
  return presetNames.get(food.id) === food.name && !isRetailProduct(food.id);
}
// The set picker and the diary use the same catalog and the same fallback order.
export function findFoodCandidates(foods, term) {
  const { shop, words } = foodSearchTerms(term);
  const scoped = shop ? foods.filter(food => fromShop(food, shop)) : foods;
  const withoutSize = words.filter(word => !/^[sml]さいず$/.test(word));
  const hasSize = withoutSize.length > 0 && withoutSize.length < words.length;
  function find(pool) {
    const matches = pool.filter(food => matchesWords(food, words));
    if (matches.length || !hasSize) return { matches, sizeFallback:false };
    return { matches:pool.filter(food => matchesWords(food, withoutSize)), sizeFallback:true };
  }
  const direct = find(scoped);
  if (!shop || direct.matches.length || !words.length) return { ...direct, words, estimate:false };
  return { ...find(foods.filter(genericFood)), words, estimate:true };
}
export function foodMatches(food, query) {
  const { shop, words } = foodSearchTerms(query);
  if (!matchesWords(food, words)) return false;
  if (!shop || fromShop(food, shop)) return true;
  if (!words.length || !genericFood(food)) return false;
  return findFoodCandidates(FOODS, query).estimate;
}

// 「ラテ」だけなら、抹茶ラテやモカより先に通常のカフェラテを表示する。
const coffeeNames = new Map([
  ['らて', 'かふぇらて'], ['latte', 'かふぇらて'], ['ほっとらて', 'かふぇらて'],
  ['あいすらて', 'あいすかふぇらて'],
]);
function orderSearchMatches(foods, words, query) {
  const exact = [], aliasMatches = [], named = [], other = [];
  const compact = normalizeFoodName(query).replace(/\s+/g, '');
  const whole = coffeeNames.get(compact) ?? compact;
  for (const food of foods) {
    const name = normalizeFoodName(food.name.split('（')[0]).replace(/\s+/g, '');
    if (name === whole) exact.push(food);
    else if (presetNames.get(food.id) === food.name && exactAliases.get(food.id)?.has(compact)) aliasMatches.push(food);
    else if (words.every(word => name.includes(word))) named.push(food);
    else other.push(food);
  }
  return [...exact, ...aliasMatches, ...named, ...other];
}

export function nutritionGrid(nutrition, nutrients = NUTRIENTS, enteredKcal = '') {
  return '<dl class="nutrient-grid">' + nutrients.map(({ key, label }) => {
    const entry = nutrition[key];
    const text = key === 'kcal' && enteredKcal !== ''
      ? enteredKcal.toLocaleString('ja-JP', { maximumSignificantDigits: 21 }) + ' kcal（入力した値）'
      : nutrientText(entry, key);
    return `<div><dt>${label}</dt><dd>${text}</dd></div>`;
  }).join('') + '</dl>';
}

export function dailyNutrition(nutrition, mealCount, target) {
  if (target === null) return mealCount ? nutritionGrid(nutrition) : '';
  const comparison = `<div class="calorie-total">${calorieComparison(nutrition.kcal, target)}</div>`;
  return comparison + (mealCount ? nutritionGrid(nutrition, NUTRIENTS.filter(({ key }) => key !== 'kcal')) : '');
}

export function loggedServingText(meal, includeProtein = false) {
  const { kcal, protein } = mealNutrition([meal]);
  const values = [portionLabel(meal.amount, meal.portions), kcal.value === null ? 'カロリー未入力' : nutrientText(kcal, 'kcal')];
  if (includeProtein) values.push('たんぱく質 ' + nutrientText(protein, 'protein'));
  return values.filter(Boolean).join(' · ');
}

export function mealSlotField(selected, allowUnassigned = false) {
  const options = Object.entries(MEAL_SLOTS);
  if (allowUnassigned) options.push(['', '未分類']);
  return `<label class="field meal-choice">食事区分<select name="mealSlot">${options.map(([key, label]) =>
    `<option value="${key}"${key === (selected || '') ? ' selected' : ''}>${label}</option>`).join('')}</select></label>`;
}

export function mealEntryCard({ meals, selected, search, compose, catalog, catalogOpen, entryTools, previous, previousDateLabel, canReuse, button }) {
  const slots = Object.entries(MEAL_SLOTS).map(([key, label]) => {
    const count = meals.filter(meal => meal.mealSlot === key).length;
    return `<button type="button" data-action="meal-slot" data-id="${key}" aria-pressed="${selected === key}"><strong>${label}</strong><small${count ? '' : ' class="empty-slot-count"'}>${count ? count + '品' : '記録なし'}</small></button>`;
  });
  const items = meals.filter(meal => meal.mealSlot === selected);
  const latest = items[0];
  const logged = latest ? `<div class="meal-recent" role="group" aria-label="${mealSlotLabel(selected)}の直近の記録">
    <button type="button" class="meal-recent-row" data-action="edit-record" data-id="${esc(latest.id)}" aria-label="${esc(latest.name)}の記録を編集" aria-describedby="recent-meal-serving">
      ${recordMark(true)}<span><strong>${esc(latest.name)}</strong><small id="recent-meal-serving">${esc(loggedServingText(latest))}</small></span>${icon('edit')}
    </button>${button('meal-log', `${items.length}品の内訳`, { id:selected, class:'text-button', label:mealSlotLabel(selected) + 'の内訳を見る' })}</div>` : '';
  let repeat = '';
  if (previous) {
    const descriptions = previous.meals.map(m => esc(m.name) + ' ' + esc(portionLabel(m.amount, m.portions)));
    const count = descriptions.length;
    const kcal = mealNutrition(previous.meals).kcal;
    repeat = `<section class="meal-repeat"><div class="routine-heading"><h3>${previousDateLabel}の${mealSlotLabel(selected)}</h3>
      <small>${kcal.value === null ? 'カロリー未入力' : nutrientText(kcal, 'kcal')}</small></div>
      <p>${descriptions.slice(0, 3).join('・')}</p>
      ${count > 3 ? `<details><summary>ほか${count - 3}品の内訳</summary><p>${descriptions.slice(3).join('・')}</p></details>` : ''}
      <div class="food-buttons">${button('repeat-meal', `同じ${count}品を記録`, { id: previous.date, class: 'button button-primary' })}
      ${button('meal-reuse', '量・食品を変更', { class: 'button button-light' })}</div></section>`;
  }
  const history = canReuse ? button(previous ? 'pick-meal-history' : 'meal-reuse', previous ? '別の履歴から選ぶ' : '履歴から使う', { class: 'text-button meal-history-link' }) : '';
  const reuse = repeat || history ? `<div id="meal-entry-reuse">${repeat}${history}</div>` : '';
  return `<section class="meal-entry" aria-label="${mealSlotLabel(selected)}の入力" tabindex="-1"><div class="meal-slots" role="group" aria-label="記録する食事">${slots.join('')}</div>
    <div class="meal-entry-body"><div class="meal-entry-heading"><h2>今日の${mealSlotLabel(selected)}</h2></div>${compose ? compose(logged) : logged + search}
    ${catalogOpen ? catalog + reuse : reuse + catalog}
    ${entryTools}</div></section>`;
}

export function mountMealReuse(form, groups, slot, onSave, destinationMeals = []) {
  const source = form.elements.source;
  const filter = form.elements.mealFilter;
  const labels = filter && groups.map(group => normalizeFoodName(
    [group.date, group.date.replaceAll('-', '/'), mealSlotLabel(group.slot), ...group.meals.map(meal => meal.name)].join(' ')
  ));
  let choices;
  function renderChoices() {
    const query = filter && normalizeFoodName(filter.value);
    choices = query ? groups.filter((_, i) => labels[i].includes(query)) : groups;
    source.innerHTML = choices.map((group, i) =>
      `<option value="${i}">${esc(group.date)}　${mealSlotLabel(group.slot)}（${group.meals.length}品）</option>`).join('');
    source.disabled = !choices.length;
    if (choices.length) source.selectedIndex = Math.max(0, choices.findIndex(group => group.slot === slot));
    updateRows();
    updateTotals();
  }
  const rows = form.querySelector('[data-reuse-rows]');
  const selectedItems = () => Array.from(rows.querySelectorAll('input:checked'), input => ({
    food: choices[source.selectedIndex].meals[Number(input.value)],
    portions: Number(input.closest('.set-choice').querySelector('select').value),
  }));
  function updateRows() {
    const group = choices[source.selectedIndex];
    if (!group) { rows.textContent = '該当する献立がありません。'; return; }
    const logged = alreadyLoggedPortions(group.meals, destinationMeals);
    rows.innerHTML = group.meals.map((meal, i) => {
      const checked = group.slot && !logged[i];
      return `<div class="set-choice"><label class="checkbox-field"><input type="checkbox" value="${i}" ${checked ? 'checked' : ''}><span>${esc(meal.name)}${logged[i] ? '<small class="meal-already-logged">同じ量を記録済み</small>' : ''}</span></label>
        <select aria-label="${esc(meal.name)}の量" ${checked ? '' : 'disabled'}>${portionOptions(meal.amount, meal.portions ?? 1)}</select></div>`;
    }).join('');
  }
  function updateTotals() {
    const items = selectedItems();
    form.querySelector('[data-reuse-preview]').innerHTML = nutritionGrid(mealNutrition(items.map(({ food, portions }) => ({ ...food, portions }))));
    form.querySelector('[type="submit"]').disabled = !items.length;
  }
  form.addEventListener('change', ({ target }) => {
    if (target === source) updateRows();
    if (target.type === 'checkbox') target.closest('.set-choice').querySelector('select').disabled = !target.checked;
    updateTotals();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    event.stopPropagation();
    const items = selectedItems();
    if (items.length) onSave(items);
  });
  filter?.addEventListener('input', renderChoices);
  renderChoices();
}

export const FOOD_PAGE_SIZE = 15;
export function foodResults(...args) {
  return foodSearchResults(...args).html;
}
export function foodSearchResults(foods, meals, query, extraRows, button, group = '', compactRow = null) {
  const measurement = foodSearchQuantity(query);
  const { name: term, grams, ml, invalid } = measurement;
  const unit = 'ml' in measurement ? 'ml' : 'g';
  const quantity = ml ?? grams;
  if (invalid && unit === 'ml') return { label:'容量を確認', html:'<p class="gentle-empty" role="status">容量は0.1〜1000ml、小数1桁までで入力してください。</p>' };
  if (invalid) return { label:'重さを確認', html:'<p class="gentle-empty" role="status" data-invalid-weight>食べた重さは0.1〜1000g、小数1桁までで入力してください。</p>' };
  const { matches:allMatches, words, sizeFallback, estimate } = findFoodCandidates(foods, term);
  let notice = sizeFallback ? '<p class="finder-count" role="status">このサイズの登録はありません。近い食品を選び、実際に食べた量を確認してください。</p>' : '';
  let matches = group ? allMatches.filter(f => foodGroup(f) === group) : allMatches;
  if (!matches.length && group && query.trim() && allMatches.length) {
    matches = allMatches;
    notice += `<p class="finder-count" role="status">「${esc(group)}」に該当なし。ほかの種類に${matches.length}件あります。</p>`;
  }
  const label = query.trim() || group ? `候補 ${matches.length}品` : `食品一覧（${foods.length}品）`;
  if (!matches.length) {
    if (compactRow) return { label, html: query.trim() ? `<p class="gentle-empty" role="status">「${esc(query.trim().slice(0, 60))}」は一覧にありません。「名前だけで記録」ボタンで、そのまま残せます。量や栄養は「量・栄養・日付」から入れられます。</p>` : '' };
    const name = query.trim().slice(0, 60);
    const message = group ? 'この種類には一致する項目がありません。' : '料理・定番に一致する項目がありません。';
    const once = term.trim() ? button('quick-meal-entry', '今回の食事として記録', { class:'button button-primary' }) : '';
    const add = button('new-food', name ? `「${esc(name)}」を追加` : '料理・食品を追加', { class:'button button-light custom-food-add', icon:'plus' });
    return { label, html:`<p class="gentle-empty">${message}</p><div class="food-buttons">${once}${add}</div>` };
  }
  matches = pairedFoodOrder(words.length ? orderSearchMatches(matches, words, term) : matches);
  if (!query.trim()) {
    const lastUsed = new Map();
    for (const meal of meals) {
      const time = Date.parse(meal.createdAt);
      if (!lastUsed.has(meal.foodId) || time > lastUsed.get(meal.foodId)) lastUsed.set(meal.foodId, time);
    }
    const rank = food => {
      if (group) return dishIds.has(food.id) ? 0 : 1;
      const index = firstSuggestions.indexOf(food.id);
      return index === -1 ? firstSuggestions.length : index;
    };
    matches.sort((a, b) => (lastUsed.get(b.id) ?? Number.MIN_SAFE_INTEGER) - (lastUsed.get(a.id) ?? Number.MIN_SAFE_INTEGER) || rank(a) - rank(b));
  }
  const initial = compactRow ? 3 : query.trim() || group ? FOOD_PAGE_SIZE : firstSuggestions.length;
  const visible = extraRows === true ? matches : matches.slice(0, initial + Number(extraRows || 0));
  let exactServing = null;
  if (term && !sizeFallback && !estimate) {
    const exact = normalizeFoodName(term);
    const named = matches.filter(food => normalizeFoodName(food.name) === exact);
    const resolved = named.length ? named : matches.filter(food => presetNames.get(food.id) === food.name && exactAliases.get(food.id)?.has(exact));
    if (resolved.length === 1 && visible.includes(resolved[0]) && (quantity == null || weighedServing(resolved[0], quantity, unit))) {
      exactServing = {base:resolved[0], portions:1, ...(quantity != null && {quantity, unit})};
    }
  }
  const rows = visible.map(f => {
    const source = officialFoodSource(f);
    const badge = estimate ? '一般的な目安 · ' : source ? '公式栄養表示 · ' : recipes.has(f.id) && presetNames.get(f.id) === f.name ? '目安 · ' : '';
    if (compactRow && quantity === null && !sizeFallback) return compactRow(f, badge);
    if (quantity !== null) {
      const serving = weighedServing(f, quantity, unit);
      if (compactRow && serving && !sizeFallback) return compactRow(f, badge, { quantity, unit, serving });
      const info = serving ? `${quantity}${unit} · ${nutrientText({ value:serving.kcal }, 'kcal')}` : unit === 'ml' ? '容量の基準がないため、1食分から確認' : 'この食品は重さで換算できません';
      const label = serving ? `${quantity}${unit}で確認` : '基準量で確認';
      return `<div class="food-result"><div class="food-result-name"><strong>${esc(f.name)}</strong><small>${info}</small><small>${badge}基準 ${esc(f.amount || '未入力')}</small></div><div class="food-buttons">${button(serving ? 'weighed-food' : 'portion-food', label, { id:f.id, class:'button button-primary', label:f.name + 'を' + label })}</div></div>`;
    }
    return `<div class="food-result">
    <div class="food-result-name"><strong>${esc(f.name)}</strong><small>${presetNames.get(f.id) === f.name && outOf(f.id) ? '<span class="food-home-tag">家庭の量</span> ' : ''}${badge}${esc(f.amount)} · ${nutrientText({ value: f.kcal ?? null }, 'kcal')}</small></div>
    <div class="food-buttons">${button('portion-food', '量を変更', { id: f.id, class: 'text-button', label: f.name + 'の量を変えて記録' })}${sizeFallback ? '' : button('quick-food', icon('plus') + '記録', { id: f.id, class: 'button button-primary', label: f.name + 'を記録' })}</div>
  </div>`;
  }).join('');
  const remaining = matches.length - visible.length;
  const more = remaining ? button('expand-foods', `次の${Math.min(FOOD_PAGE_SIZE, remaining)}品を表示`, { class:'text-button' }) : '';
  const less = extraRows > 0 ? button('collapse-foods', '最初の候補に戻る', { class:'text-button' }) : '';
  const pager = more || less ? `<div class="food-pager"><small>${visible.length} / ${matches.length}品</small>${more}${less}</div>` : '';
  return { label, html:notice + rows + pager, exactServing };
}

function portionOptions(amount, selected, allowSkip = false) {
  const quantities = allowSkip ? [0, ...PORTIONS] : PORTIONS;
  return quantities.map(q => `<option value="${q}"${q === selected ? ' selected' : ''}>${q ? esc(portionLabel(amount, q)) : '今回は含めない'}</option>`).join('');
}

export function portionField(food, index = 0, selected = 1, allowSkip = false) {
  return `<label class="portion-field"><span>${esc(food.name)}</span><select name="portions" data-index="${index}">${portionOptions(food.amount, selected, allowSkip)}</select></label>`;
}

export function singlePortionField(food, selected = 1, initialQuantity = null, initialUnit = 'g') {
  const weight = servingGrams(food.amount), volume = servingMillilitres(food);
  if (!weight && !volume) return portionField({ ...food, name: '食べた量' }, 0, selected);
  const measuring = initialQuantity != null;
  const unit = weight ? initialUnit : 'ml';
  const inputName = weight ? 'grams' : 'volume';
  const controls = [['g', weight], ['ml', volume]].filter(([, base]) => base);
  return `<div class="measured-portion"><div class="measured-heading">
    <label for="${measuring ? 'measured-grams' : 'usual-portion'}">${measuring ? measureLabel(unit) : '食べた量'}</label>
    ${controls.map(([key]) => `<button type="button" data-measure-unit="${key}" class="text-button">${measuring && unit === key ? '目安量へ' : key + 'で入力'}</button>`).join('')}</div>
    <select id="usual-portion" name="portions"${measuring ? ' hidden disabled' : ''}>${portionOptions(food.amount, selected)}</select>
    <input id="measured-grams" data-unit="${unit}" name="${inputName}" type="text" inputmode="decimal" autocomplete="off" required aria-describedby="measured-basis" value="${esc(initialQuantity ?? '')}"${measuring ? '' : ' hidden disabled'}>
    <small id="measured-basis"${measuring ? '' : ' hidden'}>${esc(measureBasis(food, unit))}</small></div>`;
}

function measureLabel(unit) { return unit === 'ml' ? '飲んだ量（ml）' : '食べた重さ（g）'; }
function measureBasis(food, unit) {
  const approximate = unit === 'ml' && servingGrams(food.amount) && servingMillilitres(food);
  return '基準 ' + food.amount + (approximate ? '。飲んだ液量を1ml ≈ 1gで換算します（氷を除く）。' : '');
}

// Package labels and edited records may gain or lose a measurable basis while typing.
export function mountEditablePortion(form, refresh, getFood) {
  const region = form.querySelector('[data-editable-portion]');
  const units = food => (servingGrams(food.amount) ? 'g' : '') + (servingMillilitres(food) ? 'ml' : '');
  let previousUnits = units(getFood()), lastMeasurement;
  mountMeasuredPortion(form, refresh, getFood);
  region.addEventListener('change', e => { if (e.target.name === 'portions') lastMeasurement = null; });
  function update() {
    const food = getFood(), nextUnits = units(food);
    const measured = form.elements.grams || form.elements.volume;
    if (previousUnits !== nextUnits) {
      if (measured && !measured.disabled) lastMeasurement = {unit:measured.dataset.unit, value:measured.value};
      else if (form.elements.portions.value) lastMeasurement = null;
      const unit = lastMeasurement?.unit;
      const keepMeasure = lastMeasurement && (unit === 'ml' ? servingMillilitres(food) : servingGrams(food.amount));
      region.innerHTML = singlePortionField(food, Number(form.elements.portions.value) || 1, keepMeasure ? lastMeasurement.value : null, keepMeasure ? unit : undefined);
      if (lastMeasurement && !keepMeasure) {
        // A mass cannot become one cup (or a volume) just because the label changed.
        const select = form.elements.portions;
        select.add(new Option('食べた量を選ぶ', ''), 0);
        select.value = '';
        select.required = true;
      }
      previousUnits = nextUnits;
      mountMeasuredPortion(form, refresh, getFood);
    } else if (measured) {
      region.querySelector('#measured-basis').textContent = measureBasis(food, measured.dataset.unit);
    }
  }
  for (const field of [form.elements.amount, form.elements.name]) field.addEventListener('input', update);
}

export function mountMeasuredPortion(form, refresh, getFood) {
  const input = form.elements.grams || form.elements.volume;
  if (!input) return;
  const select = form.elements.portions, buttons = form.querySelectorAll('[data-measure-unit]');
  const label = form.querySelector('.measured-heading label'), basis = form.querySelector('#measured-basis');
  let hasMeasuredValue = !input.disabled, baseAmount = getFood().amount;
  select.addEventListener('change', () => { input.value = ''; hasMeasuredValue = false; });
  for (const button of buttons) button.addEventListener('click', () => {
    const unit = button.dataset.measureUnit;
    const measuring = input.disabled || input.dataset.unit !== unit;
    const food = getFood();
    if (measuring && input.disabled && (!hasMeasuredValue || baseAmount !== food.amount)) {
      const base = unit === 'ml' ? servingMillilitres(food) : servingGrams(food.amount);
      const value = Math.round(base * Number(select.value) * 10) / 10;
      input.value = value >= 0.1 && value <= 1000 ? String(value) : '';
    }
    input.dataset.unit = unit;
    hasMeasuredValue = true;
    baseAmount = food.amount;
    select.hidden = select.disabled = measuring;
    input.hidden = input.disabled = !measuring;
    basis.hidden = !measuring;
    basis.textContent = measureBasis(food, unit);
    label.htmlFor = measuring ? input.id : select.id;
    label.textContent = measuring ? measureLabel(unit) : '食べた量';
    for (const b of buttons) b.textContent = measuring && b === button ? '目安量へ' : b.dataset.measureUnit + 'で入力';
    refresh();
    (measuring ? input : select).focus();
    if (measuring) input.select();
  });
}

export function foodSetRows(foods, set) {
  return foods.map((f, index) => {
    const pos = set?.foodIds.indexOf(f.id) ?? -1;
    return `<div class="set-choice" data-index="${index}"><label class="checkbox-field"><input type="checkbox" name="food" value="${esc(f.id)}"${pos >= 0 ? ' checked' : ''}>${esc(f.name)}</label><select aria-label="${esc(f.name)}の定番の量" ${pos < 0 ? 'hidden disabled' : ''}>${portionOptions(f.amount, set?.portions?.[pos] ?? 1)}</select></div>`;
  }).join('');
}

export function nutritionFields(value) {
  return `<div class="food-nutrition-fields">${NUTRIENTS.map(({ key, label, unit }) => `<label class="field">${label}（${unit}）<input type="number" name="${key}" inputmode="decimal" min="0" max="${key === 'kcal' ? 10000 : 1000}" step="any" value="${esc(value[key])}" placeholder="未入力"></label>`).join('')}</div>`;
}

export function foodFormValues(data) {
  const values = { name: data.get('name').trim(), amount: data.get('amount').trim() };
  for (const { key } of NUTRIENTS) values[key] = data.get(key) === '' ? null : Number(data.get(key));
  return values;
}

export function portionPreview(foods, selects, enteredKcal = '') {
  return nutritionGrid(mealNutrition(foods.map((food, i) => ({ ...food, portions: Number(selects[i].value) })).filter(f => f.portions > 0)), NUTRIENTS, enteredKcal);
}

// Deleting a meal changes intake totals and which days count as continued; avoid workout words here.
export function mealDeleteNote() {
  return 'この食事を削除し、その日の摂取カロリーと「続いた日」の数え方も直します。削除直後は取り消せます。';
}
