import { today, id } from './model.js';
import { mealSlotLabel, reusableMeals, previousMeal } from './meal-diary.js';
import { NUTRIENTS, foodValues, mealNutrition, portionLabel, weighedServing, servingGrams } from './foods.js';
import { officialFoodSource } from './food-products.js';
import { foodSearchQuantity } from './food-search.js';
import { foodFilters, foodSearchResults, FOOD_PAGE_SIZE, foodGroup, foodRecipeView, updateRecipePortion, nutritionFields, nutritionGrid, singlePortionField, mountMeasuredPortion } from './food-view.js';
import { journalRule } from './home-view.js';
import { icon } from './character.js';

const esc = text => String(text ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = selector => document.querySelector(selector);
const val = n => new Intl.NumberFormat('ja-JP',{maximumFractionDigits:1}).format(n);
const plain = (name, amount = '') => ({ id:id(), ...foodValues({name,amount}) });
const drafts = new Map();
const railPositions = new Map();

// Suggestions are offered as drafts. They never create saved foods or meal sets by themselves.
const suggestions = {
  toast: ['トーストと卵', 'bread', 'egg'],
  onigiri: ['おにぎりとみそ汁', 'rice', 'mext-17050'],
  yogurt: ['ヨーグルトと牛乳', 'yogurt', 'milk'],
  salmon: ['焼き鮭とごはん', 'salmon', 'white-rice'],
  soba: ['そばとゆで卵', 'soba', 'boiled-egg'],
  tofu: ['冷ややっこ', 'silken-tofu'],
  cheese: ['チーズと豆乳', 'cheese', 'soy-milk'],
};
const suggestedMenus = {
  breakfast: ['toast', 'yogurt', 'onigiri'],
  lunch: ['onigiri', 'salmon', 'soba', 'toast'],
  dinner: ['salmon', 'tofu', 'soba', 'onigiri'],
  snack: ['yogurt', 'cheese', 'toast'],
};

function foodOptions(state, slot) {
  const foods = new Map(state.foods.map(food => [food.id, food]));
  const recent = reusableMeals(state.meals, today(), slot)
    .filter(group => group.slot === slot).slice(0, 3).map(group => ({
      key: 'day-' + group.date, name: group.meals.map(food => food.name).join('・'),
      items: group.meals.map(food => ({base: {...food, id: food.foodId}, portions: food.portions ?? 1})),
    }));
  const saved = state.mealSets.filter(set => slot === 'breakfast' || set.id !== 'breakfast').map(set => ({
    key: 'set-' + set.id, name: set.name,
    items: set.foodIds.map((id, i) => ({base: foods.get(id), portions: set.portions?.[i] ?? 1})),
  }));
  const examples = suggestedMenus[slot].map(key => {
    const [name, ...ids] = suggestions[key];
    return {key: 'suggestion-' + key, name, items: ids.map(id => ({base: foods.get(id), portions: 1}))};
  });
  return [...recent, ...saved, ...examples].filter(option => option.items.every(item => item.base));
}
function rail(key, options, label) {
  return '<div class="entry-rail" role="group" aria-label="'+esc(label)+'" data-rail="'+esc(key)+'">' +
    options.map(option => '<button type="button" data-pick="'+esc(option.key)+'" aria-pressed="'+!!option.chosen+'"><b>'+esc(option.name)+'</b><small>'+esc(option.detail)+'</small></button>').join('') + '</div>';
}
function installRail(el, pick) {
  const key = el.dataset.rail;
  el.scrollLeft = railPositions.get(key) || 0;
  el.onscroll = () => railPositions.set(key,el.scrollLeft);
  let drag, suppressClick = false;
  el.onpointerdown = e => {
    suppressClick = false;
    if (e.pointerType === 'mouse' && e.button === 0) drag = {x:e.clientX, left:el.scrollLeft, id:e.pointerId};
  };
  el.onpointermove = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const delta = e.clientX - drag.x;
    if (!drag.moved && Math.abs(delta) < 6) return;
    if (!drag.moved) { drag.moved = true; el.setPointerCapture(e.pointerId); el.classList.add('dragging') }
    el.scrollLeft = drag.left - delta;
  };
  function endDrag() { suppressClick = !!drag?.moved; drag = null; el.classList.remove('dragging') }
  el.onpointerup = endDrag; el.onpointercancel = endDrag;
  el.onpointerleave = () => { if (!drag?.moved) drag = null };
  el.onclick = e => {
    const item = e.target.closest('[data-pick]');
    if (!item || (suppressClick && e.detail)) return;
    pick(item.dataset.pick);
  };
  el.onkeydown = e => {
    const buttons = Array.from(el.children), pos = buttons.indexOf(e.target);
    const keys = {ArrowLeft:pos-1, ArrowRight:pos+1, Home:0, End:buttons.length-1};
    if (pos < 0 || !Object.hasOwn(keys,e.key)) return;
    e.preventDefault();
    buttons[Math.max(0,Math.min(keys[e.key],buttons.length-1))].focus();
  };
}

