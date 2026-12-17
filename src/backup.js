import { SCHEMA_VERSION, today, validateState } from './model.js';
import { FOODS } from './foods.js';
// UTF-8 file bytes (including pretty-printing) are not localStorage capacity.
// Accept the same schema as saved records; commit decides whether the target
// browser can atomically store the validated state without replacing it on failure.
export async function readBackupFile(file, currentDate = today()) {
  const bytes = await file.arrayBuffer();
  let text;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new Error('文字コードを読み取れません。UTF-8のJSONバックアップを選んでください。');
  }
  return validateState(JSON.parse(text), currentDate);
}

export function serializeBackup(state) {
  return JSON.stringify({ ...state, schemaVersion: SCHEMA_VERSION }, null, 2);
}

function compareRows(name, before, after, key = row => row.id) {
  const pending = new Map(before.map(row => [key(row), row]));
  let added = 0, changed = 0;
  for (const row of after) {
    const id = key(row);
    if (!pending.has(id)) added++;
    else if (JSON.stringify(row) !== JSON.stringify(pending.get(id))) changed++;
    pending.delete(id);
  }
  return { name, before: before.length, after: after.length, added, removed: pending.size, changed };
}

function latest(state) {
  let date = '', weight = null;
  for (const list of [state.weights, state.meals, state.workouts]) {
    for (const row of list) if (row.date > date) date = row.date;
  }
  for (const row of state.weights) if (!weight || row.date > weight.date) weight = row;
  return { date, weight };
}

export function backupDifferences(current, imported) {
  const builtIn = new Set(FOODS.map(food => food.id));
  const foods = (state, builtin) => state.foods.filter(food => builtIn.has(food.id) === builtin);
  const rows = [
    compareRows('体重', current.weights, imported.weights, row => row.date),
    compareRows('食事', current.meals, imported.meals),
    compareRows('筋トレ', current.workouts, imported.workouts),
    compareRows('休養日', current.restDays, imported.restDays, date => date),
    compareRows('休養期間', current.restPeriods, imported.restPeriods, row => row.start),
    compareRows('自作食品', foods(current, false), foods(imported, false)),
    compareRows('食事セット', current.mealSets, imported.mealSets),
    compareRows('自作種目', current.customExercises, imported.customExercises),
    compareRows('ルーティン', current.settings.workoutRoutines, imported.settings.workoutRoutines),
  ];
  const catalog = compareRows('標準食品', foods(current, true), foods(imported, true));
  if (catalog.added || catalog.removed || catalog.changed) rows.push(catalog);
  const profileChanged = JSON.stringify(current.settings.profile) !== JSON.stringify(imported.settings.profile);
  return { rows, current: latest(current), imported: latest(imported), profileChanged };
}
