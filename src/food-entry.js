import { foodValues, NUTRIENTS, weighedServing } from './foods.js';
import { makeMeal } from './model.js';

export function matchingFood(foods, entry) {
  return foods.find(food => food.name === entry.name && food.amount === entry.amount &&
    NUTRIENTS.every(({ key }) => entry[key] == null || entry[key] === food[key]));
}

// 同じ時刻の登録や復元済みのIDと衝突しても、入力だけから一意に決める。
function availableId(base, used) {
  let id = base;
  for (let n = 2; used.has(id); n++) id = base + '-' + n;
  return id;
}

export function registerAndRecordFood(state, entry, measured = null) {
  const { date, createdAt, portions, mealSlot } = entry;
  const existing = matchingFood(state.foods, entry);
  const food = existing ?? {
    ...foodValues(entry), icon: 'meal',
    id: availableId('food-' + createdAt, new Set([...state.foods.map(f => f.id), ...state.meals.map(m => m.foodId)])),
  };
  const recordIds = new Set([...state.workouts, ...state.meals, ...state.weights].map(r => r.id));
  const serving = measured ? weighedServing(food, measured.value, measured.unit) : food;
  if (!serving) throw new Error('食べた量と包装の基準量を確認してください。');
  const meal = makeMeal(serving, date, measured ? 1 : portions, mealSlot, { id: availableId('meal-' + createdAt, recordIds), createdAt });
  return { ...state, foods: existing ? state.foods : [food, ...state.foods], meals: [...state.meals, meal] };
}
