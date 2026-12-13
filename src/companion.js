import { exerciseById } from './exercise-catalog.js';
import { BOOKMARK_DAYS } from './training-notebook.js';
import { dayNumber, today, uniqueRecords, mealDetail, shiftDate } from './model.js';
import { personalBests } from './personal-bests.js';
import { patternInsight } from './insights.js';
import { DAY_MILESTONES } from './journey.js';
import { selectRareReaction, RARE_LINES, FEMALE_RARE_LINES, SPIRIT_LINES, FEMALE_SPIRIT_LINES } from './speech-catalog.js';
import { addedRecords } from './comparison.js';
import { workoutSetTotals } from './workout-sets.js';
import { mealSlotLabel } from './meal-diary.js';

import { isFemaleCompanion } from './body-types.js';
import { dailySpirit } from './spirit.js';
import { continuedDates, todayChecks } from './diet-summary.js';

const restLine = female => female ? '今日はひと休みだね。私ものんびり過ごすよ。' : '今日は休みか。じゃ、おれものんびりする。';
const editLine = female => female ? '記録を直しておいたよ。一緒に見返せるね。' : '記録、直しておいたぞ。これでよし。';

function spiritVoice({ level, reason }, date, female, id = `spirit.${reason}`) {
  const lines = (female ? FEMALE_SPIRIT_LINES : SPIRIT_LINES)[reason];
  return { id, line: lines[dayNumber(date) % lines.length], expression: level === 'great' ? 'proud' : 'normal', spirit: level };
}

function feedbackVoice(state, feedback, date) {
  const female = isFemaleCompanion(state.settings);
  if (feedback.kind === 'meal' || feedback.kind === 'weight') {
    const recordDate = feedback.date || date;
    return spiritVoice(dailySpirit(todayChecks(state, recordDate)), recordDate, female, feedback.id);
  }
  const voice = { id: feedback.id, entries: feedback.entries, line: feedback.line, expression: feedback.expression, insight: feedback.insight };
  if (voice.id === 'rest') voice.line = restLine(female);
  if (voice.id === 'record.edit') voice.line = editLine(female);
  if (feedback.otherEntries && feedback.femaleVoice !== female) {
    voice.entries = feedback.otherEntries;
    voice.line = voice.entries.map(entry => entry.line).join(' ');
  }
  return voice;
}

// Cache the other speaker's wording with the same earned facts and draw. Switching is a display change.
function speak(result, id, male, female, append = false) {
  const line = result.femaleVoice ? female : male;
  const otherLine = result.femaleVoice ? male : female;
  const entry = { id, line }, other = { id, line:otherLine };
  if (append) {
    result.line += ` ${line}`;
    result.entries.push(entry);
    result.otherEntries.push(other);
  } else {
    Object.assign(result, { id, line, entries:[entry], otherEntries:[other] });
  }
  return entry;
}

export function personalBestLine(best, female = false, unit = '回', day = '今日') {
  const total = `${day}の合計${unit === '秒' ? '秒数' : '回数'}`;
  if (best.weight && best.volume) return female ? `重さも${total}も自己ベストだよ。おめでとう！` : `重さも${total}も、これまでの自分を超えたな。自己ベストだ！`;
  if (best.weight) return female ? '重さの自己ベストを更新したね！' : '重さの自己ベストだ。積み重ねが記録に残ったな！';
  return female ? `${total}が自己ベストだよ。一つずつの積み重ねだね。` : `${total}が自己ベストだ。分けて残した記録も、ちゃんと足してあるぞ。`;
}

// 週2回の3〜4日間隔では、通常の回想を引き続き使う。
const RETURN_INTERVAL_DAYS = 5;
function latestWorkoutThrough(records, date) {
  let last = null;
  for (const record of records) {
    if (record.date > date) continue;
    if (!last || record.date > last.date ||
        (record.date === last.date && Date.parse(record.createdAt) >= Date.parse(last.createdAt))) last = record;
  }
  return last;
}

