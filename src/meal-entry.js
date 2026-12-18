import { servingSymbol, mealChoices, addServing, duplicateServings } from './meal-choices.js';
import { today, id, STORAGE_KEY, withinInputWindow } from './model.js';
import { MEAL_SLOTS, mealSlotLabel, reusableMeals, previousMeal, mealPortionKey } from './meal-diary.js';
import { BREAKFAST, NUTRIENTS, PORTIONS, foodValues, mealNutrition, nutrientText, portionLabel, weighedServing, servingGrams } from './foods.js';
import { officialFoodSource } from './food-products.js';
import { foodSearchQuantity } from './food-search.js';
import { foodFilters, foodSearchResults, FOOD_PAGE_SIZE, foodGroup, foodRecipeView, updateRecipePortion, nutritionFields, nutritionGrid, singlePortionField, mountMeasuredPortion } from './food-view.js';
import { journalRule } from './home-view.js';
import { icon } from './character.js';

const esc = text => String(text ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = selector => document.querySelector(selector);
const kcalText = n => new Intl.NumberFormat('ja-JP',{maximumFractionDigits:0}).format(n)+' kcal';
const plain = (name, amount = '') => ({ id:id(), ...foodValues({name,amount}) });
const railPositions = new Map();

function foodOptions(state, slot, date) {
  const foods = new Map(state.foods.map(food => [food.id, food]));
  const seen = new Set();
  function distinct(meals) {
    const key = JSON.stringify(meals.map(mealPortionKey).sort());
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }
  const recent = [];
  for (const group of reusableMeals(state.meals, date, slot)) {
    if (group.slot !== slot || !distinct(group.meals)) continue;
    recent.push({
      key: 'day-' + group.date, name: group.meals.map(food => food.name).join('・'),
      items: group.meals.map(food => ({base: {...food, id: food.foodId}, portions: food.portions ?? 1})),
    });
    if (recent.length === 3) break;
  }
  const saved = state.mealSets.filter(set => {
    if (set.id !== BREAKFAST.id) return true;
    const starter = set.name === BREAKFAST.name && set.foodIds.join('/') === BREAKFAST.foodIds.join('/') &&
      (set.portions || []).every(portion => portion === 1);
    return slot === 'breakfast' && !starter;
  }).map(set => ({
    key: 'set-' + set.id, name: set.name,
    items: set.foodIds.map((id, i) => ({base: foods.get(id), portions: set.portions?.[i] ?? 1})),
  }));
  const uniqueSaved = saved.filter(option => option.items.length && option.items.every(item => item.base) &&
    distinct(option.items.map(({base, portions}) => ({...base, portions}))));
  return [...recent, ...uniqueSaved];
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
    if (suppressClick && e.detail) { e.stopPropagation(); return; }
    if (!item) return;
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
  return [portionLabel(food.amount,portions), food.kcal == null ? '' : kcalText(food.kcal * portions)].filter(Boolean).join(' · ') || '量・栄養を入力';
}
function servingField(row) {
  if (!row.custom) return singlePortionField(row.base,row.portions,row.quantity,row.unit);
  return '<label class="field">食べた量<input name="amount" placeholder="例 1個、半分、150g" maxlength="60" value="'+esc(row.base.amount)+'"></label>';
}

export function createMealEntry({context, openModal, closeModal, render, save, setQuery, formActions, button, dateFields, labelDate, acceptQuickFood}) {
  const drafts = new Map();
  const draftKey = STORAGE_KEY + '.meal-drafts.v1';
  const initialDraft = () => ({rows:[], text:'', date:today(), catalog:false, group:'', extra:0});
  const hasContents = item => Boolean(item?.text.trim() || item?.rows.length);
  let restoredSlot, exactServing;
  let submitting = false;
  async function submitItems(items, date) {
    if (submitting) return false;
    submitting = true;
    try {
      const {state,slot} = context();
      const saved = state.meals.filter(m => m.date === date && m.mealSlot === slot);
      const added = items.map(({food,portions}) => ({...food,portions}));
      const overlaps = duplicateServings(saved,added);
      if (overlaps.length) {
        const describe = food => esc([portionLabel(food.amount,food.portions), food.kcal == null ? '' : kcalText(food.kcal*(food.portions ?? 1))].filter(Boolean).join('　') || '量は未入力');
        const rows = overlaps.map(({item,matches}) => `<div class="duplicate-meal"><strong>${esc(item.name)}</strong>
          <p>記録済み　${matches.map(describe).join('、')}</p><p>追加分　${describe(item)}</p></div>`).join('');
        const after = nutrientText(mealNutrition([...saved,...added]).kcal,'kcal');
        openModal(labelDate(date)+'の'+mealSlotLabel(slot)+'に追加','同じ食品が記録されています',
          `${rows}<p class="receipt-total">追加後の合計 <strong>${after}</strong></p>
          <div class="form-actions">${button('close-modal','戻って確認',{class:'button button-light'})}
          <button type="button" class="button button-primary" data-confirm-add>${added.length}品を追加する</button></div>`);
        const accepted = await new Promise(resolve => {
          $('#modal').addEventListener('close', () => resolve(false), {once:true});
          $('#modal [data-confirm-add]').onclick = () => { resolve(true); closeModal({returnFocus:false}); };
        });
        if (!accepted || state !== context().state || slot !== context().slot) return false;
      }
      return await save(items,date);
    } finally { submitting = false; }
  }
  try {
    const saved = JSON.parse(sessionStorage.getItem(draftKey));
    if (saved && withinInputWindow(saved.day)) {
      for (const slot of Object.keys(MEAL_SLOTS)) {
        const item = saved.slots?.[slot];
        if (!item || typeof item.text !== 'string' ||
            !withinInputWindow(item.date) || !Array.isArray(item.rows)) continue;
        const valid = item.rows.every(row => {
          if (!row || typeof row.base?.name !== 'string' || typeof row.base.amount !== 'string' ||
              !PORTIONS.includes(row.portions) || (row.quantity != null && !['g','ml'].includes(row.unit))) return false;
          if (Object.keys(row.manual || {}).some(key => !NUTRIENTS.some(n => n.key === key))) return false;
          const record = foodRecord(row);
          return record && NUTRIENTS.every(({key}) => record.food[key] == null ||
            (Number.isFinite(record.food[key]) && record.food[key] >= 0 && record.food[key] <= (key === 'kcal' ? 10000 : 1000)));
        });
        if (valid) drafts.set(slot, {...initialDraft(), rows:item.rows, text:item.text, date:item.date, carriedOver:saved.day !== today()});
      }
      if (hasContents(drafts.get(saved.slot))) restoredSlot = saved.slot;
    }
  } catch { /* Storage can be unavailable. In-memory drafts still work. */ }
  function persistDrafts() {
    try {
      const day = today(), slots = {};
      for (const slot of Object.keys(MEAL_SLOTS)) {
        const item = drafts.get(slot);
        if (!hasContents(item)) continue;
        slots[slot] = {text:item.text, date:item.date, rows:item.rows.map(row => ({
          ...row, base:{id:row.base.id, foodId:row.base.foodId, ...foodValues(row.base)},
        }))};
      }
      if (Object.keys(slots).length) sessionStorage.setItem(draftKey, JSON.stringify({day, slot:context().slot, slots}));
      else sessionStorage.removeItem(draftKey);
    } catch { /* Quota and privacy settings do not block editing or saving. */ }
  }
  function draft() {
    const key = context().slot;
    if (!drafts.has(key)) drafts.set(key,initialDraft());
    return drafts.get(key);
  }
  function typedRow(useCandidate = true) {
    const text = draft().text.trim(), parsed = foodSearchQuantity(text);
    if (!text || parsed.invalid) return null;
    if (useCandidate && exactServing) return {...exactServing};
    return {base:plain(parsed.name,parsed.ml != null ? parsed.ml+'ml' : parsed.grams != null ? parsed.grams+'g' : ''), portions:1, custom:true};
  }
  function rowHtml(row,i) {
    const parts = summary(row).split(' · ').map(part => '<small>'+esc(part)+'</small>').join('');
    const subtract = row.quantity == null && PORTIONS.includes(row.portions - 1) && !Object.keys(row.manual || {}).length
      ? `<button type="button" data-minus="${i}" aria-label="${esc(row.base.name)}を1食分減らす">−</button>` : '';
    return '<div class="entry-row"><button type="button" data-detail="'+i+'"><strong>'+esc(row.base.name)+'</strong><span><span class="entry-serving">'+parts+'</span>'+icon('chevron')+'</span></button>'+subtract+'<button class="entry-remove" type="button" data-remove="'+i+'" aria-label="'+esc(row.base.name)+'を今回から外す">'+icon('close')+'</button></div>';
  }
  function foodComposer(recent = '') {
    const {state,slot} = context(), current = draft(), options = foodOptions(state,slot,current.date);
    setQuery(current.text);
    const previous = previousMeal(state.meals,current.date,slot);
    const standard = slot === 'breakfast' && !state.meals.some(meal => meal.date === current.date && meal.mealSlot === slot)
      ? options.find(option => option.key === 'set-breakfast') : null;
    let repeat = '';
    const repeatKey = previous ? 'day-' + previous.date : standard?.key;
    // A second identical serving can be added to the draft without repeating its entire card.
    const saved = state.meals.filter(m => m.date === current.date && m.mealSlot === slot);
    const logged = recent && !current.rows.length && saved;
    const receipt = saved.length && !hasContents(current) && !current.catalog ? `
      <section class="meal-receipt" aria-label="${mealSlotLabel(slot)}の記録">
        <div class="receipt-total"><span>記録済み　${saved.length}品</span><strong>${nutrientText(mealNutrition(saved).kcal,'kcal')}</strong></div>
        ${saved.map(food => `<button type="button" data-action="edit-record" data-id="${esc(food.id)}" class="meal-recent-row">
          ${servingSymbol({id:food.foodId,name:food.name})}<span><strong>${esc(food.name)}</strong><small>${esc(portionLabel(food.amount,food.portions))}</small></span>
          <small>${food.kcal == null ? '' : kcalText(food.kcal*(food.portions ?? 1))}</small>${icon('edit')}<span class="sr-only">訂正</span></button>`).join('')}
        <button type="button" class="button button-primary" data-add-more>${icon('plus')}食品を追加</button>
      </section>` : '';
    const choices = mealChoices(state,slot,current.date);
    const pantry = `<div class="entry-rail pantry" role="group" aria-label="${mealSlotLabel(slot)}の候補" data-rail="quick-${slot}">${choices.map(f =>
      `<button type="button" data-result="${esc(f.id)}" aria-label="${esc(f.name+' '+f.amount)}を追加">${servingSymbol(f)}<b>${esc(f.id === 'white-rice' && f.name === 'ごはん（白米）' ? 'ごはん' : f.name)}</b></button>`).join('')}</div>`;
    const same = logged?.length === 1 && options.find(option => {
      if (option.items.length !== 1 || !option.key.startsWith('day-')) return false;
      const [{base, portions}] = option.items;
      return mealPortionKey({...base, portions}) === mealPortionKey(logged[0]);
    });
    const again = same ? '<button type="button" class="text-button entry-again" data-adjust-meal="'+esc(same.key)+'">'+icon('plus')+'同じものをもう1品追加</button>' : '';
    const cards = options.filter(option => option !== same && (current.rows.length || option.key !== repeatKey))
      .map(option => ({...option, detail:option.items.length === 1 ? summary(option.items[0]) : option.items.length+'品', chosen:current.rows.some(row => row.source === option.key)}));
    if (previous || standard) {
      const name = previous ? labelDate(previous.date)+'の'+mealSlotLabel(slot) : standard.name;
      const foods = previous ? previous.meals : standard.items.map(row => ({...row.base,portions:row.portions}));
      const description = foods.map(food => food.name+' '+portionLabel(food.amount,food.portions)).join('・');
      const names = foods.slice(0,3).map(food => food.name).join('・') + (foods.length > 3 ? ' ほか' : '');
      repeat = '<div id="entry-repeat"><details><summary><span>'+(previous ? '前回の'+mealSlotLabel(slot) : esc(name))+'　'+nutrientText(mealNutrition(foods).kcal,'kcal')+'</span><small>'+esc(names)+'</small></summary><p>'+esc(name)+'　'+esc(description)+'</p></details>'+
        '<div class="entry-repeat-actions"><button type="button" class="text-button" data-adjust-meal="'+esc(repeatKey)+'">＋ 選ぶ</button>'+
        (previous && current.date === today() ? button('meal-reuse','履歴',{class:'text-button'}) : '')+'</div></div>';
    }
    const dayField = dateFields ? '<div class="entry-draft-date">'+dateFields(current.date,null,'記録日')+'</div>' : '';
    const heading = `<div class="entry-top"><strong>${mealSlotLabel(slot)}${receipt ? 'の記録' : 'を記録'}</strong>${dayField}
      <button type="button" data-action="home" class="icon-button" aria-label="閉じて今日に戻る">${icon('close')}</button></div>`;
    return '<div class="entry-composer">'+heading+receipt+'<div class="entry-builder"'+(receipt ? ' hidden' : '')+'>'+
      '<div id="entry-rows">'+current.rows.map(rowHtml).join('')+'</div>'+
      '<form id="entry-search" class="food-search">'+icon('search')+'<input type="search" id="entry-query" aria-controls="entry-results" aria-label="料理名・食品名" placeholder="料理・食品を検索" autocomplete="off" maxlength="60" enterkeyhint="done" value="'+esc(current.text)+'"><button class="entry-add" type="submit" aria-label="もう一品入力するために追加">'+icon('plus')+'</button></form>'+
      '<div class="entry-helpers"><button type="button" data-entry-catalog aria-controls="entry-results" aria-expanded="'+current.catalog+'" class="text-button">食品一覧</button>'+
      '<button data-entry-details type="button" class="text-button">手入力</button></div>'+
      '<p id="entry-name-hint" class="field-help" hidden>＋とEnterは名前だけ追加。栄養も残すには候補を選んでください。</p>'+
      '<div id="entry-results"></div>'+again+repeat+pantry+
      '<div class="entry-commit"><p id="entry-pending" class="field-help" hidden></p><p id="entry-total" class="field-help" hidden></p><button type="button" id="entry-save" class="button button-primary"></button></div>'+
      (cards.length ? '<div class="entry-shelf"><div class="entry-rule"><h2>いつもの食事</h2>'+journalRule+'</div>'+rail('food-'+slot,cards,'いつもの食事')+'</div>' : '')+
      '</div></div>';
  }

  function compactRow(food, badge, measured) {
    const serving = measured?.serving ?? food;
    const detail = [serving.amount, serving.kcal == null ? '' : kcalText(serving.kcal)].filter(Boolean).join(' · ');
    const quantity = measured ? ` data-quantity="${measured.quantity}" data-unit="${measured.unit}"` : '';
    const add = '<button type="button" data-result="'+esc(food.id)+'"'+quantity+' aria-label="'+esc(food.name+' '+(measured ? serving.amount+' ' : ''))+'をほかの品と一緒に記録するため追加"><span><strong>'+esc(food.name)+'</strong><small>'+esc(badge + detail)+'</small></span><span class="entry-pick">'+icon('plus')+'<small>まとめる</small></span></button>';
    let direct = '';
    if (!draft().rows.length) {
      direct = measured
        ? button('weighed-food', serving.amount+'で確認', {id:food.id, class:'button button-primary'})
        : '<button type="button" data-save-food="'+esc(food.id)+'" class="button button-primary" aria-label="'+esc(food.name)+'を'+(draft().date === today() ? '' : labelDate(draft().date)+'に')+'記録">'+(draft().date === today() ? '記録' : labelDate(draft().date)+'に記録')+'</button>';
    }
    return '<div class="entry-match">'+add+direct+'</div>';
  }
  function search() {
    const {slot,state} = context(), d = draft(), q = d.text.trim(), parsed = foodSearchQuantity(q);
    const results = $('#entry-results'), saveButton = $('#entry-save');
    if (!results) return;
    const found = q || d.catalog ? foodSearchResults(state.foods,state.meals,q,d.extra,button,d.catalog ? d.group : '',d.catalog && !d.rows.length ? null : compactRow) : null;
    exactServing = found?.exactServing;
    const previous = $('#entry-repeat');
    if (previous) previous.hidden = !!q || !!d.rows.length || d.catalog;
    const again = $('.entry-again');
    if (again) again.hidden = !!q || !!d.rows.length || d.catalog;
    $('.pantry').hidden = !!q || d.catalog;
    saveButton.hidden = d.catalog && !d.rows.length;
    saveButton.classList.remove('entry-save-quiet');
    saveButton.disabled = !!parsed.invalid || (!q && !d.rows.length);
    const destination = (d.date === today() ? '' : labelDate(d.date)+'の') + mealSlotLabel(slot);
    const count = d.rows.length + (q ? 1 : 0);
    saveButton.textContent = d.rows.length ? destination+'に'+count+'品を記録' : q ? destination+'に名前だけで記録' : destination+'を記録';
    const total = $('#entry-total');
    const pending = $('#entry-pending');
    pending.hidden = !(d.rows.length && q && !parsed.invalid);
    if (!pending.hidden) {
      const serving = exactServing && foodRecord(exactServing).food;
      pending.textContent = serving ? `一緒に記録　${serving.name} ${serving.amount}` : `名前で追加　${parsed.name}`;
    }
    total.hidden = !d.rows.length;
    if (d.rows.length) {
      const items = d.rows.map(row => {
        const { food, portions } = foodRecord(row);
        return {...food, portions};
      });
      if (q) items.push(exactServing ? foodRecord(exactServing).food : {kcal:null});
      const { kcal } = mealNutrition(items);
      total.textContent = kcal.value === null ? 'カロリー未入力' : '合計 '+nutrientText(kcal, 'kcal');
    }
    const add = $('#entry-search button');
    $('#entry-name-hint').hidden = !q || found?.exactServing !== null;
    add.disabled = !q || !!parsed.invalid;
    add.setAttribute('aria-label', exactServing ? exactServing.base.name+'を今回の食事に追加' : q ? parsed.name+'を名前で追加' : '今回の食事に追加');
    $('[data-entry-details]').disabled = !!parsed.invalid;
    const browse = $('[data-entry-catalog]');
    browse.setAttribute('aria-expanded',String(d.catalog));
    browse.textContent = d.catalog ? '食品一覧を閉じる' : '食品一覧';
    const shelf = $('.entry-composer .entry-shelf');
    if (shelf) shelf.hidden = d.catalog || !!q;
    if (!q && !d.catalog) { results.replaceChildren(); return }
    const filters = d.catalog ? '<div class="entry-filter">'+foodFilters(state.foods,d.group,'entry-category')+'<small>'+esc(found.label)+'</small></div>' : '';
    results.innerHTML = filters+'<div id="food-results">'+found.html+'</div>';
    // When a matching food can be recorded directly, the name-only fallback steps back.
    saveButton.classList.toggle('entry-save-quiet', !d.rows.length && !!results.querySelector('[data-save-food], [data-action="weighed-food"]'));
  }
  function refreshPanel(focusInput = false) {
    persistDrafts();
    const text = draft().text;
    setQuery(text); render();
    if (focusInput) $('#entry-query')?.focus({preventScroll:true});
  }
  function focusAfterSave(date) {
    const recent = date === today() && $('.meal-recent-row');
    (recent || $('.meal-entry'))?.focus({preventScroll:true});
  }
  function pickMeal(key) {
    const {state,slot} = context(), d = draft();
    if (d.rows.some(row => row.source === key)) d.rows = d.rows.filter(row => row.source !== key);
    else {
      const option = foodOptions(state,slot,d.date).find(item => item.key === key);
      if (!option) return;
      d.rows.push(...option.items.map(row => ({...row,source:key})));
    }
    if (!d.rows.length && !d.text.trim()) d.date = today();
    refreshPanel();
    const el = $('#entry-query')?.closest('.entry-composer').querySelector('[data-pick="'+CSS.escape(key)+'"]');
    el?.focus({preventScroll:true});
  }
  function editRow(index, trigger, candidate = null) {
    const d = draft(), initial = index == null ? candidate || typedRow() || {base:plain(''), custom:true, portions:1} : d.rows[index];
    const row = {...initial, base:{...initial.base}, manual:{...initial.manual}};
    const known = !row.custom;
    const source = known && officialFoodSource(row.base);
    const attribution = source ? '<p class="field-help">基準量は商品の公式栄養表示です。<a href="'+esc(source)+'" target="_blank" rel="noopener noreferrer">公式の栄養情報</a></p>' : '';
    const nameField = known ? '' : '<label class="field">料理名<input name="name" maxlength="60" required value="'+esc(row.base.name)+'"></label>';
    const manualFields = nutritionFields(known ? row.manual : row.base);
    const options = '<details class="food-details" '+(row.keep || d.date !== today() ? 'open' : '')+'><summary>'+ (known ? '記録日' : '記録日・定番への保存') +'</summary>'+dateFields(d.date,null,'この食事の記録日')+ (known ? '' : '<label class="checkbox-field"><input type="checkbox" name="saveFood" '+(row.keep ? 'checked' : '')+'>定番の食品にも保存する</label>')+'</details>';
    const manual = known ? '<details class="food-details" '+(Object.keys(row.manual).length ? 'open' : '')+'><summary>包装の栄養表示を入力</summary><p class="field-help">今回食べた分の値を入力できます。</p>'+manualFields+'</details>' : manualFields;
    trigger.focus({preventScroll:true});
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
      if (draft() !== d) {
        form.querySelector('.form-error').textContent = '食事区分が切り替わりました。入力した区分に戻ってください。';
        return;
      }
      if (index == null) { d.rows.push(row); d.text = '' }
      else d.rows[index] = row;
      d.date = form.elements.date.value;
      row.keep = !!form.elements.saveFood?.checked;
      closeModal({returnFocus:false}); refreshPanel();
      $('#entry-rows [data-detail="'+(index ?? d.rows.length-1)+'"]')?.focus({preventScroll:true});
    };
  }

  function mount() {
    const panel = $('.entry-composer');
    if (!panel) return;
    for (const el of panel.querySelectorAll('[data-rail]')) installRail(el, pickMeal);
    for (const el of document.querySelectorAll('.meal-slots [data-id]')) {
      const item = drafts.get(el.dataset.id);
      if (hasContents(item)) {
        const badge = document.createElement('span');
        badge.className = 'slot-draft';
        badge.textContent = item.rows.length || '…';
        badge.setAttribute('aria-label','下書きあり');
        el.append(badge);
      }
    }
    const input = $('#entry-query'), d = draft();
    d.desktopLookup = false;
    input.oninput = () => {
      d.text = input.value;
      if (!hasContents(d) && d.carriedOver) {
        d.date = today(); d.carriedOver = false;
        refreshPanel(true); return;
      }
      persistDrafts();
      setQuery(d.text);
      d.extra = 0;
      search();
    };
    $('#entry-search').onsubmit = event => {
      event.preventDefault(); event.stopPropagation();
      const row = typedRow();
      if (row) { d.rows.push(row); d.text = ''; d.catalog = false; refreshPanel(true) }
    };
    panel.onchange = event => {
      if (event.target.closest('.entry-draft-date')) {
        if (event.target.reportValidity()) {
          d.date = event.target.value; d.carriedOver = false; refreshPanel();
        }
        return;
      }
      if (event.target.id !== 'entry-category') return;
      d.group = event.target.value; d.extra = 0; search();
      $('#entry-category').focus({preventScroll:true});
    };
    panel.onclick = async event => {
      const target = event.target.closest('button');
      if (!target) return;
      if (target.hasAttribute('data-add-more')) {
        panel.querySelector('.meal-receipt').remove();
        panel.querySelector('.entry-builder').hidden = false;
        panel.querySelector('.entry-top strong').textContent = mealSlotLabel(context().slot)+'に追加';
        input.scrollIntoView({block:'nearest'});
        return;
      }
      if (target.hasAttribute('data-minus')) {
        const row = d.rows[Number(target.dataset.minus)];
        if (row && PORTIONS.includes(row.portions - 1)) row.portions--;
        refreshPanel(); return;
      }
      if (target.dataset.adjustMeal) {
        pickMeal(target.dataset.adjustMeal);
        $('#entry-rows [data-detail]')?.focus();
        return;
      }
      const dateInput = panel.querySelector('.entry-draft-date input');
      const recordsFood = target.matches('#entry-save,[data-save-food],[data-action="quick-food"],[data-action="weighed-food"],[data-action="portion-food"]');
      if (recordsFood && dateInput && !dateInput.reportValidity()) {
        event.stopPropagation();
        return;
      }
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
      if (target.hasAttribute('data-entry-details')) { editRow(null, target); return }
      if (target.hasAttribute('data-detail')) { editRow(Number(target.dataset.detail), target); return }
      if (target.hasAttribute('data-remove')) {
        d.rows.splice(Number(target.dataset.remove),1);
        if (!hasContents(d) && d.carriedOver) { d.date = today(); d.carriedOver = false; }
        refreshPanel(); return;
      }
      if (d.rows.length && ['portion-food', 'weighed-food'].includes(target.dataset.action)) {
        const food = context().state.foods.find(item => item.id === target.dataset.id);
        if (!food) return;
        event.stopPropagation();
        const row = {base:food, portions:1};
        if (target.dataset.action === 'weighed-food') {
          const {grams, ml} = foodSearchQuantity(d.text);
          row.quantity = ml ?? grams;
          row.unit = ml == null ? 'g' : 'ml';
        }
        editRow(null, target, row);
        return;
      }
      if (target.hasAttribute('data-result') || target.hasAttribute('data-save-food') || target.dataset.action === 'quick-food') {
        const adding = target.hasAttribute('data-result');
        const date = d.date, originalText = d.text;
        const key = target.dataset.result || target.dataset.saveFood || target.dataset.id;
        const food = context().state.foods.find(item => item.id === key);
        if (!food) return;
        const row = {base:food, portions:1};
        let addedIndex;
        if (adding) {
          if (target.dataset.quantity) {
            row.quantity = Number(target.dataset.quantity);
            row.unit = target.dataset.unit;
          }
          addedIndex = addServing(d.rows,row);
          d.catalog = false;
        }
        else {
          event.stopPropagation();
          if (!acceptQuickFood(key) || !await submitItems([foodRecord(row)],d.date)) return;
          if (!d.rows.length && d.text === originalText) d.date = today();
        }
        const continueSearch = adding && !!d.text.trim();
        if (d.text === originalText) d.text = '';
        d.extra = 0; refreshPanel(continueSearch);
        if (adding && !continueSearch) $('#entry-rows [data-detail="'+addedIndex+'"]')?.focus({preventScroll:true});
        if (!adding && !hasContents(d)) focusAfterSave(date);
        return;
      }
      if (target.id === 'entry-save') {
        if (foodSearchQuantity(d.text).invalid) return;
        const originalText = d.text, submittedRows = [...d.rows];
        const rows = [...submittedRows], extra = typedRow(rows.length > 0);
        if (extra) rows.push(extra);
        const date = d.date;
        if (rows.length && await submitItems(rows.map(foodRecord),date)) {
          d.rows = d.rows.filter(row => !submittedRows.includes(row));
          if (d.text === originalText) d.text = '';
          if (!hasContents(d)) { d.extra = 0; d.date = today(); d.catalog = false; }
          refreshPanel();
          if (!hasContents(d)) focusAfterSave(date);
        }
      }
    };
    search();
  }
  function finishLookup(slot,text,listedFood) {
    const d = drafts.get(slot);
    if (!d || d.text !== text) return;
    d.text = ''; d.extra = 0;
    if (!d.rows.length) d.date = today();
    if (listedFood) {
      d.catalog = true;
      d.group = foodGroup(listedFood);
    }
    persistDrafts();
    if (context().slot === slot) refreshPanel();
  }
  return {
    foodComposer, mount, finishLookup, restoredSlot, persistDrafts,
    hasInput() { return hasContents(draft()); },
    needsComposer() { return hasContents(draft()) && !draft().desktopLookup; },
    draftCount() { return [...drafts.values()].filter(hasContents).length; },
    entryDate() { return draft().date; },
    updateEmptyDates() {
      for (const item of drafts.values()) {
        if (!hasContents(item)) item.date = today();
        else if (item.date !== today()) item.carriedOver = true;
      }
    },
    clearDrafts() { drafts.clear(); persistDrafts(); },
    readLookup() {
      const {text, group, extra, catalog} = draft();
      return {text, group, extra, catalog};
    },
    setLookup(lookup) {
      const item = Object.assign(draft(), lookup, {desktopLookup:true});
      if (!hasContents(item)) item.date = today();
    },
  };
}
