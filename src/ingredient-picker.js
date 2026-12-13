import { findIngredients, weighedIngredient } from './ingredients.js';
import { mealNutrition, portionLabel } from './foods.js';
import { nutritionGrid } from './food-view.js';
import { id } from './model.js';

// The same picker can add a weighed ingredient to a meal, a photo draft or a set.
export function mountIngredientPicker(host, { query = '', grams: initialGrams = null, gramsLabel = '食べた重さ（g）', label, foods, onPick, onCreate }) {
  host.classList.add('ingredient-picker');
  host.innerHTML = `<label class="field">食材を検索<input type="search" data-query placeholder="例：鶏もも肉、なす、玉ねぎ"></label>
    <p data-count class="field-help" role="status"></p>
    ${onCreate ? '<button type="button" class="text-button" data-new-ingredient hidden></button>' : ''}
    <label class="field">食材・調理状態<select data-choice></select></label>
    <button type="button" class="text-button" data-more>次の候補を表示</button>
    <label class="field"><span data-grams-label></span><input type="text" data-grams inputmode="decimal" placeholder="例：85"></label>
    <div data-preview aria-live="polite"></div><button type="button" class="button button-primary" data-add></button>`;
  const search = host.querySelector('[data-query]'), choice = host.querySelector('select');
  const grams = host.querySelector('[data-grams]'), add = host.querySelector('[data-add]');
  const more = host.querySelector('[data-more]');
  const create = host.querySelector('[data-new-ingredient]');
  host.querySelector('[data-grams-label]').textContent = gramsLabel;
  search.value = query;
  if (initialGrams !== null) grams.value = String(initialGrams);
  add.textContent = label;
  let limit = 30, matches = [];
  function selected() {
    const weight = Number(grams.value.trim().normalize('NFKC'));
    return weighedIngredient(matches[choice.selectedIndex - 1], weight);
  }
  function preview() {
    const food = selected();
    const invalidWeight = choice.value && grams.value.trim() && !food;
    grams.setAttribute('aria-invalid', String(Boolean(invalidWeight)));
    host.querySelector('[data-preview]').innerHTML = food ? nutritionGrid(mealNutrition([food])) : invalidWeight ? '重さは0.1〜1,000gを0.1g単位で入力してください。栄養値が上限を超える場合は基準量も確認してください。' : '';
    add.disabled = !food;
  }
  function list() {
    const previous = choice.value;
    choice.replaceChildren(new Option('食材を選ぶ', ''));
    for (const row of matches.slice(0, limit)) choice.add(new Option(row[1], row[0]));
    if ([...choice.options].some(opt => opt.value === previous)) choice.value = previous;
    more.hidden = matches.length <= limit;
    host.querySelector('[data-count]').textContent = matches.length ? `${matches.length}件中 ${Math.min(matches.length, limit)}件を表示` : '一致する食材がありません。別の名前で探せます。';
    if (create) {
      create.hidden = matches.length > 0;
      create.textContent = `「${search.value.trim().slice(0, 60)}」を自分の食品に追加`;
    }
    preview();
  }
  function searchItems() { limit = 30; matches = findIngredients(search.value, foods); list(); }
  create?.addEventListener('click', () => onCreate(search.value));
  search.addEventListener('input', searchItems);
  more.addEventListener('click', () => { limit += 30; list(); choice.focus(); });
  choice.addEventListener('change', preview);
  grams.addEventListener('input', preview);
  host.addEventListener('keydown', event => {
    if (event.key === 'Enter' && ['search', 'text'].includes(event.target.type) && !event.isComposing) event.preventDefault();
  });
  add.addEventListener('click', async () => {
    const food = selected();
    const existing = food && foods.find(item => item.id === food.id);
    if (food && (food.id.length > 100 || (existing && Object.keys(food).some(key => existing[key] !== food[key])))) food.id = id();
    const chosen = choice.value, amount = grams.value;
    if (food && await onPick(food) !== false && choice.value === chosen && grams.value === amount) {
      choice.selectedIndex = 0; grams.value = ''; preview();
    }
  });
  searchItems();
}

export function ingredientMealPreview(ingredients, fraction) {
  const labels = ingredients.map(food => {
    const eaten = fraction === 1 ? '' : `（食べた分 ${portionLabel(food.amount, fraction)}）`;
    return `${food.name} · ${food.amount}${eaten}`;
  });
  const nutrition = mealNutrition(ingredients.map(food => ({ ...food, portions:fraction })));
  return { labels, nutrition };
}

export function mountIngredientMeal(host, { foods, query, grams, mealSlotField, dateFields, formActions, onSave }) {
  host.innerHTML = `<div data-picker></div><form id="ingredient-meal-form">
    <div data-dish hidden><h3>加えた食材</h3><ul data-used></ul>
    <label class="field meal-choice">食べた割合<select name="fraction">
      <option value="1">全部</option><option value="0.75">4分の3</option>
      <option value="0.5">半分</option><option value="0.25">4分の1</option></select></label>
    <h3>食べた分の栄養</h3><div data-totals aria-live="polite"></div></div>
    ${mealSlotField}<details class="food-details"><summary>記録日</summary>${dateFields}</details>
    ${formActions('食べた分を記録')}</form>`;
  const picker = host.querySelector('[data-picker]'), form = host.querySelector('form');
  const ingredients = [], used = form.querySelector('[data-used]');
  const save = form.querySelector('[type=submit]'), error = form.querySelector('.form-error');
  function refresh() {
    const { labels, nutrition } = ingredientMealPreview(ingredients, Number(form.elements.fraction.value));
    form.querySelector('[data-dish]').hidden = !ingredients.length;
    save.disabled = !ingredients.length;
    used.replaceChildren();
    for (const [index, food] of ingredients.entries()) {
      const item = document.createElement('li'), remove = document.createElement('button');
      item.append(labels[index] + ' ');
      remove.type = 'button'; remove.className = 'text-button'; remove.textContent = '外す';
      remove.setAttribute('aria-label', food.name + 'を料理から外す');
      remove.onclick = () => {
        ingredients.splice(index, 1); refresh();
        (used.children[Math.min(index, ingredients.length - 1)]?.querySelector('button') || picker.querySelector('[data-query]')).focus();
      };
      item.append(remove); used.append(item);
    }
    form.querySelector('[data-totals]').innerHTML = nutritionGrid(nutrition);
    error.textContent = '';
  }
  mountIngredientPicker(picker, { foods, query, grams, gramsLabel:'料理全体に使った重さ（g）', label:'料理に加える',
    onPick(food) {
      ingredients.push(food); refresh();
      const search = picker.querySelector('[data-query]');
      search.focus(); search.select();
    },
  });
  form.elements.fraction.addEventListener('change', refresh);
  form.addEventListener('submit', event => {
    event.preventDefault(); event.stopPropagation();
    if (!ingredients.length) return;
    if (picker.querySelector('[data-choice]').value || picker.querySelector('[data-grams]').value.trim()) {
      error.textContent = '入力中の食材があります。「料理に加える」で追加するか、食材の選択と重さを消してください。';
      return;
    }
    onSave(ingredients, Number(form.elements.fraction.value), form);
  });
  refresh();
}