function workoutDetail(records, exercise) {
  const detail = record => `${record.count}${exercise.unit}${records.length === 1 || record.sets !== 1 ? ` × ${record.sets}セット` : ''}${record.weight !== null ? ` · ${record.weight}kg` : ''}`;
  if (records.length === 1) return detail(records[0]);
  const shown = records.slice(0, 3).map((record, index) => `${index + 1}: ${detail(record)}`).join(' / ');
  const remainingSets = records.slice(3).reduce((sum, record) => sum + record.sets, 0);
  return shown + (remainingSets ? ` / ほか${remainingSets}セット（履歴で確認）` : '');
}

function workoutManagerLine({ sets, count }, exercise, recordDate, date) {
  const amount = count.toLocaleString('ja-JP') + exercise.unit;
  if (recordDate !== date) return `${Number(recordDate.slice(5, 7))}/${Number(recordDate.slice(8))}の分、${sets}セットで計${amount}だね。`;
  if (sets === 1) return `最初の${amount}、記録したよ。おつかれさま！`;
  if (sets === 2) return `2セットで${amount}になったね！`;
  if (sets === 3) return `3セットで合計${amount}。おつかれさま！`;
  return `これで${sets}セット。合わせて${amount}だね。`;
}

function savedPersonalBest(beforeState, afterState, records, date) {
  const bests = personalBests(afterState, date);
  // 日単位の印は1件だけ。createdAtが同じときは最後に入力した行以外に付くこともある。
  const best = records.map(record => bests[record.id]).find(Boolean);
  if (!best) return null;
  const priorWeights = uniqueRecords(beforeState.workouts).filter(record => record.date === records[0].date && record.exerciseId === records[0].exerciseId && record.weight !== null).map(record => record.weight);
  const weight = best.weight && (!priorWeights.length || best.weightValue > Math.max(...priorWeights));
  // 低い重量を追加しただけなら、その日の既存の重量PBを新しい更新として繰り返さない。
  return weight || best.volume ? { ...best, weight } : null;
}
// 回数ではなく実施日の集合で数える。同日の追加で「続けた日」は増やさない。
export function trainingMemory(state, exerciseId, date = today()) {
  const records = uniqueRecords(state.workouts).filter(r => r.exerciseId === exerciseId && r.date <= date);
  return { days: new Set(records.map(r => r.date)).size, sameDayRecords: records.filter(r => r.date === date).length };
}

