import { workoutDaysByExercise } from './personal-bests.js';
import { lastWorkout } from './model.js';
import { EXERCISE_GROUPS, exerciseGroup, exercisesFor } from './exercise-catalog.js';
import { EXERCISES, PARTS } from './rules.js';

const partReadings = {
  chest: 'むね 胸筋 大胸筋 だいきょうきん', back: 'せなか 背筋', shoulders: 'かた', arms: 'うで',
  abs: 'おなか 腹筋 ふっきん', glutes: 'おしり 臀部 殿部', thighs: 'ふともも 脚 足 あし', calves: 'ふくらはぎ 脚 足 あし',
};

// ゲームの「腕」「太もも」には複数の筋群が含まれる。細かい名称は対応する動作だけに付ける。
const muscleTerms = [
  { terms:'三角筋 さんかくきん', ids:['lateral','rear-raise','dumbbell-shoulder-press','machine-shoulder-press','barbell-overhead-press','front-raise','pike-pushup','machine-reverse-fly','arnold-press','cable-lateral-raise','band-shoulder-press'] },
  { terms:'上腕二頭筋 じょうわんにとうきん 力こぶ', ids:['curl','barbell-curl','hammer-curl','cable-curl','band-curl','incline-dumbbell-curl','preacher-curl'] },
  { terms:'上腕三頭筋 じょうわんさんとうきん 二の腕 にのうで', ids:['dips','weighted-dips','triceps-pushdown','french-press','triceps-kickback','close-grip-bench-press'] },
  { terms:'広背筋 こうはいきん', ids:['pullup','weighted-pullup','lat-pulldown','row','bent-over-row','seated-row','inverted-row','band-row','straight-arm-pulldown','dumbbell-pullover','band-lat-pulldown','chest-supported-machine-row'] },
  { terms:'ハムストリングス ハムストリング もも裏 太もも裏 裏もも', ids:['leg-curl','romanian-deadlift','deadlift','kettlebell-swing','dumbbell-deadlift','dumbbell-romanian-deadlift','band-leg-curl'] },
  { terms:'大腿四頭筋 だいたいしとうきん もも前 前もも', ids:['squat','chair-squat','wall-sit','front-squat','barbell-squat','goblet-squat','leg-extension','leg-press','hack-squat','smith-squat','dumbbell-squat','weighted-bulgarian-squat','weighted-step-up','band-squat'] },
  { terms:'腹斜筋 ふくしゃきん 脇腹 わき腹', ids:['side-plank','bicycle-crunch','rotary-torso','band-pallof-press','russian-twist','cable-woodchop'] },
];

function searchable(text) {
  return text.normalize('NFKC').toLowerCase().replace(/[・‐‑-]/g, ' ').replace(/[ァ-ヶ]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60)).replaceAll('うぇいと','うえいと').trim().replace(/\s+/g, ' ');
}

const lowerBodyParts = new Set(['glutes', 'thighs', 'calves']);
const upperBodyParts = new Set(['chest', 'back', 'shoulders', 'arms']);
const partTerms = new Map(PARTS.map(part => [part.id, `${part.name} ${partReadings[part.id] || ''}`]));
function indexEntry(exercise) {
  const parts = [...exercise.primary, ...exercise.secondary];
  const group = EXERCISE_GROUPS.find(group => group.id === exerciseGroup(exercise));
  const category = group.id === 'machine' ? 'マシン' : group.name;
  const equipment = exercise.custom ? category : exercise.equipment;
  const equipmentFree = !exercise.custom && ['自重', '自重 マット', '自重 壁'].includes(equipment);
  const muscles = exercise.custom ? [] : muscleTerms.filter(term => term.ids.includes(exercise.id)).map(term => term.terms);
  const name = searchable(exercise.name);
  const aliases = (exercise.aliases || '').split(/\s+/).filter(Boolean).map(searchable);
  if (!exercise.custom) aliases.push(searchable(exercise.id));
  const names = [name, ...aliases].join(' ');
  const gear = [category, equipment, equipmentFree ? '器具なし 器具不要 道具なし' : '', group.id === 'band' ? 'ゴムバンド レジスタンスバンド' : ''];
  if (equipment?.includes('ダンベル')) gear.push('dumbbell DB');
  if (equipment?.includes('バーベル')) gear.push('barbell');
  const regions = [];
  if (exercise.primary.some(id => lowerBodyParts.has(id))) regions.push('下半身');
  if (exercise.primary.some(id => upperBodyParts.has(id))) regions.push('上半身');
  const main = searchable([names, ...gear, ...muscles, ...regions, ...exercise.primary.map(id => partTerms.get(id))].join(' '));
  const text = [main, ...exercise.secondary.map(id => searchable(partTerms.get(id)))].join(' ');
  return { exercise, parts, name, aliases, names, main, text };
}
const builtins = EXERCISES.map(indexEntry);

export function findExercises(query, part = '', state) {
  const index = state?.customExercises?.length ? [...builtins, ...exercisesFor(state).filter(ex => ex.custom).map(indexEntry)] : builtins;
  const phrase = searchable(query);
  const words = phrase.split(/\s+/);
  const matches = index.filter(entry => (!part || entry.parts.includes(part)) && words.every(word => entry.text.includes(word)));
  if (!phrase) return matches.map(entry => entry.exercise);
  // Preserve catalog order within a match type. A lift matching only by a secondary muscle comes last.
  const ranked = [[], [], [], [], [], []];
  for (const entry of matches) {
    let rank = 5;
    if (entry.name === phrase) rank = 0;
    else if (entry.aliases.includes(phrase)) rank = 1;
    else if (words.every(word => entry.name.includes(word))) rank = 2;
    else if (words.every(word => entry.names.includes(word))) rank = 3;
    else if (words.every(word => entry.main.includes(word))) rank = 4;
    ranked[rank].push(entry.exercise);
  }
  // A newly introduced standard name can match an older custom name. Keep the familiar log first.
  if (ranked[0].length > 1 && state?.workouts?.length) {
    const recent = ranked[0].map(ex => ({ ex, last: lastWorkout(state, ex.id) }));
    recent.sort((a, b) => (b.last?.date || '').localeCompare(a.last?.date || '')
      || (Date.parse(b.last?.createdAt) || 0) - (Date.parse(a.last?.createdAt) || 0));
    ranked[0] = recent.map(row => row.ex);
  }
  return ranked.flat();
}

// 同名の自作種目がある場合は選択を本人に委ねる。
export function exactExercise(matches, query) {
  const word = searchable(query);
  if (!word) return null;
  const exact = matches.filter(ex => searchable(ex.name) === word);
  if (exact.length) return exact.length === 1 ? exact[0] : null;
  // Short internal IDs such as "row" and "curl" also describe whole families of lifts.
  const aliasMatches = matches.filter(ex => (!ex.custom && word.includes(' ') && searchable(ex.id) === word)
    || ex.aliases?.split(/\s+/).some(alias => searchable(alias) === word));
  return aliasMatches.length === 1 ? aliasMatches[0] : null;
}

export function recentExerciseDays(state, date) {
  return workoutDaysByExercise(state, date).sort((a, b) =>
    b.date.localeCompare(a.date) || Date.parse(b.lastCreatedAt) - Date.parse(a.lastCreatedAt) || b.lastId.localeCompare(a.lastId));
}

export function recentExerciseIds(state, limit = 5) {
  const ids = new Set(recentExerciseDays(state).map(day => day.exerciseId));
  return [...ids].slice(0, Math.max(0, limit));
}