function foodRecord(row) {
  const base = row.quantity == null ? row.base : weighedServing(row.base,row.quantity,row.unit);
  if (!base) return null;
  const portions = row.quantity == null ? row.portions : 1;
  const food = {...base};
  for (const key of Object.keys(row.manual || {})) food[key] = row.manual[key] / portions;
  return {food, portions, keep:!!row.keep};
}
function summary(row) {
  const {food,portions} = foodRecord(row);
  return [portionLabel(food.amount,portions), food.kcal == null ? '' : val(food.kcal * portions)+' kcal'].filter(Boolean).join(' · ') || '量・栄養を入力';
}
function servingField(row) {
  if (!row.custom) return singlePortionField(row.base,row.portions,row.quantity,row.unit);
  return '<label class="field">食べた量<input name="amount" placeholder="例 1個、半分、150g" maxlength="60" value="'+esc(row.base.amount)+'"></label>';
}

export function createMealEntry({context, openModal, closeModal, render, save, setQuery, formActions, button, dateFields, labelDate, acceptQuickFood}) {
  function draft() {
    const key = today() + '/' + context().slot;
    if (!drafts.has(key)) drafts.set(key,{rows:[],text:'',date:today(),catalog:false,group:'',extra:0});
    return drafts.get(key);
  }
  function typedRow() {
    const text = draft().text.trim(), parsed = foodSearchQuantity(text);
    if (!text || parsed.invalid) return null;
    return {base:plain(parsed.name,parsed.ml != null ? parsed.ml+'ml' : parsed.grams != null ? parsed.grams+'g' : ''), portions:1, custom:true};
  }
  function rowHtml(row,i) {
    const parts = summary(row).split(' · ').map(part => '<small>'+esc(part)+'</small>').join('');
    return '<div class="entry-row"><button type="button" data-detail="'+i+'"><strong>'+esc(row.base.name)+'</strong><span><span class="entry-serving">'+parts+'</span>'+icon('chevron')+'</span></button><button class="entry-remove" type="button" data-remove="'+i+'" aria-label="'+esc(row.base.name)+'を今回から外す">'+icon('close')+'</button></div>';
  }
  function foodComposer() {
    const {state,slot} = context(), current = draft(), options = foodOptions(state,slot);
    setQuery(current.text);
    const cards = options.map(option => ({...option, detail:option.items.length === 1 ? summary(option.items[0]) : option.items.length+'品', chosen:current.rows.some(row => row.source === option.key)}));
    const previous = previousMeal(state.meals,today(),slot);
    const standard = slot === 'breakfast' && !state.meals.some(meal => meal.date === today() && meal.mealSlot === slot)
      ? options.find(option => option.key === 'set-breakfast') : null;
    let repeat = '';
    if (previous || standard) {
      const name = previous ? labelDate(previous.date)+'の'+mealSlotLabel(slot) : standard.name;
      const foods = previous ? previous.meals : standard.items.map(row => ({...row.base,portions:row.portions}));
      const description = foods.map(food => food.name+' '+portionLabel(food.amount,food.portions)).join('・');
      const action = previous ? 'repeat-meal' : 'log-set';
      const title = previous ? '前回と同じ'+foods.length+'品を記録' : name+'を記録';
      const names = foods.slice(0,3).map(food => food.name).join('・') + (foods.length > 3 ? ' ほか' : '');
      repeat = '<div id="entry-repeat"><details><summary><span>'+esc(names)+'</span><small>分量</small></summary><p>'+esc(name)+'　'+esc(description)+'</p></details>'+
        button(action,esc(title),{id:previous?.date || 'breakfast', class:'button button-primary'})+'</div>';
    }
    return '<div class="entry-composer"><form id="entry-search" class="food-search">'+icon('search')+'<input type="search" id="entry-query" aria-controls="entry-results" aria-label="料理名・食品名" placeholder="料理名・食品名を入力" autocomplete="off" maxlength="60" enterkeyhint="done" value="'+esc(current.text)+'"><button class="entry-add" type="submit" aria-label="もう一品入力するために追加">'+icon('plus')+'</button></form>'+
      '<div class="entry-helpers"><button type="button" data-entry-catalog aria-controls="entry-results" aria-expanded="'+current.catalog+'" class="text-button">食品一覧</button>'+
      '<button data-entry-details type="button" class="text-button">量・栄養・日付</button></div>'+
      '<div id="entry-results"></div><div id="entry-rows">'+current.rows.map(rowHtml).join('')+'</div>'+
      repeat+
      (cards.length ? '<div class="entry-shelf"><div class="entry-rule"><h2>いつもの食事</h2>'+journalRule+'</div>'+rail('food-'+slot,cards,'いつもの食事')+'</div>' : '')+
      '<button type="button" id="entry-save" class="button button-primary"></button></div>';
  }

  function compactRow(food, badge) {
    const detail = [food.amount, food.kcal == null ? '' : val(food.kcal)+' kcal'].filter(Boolean).join(' · ');
    const add = '<button type="button" data-result="'+esc(food.id)+'" aria-label="'+esc(food.name)+'を下書きに追加"><span><strong>'+esc(food.name)+'</strong><small>'+esc(badge + detail)+'</small></span>'+icon('plus')+'</button>';
    const direct = !draft().rows.length ? '<button type="button" data-save-food="'+esc(food.id)+'" class="button button-primary" aria-label="'+esc(food.name)+'を記録">記録</button>' : '';
    return '<div class="entry-match">'+add+direct+'</div>';
  }
  function search() {
    const {slot,state} = context(), d = draft(), q = d.text.trim(), parsed = foodSearchQuantity(q);
    const results = $('#entry-results'), saveButton = $('#entry-save');
    if (!results) return;
    const previous = $('#entry-repeat');
    if (previous) previous.hidden = !!q || !!d.rows.length || d.catalog;
    saveButton.hidden = !q && !d.rows.length;
    saveButton.disabled = !!parsed.invalid || (!q && !d.rows.length);
    const destination = (d.date === today() ? '' : labelDate(d.date)+'の') + mealSlotLabel(slot);
    saveButton.textContent = !d.rows.length && q ? destination+'に名前だけで記録' : destination+'に記録';
    $('#entry-search button').disabled = !q || !!parsed.invalid;
    $('[data-entry-details]').disabled = !!parsed.invalid;
    const browse = $('[data-entry-catalog]');
    browse.setAttribute('aria-expanded',String(d.catalog));
    browse.textContent = d.catalog ? '食品一覧を閉じる' : '食品一覧';
    const shelf = $('.entry-composer .entry-shelf');
    if (shelf) shelf.hidden = d.catalog;
    if (!q && !d.catalog) { results.replaceChildren(); return }
    const found = foodSearchResults(state.foods,state.meals,q,d.extra,button,d.catalog ? d.group : '',d.catalog ? null : compactRow);
    const filters = d.catalog ? '<div class="entry-filter">'+foodFilters(state.foods,d.group,'entry-category')+'<small>'+esc(found.label)+'</small></div>' : '';
    results.innerHTML = filters+'<div id="food-results">'+found.html+'</div>';
  }
  function refreshPanel(focusInput = false) {
    const text = draft().text;
    setQuery(text); render();
    if (focusInput) $('#entry-query')?.focus({preventScroll:true});
  }
  function pickMeal(key) {
    const {state,slot} = context(), d = draft();
    if (d.rows.some(row => row.source === key)) d.rows = d.rows.filter(row => row.source !== key);
    else {
      const option = foodOptions(state,slot).find(item => item.key === key);
      if (!option) return;
      d.rows.push(...option.items.map(row => ({...row,source:key})));
    }
    if (!d.rows.length && !d.text.trim()) d.date = today();
    refreshPanel();
    const el = $('#entry-query')?.closest('.entry-composer').querySelector('[data-pick="'+CSS.escape(key)+'"]');
    el?.focus({preventScroll:true});
  }
  function editRow(index) {
    const d = draft(), initial = index == null ? typedRow() || {base:plain(''), custom:true, portions:1} : d.rows[index];
    const date = today();
    const row = {...initial, base:{...initial.base}, manual:{...initial.manual}};
    const known = !row.custom;
    const source = known && officialFoodSource(row.base);
    const attribution = source ? '<p class="field-help">基準量は商品の公式栄養表示です。<a href="'+esc(source)+'" target="_blank" rel="noopener noreferrer">公式の栄養情報</a></p>' : '';
    const nameField = known ? '' : '<label class="field">料理名<input name="name" maxlength="60" required value="'+esc(row.base.name)+'"></label>';
    const manualFields = nutritionFields(known ? row.manual : row.base);
    const options = '<details class="food-details" '+(row.keep || d.date !== today() ? 'open' : '')+'><summary>'+ (known ? '記録日' : '記録日・定番への保存') +'</summary>'+dateFields(d.date,null,'この食事の記録日')+ (known ? '' : '<label class="checkbox-field"><input type="checkbox" name="saveFood" '+(row.keep ? 'checked' : '')+'>定番の食品にも保存する</label>')+'</details>';
    const manual = known ? '<details class="food-details" '+(Object.keys(row.manual).length ? 'open' : '')+'><summary>包装の栄養表示を入力</summary><p class="field-help">今回食べた分の値を入力できます。</p>'+manualFields+'</details>' : manualFields;
    openModal(known ? row.base.name : '量・栄養を入力',mealSlotLabel(context().slot),
      '<form id="entry-detail-form">'+nameField+servingField(row)+(known ? '<div id="entry-nutrition"></div>' : '')+ (known ? foodRecipeView(row.base) : '')+attribution+manual+options+formActions('今回の食事に反映')+'</form>');
    const form = $('#entry-detail-form');
    function read() {
      if (known) {
        const measure = form.elements.grams || form.elements.volume;
        row.portions = measure && !measure.disabled ? 1 : Number(form.elements.portions.value);
        row.quantity = measure && !measure.disabled ? measure.value : null;
        row.unit = measure?.dataset.unit;
      } else {
        row.base.name = form.elements.name.value.trim(); row.base.amount = form.elements.amount.value.trim();
      }
      for (const {key} of NUTRIENTS) {
        const value = form.elements[key].value;
        if (!known) row.base[key] = value === '' ? null : Number(value);
        else if (value === '') delete row.manual[key];
        else row.manual[key] = Number(value);
      }
      const result = foodRecord(row);
      if (!result || NUTRIENTS.some(({key}) => result.food[key] > (key === 'kcal' ? 10000 : 1000))) return null;
      return result;
    }
    function preview() {
      const result = read();
      if (known) $('#entry-nutrition').innerHTML = result ? nutritionGrid(mealNutrition([{...result.food,portions:result.portions}])) : '量と栄養値を確認してください。';
      const recipe = form.querySelector('.recipe-detail');
      if (recipe) {
        const total = result ? servingGrams(result.food.amount) * result.portions : NaN;
        updateRecipePortion(recipe,row.base.amount,result && portionLabel(result.food.amount,result.portions),total / servingGrams(row.base.amount));
      }
      form.querySelector('[type=submit]').disabled = !result || !row.base.name.trim();
    }
    if (known) mountMeasuredPortion(form,preview,() => row.base);
    form.oninput = preview; form.onchange = preview; preview();
    form.onsubmit = event => {
      event.preventDefault(); event.stopPropagation();
      if (!form.reportValidity() || !read() || !row.base.name.trim()) return;
      if (today() !== date || draft() !== d) { closeModal(); refreshPanel(); return }
      if (index == null) { d.rows.push(row); d.text = '' }
      else d.rows[index] = row;
      d.date = form.elements.date.value;
      row.keep = !!form.elements.saveFood?.checked;
      closeModal(); refreshPanel();
      $('#entry-rows [data-detail="'+(index ?? d.rows.length-1)+'"]')?.focus({preventScroll:true});
    };
  }

  function mount() {
    const panel = $('.entry-composer');
    if (!panel) return;
    for (const el of panel.querySelectorAll('[data-rail]')) installRail(el, pickMeal);
    const input = $('#entry-query'), d = draft();
    input.oninput = () => { d.text = input.value; setQuery(d.text); d.extra = 0; search() };
    $('#entry-search').onsubmit = event => {
      event.preventDefault(); event.stopPropagation();
      const row = typedRow();
      if (row) { d.rows.push(row); d.text = ''; d.catalog = false; refreshPanel(true) }
    };
    panel.onchange = event => {
      if (event.target.id !== 'entry-category') return;
      d.group = event.target.value; d.extra = 0; search();
      $('#entry-category').focus({preventScroll:true});
    };
    panel.onclick = event => {
      const target = event.target.closest('button');
      if (!target) return;
      if (target.hasAttribute('data-entry-catalog')) {
        d.catalog = !d.catalog; d.extra = 0; search(); return;
      }
      if (['expand-foods','collapse-foods'].includes(target.dataset.action)) {
        event.stopPropagation();
        const expanding = target.dataset.action === 'expand-foods';
        const before = $('#food-results').querySelectorAll('.food-result,.entry-match').length;
        d.extra = expanding ? d.extra + FOOD_PAGE_SIZE : 0;
        search();
        const focus = expanding ? $('#food-results').querySelectorAll('.food-result,.entry-match')[before]?.querySelector('button') : input;
        focus?.focus({preventScroll:true}); focus?.scrollIntoView({block:'nearest'}); return;
      }
      if (target.hasAttribute('data-entry-details')) { editRow(null); return }
      if (target.hasAttribute('data-detail')) { editRow(Number(target.dataset.detail)); return }
      if (target.hasAttribute('data-remove')) {
        d.rows.splice(Number(target.dataset.remove),1);
        if (!d.rows.length && !d.text.trim()) d.date = today();
        refreshPanel(true); return;
      }
      if (target.hasAttribute('data-result') || target.hasAttribute('data-save-food') || target.dataset.action === 'quick-food') {
        const adding = target.hasAttribute('data-result');
        const key = target.dataset.result || target.dataset.saveFood || target.dataset.id;
        const food = context().state.foods.find(item => item.id === key);
        if (!food) return;
        const row = {base:food, portions:1};
        if (adding) { d.rows.push(row); d.catalog = false }
        else {
          event.stopPropagation();
          if (!acceptQuickFood(key) || !save([foodRecord(row)],d.date)) return;
          if (!d.rows.length) d.date = today();
        }
        d.text = ''; d.extra = 0; refreshPanel(); return;
      }
      if (target.id === 'entry-save') {
        if (foodSearchQuantity(d.text).invalid) return;
        const rows = [...d.rows], extra = typedRow();
        if (extra) rows.push(extra);
        if (rows.length && save(rows.map(foodRecord),d.date)) {
          d.text = ''; d.rows = []; d.extra = 0; d.date = today(); d.catalog = false; refreshPanel();
        }
      }
    };
    search();
  }
  function revealFood(item) {
    const d = draft();
    d.catalog = true; d.group = foodGroup(item); d.extra = 0; d.text = item.name;
  }
  function finishLookup(slot,text) {
    const d = drafts.get(today() + '/' + slot);
    if (!d || d.text !== text) return;
    d.text = ''; d.extra = 0;
    if (!d.rows.length) d.date = today();
    if (context().slot === slot) refreshPanel();
  }
  return {
    foodComposer, mount, revealFood, finishLookup,
    readLookup() {
      const {text, group, extra, catalog} = draft();
      return {text, group, extra, catalog};
    },
    setLookup(lookup) { Object.assign(draft(), lookup); },
  };
}