// 新規保存・編集・過去の記録を、それぞれの実施日と数値で伝える。
export function recordFeedback(beforeState, afterState, event, date = today(), { retrospective = false, random = null } = {}) {
  if (!event) return null;
  const records = addedRecords(beforeState, afterState, event);
  if (['workout', 'meal', 'weight'].includes(event.kind) && (!records || records[0].date > date)) return null;
  const result = { kind: event.kind, date: event.date || date, recordIds: records?.map(record => record.id) || [], label: '', detail: '', line: '', expression: 'normal', current: true };
  const female = isFemaleCompanion(afterState.settings);
  if (event.kind === 'weight') {
    const [record] = records;
    const month = record.date.slice(0, 7);
    const days = afterState.weights.filter(row => row.date.startsWith(month) && row.date <= record.date).length;
    const managerLine = record.date !== date ? `${Number(record.date.slice(5, 7))}/${Number(record.date.slice(8))}の体重、残せたね。`
      : days === 1 ? '今月最初の体重、記録できたね。ここから一緒に見ていこう。' : `今月は${days}日分の体重が残せたね。`;
    return { ...result, date: record.date, label: '体重を記録', detail: `${record.kg}kg`, managerLine };
  }
  if (event.kind === 'rest') return { ...result, id: 'rest', label: '休養日を記録', detail: '休養日をカレンダーに残しました。', line: restLine(female), expression: 'rest' };
  if (event.kind === 'edit') {
    const edited = { ...result, id: 'record.edit', label: '記録を変更', detail: '変更した内容を履歴に反映しました。', line: editLine(female) };
    if (event.id === undefined) return edited;
    const workout = afterState.workouts.find(record => record.id === event.id);
    if (workout) {
      const exercise = exerciseById(afterState, workout.exerciseId);
      return exercise ? { ...edited, date: workout.date, recordIds: [workout.id], personalBest: personalBests(afterState, date)[workout.id], unit: exercise.unit, label: `${exercise.name}の記録を変更`, detail: workoutDetail([workout], exercise) } : null;
    }
    const weight = afterState.weights.find(record => record.id === event.id);
    if (weight) return { ...edited, date: weight.date, recordIds: [weight.id], label: '体重の記録を変更', detail: `${weight.kg}kg` };
    const meal = afterState.meals.find(record => record.id === event.id);
    return meal ? { ...edited, date: meal.date, recordIds: [meal.id], label: `${meal.name}の記録を変更`, detail: mealDetail([meal]) } : null;
  }
  if (event.kind === 'workout') {
    const record = records.find(record => record.id === event.id);
    const ex = exerciseById(afterState, record.exerciseId);
    result.femaleVoice = female;
    result.savedWorkout = workoutSetTotals(records);
    const savedSets = result.savedWorkout.sets;
    const dayTotal = workoutSetTotals(afterState.workouts.filter(row => row.exerciseId === ex.id && row.date === record.date));
    result.managerLine = workoutManagerLine(dayTotal, ex, record.date, date);
    result.personalBest = savedPersonalBest(beforeState, afterState, records, date);
    result.unit = ex.unit;
    Object.assign(result, { date: record.date, label: `${ex.name}${records.length > 1 ? ` ${savedSets}セット` : ''}を記録`, detail: workoutDetail(records, ex), expression: 'normal' });
    const previous = uniqueRecords(beforeState.workouts).filter(r => r.date <= record.date);
    const lastDate = latestWorkoutThrough(previous, record.date)?.date;
    const returning = record.date === date && lastDate && dayNumber(date) - dayNumber(lastDate) >= RETURN_INTERVAL_DAYS;
    const memory = trainingMemory(afterState, record.exerciseId, record.date);
    const priorMemory = trainingMemory(beforeState, record.exerciseId, record.date);
    if (!retrospective && !priorMemory.sameDayRecords) {
      // A backdated entry can complete the third day of an existing set of records.
      const totalDays = record.date === date ? memory.days : trainingMemory(afterState, record.exerciseId, date).days;
      if (totalDays === 1 || totalDays === BOOKMARK_DAYS) {
        result.notebookExerciseId = ex.id;
        result.notebookBookmark = totalDays === BOOKMARK_DAYS;
      }
    }
    result.trainingDays = memory.days;
    result.recordsOnDate = memory.sameDayRecords;
    if (record.date !== date) {
      const day = `${Number(record.date.slice(5, 7))}月${Number(record.date.slice(8))}日`;
      speak(result, 'workout.past', `${day}の分だな。受け取ったぞ。`, `${day}の分だね。その日のページに残したよ。`);
    } else if (!beforeState.workouts.length) {
      speak(result, 'workout.first', `初めての${ex.name}、記録したぞ。`, `初めての${ex.name}、記録できたね。`);
    } else if (returning) {
      speak(result, 'workout.return', `また一緒にできたな。今日の${ex.name}も、ここに残しておくぞ。`, `また一緒にできたね。今日の${ex.name}も、ここに残しておくよ。`);
    } else if (priorMemory.sameDayRecords > 0) {
      const sets = `今日の${ex.name}は${dayTotal.sets}セット。`;
      speak(result, 'workout.additional',
        (records.length > 1 ? `${savedSets}セット、まとめて残したぞ。` : '') + sets,
        (records.length > 1 ? `${savedSets}セット、まとめて記録したよ。` : '') + sets);
    } else if (memory.days > 1) {
      speak(result, 'workout.continued', `${ex.name}を記録した日、これで${memory.days}日だ。`, `${ex.name}を記録した日、これで${memory.days}日だね。`);
    } else {
      speak(result, 'workout.new-exercise', `${ex.name}は初めてだな。記録したぞ。`, `${ex.name}は初めてだね。今日の欄に残したよ。`);
    }
    if (result.personalBest) {
      const best = result.personalBest, day = record.date === date ? '今日' : 'この日';
      const id = best.weight && best.volume ? 'best.both' : best.weight ? 'best.weight' : 'best.volume';
      speak(result, id, personalBestLine(best, false, ex.unit, day), personalBestLine(best, true, ex.unit, day), true);
      result.expression = 'proud';
    }
    const continued = continuedDates(afterState, date);
    const reachedMilestone = DAY_MILESTONES.includes(continued.length) && continuedDates(beforeState, date).length < continued.length;
    const important = !previous.length || record.date !== date || result.personalBest || returning || reachedMilestone || (memory.days > priorMemory.days && memory.days % 5 === 0);
    const paused = afterState.restPeriods.some(period => period.start <= date && period.end === null);
    result.canNotice = !important && !paused && !afterState.restDays.includes(date);
    if (!retrospective && result.canNotice) {
      const notice = patternInsight(beforeState, afterState, record, date);
      result.insight = notice;
      if (notice) speak(result, notice.id, female ? notice.otherLine : notice.line, female ? notice.line : notice.otherLine);
    }
    // 初回入力だけで1日の機会を確定。自己ベストや入力の分割数で抽選回数を変えない。
    if (!retrospective && typeof random === 'function' && record.date === date && !beforeState.workouts.some(r => r.date === date) && !afterState.collection?.rareDays?.some(r => r.date === date)) {
      const eligible = previous.length > 0 && !(lastDate && dayNumber(date) - dayNumber(lastDate) >= 7) && !paused && !afterState.restDays.includes(date);
      const rare = eligible ? selectRareReaction(random, afterState.collection?.heard) : null;
      result.rareDraw = { date, id: rare?.id || null };
    }
    // 画面外で当たった返事を次の入力で失わない。初めて実際に読むまで同じ返事を添える。
    const pending = record.date === date ? afterState.collection?.rareDays?.find(r => r.date === date && r.id && !afterState.collection.heard.some(h => h.id === r.id)) : null;
    const rareId = result.rareDraw?.id || pending?.id;
    if (rareId) {
      const index = Number(rareId.split('.')[1]) - 1;
      result.rare = speak(result, rareId, RARE_LINES[index], FEMALE_RARE_LINES[index], true);
    }
    return result;
  }
  if (event.kind === 'meal') {
    result.date = records[0].date;
    result.label = `${event.name || (records.length === 1 ? records[0].name : `食事${records.length}件`)}を記録`;
    result.detail = mealDetail(records);
    const previouslyLogged = beforeState.meals.some(r => r.date === result.date);
    const day = result.date === date ? '今日' : `${Number(result.date.slice(5, 7))}月${Number(result.date.slice(8))}日`;
    const slot = records.every(row => row.mealSlot === records[0].mealSlot) ? records[0].mealSlot : null;
    const mealName = slot ? mealSlotLabel(slot) : '食事';
    const logged = afterState.meals.filter(row => row.date === result.date && (!slot || row.mealSlot === slot)).length;
    result.managerLine = result.date !== date ? `${day}の${mealName}、${records.length}品記録したよ。`
      : logged === 1 ? `${mealName}の1品目、記録できたね。あとで食卓を振り返れるよ。` : `${mealName}はこれで${logged}品。一緒に見返せるね。`;
    if (previouslyLogged) result.line = female ? '食事の足あとが、もうひとつ増えたね。' : '食事の足あと、もうひとつ残したぞ。';
    else result.line = female ? '食事の記録、受け取ったよ。' : '食事の足あとを残したぞ。';
    result.id = previouslyLogged ? 'meal.additional' : 'meal.first';
    return result;
  }
  return null;
}

