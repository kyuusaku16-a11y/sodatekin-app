import { id } from './model.js';

// The input is one day's records, newest first. Keep each exercise where its latest entry appeared.
export function groupTodayRecords(records) {
  const groups = [], exercises = new Map();
  for (const record of records) {
    if (record.kind !== 'workout') {
      groups.push([record]);
      continue;
    }
    let group = exercises.get(record.exerciseId);
    if (!group) {
      group = [];
      groups.push(group);
      exercises.set(record.exerciseId, group);
    }
    group.push(record);
  }
  return groups;
}

export function reviseWorkoutSet(state, recordId, offset, count, weight) {
  const index = state.workouts.findIndex(row => row.id === recordId);
  const record = state.workouts[index];
  if (!record || !Number.isInteger(offset) || offset < 0 || offset >= record.sets) throw new Error('変更するセットを選び直してください。');
  if (count === record.count && weight === record.weight) return state;

  // Older entries can represent several equal sets. Keep the original ID on the edited set.
  const changed = { ...record, count, weight, sets:1 };
  const adjacent = sets => ({ ...record, id:id(), sets, memo:'' });
  const parts = [];
  if (offset) parts.push(adjacent(offset));
  parts.push(changed);
  if (offset + 1 < record.sets) parts.push(adjacent(record.sets - offset - 1));
  const workouts = state.workouts.slice();
  workouts.splice(index, 1, ...parts);
  let legacy = state.legacyLevelRecords;
  if (legacy?.workoutIds.includes(recordId) && parts.length > 1) {
    legacy = { ...legacy, workoutIds:[...legacy.workoutIds, ...parts.filter(row => row !== changed).map(row => row.id)] };
  }
  return { ...state, workouts, legacyLevelRecords:legacy };
}
