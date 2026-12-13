import { exerciseById } from './exercise-catalog.js';
import { STORAGE_KEY, today, validDate, withinInputWindow } from './model.js';
import { MAX_WORKOUT_SET_ROWS, parseWorkoutWeight, WorkoutSetDraftError } from './workout-sets.js';

const copy = draft => ({
  exerciseId: draft.exerciseId,
  date: draft.date,
  memo: draft.memo,
  rows: draft.rows.map(row => ({ count: row.count, weight: row.weight })),
  ...(draft.source ? { source: { ...draft.source } } : {}),
});

function draftMap(key, storage, accepts, keyFor = draft => draft.exerciseId) {
  const entries = new Map();
  try {
    const saved = JSON.parse(storage?.getItem(key) ?? 'null');
    if (Array.isArray(saved)) {
      for (const draft of saved) if (draft && accepts(draft)) entries.set(keyFor(draft), draft);
    }
  } catch { /* A damaged or unavailable snapshot does not block entry. */ }
  let retained = false;
  function persist() {
    try {
      if (entries.size) storage?.setItem(key, JSON.stringify([...entries.values()]));
      else storage?.removeItem(key);
      retained = !!storage;
    } catch {
      retained = false;
      try { storage.removeItem(key); } catch { /* Storage unavailable. */ }
    }
  }
  return {
    get: id => entries.get(id),
    has: id => entries.has(id),
    list: () => [...entries.values()].reverse(),
    set(draft) {
      const id = keyFor(draft);
      entries.delete(id);
      entries.set(id, draft);
      persist();
    },
    remove(id) { const removed = entries.delete(id); if (removed) persist(); return removed; },
    clear() { entries.clear(); persist(); },
    retained: () => retained,
  };
}

// Preserve incomplete input as text. Only the explicit record action validates values.
export function createWorkoutSetDraftStore({ storage, state } = {}) {
  const drafts = draftMap(STORAGE_KEY + '.workout-sets.v1', storage, draft =>
    exerciseById(state, draft.exerciseId) && typeof draft.date === 'string' && typeof draft.memo === 'string' &&
    Array.isArray(draft.rows) && draft.rows.length >= 1 && draft.rows.length <= MAX_WORKOUT_SET_ROWS &&
    draft.rows.every(row => typeof row?.count === 'string' && typeof row.weight === 'string') &&
    (!draft.source || (validDate(draft.source.date) && Number.isInteger(draft.source.sets) && Number.isInteger(draft.source.recordCount))));
  return {
    put(draft, state) {
      if (!exerciseById(state, draft?.exerciseId)) throw new WorkoutSetDraftError('筋トレの種目を選び直してください。', 'exerciseId');
      if (!Array.isArray(draft.rows) || draft.rows.length < 1 || draft.rows.length > MAX_WORKOUT_SET_ROWS) throw new WorkoutSetDraftError(`下書きは1〜${MAX_WORKOUT_SET_ROWS}セットで保持してください。`, 'rows');
      const saved = copy(draft);
      drafts.set(saved);
      return copy(saved);
    },
    get(exerciseId) { const draft = drafts.get(exerciseId); return draft ? copy(draft) : null; },
    list: () => drafts.list().map(copy),
    has: drafts.has, remove: drafts.remove, clear: drafts.clear, retained: drafts.retained,
  };
}

export function createQuickSetDraftStore({ storage, state } = {}) {
  const key = (id, routineId) => JSON.stringify([id, routineId || '']);
  const drafts = draftMap(STORAGE_KEY + '.workout-single.v1', storage, draft =>
    exerciseById(state, draft.exerciseId) && validDate(draft.date) &&
    typeof draft.count === 'string' && typeof draft.weight === 'string' &&
    (!draft.routineId || typeof draft.routineId === 'string') &&
    (!draft.source || (typeof draft.source.id === 'string' && validDate(draft.source.date) &&
      Number.isInteger(draft.source.count) && (draft.source.weight === null || Number.isFinite(draft.source.weight)))),
    draft => key(draft.exerciseId, draft.routineId));
  return {
    get: (id, routineId) => drafts.get(key(id, routineId)),
    has: id => drafts.list().some(d => d.exerciseId === id),
    list: drafts.list,
    remove: (id, routineId) => drafts.remove(key(id, routineId)),
    clear: drafts.clear, set: drafts.set,
  };
}

// Both the inline save and the date confirmation use the original input and reference weight.
export function quickSetRecordValues(draft, date, now = today()) {
  if ((date !== draft.date && date !== now) || !withinInputWindow(date, now)) {
    throw new WorkoutSetDraftError('入力日か今日を選んでください。記録できるのは今日から7日前までです。', 'date');
  }
  const count = Number(draft.count), weight = parseWorkoutWeight(draft.weight, draft.source?.weight);
  if (!Number.isInteger(count) || count < 1 || count > 86400) {
    throw new WorkoutSetDraftError('回数・秒数は1〜86400の整数で入力してください。', 'count');
  }
  if (Number.isNaN(weight)) throw new WorkoutSetDraftError('重量は0〜2000kg、小数1桁までで入力してください。', 'weight');
  return { date, count, weight, sets: 1 };
}