// 再読み込み時も最近の記録を表示。差分は現在の記録から再計算し、保存値に依存しない。
export function recentFeedback(state, date = today()) {
  // 同じミリ秒に複数セットを保存した場合は、配列の後ろに追加した行を直近1件とする。
  const recent = [...state.workouts.map(r => ({ record: r, kind: 'workout' })), ...state.meals.map(r => ({ record: r, kind: 'meal' }))]
    .reverse().sort((a, b) => Date.parse(b.record.createdAt) - Date.parse(a.record.createdAt))[0];
  if (!recent) return null;
  const key = recent.kind === 'workout' ? 'workouts' : 'meals';
  const before = { ...state, [key]: state[key].filter(r => r.id !== recent.record.id) };
  const result = recordFeedback(before, state, { kind: recent.kind, id: recent.record.id, ids: [recent.record.id] }, date, { retrospective: true });
  return result ? { ...result, current: false } : null;
}

export function returningExercise(state, date) {
  const last = latestWorkoutThrough(state.workouts, date);
  if (!last || dayNumber(date) - dayNumber(last.date) < RETURN_INTERVAL_DAYS) return null;
  return exerciseById(state, last.exerciseId);
}

export function companionVoice(state, summary, feedback, date = today(), arrival = null) {
  const female = isFemaleCompanion(state.settings);
  if (feedback?.current && ['workout', 'meal', 'weight'].includes(feedback.kind) && arrival) {
    const entries = [{ id:'milestone.14', line:arrival }];
    if (feedback.rare) {
      const rare = feedback.otherEntries && feedback.femaleVoice !== female ? feedback.otherEntries.find(entry => entry.id === feedback.rare.id) : feedback.rare;
      entries.push(rare);
    }
    return { id:'milestone.14', line:entries.map(entry => entry.line).join(' '), entries, expression:'proud' };
  }
  if (feedback?.current) return feedbackVoice(state, feedback, date);
  if (summary.paused || state.restDays.includes(date)) return { id: 'rest', line: restLine(female), expression: 'rest' };
  if (feedback?.date === date) return feedbackVoice(state, feedback, date);
  const exercise = returningExercise(state, date);
  if (exercise) {
    // 食事・体重は続いていて筋トレだけ空いた人に「おかえり」とは言わない（ダイエットが主役）。
    const recent = continuedDates(state, date, shiftDate(date, -2)).length > 0;
    if (recent) return { id:'home.workout-waiting', line:female ? `記録、続いているね。${exercise.name}のページも開いてあるよ。気が向いたときにね。` : `記録、ちゃんと続いてるな。${exercise.name}のページも開いて待ってるぞ。気が向いたらでいい。`, expression:'normal', returnExerciseId:exercise.id };
    const line = female ? `おかえり。${exercise.name}のページ、開いておいたよ。` : `おかえり。${exercise.name}のページ、開いて待ってたぞ。`;
    return { id:'home.return', line, expression:'normal', returnExerciseId:exercise.id };
  }
  const spirit = dailySpirit(todayChecks(state, date));
  if (spirit.reason !== 'none') return spiritVoice(spirit, date, female);
  if (summary.workoutDays) {
    return { id: 'home.summary', line: female ? `一緒に鍛えた日が${summary.workoutDays}日になったね。` : `筋トレを記録した日が${summary.workoutDays}日になったぞ。`, expression: 'normal' };
  }
  if (state.weights.length || state.meals.length || state.restDays.length) return spiritVoice(spirit, date, female);
  return { id: 'home.hello', line: female ? '今日からよろしくね。残したいものを、ひとつ選んでね。' : '今日からよろしくな。ひとつずつ、今日の記録を残していこうぜ。', expression: 'normal' };
}
