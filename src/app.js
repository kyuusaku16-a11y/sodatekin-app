import { mountMealDock } from './meal-dock.js';
import { createMealEntry } from './meal-entry.js';
import { dailyPraise, dailyPraiseLine, earnedDayBadges } from './day-badges.js';
import { menuPage as menuView } from './menu-view.js';
import { openDayShare } from './day-share.js';
import { dayAwardContent, dayBadgeShelf, dayRecordWords } from './day-badges-view.js';
import { routineOverview, routineSession, routineEditor, bindRoutineExerciseSearch, syncScheduleFields, updateRoutineOrder } from './workout-routines-view.js';
import { effectiveTarget } from './calorie-target.js';
import { caloriePreview, calorieSetupFields, profileDraft, profileField } from './calorie-view.js';
import { homeLogo, pageTitle, journalHeading, journalRule, journalArc, journalTime, sakuraHomeLine, sakuraMessage, recordGlyph, calorieCard, homeMetrics, emptyTodayMessage } from './home-view.js';
import { continuedDates, todayChecks, weightTrend } from './diet-summary.js';
import { latestWeight, parseWeightText, upsertWeight, removeWeight, goalNote } from './weights.js';
import { createWeightDrafts, startWeightEntry, refreshWeightEntry, refreshWeightStatus, weightChangeNote, renderWeightReview } from './weight-entry-view.js';
import { weightChartSVG } from './weight-chart.js';
import { xpSummaryLabel } from './xp-label.js';
import { exactExercise, findExercises, recentExerciseIds, recentExerciseDays as sortedExerciseDays } from './exercise-search.js';
import { notebookPages } from './training-notebook.js';
import { notebookOnBench, notebookContent } from './training-notebook-view.js';
import { EXERCISE_GROUPS, countStep, exerciseById, exerciseDisplayName, exerciseGroup, exercisesFor, validateCustomExercises } from './exercise-catalog.js';
import { RULES, PARTS } from './rules.js';
import { STORAGE_KEY, today, shiftDate, derive, emptyState, validateState, clone, id, makeWorkout, lastWorkout, makeMeal, mealDetail, withinInputWindow } from './model.js';
import { BREAKFAST, foodWithKcalOverride, mealNutrition, nutrientText, portionLabel, servingGrams, servingMillilitres, weighedServing } from './foods.js';
import { MEAL_SLOTS, mealSlotLabel, suggestedMealSlot, reusableMeals, previousMeal } from './meal-diary.js';
import { mountMealPhoto } from './meal-photo-view.js';
import { findIngredients } from './ingredients.js';
import { mountIngredientMeal, mountIngredientPicker } from './ingredient-picker.js';
import { matchingFood, registerAndRecordFood } from './food-entry.js';
import { officialFoodSource } from './food-products.js';
import { foodSearchQuantity } from './food-search.js';
import { FOOD_PAGE_SIZE, mealDeleteNote, foodRecipeView, updateRecipePortion, singlePortionField, mountEditablePortion, mountMeasuredPortion, foodGroup, foodFilters, findFoodCandidates, foodSearchResults, dailyNutrition, loggedServingText, nutritionGrid, nutritionFields, foodFormValues, foodSetRows, portionField, portionPreview, mealEntryCard, mealSlotField, mountMealReuse } from './food-view.js';
import { characterSVG, datedScaleIcon, icon, paintCharacters, recordMark } from './character.js';
import { partShape, clampShape, SHAPE_ANCHORS, SHAPE_NAMES } from './character-mesh.js';
import { recordFeedback, recentFeedback, returningExercise } from './companion.js';
import { journeyOf, weekOf, newestHistoryFirst } from './journey.js';
import { continuityReview, continuityText } from './continuity.js';
import { badgeCollection, journeyPage, exerciseHistoryContent, dayHistoryScrollOffset, calendarDayLabel, calendarTrainingDetails, historySearchText } from './journey-view.js';
import { createRestTimer } from './timer-view.js';
import { offlineState, watchOffline, enableOffline, installApp, updateOffline, checkOfflineUpdate } from './offline.js';
import { APP_VERSION } from './version.js';
import { albumProgress, albumURL } from './album.js';
import { dailySpirit } from './spirit.js';
import { settingsOnlyChange, undoRecordWithSettings } from './record-context.js';
import { lockedWrite } from './record-write-lock.js';
import { captureComparison } from './comparison.js';
import { PROFILE_FIELDS, emptyProfile, profileFromForm } from './profile.js';
import { personalBests, personalBestLabel } from './personal-bests.js';
import { mergeCollections } from './collection.js';
import { growthForecast, workoutGrowth } from './forecast.js';
import { growthContent, growthFigureView, growthPreviewView, growthSummaryText } from './workout-growth-view.js';
import { readStories } from './story.js';
import { sceneFor } from './journey-scene.js';
import { partnerNameOf } from './body-types.js';
import { backgroundAvailable, preferredBackgroundId } from './cosmetics.js';
import { earnedBadges } from './badges.js';
import { BACKGROUNDS, newlyAvailableBackground, selectedBackground, backgroundOptions, journeySceneMarkup } from './journey-scene-view.js';
import { storyContent } from './story-view.js';
import { bodyTypeOptions, bodyStageOptions, bodyTypePreview, stageDividerLabel, studioPoseOptions, poseGrowthStages, poseGrowthFigure } from './body-type-view.js';
import { galleryPose, homeFacing, homePoseKeys, studioPoseOf } from './studio-poses.js';
import { growthFocus } from './growth-focus.js';
import { recordCelebration } from './record-celebration.js';
import { createCelebrationPlayer } from './record-celebration-view.js';
import { weeklyDigest } from './weekly-digest.js';
import { weeklyDigestView } from './weekly-digest-view.js';
import { partProgressView } from './part-progress-view.js';
import { workoutSetTotals, createWorkoutSetDraft, addWorkoutSetRow, removeWorkoutSetRow, makeWorkoutSetRecords, parseWorkoutWeight, previousDaySet, previousWorkoutSetSummary, createPreviousWorkoutSetDraft } from './workout-sets.js';
import { groupTodayRecords, reviseWorkoutSet } from './today-log.js';
import { workoutSetsView, readWorkoutSetDraft, focusWorkoutSetField, previousWorkoutSetsEntry } from './workout-sets-view.js';
import { createQuickSetDraftStore, createWorkoutSetDraftStore, quickSetRecordValues } from './workout-set-drafts.js';
import { needsPersistence, requestPersistence, shouldSuggestInstall, shouldRemindBackup, isIOSSafari, dataSafetyAfterRestore } from './data-safety.js';
import { readBackupFile, serializeBackup } from './backup.js';
import { studioReactionBack, studioVisibleParts } from './studio-character.js';
import { dateInputLimits, refreshDateInputs, refreshWorkoutSetDateLabels } from './date-inputs.js';

let restTimer, modalOrigin = null;
const $ = selector => document.querySelector(selector);
const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = value => new Intl.NumberFormat('ja-JP', { maximumFractionDigits: 1 }).format(value);
const partName = id => PARTS.find(p => p.id === id)?.name || '';
const exById = id => exerciseById(state, id);
const shortDate = date => `${Number(date.slice(5, 7))}/${Number(date.slice(8, 10))}`;
const labelDate = date => date === today() ? '今日' : date === shiftDate(today(), -1) ? '昨日' : shortDate(date);
let state = emptyState(), sourceRaw = null, storageError = '';
try { sourceRaw = localStorage.getItem(STORAGE_KEY); if (sourceRaw) state = validateState(JSON.parse(sourceRaw)); }
catch { storageError = '保存データを読み込めませんでした。元のデータを保護しています。メニューの「バックアップとオフライン」から書き出し・復元してください。'; }
const tabs = ['home', 'food', 'workout', 'journey', 'menu'];
let tab = tabs.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home', activeParts = [], undoState = null, toastTimer, animationTimer, pendingConfirm;
let homeBackOverride = null;
function homeBack() {
  return homeBackOverride ?? homeFacing(state.settings);
}
function homeFacingChanged(a, b) {
  const { backKey } = homePoseKeys(b.bodyType);
  return a.bodyType !== b.bodyType || a[backKey] !== b[backKey];
}
let bestCache = null;
function currentBests() {
  if (bestCache?.state !== state || bestCache.date !== today()) bestCache = { state, date: today(), values: personalBests(state) };
  return bestCache.values;
}
function bestBadge(best, unit) { return best ? `<span class="personal-best">${icon('star')}${personalBestLabel(best, unit)}</span>` : ''; }
let feedback = null, feedbackCache = null, feedbackState = null, feedbackDate = null;
const quickTaps = new Map();
function repeatedQuickTap(action, itemId) {
  const key = `${action}:${itemId}:${tab === 'food' ? selectedMealSlot : ''}`, now = performance.now();
  if (now - (quickTaps.get(key) ?? -Infinity) < 650) return true;
  quickTaps.set(key, now);
  return false;
}
let summaryState = state, summaryDate = today(), summary = derive(state, summaryDate);
function currentSummary(date = today()) {
  if (summaryState !== state || summaryDate !== date) {
    summary = derive(state, date);
    summaryState = state;
    summaryDate = date;
  }
  return summary;
}
let previewStages = null, previewBack = false, bodyTypeBack = false, bodyStageSplit = null;
let lastDate = today();
let comparisonBack = false, memoryLimit = 12, journeyCache = null;
let receiptExpanded = false, recordComparison = null, compareBefore = false, recordUndoState = null, undoWasSettings = false;
let digestCache = null, digestOffset = 0, digestBack = false;
const mobileLayout = matchMedia('(max-width: 760px)');
let homeDetailsOpen = !mobileLayout.matches, homeTodayExpanded = false;
let recordReaction = null;
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const reducedMotion = () => state.settings.reducedMotion || motionPreference.matches;
document.documentElement.classList.toggle('page-hidden', document.hidden);
const celebrationPlayer = createCelebrationPlayer({ onFinish: () => {
  recordReaction = null; activeParts = [];
  if (tab === 'home') render();
} });
function stopRecordCelebration(redraw = false) {
  const wasPlaying = !!recordReaction;
  celebrationPlayer.cancel(); recordReaction = null;
  if (wasPlaying) { activeParts = []; if (redraw && tab === 'home') render(); }
}
let draftStorage;
try { draftStorage = window.sessionStorage; } catch { /* In-memory input remains available. */ }
const weightDrafts = createWeightDrafts(draftStorage);
const workoutDrafts = createWorkoutSetDraftStore({ storage:draftStorage, state });
const quickSetDrafts = createQuickSetDraftStore({ storage:draftStorage, state });
let timerDraftExercise = null;
let chosenWorkoutView = '', selectedRoutineId = '', routineDate = '';
function currentWorkoutView() {
  if (chosenWorkoutView) return chosenWorkoutView;
  if (state.settings.workoutRoutines.length) return 'routines';
  return state.settings.favorites.length ? 'favorites' : 'catalog';
}
const routineById = id => state.settings.workoutRoutines.find(row => row.id === id);
let exercisePart = '', exerciseQuery = '', selectedExercise = '', historyLimit = 30;
let flippedGrowthExercise = '';
const openExerciseGroups = new Set();
let customOnly = false;
let foodQuery = '', foodCategory = '', extraFoodRows = 0, foodBrowseOpen = false, disposeMealPhoto = null;
let selectedMealSlot = suggestedMealSlot();
const setDraftFoods = new WeakMap();
let activePartDetail = null, partHistoryLimit = 30;
let calendarHistoryDay = null;
let calendarHistoryView = 'all';
let restoringQuickFocus = false;
let historyFilters = { query: '', kind: '', from: '', to: '' };
const historyTextByRow = new WeakMap();
function matchesHistoryWords(row, words) {
  if (!words.length) return true;
  let text = historyTextByRow.get(row);
  if (text === undefined) {
    text = historySearchText(row, row.kind === 'workout' ? exById(row.exerciseId) : null).normalize('NFKC').toLowerCase();
    historyTextByRow.set(row, text);
  }
  return words.every(word => text.includes(word));
}
function currentJourney() {
  const date = today();
  if (journeyCache?.state !== state || journeyCache.date !== date) journeyCache = { state, date, journey: journeyOf(state, date, summary), week: weekOf(state, date) };
  return journeyCache;
}
function recentExerciseDays() {
  const cache = currentJourney();
  return cache.exerciseDays ||= sortedExerciseDays(state, cache.date);
}
function currentNotebook() {
  const cache = currentJourney();
  return cache.notebook ||= summary.workoutDays > 0 ? notebookPages(recentExerciseDays(), state) : [];
}
function notebookModal(id) {
  const pages = currentNotebook(), page = pages.find(p => p.exercise.id === id) || pages[0];
  if (page) openModal('ふたりの練習ノート', '', notebookContent(pages, page));
}
function exerciseHistoryModal(id) {
  openModal('種目別の記録', '', exerciseHistoryContent(recentExerciseDays(), id, state));
}

function currentDigest(offset = 0) {
  const date = today();
  if (digestCache?.state !== state || digestCache.date !== date) digestCache = { state, date, weeks: new Map() };
  if (!digestCache.weeks.has(offset)) digestCache.weeks.set(offset, weeklyDigest(state, { weekOffset: offset, today: date }));
  return digestCache.weeks.get(offset);
}
function clearComparison() { receiptExpanded = false; stopRecordCelebration(); recordComparison = null; compareBefore = false; recordUndoState = null; }

function captureWorkoutDraft() {
  const form = $('#workout-sets-form');
  if (!form || !$('#modal').open || form.dataset.draftCleared || !exById(form.dataset.exercise)) return false;
  workoutDrafts.put(readWorkoutSetDraft(form), state);
  return true;
}
function workoutDraftEntries() {
  const view = currentWorkoutView();
  const activeFavorite = state.settings.favorites.includes(currentSetExercise) ? currentSetExercise : state.settings.favorites[0];
  const visible = view === 'routines' ? routineById(selectedRoutineId)?.exerciseIds || []
    : [view === 'catalog' ? selectedExercise : activeFavorite];
  const singles = quickSetDrafts.list().filter(d => {
    const visibleRoutine = view === 'routines' ? selectedRoutineId : view === 'catalog' && detachedQuickDraft?.exerciseId === d.exerciseId ? detachedQuickDraft.routineId : '';
    return !(visible.includes(d.exerciseId) && (d.routineId || '') === (visibleRoutine || '')) &&
      (d.routineId || !workoutDrafts.has(d.exerciseId));
  });
  const entries = [...workoutDrafts.list(), ...singles].filter(d => exById(d.exerciseId)).map(d => {
    const count = d.rows?.length || 1;
    const routine = d.routineId ? (routineById(d.routineId)?.name || '以前のルーティン') + ' · ' : '';
    return `<button type="button" class="button button-light" data-action="${d.rows ? 'workout-resume' : 'quick-set-resume'}" data-id="${esc(d.exerciseId)}"${d.routineId ? ` data-routine-id="${esc(d.routineId)}"` : ''}>${esc(exerciseDisplayName(exById(d.exerciseId)))} <span>${esc(routine)}${!d.rows && d.date !== today() ? shortDate(d.date) + '入力 · ' : ''}${count}セットの下書き →</span></button>`;
  });
  return entries.length ? `<section class="workout-drafts" aria-label="入力途中の筋トレ"><p>入力の続き <small>未記録</small></p><div>${entries.join('')}</div></section>` : '';
}
function openPreviousWorkout(exerciseId) {
  try { workoutSetsModal(workoutDrafts.get(exerciseId) || createPreviousWorkoutSetDraft(state, exerciseId)); }
  catch (error) { if ($('#modal form')) formError($('#modal form'), error.message); else toast(error.message); }
}

function button(action, label, options = {}) {
  return `<button type="button" data-action="${action}" ${options.id ? `data-id="${esc(options.id)}"` : ''} class="${options.class || 'button'}" ${options.label ? `aria-label="${esc(options.label)}"` : ''}>${options.icon ? icon(options.icon) : ''}${label}</button>`;
}
function sectionTitle(kicker, title, extra = '') { return `<div class="section-heading"><h2>${title}</h2>${extra}</div>`; }
function progress(value, max, label, className = '') { return `<div class="progress ${className}" role="progressbar" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${value}"><span style="--progress:${Math.min(100, value / max * 100)}%"></span></div>`; }
function dateFields(date, original = null, label = '実施日') {
  const { min, max } = dateInputLimits(today(), original);
  return `<label class="field">${label}<input type="date" name="date" value="${date}" min="${min}" max="${max}"${original ? ` data-original-date="${original}"` : ''} required></label>`;
}
function header() {
  const items = [['weight', '体重', datedScaleIcon(today())], ['food', '食事', icon('meal')], ['workout', '筋トレ', icon('dumbbell')], ['journey', 'カレンダー', icon('calendar')], ['menu', 'メニュー', icon('menu')]];
  const navigation = items.map(([id, label, symbol]) => {
    const action = id === 'weight' ? 'data-action="weight-entry" aria-haspopup="dialog" aria-controls="modal"' : 'data-action="tab"';
    return `<button type="button" ${action} data-id="${id}" class="nav-item${tab === id ? ' active' : ''}" ${tab === id ? 'aria-current="page"' : ''}>${symbol}<span>${label}</span>${icon('chevron', 'nav-arrow')}</button>`;
  }).join('');
  return `<aside class="sidebar">${homeLogo}
    ${state.settings.recordsOnly ? '' : '<p class="sidebar-tagline">ひとがんばりで、<br>ちょっと頼もしく。</p>'}
    <nav class="navigation" aria-label="メインナビゲーション">${navigation}</nav>
    <div class="sidebar-bottom"><div class="local-note"><span class="status-dot"></span>このブラウザに保存中</div><span class="version">${state.settings.recordsOnly ? '' : '相棒との、小さな積み重ね。<br>'}個人用プロトタイプ · v${APP_VERSION}</span></div></aside>`;
}
function menuPage() {
  return menuView({ settings: state.settings, days: continuedDates(state, today()).length,
    target: currentCalorieTarget(), paused: summary.paused, storageError, esc });
}
function pageHeading(title, subtitle) {
  return `<header class="page-heading"><div>${pageTitle(title)}<p>${subtitle}</p></div>${button('history', '記録を見る', { class: 'button button-light history-button', icon: 'history' })}</header>`;
}
function homeBackdrop() {
  const background = selectedBackground(state.settings, currentJourney().journey.days);
  if (background.mode === 'studio') return '<div class="studio-backdrop" aria-hidden="true"></div>';
  if (background.mode === 'journey') return journeySceneMarkup(sceneFor(state, { days: currentJourney().journey.days }));
  return `<img class="fixed-scene" src="${background.image}" alt="" width="1536" height="1024" decoding="async" draggable="false">`;
}
function refreshSceneTime() {
  if (document.hidden || tab !== 'home') return;
  const world = $('.journey-scene');
  if (!world) return;
  const scene = sceneFor(state, { days: currentJourney().journey.days });
  if (!scene || world.classList.contains(`journey-scene--${scene.period}`)) return;
  for (const period of ['morning', 'day', 'evening', 'night']) world.classList.toggle(`journey-scene--${period}`, scene.period === period);
}
function characterCard() {
  const date = today();
  const rests = summary.paused || state.restDays.includes(date);
  const result = visibleFeedback();
  const back = recordReaction?.studioBack ?? homeBack();
  const focus = growthFocus(result, date, { resting: rests, visibleParts: studioVisibleParts(back) });
  const spirit = dailySpirit(todayChecks(state, date)).level;
  const exercise = !rests && !result?.current && result?.date !== date ? returningExercise(state, date) : null;
  const pages = currentNotebook();
  const notebookPage = pages.find(page => page.exercise.id === (exercise?.id || feedback?.notebookExerciseId)) || pages[0];
  let resume = '';
  if (exercise) {
    const draft = workoutDrafts.has(exercise.id);
    const previous = previousWorkoutSetSummary(state, exercise.id);
    const action = draft ? 'workout-resume' : previous?.copyable && previous.recordCount > 1 ? 'workout-previous-sets' : 'workout-form';
    resume = button(action, esc(exercise.name) + (draft ? 'の入力を再開' : 'を前回の内容から入力'), { id: exercise.id, class: 'text-button' });
  }
  return `<section class="partner-panel hero-panel" aria-label="相棒と最近の記録">
    <div class="partner-heading"><h2 class="partner-name">${esc(partnerNameOf(state.settings))}</h2>
      ${rests ? '<span class="partner-condition">ひと休み中</span>' : ''}
      ${button('partner-settings', '相棒の設定', { class:'text-button partner-settings', icon:'settings' })}</div>
    <div class="partner-scene" data-spirit="${spirit}">${homeBackdrop()}
      ${characterSVG(summary.parts, { bodyType: state.settings.bodyType, back })}
      ${notebookPage ? notebookOnBench(notebookPage, notebookPage.exercise.id === exercise?.id) : ''}</div>
    ${focus || resume ? `<div class="partner-growth-tools">${focus ? growthFocusMarkup(focus) : ''}${resume}</div>` : ''}</section>`;
}
function growthFocusMarkup(focus) {
  const label = focus.meal ? '食事ボーナスが届いた部位' : focus.date !== today() ? `${shortDate(focus.date)}の記録で育った部位` : focus.current ? '今回育った部位' : '今日の記録で育った部位';
  const stage = summary.parts[focus.id].stage;
  return `<div class="partner-growth-focus"><span>${label}</span>${button('part', `<strong>${focus.name}</strong><b><small>Lv.</small>${focus.to}</b>${icon('chevron')}`, { id: focus.id, class: 'growth-focus-part', label: `${focus.name} レベル${focus.to}、今回プラス${num(focus.xp)}XP。いまの体形は5段階中${stage + 1}の${SHAPE_NAMES[stage]}。部位の成長を見る` })}<p>+${num(focus.xp)} XP${focus.levelUp ? ' <span role="img" aria-label="レベルアップ" title="レベルアップ">↑</span>' : ''}<small class="growth-focus-stage">いまの体形 ${stage + 1}/5 · ${SHAPE_NAMES[stage]}</small></p></div>`;
}
function stageArrival() {
  if (!feedback?.current || !feedback.stageChanges?.length) return '';
  return `<div class="shape-arrival" role="status"><div><strong>相棒の体形が、新しい段階へ。</strong><p>${feedback.stageChanges.map(p => `${p.name}：${SHAPE_NAMES[p.from]} → ${SHAPE_NAMES[p.to]}`).join(' / ')}</p></div>${recordComparison ? button('journey-compare', '変化の前を見る', { id: 'before', class: 'text-button' }) : ''}${button('dismiss-stage', icon('close'), { class: 'icon-button', label: '体形の案内を閉じる' })}</div>`;
}
function visibleFeedback() {
  if (feedback) return feedback;
  if (feedbackState !== state || feedbackDate !== today()) { feedbackState = state; feedbackDate = today(); feedbackCache = recentFeedback(state); }
  return feedbackCache;
}
function receiptXP(result) {
  if (result.kind === 'edit') {
    if (!result.totalXP) return '';
    return `訂正による差分 ${result.totalXP > 0 ? '+' : '−'}${num(Math.abs(result.totalXP))}XP`;
  }
  if (result.kind === 'meal' && !result.totalXP) return result.note;
  if (result.kind !== 'workout' && result.kind !== 'meal') return '';

  // 同じXPの部位は、種目の主部位・補助部位の表示順にそろえる。
  let changes = result.changes;
  if (result.kind === 'workout' && changes.length) {
    const record = state.workouts.find(row => row.id === result.recordIds[0]);
    const ex = exById(record.exerciseId);
    const order = [...ex.primary, ...ex.secondary];
    changes = [...changes].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  }
  return xpSummaryLabel(changes).replace(/^今日/, labelDate(result.date));
}

function albumReceipt(art) {
  return art && !state.settings.recordsOnly ? `<a class="album-receipt" href="${albumURL(art)}" target="_blank" rel="noopener">届いた原画「${art.title}」を見る ↗</a>` : '';
}
function dailyPraiseNote(praise) {
  return praise && !praise.milestone ? `<small class="day-praise">${journalArc(true)}${dailyPraiseLine(praise.days)}</small>` : '';
}
function myBadgesModal() {
  const dates = continuedDates(state, today());
  openModal('マイバッジ', '', dayBadgeShelf(earnedDayBadges(dates), dates.length) + badgeCollection(currentJourney().journey.badges));
}
const dayAward = $('#day-award'), shareDialog = $('#day-share');
function showDayAward(badge) {
  dayAward.innerHTML = dayAwardContent(badge);
  dayAward.showModal();
  if (badge.kind && $('#toast').classList.contains('visible')) {
    clearTimeout(toastTimer);
    dayAward.addEventListener('close', () => {
      toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 15000);
    }, { once:true });
  }
}
function rewardReceipt(result) {
  if (state.settings.recordsOnly) return '';
  const background = result?.backgroundReward;
  if (background) {
    if (selectedBackground(state.settings, currentJourney().journey.days).id === background.id) return `<small class="record-badge">${icon('landscape')} 背景「${background.name}」を使用中</small>`;
    const invitation = `「${background.name}」を使う`;
    return button('background-reward', `<span><small>新しい背景</small>${invitation}</span>${icon('chevron')}`, { id:background.id, class:'background-reward', icon:'landscape', label:`新しい背景「${background.name}」を使う` });
  }
  if (result?.badge) return `<small class="record-badge">${icon(result.badge.icon)} バッジ「${result.badge.name}」</small>`;
  return albumReceipt(result?.albumArt);
}
function feedbackPanel() {
  const result = visibleFeedback();
  if (!result && (summary.paused || state.restDays.includes(today()))) return `<div class="record-receipt receipt-empty"><span>${icon('moon')}</span><p><strong>今日は休養日</strong><span>獲得したレベルは、そのままです。</span></p></div>`;
  if (!result) return '';
  const levels = result.changes.filter(p => p.from !== p.to);
  const editable = result.recordIds?.length === 1 && [...state.workouts, ...state.meals, ...state.weights].some(r => r.id === result.recordIds[0]);
  const editLink = editable ? button('edit-record', '編集', { id: result.recordIds[0], class: 'receipt-edit', label: 'この記録の内容を編集' }) : result.recordIds?.length > 1 ? button('receipt-history', '確認', { class: 'receipt-edit', label: 'この日の記録を確認・編集' }) : '';
  const actions = `<div class="receipt-actions">${editLink}${feedback && recordUndoState ? button('undo-record', '取り消す', { class: 'receipt-undo', label: '直前の記録を取り消す' }) : button('history', '履歴', { class: 'receipt-undo' })}</div>`;
  const detail = `${labelDate(result.date)} · ${esc(result.detail)}`;
  const breakdown = `${result.changes.length ? `<p class="receipt-gains">${result.changes.map(p => `<span>${p.name} <b>${p.xp > 0 ? '+' : '−'}${num(Math.abs(p.xp))}</b></span>`).join('')}<small>XP</small></p>` : `<p class="receipt-note">${result.kind === 'workout' ? 'この日の獲得上限に到達 · 履歴には保存済み' : result.kind === 'meal' ? esc(result.note) : '記録を反映しました'}</p>`}${result.kind === 'meal' && result.totalXP > 0 ? `<p class="receipt-note">${esc(result.note)}</p>` : ''}${bestBadge(result.personalBest, result.unit)}${result.changedPartsAtMax ? '<p class="receipt-note">今回の部位は最大体形。XPと記録は積み重なっています。</p>' : ''}${levels.length ? `<p class="receipt-levels">${levels.map(p => `<span>${p.name} <b>Lv.${p.from} → ${p.to}</b></span>`).join('')}</p>` : ''}${result.current && !homeBack() && result.changes.some(p => ['back', 'glutes'].includes(p.id) && p.xp > 0) ? button('show-back', '背中・お尻を後ろから見る', { class: 'receipt-back' }) : ''}`;
  const title = `<div class="receipt-title">${icon('check')}<strong>${esc(result.label)}</strong></div>`;
  if (result.current) {
    const gain = receiptXP(result);
    return `<div class="record-receipt record-confirmation current-receipt ${result.totalXP > 0 ? 'receipt-growth' : ''}"><div class="receipt-heading"><div role="status">${title}<p class="receipt-detail">${detail}</p>${dailyPraiseNote(result.praise)}${gain ? `<p class="receipt-xp">${esc(gain)}</p>` : ''}</div>${actions}</div>${rewardReceipt(result)}${result.notebookExerciseId ? button('notebook', `${esc(exById(result.notebookExerciseId).name)}${result.notebookBookmark ? 'の3日目にしおりを挟みました' : 'の最初の一行を読み返す'} ›`, { id:result.notebookExerciseId, class:'text-button notebook-receipt' }) : ''}<details class="receipt-breakdown" ${receiptExpanded ? 'open' : ''}><summary>記録の内訳</summary>${breakdown}${result.badge ? albumReceipt(result.albumArt) : ''}</details></div>`;
  }
  // 記録直後と同じ1行（例：今日 +20XP（胸10・肩5・腕5））で見せる。減ったXPを含むときは従来の内訳のまま。
  const gainsOnly = result.changes.length > 0 && result.changes.every(p => p.xp > 0);
  const recent = gainsOnly ? `<p class="receipt-xp">${esc(receiptXP(result))}</p>${breakdown.replace(/^<p class="receipt-gains">[\s\S]*?<\/p>/, '')}` : breakdown;
  return `<div class="record-receipt ${result.totalXP > 0 ? 'receipt-growth' : ''}"><div class="receipt-heading">${title}${actions}</div><p class="receipt-detail">最近の記録 · ${detail}</p>${recent}</div>`;
}
function partGrid() {
  const changed = visibleFeedback()?.changes.filter(p => p.xp > 0).map(p => p.id) || [];
  return `<section class="body-status">${sectionTitle('', 'からだの成長')}<div class="body-grid">${PARTS.map(p => {
    const item = summary.parts[p.id];
    return `<button class="body-stat ${changed.includes(p.id) ? 'recent-growth' : ''} ${activeParts.includes(p.id) ? 'gained' : ''}" data-action="part" data-id="${p.id}" aria-label="${p.name} レベル${item.level}、経験値${num(item.progress)}/${item.nextXP}"><span class="body-name">${p.name}</span><span class="body-level"><small>Lv.</small><strong>${item.level}</strong></span>${progress(item.progress, item.nextXP, `${p.name}の経験値`)}</button>`;
  }).join('')}</div><div class="status-summary"><span>今日 <b>+${num(summary.todayXP)}XP</b></span><span>一緒に鍛えて <b>${summary.workoutDays}日</b></span><span class="meal-indicator ${summary.mealBonus ? 'enabled' : ''}">${icon('meal')}${summary.mealBonus ? summary.todayWorkouts.length ? '食事ボーナス +10%' : '食事を記録済み' : '食事の記録なし'}</span></div></section>`;
}
// Keep the count and its weight together while another tab updates the training history.
let currentSetExercise = '';
let detachedQuickDraft = null;
function selectSetCard(event) {
  const card = event.target.closest('.quick-set-grid .quick-set-card');
  if (card) activateSetCard(card);
}
function activateSetCard(card) {
  currentSetExercise = card.dataset.setExercise;
  if (card.hasAttribute('data-current-set')) return;
  card.parentElement.querySelector('[data-current-set]')?.removeAttribute('data-current-set');
  card.setAttribute('data-current-set', '');
  const picker = card.closest('.favorite-exercises')?.querySelector('#favorite-exercise');
  if (picker) {
    picker.value = currentSetExercise;
    picker.parentElement.querySelector('.favorite-name').textContent = picker.selectedOptions[0].text;
  }
}
function weightStep(reference) {
  // Imported weights may be more precise than the normal 0.1 kg entry step.
  return Number.isInteger(Number(reference) * 10) ? '0.1' : 'any';
}
function workoutFollowUp(ex, result) {
  if (result?.kind !== 'workout') return '';
  const rest = button('timer-start', '90秒休憩', { id:'90', class:'set-rest', icon:'timer', label:'90秒の休憩タイマーを開始' });
  const praise = dailyPraiseNote(result.praise);
  if (state.settings.recordsOnly) return `<div class="set-follow-up">${rest}${praise}</div>`;
  const gains = result.changes.filter(part => part.xp > 0).map(part => `${part.name} +${num(part.xp)}XP${part.to > part.from ? `（Lv.${part.to}到達）` : ''}`).join('・');
  const notebook = result.notebookExerciseId ? button('notebook', '相棒のノートを開く', { id:ex.id, class:'text-button' }) : '';
  const reward = result.backgroundReward ? '新しい背景' : result.badge ? '新しいバッジ' : result.albumArt ? '原画1枚' : '';
  const caption = [`+${num(result.totalXP)} XP`, reward].filter(Boolean).join('・');
  return `<div class="set-follow-up">${rest}<details class="set-growth"><summary>相棒の成長 <small>${caption}</small></summary>
    <div><p>${gains || '本日の部位XPは上限'}</p>${praise}${notebook}${rewardReceipt(result)}</div></details></div>`;
}
function oneSetGrowthView(ex) {
  return growthPreviewView(ex, workoutGrowth(state, summary, ex), summary.parts, {
    bodyType: state.settings.bodyType, flipped: flippedGrowthExercise === ex.id,
  });
}
function savedSetRows(records, total, ex, currentId) {
  const recent = records.slice(-3);
  let ordinal = total - recent.reduce((sum, row) => sum + row.sets, 0);
  return recent.map(row => {
    const first = ordinal + 1;
    ordinal += row.sets;
    const range = first === ordinal ? ordinal : `${first}〜${ordinal}`;
    const amount = `${row.weight == null ? '' : `${esc(row.weight)} kg × `}${num(row.count)}${ex.unit}`;
    const current = row.id === currentId;
    const batch = current && feedback.savedWorkout?.sets > 1;
    const undoLabel = batch ? `${feedback.savedWorkout.sets}セットを取り消す` : feedback?.kind === 'edit' ? '訂正を取り消す' : '取り消す';
    const undo = current && recordUndoState ? button('undo-record', undoLabel, { class:'inline-undo' }) : '';
    const edit = button('edit-record', `${recordMark(true)}<span>${range}セット目</span><strong>${amount}</strong>`,
      { id:row.id, class:'saved-set-edit', label:`${exerciseDisplayName(ex)}の${range}セット目、${amount}、記録済み。編集` });
    return `<div class="saved-set-row"${current ? ' data-current-receipt' : ''}>${edit}${undo}</div>`;
  }).join('');
}
function quickSetCard(ex, inList = false, routine = null, active = currentSetExercise === ex.id) {
  const name = exerciseDisplayName(ex);
  const last = lastWorkout(state, ex.id);
  const todayRows = summary.todayWorkouts.filter(record => record.exerciseId === ex.id)
    .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
  const todaySets = todayRows.reduce((sum, record) => sum + record.sets, 0);
  const currentRecord = feedback?.current && ['workout', 'edit'].includes(feedback.kind) && todayRows.findLast(row =>
    feedback.recordIds?.includes(row.id) && (!routine || row.routineId === routine.id));
  const savedRows = savedSetRows(todayRows, todaySets, ex, currentRecord?.id);
  const detached = !routine && inList && detachedQuickDraft?.exerciseId === ex.id ? detachedQuickDraft : null;
  const draftRoutineId = routine?.id || detached?.routineId;
  const draft = !routine && !detached && workoutDrafts.get(ex.id);
  const previous = !routine && last && !todaySets && !draft ? previousWorkoutSetSummary(state, ex.id) : null;
  const matched = last && !draft ? previousDaySet(state, ex.id, todaySets + 1) : null;
  const suggested = matched || last;
  const typed = quickSetDrafts.get(ex.id, draftRoutineId);
  const inputDate = typed?.date || today();
  const needsDate = inputDate !== today();
  const source = typed ? typed.source : suggested;
  const value = typed ? typed.count : source?.count ?? ex.count;
  const weight = typed ? typed.weight : source?.weight ?? '';
  const showWeight = ex.usesWeight || source?.weight != null || last?.weight != null || weight !== '' || todayRows.some(row => row.weight != null);
  const unit = ex.unit, measure = unit === '秒' ? '秒数' : '回数';
  const weightLabel = exerciseGroup(ex) === 'weighted' ? '追加重量' : '重量';
  const changedSource = source?.id !== suggested?.id || source?.count !== suggested?.count || source?.weight !== suggested?.weight;
  const basis = changedSource ? '入力開始時' : matched ? `前回の${todaySets + 1}セット目` : '直前';
  const previousText = source ? `${basis}　${source.weight !== null ? `${source.weight}kg × ` : ''}${source.count}${unit}` : '';
  const routineSets = routine ? todayRows.filter(row => row.routineId === routine.id).reduce((n, row) => n + row.sets, 0) : 0;
  const todayLink = routine ? (routineSets ? `<small class="routine-set-total">このルーティンで ${routineSets}セット</small>` : '') : todayRows.length > 1 ? button('today-workouts', `今日 ${todaySets}セット ›`, { id:ex.id, class:'set-today', label:`${name}の今日の記録を確認` }) : '';
  const detailLabel = !needsDate && !last && ex.sets > 1 ? `${ex.sets}セットまとめて入力` : '詳細';
  const details = routine ? '' : button('workout-form', detailLabel, { id:ex.id, class:'set-details', label:`${name}の${detailLabel}（セット数・日付・重さを変更できます）` });
  let controls;
  if (draft) {
    controls = savedRows + button('workout-resume', `${draft.rows.length}セットの入力を再開 ›`, { id:ex.id, class:'set-submit' });
  } else {
    const submitLabel = needsDate ? '実施日を選んで記録' : `${todaySets + 1}セット目を記録`;
    const dateNote = needsDate ? `<p class="set-reference"><time datetime="${inputDate}">${shortDate(inputDate)}</time>に入力した下書き · 未記録</p>` : '';
    const hasMultipleRows = !todaySets && previous?.copyable && previous.recordCount > 1;
    const repeat = routine ? '' : hasMultipleRows ? button('workout-previous-sets', `前回の${previous.sets}セットを確認 ›`, { id:ex.id, class:'set-repeat' })
      : last?.sets > 1 ? button('quick-workout', `前回の${last.weight !== null ? `${last.weight}kg × ` : ''}${last.count}${unit} × ${last.sets}セットをまとめて記録`, { id:ex.id, class:'set-repeat' }) : '';
    const weightField = showWeight ? `<label class="set-weight-field"><span class="active-weight-label" aria-hidden="true">${weightLabel}</span><input name="weight" type="text" inputmode="decimal" autocomplete="off" data-original="${source?.weight ?? ''}" aria-describedby="quick-weight-error-${ex.id}" aria-label="${esc(name)}の${weightLabel}（kg、任意）" value="${esc(weight)}" placeholder="任意"><span class="active-weight-unit" aria-hidden="true">kg</span></label>` : '';
    const labels = `<div class="set-column-labels"><span>セット</span>${showWeight ? `<span>${weightLabel} <small>kg</small></span>` : ''}<span>${measure}</span></div>`;
    controls = `<div class="set-log-table${showWeight ? ' has-weight' : ''}">${!inList && !routine ? journalRule : ''}${savedRows}${detached ? '<p class="set-reference">ルーティンの変更前の下書きです。今回は種目単独で記録します。</p>' : ''}${dateNote}${labels}<form class="quick-set-form${showWeight ? ' with-weight' : ''}" data-exercise="${ex.id}" data-date="${inputDate}" ${routine ? `data-routine-id="${esc(routine.id)}"` : ''} data-draft-routine="${esc(draftRoutineId || '')}" data-source-id="${esc(source?.id ?? '')}">
      <div class="current-set-row"><div class="set-ordinal"><b>${needsDate ? '–' : todaySets + 1}</b><span class="sr-only">${needsDate ? '実施日未選択' : 'セット目、入力中'}</span></div>${weightField}<div class="set-reps-field">
      <div class="set-stepper"><button type="button" data-action="count-down" data-id="${ex.id}" aria-label="${esc(name)}を${countStep(unit)}${unit}減らす">−</button>
      <label class="set-count"><input type="number" data-quick-count="${ex.id}" name="count" aria-label="${esc(name)}のできた${measure}" inputmode="numeric" min="1" max="86400" step="1" required value="${esc(value)}" placeholder="${measure}"><span>${unit}</span></label>
      <button type="button" data-action="count-up" data-id="${ex.id}" aria-label="${esc(name)}を${countStep(unit)}${unit}増やす">＋</button></div></div><label class="set-mark-target" for="save-set-${ex.id}" aria-hidden="true">${recordMark(false)}</label></div><output class="sr-only" aria-live="polite"></output>
      <button type="submit" class="set-submit" id="save-set-${ex.id}" aria-label="${esc(name)}の${needsDate ? '' : '今日の'}${submitLabel}">${submitLabel}</button>
      <button type="button" class="text-button quick-draft-reset" data-action="quick-set-reset"${typed ? '' : ' hidden'}>入力を戻す</button>
    </form></div>${showWeight ? `<p class="quick-weight-error" id="quick-weight-error-${ex.id}" hidden>重量は0〜2000kg、小数1桁までで入力してください。</p>` : ''}${repeat}`;
  }
  const referenceDate = inList && source?.date ? `<time datetime="${source.date}">${labelDate(source.date)}</time> · ` : '';
  const referenceText = previousText ? referenceDate + previousText : !draft ? `初回の目安　${ex.count}${unit} × ${ex.sets}セット` : '';
  const repeatsSavedRow = !changedSource && !matched && todayRows.slice(-3).some(row => row.id === source?.id);
  const reference = referenceText && !repeatsSavedRow ? `<p class="set-reference">${referenceText}</p>` : '';
  const heading = inList ? (draft ? '<strong class="list-set-number">入力の続き</strong>' : '') : `<span class="set-exercise-name"><strong>${esc(name)}</strong><small>${ex.primary.map(partName).join('・')}</small></span>`;
  const growth = inList && !draft && !state.settings.recordsOnly ? oneSetGrowthView(ex) : '';
  return `<div class="quick-set-card" data-set-exercise="${esc(ex.id)}"${active ? ' data-current-set' : ''}><div class="set-heading">${heading}<div>${todayLink}${draft ? '' : details}</div></div>${reference}${controls}${currentRecord ? workoutFollowUp(ex, feedback) : ''}${growth}</div>`;
}
function readQuickWeight(form) {
  const field = form.elements.weight;
  return field ? parseWorkoutWeight(field.value, field.dataset.original || null) : null;
}
function validateQuickSet(form) {
  const count = form.elements.count, weight = form.elements.weight;
  if (weight) {
    const invalid = Number.isNaN(readQuickWeight(form));
    const error = document.getElementById(weight.getAttribute('aria-describedby'));
    error.hidden = !invalid;
    weight.setCustomValidity(invalid ? error.textContent : '');
    weight.setAttribute('aria-invalid', String(invalid));
  }
  form.querySelector('[data-action=count-down]').disabled = !Number.isFinite(count.valueAsNumber) || count.valueAsNumber <= 1;
  form.querySelector('[data-action=count-up]').disabled = count.valueAsNumber >= 86400;
  form.querySelector('[type=submit]').disabled = !count.validity.valid || Boolean(weight && !weight.validity.valid);
}
function readQuickSetDraft(form) {
  const exerciseId = form.dataset.exercise, prior = quickSetDrafts.get(exerciseId, form.dataset.draftRoutine);
  const source = prior?.date === form.dataset.date ? prior.source : state.workouts.find(record => record.id === form.dataset.sourceId);
  const count = form.elements.count, weight = form.elements.weight;
  return {exerciseId, date:form.dataset.date, count:count.value, weight:weight?.value ?? '',
    routineId:form.dataset.draftRoutine, source:source && {id:source.id, date:source.date, count:source.count, weight:source.weight ?? null}};
}
function updateQuickSet(form) {
  quickSetDrafts.set(readQuickSetDraft(form));
  form.querySelector('[data-action="quick-set-reset"]').hidden = false;
  validateQuickSet(form);
}
function quickSetDateModal(draft, routineId) {
  const now = today(), ex = exById(draft.exerciseId);
  const originalAllowed = withinInputWindow(draft.date, now);
  const weight = parseWorkoutWeight(draft.weight, draft.source?.weight);
  const detail = [routineById(routineId)?.name, exerciseDisplayName(ex), weight != null ? `${weight}kg × ${draft.count}${ex.unit}` : `${draft.count}${ex.unit}`, '1セット'].filter(Boolean).join(' · ');
  openModal('どの日の筋トレですか？', detail, `<form id="quick-set-date-form" data-exercise="${esc(ex.id)}" data-draft-routine="${esc(draft.routineId || '')}" data-routine-id="${esc(routineId || '')}" data-review-date="${now}">
    <p>入力日（${draft.date.replaceAll('-', '/')}）をまたいだ下書きです。実際に行った日を選んでください。</p>
    ${!originalAllowed ? '<p class="field-help">入力日は記録できる期間（今日から7日前まで）の範囲外です。</p>' : ''}
    ${errorField()}<div class="form-actions">
    <button type="submit" name="date" value="${draft.date}" class="button button-light"${originalAllowed ? '' : ' disabled'}>入力日（${shortDate(draft.date)}）に記録</button>
    <button type="submit" name="date" value="${now}" class="button button-light">今日（${shortDate(now)}）に記録</button>
    ${button('close-modal', '下書きに戻る', { class:'button button-light' })}</div></form>`);
}
function recordText(r, inMealGroup = false) {
  if (r.kind === 'workout') {
    const ex = exById(r.exerciseId);
    return { title:exerciseDisplayName(ex), detail:`${r.count}${ex.unit} × ${r.sets}セット${r.weight !== null ? ` · ${num(r.weight)}kg` : ''}` };
  }
  if (r.kind === 'rest') return { title:'休養日の記録', detail:'ゆっくり整える日。' };
  if (r.kind === 'weight') return { title:r.name, detail:'' };
  const serving = loggedServingText(r, inMealGroup || r.protein != null);
  return { title:r.name, detail:inMealGroup ? serving : mealSlotLabel(r.mealSlot) + ' · ' + serving };
}
function recordsList(records, inMealGroup = false) {
  if (!records.length) return `<div class="empty-state">${icon('sprout')}<p>まだ、まっさらな1ページ。</p><span>記録すると、ここに積み重なっていきます。</span></div>`;
  return `<div class="record-list">${records.map(r => {
    const { title, detail } = recordText(r, inMealGroup);
    return `<div class="record-row" data-kind="${esc(r.kind)}">${recordGlyph(r.kind)}
      <div class="record-copy"><strong>${esc(title)}</strong><span>${esc(detail)}${inMealGroup ? '' : `${detail ? ' · ' : ''}<span class="record-date">${labelDate(r.date)}</span>`}</span>${r.kind === 'workout' ? bestBadge(currentBests()[r.id], exById(r.exerciseId).unit) : ''}${r.memo ? `<p class="record-memo">${esc(r.memo)}</p>` : ''}</div>
      <div class="record-actions">${r.kind !== 'rest' ? button('edit-record', icon('edit'), { id:r.id, class:'icon-button', label:`${title}の記録を編集` }) : ''}${button('delete-record', icon('trash'), { id:r.id, class:'icon-button', label:'この記録を削除' })}</div></div>`;
  }).join('')}</div>`;
}
function homeRecordList(groups) {
  if (!groups.length) return '';
  return `<div class="record-list">${groups.map(group => {
    const r = group[0], workout = r.kind === 'workout';
    if (r.kind === 'rest') return `<div class="record-row">${recordGlyph('rest')}<span class="record-copy"><strong>休養日の記録</strong></span></div>`;
    const food = r.kind === 'food';
    const title = workout ? exerciseDisplayName(exById(r.exerciseId)) : food ? (r.mealSlot ? mealSlotLabel(r.mealSlot) : '食事') : '体重';
    const total = workout && workoutSetTotals(group);
    const value = workout ? `<small>計</small>${num(total.count)}<small>${exById(r.exerciseId).unit}・</small>${num(total.sets)}<small>セット</small>` : food ? esc(r.name) : `${r.kg.toFixed(1)} <small>kg</small>`;
    const copy = `${recordGlyph(r.kind)}<span class="record-copy"><strong>${esc(title)}</strong><span class="journal-row-meta">${journalTime(r)}<span>${workout ? '内訳' : '編集'}</span></span></span>
      <span class="journal-row-value"><strong>${value}</strong>${food ? `<small>${esc(mealDetail([r]))}</small>` : ''}</span><span class="home-row-action" aria-hidden="true">${icon('chevron')}</span>`;
    return button(workout ? 'home-workout-sets' : 'edit-record', copy, { id:workout ? r.exerciseId : r.id, class:'record-row home-record-link' });
  }).join('')}</div>`;
}
let historyState, historyRows;
function allRecords() {
  if (historyState === state) return historyRows;
  historyRows = [...state.weights.map(r => ({ ...r, kind: 'weight', name: `体重 ${r.kg.toFixed(1)}kg` })), ...state.workouts.map(r => ({ ...r, kind: 'workout' })), ...state.meals.map(r => ({ ...r, kind: 'food' })), ...state.restDays.map(date => ({ id: `rest:${date}`, date, createdAt: date, kind: 'rest' }))].sort(newestHistoryFirst);
  historyState = state;
  return historyRows;
}
function latestKg() {
  return latestWeight(state, today())?.kg;
}
function currentCalorieTarget() {
  return effectiveTarget(state.settings.profile, latestKg()).target;
}
function home() {
  const day = today();
  const result = state.settings.recordsOnly ? feedback : visibleFeedback();
  const weightInLog = result?.date === day && (result.kind === 'weight' ||
    (result.kind === 'edit' && state.weights.some(row => row.id === result.recordIds[0] && row.date === day)));
  return `${journalHeading(state, day, currentJourney().week)}
    <div class="hero-home diet-home${state.settings.recordsOnly ? ' records-home' : ''}">
      ${homeToday(weightInLog ? result : null)}
      ${state.settings.recordsOnly ? '' : `<div class="home-record-result">${result?.current && !weightInLog ? feedbackPanel() : ''}${stageArrival()}</div>
      ${characterCard()}
      ${installAdvice()}`}</div>`;
}
function homeToday(weightResult) {
  const date = today(), all = allRecords();
  const groups = groupTodayRecords(all.filter(r => r.date === date));
  const more = groups.length > 3 ? `<details class="home-today-more" ${homeTodayExpanded ? 'open' : ''}><summary>ほかの${groups.length - 3}項目</summary>${homeRecordList(groups.slice(3))}</details>` : '';
  const yesterday = shiftDate(date, -1);
  const previous = all.some(r => r.date === yesterday) ? button('calendar-day', '昨日を見る', { id:yesterday, class:'text-button', icon:'history' }) : '';
  const history = all.length ? button('history', '記録の履歴', { class:'text-button log-history', icon:'history' }) : '';
  const undo = weightResult?.current && recordUndoState ? button('undo-record', '取り消す', { class:'text-button', label:'直前の記録を取り消す' }) : '';
  const { lastDate, days } = currentJourney().journey;
  const weightStatus = state.settings.recordsOnly && weightResult ? `体重 ${weightResult.detail} を` : '体重を';
  const reward = rewardReceipt(weightResult) + (weightResult?.badge ? albumReceipt(weightResult.albumArt) : '');
  const lastWeight = latestWeight(state, date);
  const metrics = homeMetrics(todayChecks(state, date), summary.nutrition.kcal, weightTrend(state.weights, date), currentCalorieTarget(), goalNote(lastWeight?.kg, state.settings.profile.goalKg), lastWeight);
  const rows = homeRecordList(groups.slice(0, 3)) + more;
  const calories = calorieCard(summary.nutrition, currentCalorieTarget(), summary.todayMeals.length);
  const log = metrics ? `${metrics}<details class="home-record-details" ${homeDetailsOpen ? 'open' : ''}>
    <summary>${summary.todayMeals.length ? '記録と栄養の内訳' : '記録の内訳'}<span>${groups.length}項目 ${icon('chevron')}</span></summary>${rows}${calories}</details>` : rows;
  return `<section class="home-today" aria-labelledby="today-log-title"><div class="home-log-heading"><h2 id="today-log-title">今日の記録</h2><a href="#journey" class="text-button">${icon('calendar')}カレンダー</a></div>
    ${groups.length ? log : emptyTodayMessage({ returning: all.length > 0 && !continuedDates(state, date, shiftDate(date, -2)).length })}
    ${weightResult?.current ? `<div class="weight-confirmation record-confirmation"><span role="status">${esc(weightStatus)}${weightResult.kind === 'edit' ? '更新しました' : '保存しました'}${weightChangeNote(state.weights, weightResult.recordIds?.[0])}${dailyPraiseNote(weightResult.praise)}</span>${undo}</div>` : ''}
    ${reward}${lastDate === date ? dayRecordWords(days) : ''}
    ${previous || history ? `<div class="home-history-links">${previous}${history}</div>` : ''}</section>`;
}
function homeWorkoutSets(exerciseId, page = 0) {
  const ex = exById(exerciseId);
  const records = state.workouts.filter(r => r.exerciseId === exerciseId && r.date === today())
    .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
  if (!records.length) { closeModal(); return; }
  const total = workoutSetTotals(records), pageSize = 30;
  const first = Math.min(Math.max(0, page), Math.ceil(total.sets / pageSize) - 1) * pageSize;
  const limit = Math.min(total.sets, first + pageSize);
  let seen = 0, rows = '';
  for (const r of records) {
    for (let offset = Math.max(0, first - seen); offset < r.sets && seen + offset < limit; offset++) {
      const number = seen + offset + 1;
      rows += `<li><button type="button" class="set-log-entry" data-action="edit-home-set" data-id="${esc(r.id)}" data-offset="${offset}" data-number="${number}"><span>${number}セット目</span><strong>${num(r.count)}${ex.unit}${r.weight !== null ? ` · ${esc(r.weight)}kg` : ''}</strong><span class="home-row-action">編集${icon('chevron')}</span></button>${r.memo && offset === 0 ? `<p class="record-memo">${esc(r.memo)}</p>` : ''}${offset === 0 ? bestBadge(currentBests()[r.id], ex.unit) : ''}</li>`;
    }
    seen += r.sets;
    if (seen >= limit) break;
  }
  const pager = (label, offset) => `<button type="button" class="text-button" data-action="home-workout-sets" data-id="${esc(exerciseId)}" data-page="${first / pageSize + offset}">${label}</button>`;
  const pages = total.sets > pageSize ? `<div class="set-log-pages">${first ? pager('前のセット', -1) : ''}<span>${first+1}〜${limit}セット目</span>${limit < total.sets ? pager('次のセット', 1) : ''}</div>` : '';
  openModal(exerciseDisplayName(ex), `今日　計${num(total.count)}${ex.unit}・${num(total.sets)}セット`, `<ol class="set-log-list" start="${first+1}">${rows}</ol>${pages}`);
}
function homeSetForm(record, offset, number) {
  if (!record || !Number.isInteger(offset) || offset < 0 || offset >= record.sets) return;
  const ex = exById(record.exerciseId);
  openModal(`${number}セット目を編集`, exerciseDisplayName(ex), `<form id="home-set-form"><div class="form-row">
    <label class="field">${ex.unit === '秒' ? '秒数' : '回数'}<div class="input-unit"><input type="number" name="count" min="1" max="86400" step="1" value="${record.count}" required inputmode="numeric"><span>${ex.unit}</span></div></label>
    <label class="field">${exerciseGroup(ex) === 'weighted' ? '追加重量' : '重量'} <span class="optional">任意</span><div class="input-unit"><input type="text" name="weight" value="${esc(record.weight ?? '')}" inputmode="decimal" placeholder="未入力"><span>kg</span></div></label></div>
    ${errorField()}<div class="form-actions">${button('home-workout-sets', '内訳に戻る', {id:ex.id, class:'button button-light'})}<button type="submit" class="button button-primary">変更を保存</button></div></form>`);
  $('#home-set-form [data-action="home-workout-sets"]').dataset.page = Math.floor((number - 1) / 30);
  editingDrafts.set($('#home-set-form'), {list:'workouts', original:record, offset});
}
function favoriteExercises() {
  const ids = state.settings.favorites;
  const selected = ids.includes(currentSetExercise) ? currentSetExercise : ids[0];
  const picker = ids.length > 1 ? `<label class="favorite-picker" for="favorite-exercise"><span class="sr-only">記録する種目</span>
    <span class="favorite-choice"><span class="favorite-name" aria-hidden="true">${esc(exerciseDisplayName(exById(selected)))}</span><select id="favorite-exercise">${ids.map(id => `<option value="${esc(id)}"${id === selected ? ' selected' : ''}>${esc(exerciseDisplayName(exById(id)))}</option>`).join('')}</select>${icon('chevron')}</span></label>` : '';
  return `<section class="favorite-exercises" aria-label="いつもの種目">
    <div class="favorite-workspace">${picker}<div class="quick-set-grid">${ids.map(id => quickSetCard(exById(id), false, null, id === selected)).join('')}</div></div>
    <div class="favorite-actions">${button('favorites', ids.length ? '種目を入れ替える' : 'いつもの種目を選ぶ', { class:'text-button', icon:'edit' })}${recordHelpButton()}</div></section>`;
}
function workoutPage() {
  const tools = `<div class="workout-heading-tools">${button('history','記録を見る',{class:'button button-light workout-history',icon:'history'})}${button('timer','タイマー',{class:'button button-light',icon:'timer',label:'休憩タイマー'})}</div>`;
  const heading = `<header class="workout-log-heading">${pageTitle('筋トレを記録')}${tools}</header>`;
  const view = currentWorkoutView();
  const modes = [['favorites', 'いつもの種目'], ['catalog', '種目を探す'], ['routines', 'ルーティン']];
  const tabs = modes.map(([id, label]) => `<button type="button" data-action="workout-view" data-id="${id}" aria-pressed="${id === view}">${label}</button>`).join('');
  let picker;
  if (view === 'catalog') picker = workoutCatalog();
  else if (view === 'favorites') picker = favoriteExercises();
  else if (routineById(selectedRoutineId)) picker = routineSession(routineById(selectedRoutineId), state, { esc, button, quickSetCard, help:recordHelpButton() });
  else {
    picker = routineOverview({ state, date:routineDate || today(), today:today(), week:currentJourney().week.days, esc, button, help:recordHelpButton() });
  }
  return `<div class="workout-log"><div class="workout-navigation">${heading}<div class="workout-toolbar"><div class="workout-modes" role="group" aria-label="筋トレの入力方法">${tabs}</div></div></div>${workoutDraftEntries()}${view === 'catalog' ? recordHelpButton() : ''}${picker}</div>`;
}
function workoutCatalog() {
  const options = PARTS.map(part => `<option value="${part.id}" ${part.id === exercisePart ? 'selected' : ''}>${part.name}</option>`).join('');
  const todaySets = new Map();
  for (const row of summary.todayWorkouts) todaySets.set(row.exerciseId, (todaySets.get(row.exerciseId) || 0) + row.sets);
  const catalog = exercisesFor(state);
  const card = ex => {
    const sets = todaySets.get(ex.id) || 0;
    const favorite = state.settings.favorites.includes(ex.id) ? `<span class="exercise-favorite" role="img" aria-label="お気に入り">${icon('star')}</span>` : '';
    const todayTotal = sets ? `<small class="exercise-today">今日 ${sets}セット</small>` : '';
    return `<article class="exercise-choice" data-exercise-id="${ex.id}"><h2><button type="button" class="exercise-toggle" data-action="select-exercise" data-id="${ex.id}" aria-expanded="false" aria-controls="exercise-editor-${ex.id}"><strong>${esc(ex.name)}</strong>${ex.custom ? '<small class="exercise-origin">自作</small>' : ''}${favorite}${todayTotal}<span class="exercise-primary">${ex.primary.map(partName).join('・')}</span>${icon('chevron')}</button></h2><div class="exercise-editor" id="exercise-editor-${ex.id}" hidden></div></article>`;
  };
  const recent = recentExerciseIds(state);
  const shortcuts = recent.map(id => button('recent-exercise', esc(exerciseDisplayName(exById(id))), { id, class: 'button button-light' }));
  const groups = EXERCISE_GROUPS.map(group => {
    const items = catalog.filter(ex => exerciseGroup(ex) === group.id);
    return `<details class="exercise-group" data-group="${group.id}"><summary data-action="toggle-exercise-group" data-id="${group.id}"><span class="group-icon">${icon(group.icon)}</span><span class="group-title"><strong>${group.name}</strong><small>${group.hint}</small></span><span class="group-count">${items.length}種目</span>${icon('chevron')}</summary><div class="exercise-group-items">${items.map(card).join('')}</div></details>`;
  });
  return `<section class="workout-search" aria-label="種目を探す"><form id="exercise-search-form" class="exercise-search-controls" role="search"><label class="search-field">${icon('search')}<input id="exercise-search" type="search" enterkeyhint="search" placeholder="例：腕立て・ダンベル・おなか" aria-label="種目・部位・器具を検索" value="${esc(exerciseQuery)}"></label><select id="exercise-part" aria-label="部位で絞り込む"><option value="">全部位</option>${options}</select></form>
    <div class="catalog-tools"><div class="exercise-match-count"><p id="exercise-count" class="finder-count" role="status"></p>${button('clear-exercise-search','解除',{class:'text-button clear-exercise-search',label:'検索条件を解除'})}</div><label class="custom-scope" ${state.customExercises.length || customOnly ? '' : 'hidden'}><input id="exercise-custom-only" type="checkbox" ${customOnly ? 'checked' : ''}>自作のみ</label>${button('new-exercise','種目を作成',{class:'button button-light',icon:'plus'})}</div></section>
    ${recent.length ? `<section class="recent-exercises"><h2>最近やった種目</h2><div>${shortcuts.join('')}</div></section>` : ''}
    <div class="exercise-picker">${groups.join('')}</div>
    ${state.settings.recordsOnly ? '' : '<details class="workout-xp-help"><summary>経験値のつき方</summary><p>セット数に応じて部位ごとの経験値が増えます。1部位につき1日60XPまで（食事ボーナス前）。上限に達した後も記録できます。</p></details>'}`;
}
function foodPage() {
  const diaryOpen = $('#today-meals')?.open;
  const todaysMeals = [...summary.todayMeals].sort(newestHistoryFirst);
  const foodsById = new Map(state.foods.map(f => [f.id, f]));
  const sets = state.mealSets.map(set => {
    const items = set.foodIds.map((id, index) => {
      const food = foodsById.get(id);
      return `${esc(food.name)} ${esc(portionLabel(food.amount, set.portions?.[index]))}`;
    });
    const actions = `<p>${items.join('・')}</p><div class="food-buttons">${button('log-set', mealSlotLabel(selectedMealSlot) + 'にまとめて記録', { id: set.id, class: 'button button-primary', label: set.name + 'を' + mealSlotLabel(selectedMealSlot) + 'にまとめて記録' })}${button('portion-set', '今回の量を変更', { id: set.id, class: 'button button-light' })}</div>`;
    const edit = button('edit-set', icon('edit'), { id: set.id, class: 'icon-button', label: set.name + 'を編集' });
    if (set.id === BREAKFAST.id && set.name === BREAKFAST.name && selectedMealSlot !== 'breakfast') {
      return `<details class="routine-meal"><summary>${esc(set.name)}</summary>${actions}${edit}</details>`;
    }
    return `<article class="routine-meal"><div class="routine-heading"><h3>${esc(set.name)}</h3>${edit}</div>${actions}</article>`;
  }).join('');
  const diary = [...Object.keys(MEAL_SLOTS), undefined].map(slot => {
    const meals = todaysMeals.filter(r => r.mealSlot === slot);
    if (!meals.length) return '';
    const rows = meals.map(r => ({ ...r, kind: 'food' }));
    return `<section class="meal-log-group" id="meal-log-${slot || 'unassigned'}" tabindex="-1"><h3>${mealSlotLabel(slot)} <small>${meals.length}品</small></h3>${nutritionGrid(mealNutrition(meals))}${recordsList(rows, true)}</section>`;
  }).join('');
  const mobile = mobileLayout.matches;
  const previous = !mobile && previousMeal(state.meals, lastDate, selectedMealSlot);
  const results = mobile ? null : currentFoodResults();
  const search = mobile ? mealEntry.foodComposer() : `<label class="food-search">${icon('search')}<input type="search" id="food-search" aria-label="料理名・食品名で検索" aria-controls="food-results" placeholder="料理・食品を検索" value="${esc(foodQuery)}"></label>
    <div class="food-catalog-bar"><button type="button" class="text-button" data-action="food-browse" aria-expanded="${foodBrowseOpen}" aria-controls="food-catalog"><span id="food-result-count" aria-live="polite">${results.label}</span></button>
    ${button('quick-meal-entry', '名前だけで記録', { class:'text-button meal-name-entry' })}</div>`;
  const catalog = mobile ? '' : `<div id="food-catalog">${foodFilters(state.foods, foodCategory)}
    <div id="food-results" aria-label="料理・食品の候補" role="region"${foodBrowseOpen ? '' : ' hidden'}>${results.html}</div></div>`;
  const entryTools = `<div class="meal-input-options"><details class="meal-entry-methods"><summary>写真・包装表示・食材から入力</summary><div class="food-entry-tools">
    ${button('meal-photo', '写真から記録 <small class="photo-trial">試験中</small>', { class: 'text-button', icon: 'camera' })}
    ${button('new-food', '包装の表示から登録', { class: 'text-button', icon: 'plus' })}<span id="ingredient-link">${ingredientLink()}</span>
    ${button('ingredient-meal', '複数の食材で料理を記録', { class: 'text-button' })}</div></details>${recordHelpButton()}</div>`;
  const canReuse = !mobile && state.meals.some(meal => meal.date !== lastDate || meal.mealSlot !== selectedMealSlot);
  return `${pageHeading('食事を記録', '食べたものと量から、栄養を自動で集計します。')}
    ${mealEntryCard({ meals: todaysMeals, selected: selectedMealSlot, search, catalog, catalogOpen: foodBrowseOpen, entryTools, previous, previousDateLabel: previous && labelDate(previous.date), canReuse, button })}
    <section class="food-summary"><div class="food-summary-heading"><h2>今日の記録分</h2>${todaysMeals.length ? '' : '<small>未記録</small>'}</div>${dailyNutrition(summary.nutrition, todaysMeals.length, currentCalorieTarget())}
      ${diary ? `<details class="food-diary" id="today-meals"${diaryOpen ? ' open' : ''}><summary>記録した${todaysMeals.length}品の内訳</summary>${diary}</details>` : ''}</section>
    ${mobile ? `<details class="food-section entry-management"><summary>いつもの食事を管理</summary>${state.meals.length ? button('meal-reuse','過去の献立から使う',{class:'text-button'}) : ''}` : '<section class="food-section food-start"><div class="section-heading"><h2>いつもの食事</h2></div>'}
      ${sets || '<p class="gentle-empty">よく食べる組み合わせをセットにすると、1タップで記録できます。</p>'}
      ${button('new-set', 'セットを作る', { class: 'text-button', icon: 'plus' })}${mobile ? '</details>' : '</section>'}
    <details class="nutrition-source"><summary>栄養値の目安と出典</summary><p>栄養値は目安です。市販品は商品表示に合わせて編集できます。一般食品の出典は文部科学省「日本食品標準成分表（八訂）増補2023年」です。料理の値は成分表からの推定です。『外食』は一般的な外食の盛り、『家庭の量』は家庭料理の量の目安です。市販品は包装の表示を登録すると正確です。</p></details>`;
}
function openMealReuse() {
  const date = today(), slot = selectedMealSlot;
  const groups = reusableMeals(state.meals, date, slot);
  if (!groups.length) return;
  openModal('履歴から使う', `今日の${mealSlotLabel(slot)}に入れる食品と量を選んでください。`, `<form id="meal-reuse-form">
    <label class="field meal-choice">コピー元の食事<select name="source"></select></label>
    <div data-reuse-rows></div><h3 class="portion-total-label">今回の記録分</h3><div data-reuse-preview aria-live="polite"></div>
    ${formActions(mealSlotLabel(slot) + 'に記録')}</form>`);
  mountMealReuse($('#meal-reuse-form'), groups, slot, items => {
    if (date !== today()) { refreshDate(); return; }
    const records = items.map(({ food, portions }) => makeMeal(food, date, portions, slot));
    saveMeals(clone(state), records, records.length + '品', true);
  }, summary.todayMeals.filter(meal => meal.mealSlot === slot));
}
function toggleFoodResults(open) {
  foodBrowseOpen = open;
  $('[data-action="food-browse"]').setAttribute('aria-expanded', String(open));
  $('#food-results').hidden = !open;
  const reuse = $('#meal-entry-reuse');
  if (reuse) {
    const catalog = $('#food-catalog');
    if (open && catalog.nextElementSibling !== reuse) catalog.after(reuse);
    if (!open && catalog.previousElementSibling !== reuse) catalog.before(reuse);
  }
}
function currentFoodResults() {
  return foodSearchResults(state.foods, state.meals, foodQuery, extraFoodRows, button, foodCategory);
}
function updateFoodResults() {
  const results = currentFoodResults();
  $('#ingredient-link').innerHTML = ingredientLink();
  $('#food-result-count').textContent = results.label;
  $('#food-results').innerHTML = results.html;
}
let foodSearchFullHeight = 0, foodScrollFrame = 0;
function showFoodCandidateAboveKeyboard() {
  const focused = document.activeElement?.id;
  if (foodScrollFrame || !['food-search','entry-query'].includes(focused) || !foodQuery.trim()) return;
  const viewport = window.visualViewport;
  if (!viewport || viewport.scale > 1.05 || foodSearchFullHeight - viewport.height < 100) return;
  foodScrollFrame = requestAnimationFrame(() => {
    foodScrollFrame = 0;
    const input = document.activeElement;
    if (input?.id !== focused || !input.value.trim() || (focused === 'food-search' && !foodBrowseOpen) || foodSearchFullHeight - viewport.height < 100) return;
    const first = $('#food-results .entry-match button') || $('#food-results .food-buttons .button, #food-results .custom-food-add');
    if (!first) return;
    const top = viewport.offsetTop;
    const nav = $('.sidebar').getBoundingClientRect();
    const bottom = Math.min(top + viewport.height, nav.top > top ? nav.top : Infinity);
    const hidden = first.getBoundingClientRect().bottom - (bottom - 12);
    const room = input.getBoundingClientRect().top - (top + 8);
    const distance = Math.min(hidden, room);
    if (distance > 1) window.scrollBy({ top: distance, behavior: 'instant' });
  });
}
window.visualViewport?.addEventListener('resize', showFoodCandidateAboveKeyboard);

function ingredientLink() {
  const { name, ml, invalid } = foodSearchQuantity(foodQuery);
  if (invalid || ml != null) return '';
  const count = findIngredients(name, state.foods).length;
  if (!count) return '';
  const label = `食材をグラムで記録（${count.toLocaleString('ja-JP')}件）`;
  return button('ingredient-picker', foodQuery.trim() ? label : '食材をグラムで記録', { class: 'text-button', icon: 'search', label });
}
function openIngredientMeal() {
  const { name, grams } = foodSearchQuantity(foodQuery);
  openModal('複数の食材で料理を記録', '料理全体に使った食材を加え、食べた割合を選びます。', '<div id="ingredient-meal"></div>');
  mountIngredientMeal($('#ingredient-meal'), {
    foods: state.foods, query:name, grams, mealSlotField:mealSlotField(selectedMealSlot), dateFields:dateFields(today()), formActions,
    onSave(foods, portions, form) {
      const date = form.elements.date.value;
      if (!withinInputWindow(date)) return formError(form, '記録日は今日から7日前までを選んでください。');
      const records = foods.map(food => makeMeal(food, date, portions, form.elements.mealSlot.value));
      saveMeals(clone(state), records, records.length + '品', true);
    },
  });
}
function openIngredientPicker() {
  openModal('食材をグラムで記録', '生・ゆで・焼きなどの状態と、食べた部分の重さを選びます。', `
    <details class="food-details"><summary>記録日</summary>${dateFields(today())}</details>
    ${mealSlotField(selectedMealSlot)}<label class="checkbox-field"><input type="checkbox" id="keep-ingredient">この重さを定番にも保存</label>
    <div id="weighed-ingredient"></div><p class="form-error" role="alert"></p>`);
  const { name, grams } = foodSearchQuantity(foodQuery);
  mountIngredientPicker($('#weighed-ingredient'), { query: name, grams, label: 'この量で記録', foods: state.foods,
    onCreate: name => foodForm(null, null, { name, amount: '100g' }),
    onPick(food) {
      const date = $('#modal [name=date]').value;
      if (!withinInputWindow(date)) { $('#modal .form-error').textContent = '記録日は今日から7日前までを選んでください。'; return false; }
      const next = clone(state);
      if ($('#keep-ingredient').checked && !next.foods.some(f => f.id === food.id)) next.foods.unshift(food);
      return saveMeals(next, [makeMeal(food, date, 1, $('#modal [name=mealSlot]').value)], food.name, true);
    },
  });
}
let openJourneySections = [];
let chartRange = 30, calendarMonth = null, calendarView = 'all', journeyDestination = null;
let renderedRecordsOnly = state.settings.recordsOnly;
function render() {
  if (renderedRecordsOnly !== state.settings.recordsOnly) {
    renderedRecordsOnly = state.settings.recordsOnly;
    stopRecordCelebration();
    clearTimeout(toastTimer);
    $('#toast').classList.remove('visible');
    $('#toast').replaceChildren();
    journeyDestination = null;
  }
  const weightPanel = $('#modal[open] #weight-review:not([hidden])');
  if (weightPanel) renderWeightReview(weightPanel, state.weights, today(), state.settings.profile.goalKg);
  currentSummary();
  document.documentElement.classList.toggle('reduce-motion', state.settings.reducedMotion);
  const active = document.activeElement;
  const weightSelection = active?.matches('.quick-set-form [name=weight]') ? [active.selectionStart, active.selectionEnd] : null;
  if ($('.view-journey')) openJourneySections = [...document.querySelectorAll('[data-journey-section][open]')].map(el => el.dataset.journeySection);
  const focusedShelf = active?.matches('[data-journey-section] > summary') && active.parentNode.dataset.journeySection;
  const restoreFocus = active?.closest('#app') && active.dataset.action ? { action: active.dataset.action, id: active.dataset.id } : null;
  $('#app').innerHTML = `${header()}<main id="main" class="view-${tab}" tabindex="-1">${storageError ? `<div class="error-banner" role="alert">${esc(storageError)}</div>` : ''}${tab === 'home' ? home() : tab === 'workout' ? workoutPage() : tab === 'journey' ? journeyPage(state, summary, currentJourney().journey, currentJourney().week, comparisonBack, memoryLimit, state.settings.recordsOnly ? null : currentDigest(), recentExerciseDays(), { partGrid: state.settings.recordsOnly ? '' : partGrid(), before: recordComparison, compareBefore, date: currentJourney().date, range: chartRange, month: calendarMonth || today().slice(0, 7), calendarView }) : tab === 'menu' ? menuPage() : foodPage()}<footer class="page-footer"><span class="footer-brand">BODYARC</span><span>記録はこのブラウザに保存されます。</span></footer></main>`;
  if (tab === 'journey') {
    for (const shelf of document.querySelectorAll('[data-journey-section]')) {
      shelf.open = openJourneySections.includes(shelf.dataset.journeySection);
      if (shelf.dataset.journeySection === focusedShelf) shelf.querySelector('summary').focus({ preventScroll: true });
    }
  }
  mountMealDock();
  mealEntry.mount();
  paintCharacters($('#app'));
  if (tab === 'workout') {
    if (currentWorkoutView() === 'catalog') filterExercises();
    else document.querySelectorAll('main .quick-set-form').forEach(validateQuickSet);
  }
  if ($('#modal').open) {
    if ($('#workout-form')) updateWorkoutPreview();
    if ($('#workout-sets-form')) updateSetGrowthPreview();
  }
  if (active?.matches('.quick-set-form input')) {
    const form = document.querySelector(`.quick-set-form[data-exercise="${active.form.dataset.exercise}"]`);
    const input = form?.elements.namedItem(active.name);
    restoringQuickFocus = true;
    input?.focus({ preventScroll:true });
    restoringQuickFocus = false;
    if (input && weightSelection) input.setSelectionRange(...weightSelection);
  }
  if (active?.matches('.quick-set-form [type=submit]')) document.querySelector(`.quick-set-form[data-exercise="${active.form.dataset.exercise}"] [type=submit]`)?.focus({ preventScroll:true });
  if (restoreFocus) [...document.querySelectorAll('[data-action]')].find(el => el.dataset.action === restoreFocus.action && el.dataset.id === restoreFocus.id)?.focus({ preventScroll: true });
}
async function copyContinuity() {
  const text = continuityText(continuityReview(state, today()));
  try {
    await navigator.clipboard.writeText(text);
    toast('振り返りをコピーしました。体重の値は含みません。');
  } catch {
    // クリップボードが使えないブラウザでは、選んでコピーできる形で見せる。
    openModal('続け方の振り返り', '長押しで選んでコピーできます。体重の値は含みません。', `<textarea class="continuity-text" readonly rows="12">${esc(text)}</textarea>`);
    $('#modal .continuity-text')?.select();
  }
}
let toastOrigin = null;
function toast(message, undo = false, undoLabel = '取り消す', praise = null) {
  toastOrigin = tab;
  $('#toast').hidden = false;
  clearTimeout(toastTimer);
  const savedMark = undo || praise ? icon('check') : '';
  $('#toast').innerHTML = `${savedMark}<span>${esc(message)}${dailyPraiseNote(praise)}</span>${undo ? button('undo', esc(undoLabel), { class: 'toast-undo' }) : ''}${button('dismiss-toast', icon('close'), { class: 'toast-close', label: '通知を閉じる' })}`;
  $('#toast').classList.add('visible');
  toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), undo ? 15000 : 6500);
}

async function saveSafety(patch) {
  const expected = sourceRaw;
  try { return await lockedWrite(() => expected === sourceRaw && saveSafetyNow(patch)); }
  catch { return false; }
}
function saveSafetyNow(patch) {
  if (storageError) return false;
  try {
    if (localStorage.getItem(STORAGE_KEY) !== sourceRaw) return false;
    const next = clone(state); Object.assign(next.settings.dataSafety, patch);
    const valid = validateState(next), raw = JSON.stringify(valid);
    localStorage.setItem(STORAGE_KEY, raw); sourceRaw = raw; state = valid;
    return true;
  } catch { return false; }
}
function installAdvice() {
  if (!shouldSuggestInstall(state, currentJourney().journey.days)) return '';
  return `<aside class="install-advice" aria-label="記録を守る案内"><div><strong>相棒をホーム画面にも。</strong><p>3日分の記録が積み重なりました。ホーム画面に追加すると開きやすくなります。記録はJSONにも残しておけます。</p></div><div class="settings-buttons">${button('install-app', '追加方法を見る', { class: 'button button-light' })}${button('dismiss-install', 'この案内を閉じる', { class: 'text-button' })}</div></aside>`;
}
async function showInstallHelp() {
  try {
    if (await installApp() !== 'manual') return;
    if (isIOSSafari()) { await saveSafety({ installDismissed: true }); render(); }
    openModal('ホーム画面に追加', state.settings.recordsOnly ? '' : 'いつもの場所から、相棒に会えるように。', `<p>Safariでは「共有」メニューから「ホーム画面に追加」を選び、「追加」を押してください。ほかのブラウザではメニューの「アプリをインストール」などを確認してください。</p><p>追加前に、記録をJSONで書き出しておくと安心です。追加したアプリに記録が表示されない場合は、設定の「JSONから復元」で引き継げます。</p><p class="field-help">ホーム画面への追加や保存領域の永続化は、バックアップの代わりにはなりません。</p>${button('export', 'バックアップを書き出す', { class: 'button button-primary', icon: 'download' })}`);
  } catch { toast('追加できませんでした。ブラウザの共有メニューからお試しください。'); }
}
async function maybeBackupReminder() {
  if (storageError || document.visibilityState !== 'visible' || shareDialog.open || dayAward.open || $('#modal').open || $('#toast').classList.contains('visible') || !shouldRemindBackup(state)) return;
  if (!await saveSafety({ backupReminderShown: true, backupReminderAt: new Date().toISOString() })) return;
  toast('積み重ねた記録を、ファイルにも残しませんか。しばらくバックアップを書き出していません。');
  clearTimeout(toastTimer);
  $('#toast').insertAdjacentHTML('beforeend', button('export', '書き出す', { class: 'toast-undo' }));
}
function backupMessage(message, error = true) {
  const modal = $('#modal');
  if (!modal.open) { toast(message); return; }
  let notice = modal.querySelector('#backup-message');
  if (!notice) {
    notice = document.createElement('p'); notice.id = 'backup-message';
    (modal.querySelector('#import-file')?.closest('.settings-section') || modal.querySelector('.modal-content')).append(notice);
  }
  notice.className = error ? 'form-error' : 'field-help';
  notice.setAttribute('role', error ? 'alert' : 'status');
  notice.textContent = message;
  if (error) { notice.tabIndex = -1; notice.focus(); }
  else notice.removeAttribute('tabindex');
}
async function exportBackup() {
  if (storageError) { backupMessage('元データの保存ボタンから、読み込めなかったデータを書き出してください。'); return; }
  try {
    if (localStorage.getItem(STORAGE_KEY) !== sourceRaw) { backupMessage('別の画面で更新されています。最新の記録を読み込んでから書き出してください。'); return; }
    const patch = { lastBackupAt: new Date().toISOString(), backupReminderShown: false, backupReminderAt: null };
    const exported = clone(state); Object.assign(exported.settings.dataSafety, patch);
    download(serializeBackup(exported), `BODYARC-backup-${today()}.json`);
    const saved = await saveSafety(patch);
    if (saved && tab === 'menu') render();
    if ($('#modal[open] #import-file')) backupModal();
    backupMessage(saved ? '書き出しを開始しました。ファイルが保存されたことを確認してください。' : '書き出しを開始しましたが、最終日時を保存できませんでした。保存したファイルをご確認ください。', !saved);
  } catch { backupMessage('書き出しを開始できませんでした。もう一度お試しください。'); }
}

function sound() {
  if (!state.settings.sound) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination); osc.frequency.setValueAtTime(660, ctx.currentTime); osc.frequency.setValueAtTime(880, ctx.currentTime + .08);
    gain.gain.setValueAtTime(.035, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .23); osc.start(); osc.stop(ctx.currentTime + .24); osc.onended = () => ctx.close();
  } catch { /* 音声非対応のブラウザでも記録を続行 */ }
}
const editingDrafts = new WeakMap();
function activeEntryForm() {
  return $('#modal').open ? $('#modal form:is(#weight-form,#home-set-form,#quick-set-date-form,#workout-sets-form,#workout-form,#food-form,#portion-form,#entry-detail-form,#custom-exercise-form,#routine-form)') : null;
}
function currentEditRow(edit) {
  return edit.list === 'workoutRoutines' ? routineById(edit.original.id) : state[edit.list].find(row => row.id === edit.original.id);
}
function checkEditTarget(form) {
  const edit = editingDrafts.get(form);
  if (!edit) return true;
  const latest = currentEditRow(edit);
  const conflict = JSON.stringify(latest) !== JSON.stringify(edit.original) || edit.ingredients?.some(food =>
    JSON.stringify(state.foods.find(row => row.id === food.id)) !== JSON.stringify(food));
  const submit = form.querySelector('[type=submit]');
  if (edit.list === 'meals' && form.id === 'food-form') {
    const remove = $('#modal .meal-edit-delete button');
    if (remove) remove.disabled = conflict;
  }
  let notice = form.querySelector('.draft-conflict');
  if (!conflict) {
    if (notice) { notice.remove(); submit.disabled = false; edit.refresh?.(); }
    return true;
  }
  submit.disabled = true;
  if (!notice) {
    notice = document.createElement('div'); notice.className = 'draft-conflict draft-update-notice';
    notice.setAttribute('role', 'alert'); form.prepend(notice);
  }
  notice.innerHTML = latest
    ? `別の画面でこの内容が更新されました。入力中の内容は下に残っています。${button('reload-edit', '最新の内容を開き直す', { class: 'text-button' })}`
    : '別の画面でこの内容が削除されました。入力中の内容は下で確認できます。';
  const prompt = $('#meal-delete-prompt[open]');
  if (prompt && form.id === 'food-form') {
    prompt.close();
    notice.tabIndex = -1;
    notice.focus();
  }
  return false;
}
function noticeDraftUpdate(form, message) {
  let notice = form.querySelector('.draft-update-notice:not(.draft-conflict)');
  if (!notice) { notice = document.createElement('p'); notice.className = 'draft-update-notice'; notice.setAttribute('role', 'status'); form.prepend(notice); }
  notice.textContent = message;
}
function saveFailure(message, sameView = true) {
  if (!sameView) { toast('先ほどの保存：' + message); return false; }
  // Native dialogs cover toasts; forms and non-form settings both need an inline error.
  const form = $('#modal').open ? $('#modal form') : null;
  if (form?.querySelector('.form-error')) formError(form, message);
  else if ($('#modal').open) {
    let notice = $('#modal .modal-save-error');
    if (!notice) {
      notice = document.createElement('p'); notice.className = 'form-error modal-save-error'; notice.setAttribute('role', 'alert');
      $('#modal .modal-content').prepend(notice);
    }
    notice.textContent = message;
    $('#modal').scrollTop = 0;
  }
  toast(message);
  return false;
}
// Dialogs reuse the same <dialog>. Its content identifies the particular form
// or confirmation that submitted a save, even when the next title is identical.
function captureSaveView() {
  const dialog = $('#modal'), route = location.hash, open = dialog.open;
  const content = open ? dialog.querySelector('.modal-content') : null;
  return () => location.hash === route && dialog.open === open &&
    (!open || dialog.querySelector('.modal-content') === content);
}
let pendingRecordWrite = false;
async function commit(next, message, options = {}) {
  if (pendingRecordWrite) return saveFailure('先ほどの保存を処理しています。入力は残っています。');
  const expected = sourceRaw, stillHere = captureSaveView();
  const form = $('#modal[open] form');
  const controls = form?.closest('.modal-content')?.querySelectorAll('input, select, textarea, button') || [];
  const fields = [...controls].filter(field => !field.disabled &&
    !field.matches('[data-action="close-modal"],[data-action="history-back"],[data-action="history-delete-back"]'));
  if (form) form.setAttribute('aria-busy', 'true');
  for (const field of fields) field.disabled = true;
  function releaseFields() {
    for (const field of fields.splice(0)) field.disabled = false;
    form?.removeAttribute('aria-busy');
  }
  pendingRecordWrite = true;
  function protectPendingSave(event) {
    event.preventDefault();
    event.returnValue = '';
  }
  window.addEventListener('beforeunload', protectPendingSave);
  let status;
  const waiting = setTimeout(() => {
    if (!stillHere()) return;
    const heading = $('#modal[open] .modal-header > div');
    if (heading) {
      status = document.createElement('p');
      status.setAttribute('role', 'status');
      status.textContent = '保存中…';
      heading.append(status);
    } else {
      toast('保存中…');
      status = $('#toast > span');
    }
  }, 200);
  try {
    return await lockedWrite(() => {
      releaseFields();
      return commitNow(expected, next, message, options, stillHere());
    });
  }
  catch { return saveFailure('このブラウザでは記録の保存を開始できませんでした。入力は残っています。', stillHere()); }
  finally {
    releaseFields();
    pendingRecordWrite = false;
    window.removeEventListener('beforeunload', protectPendingSave);
    clearTimeout(waiting);
    if (status?.isConnected && status.parentElement === $('#toast')) $('#toast').classList.remove('visible');
    else status?.remove();
  }
}
function commitNow(expected, next, message, { allowRecovery = false, celebrate = false, close = true, event = null, resetContext = false, undoable = true } = {}, sameView = true) {
  if (storageError && !allowRecovery) return saveFailure('保存データを保護中です。入力内容は残っています。メニューの「バックアップとオフライン」から復元してください。', sameView);
  try {
    const currentRaw = localStorage.getItem(STORAGE_KEY);
    if (currentRaw !== sourceRaw || currentRaw !== expected) {
      const draft = activeEntryForm();
      sourceRaw = currentRaw; undoState = null; feedback = null; activeParts = []; clearComparison();
      try { state = currentRaw ? validateState(JSON.parse(currentRaw)) : emptyState(); }
      catch { storageError = '別の画面の保存データを読み込めませんでした。元データを保護しています。メニューの「バックアップとオフライン」を確認してください。'; }
      render();
      if (!draft && sameView) closeModal();
      else if (draft && !storageError && !checkEditTarget(draft)) return false;
      return saveFailure(storageError || (draft ? '別の画面の変更を反映しました。入力内容は残っています。記録が重複しないか確認して、もう一度保存してください。' : '別の画面で記録が更新されました。内容を確認してもう一度操作してください。'), sameView);
    }
    const valid = validateState(next);
    if (allowRecovery && state.settings.praisedOn === today()) valid.settings.praisedOn = today();
    valid.collection = mergeCollections(state.collection, valid.collection);
    const persistNow = needsPersistence(valid, event);
    if (persistNow) valid.settings.dataSafety.persistRequested = true;
    const date = today(), before = currentSummary(date), after = derive(valid, date);
    const preserveContext = !event && !allowRecovery && !resetContext && settingsOnlyChange(state, valid);
    const nextFeedback = event ? recordFeedback(state, valid, event, today()) : null;
    const snapshot = captureComparison(state, valid, event, before, after);
    if (nextFeedback && ['weight', 'meal', 'workout'].includes(event.kind)) {
      const previous = currentJourney().journey;
      const dates = continuedDates(valid, today());
      nextFeedback.praise = dailyPraise(previous, dates, nextFeedback, today(), state.settings.praisedOn);
      if (nextFeedback.praise) valid.settings.praisedOn = nextFeedback.date;
      if (!valid.settings.recordsOnly) {
        nextFeedback.backgroundReward = newlyAvailableBackground(valid.settings, previous.days, dates.length);
        nextFeedback.badge = earnedBadges(valid, today()).find(badge => !previous.badges.some(before => before.id === badge.id));
        const latest = albumProgress(dates.length).latest;
        if (latest && latest.days > previous.days) nextFeedback.albumArt = latest;
      }
    }
    let reaction = null;
    try {
      reaction = celebrate && !nextFeedback?.praise?.milestone && !valid.settings.recordsOnly && document.visibilityState === 'visible' ? recordCelebration(state, valid, event, today(), { beforeSummary: before, afterSummary: after }) : null;
    } catch { /* A cosmetic failure cannot block a valid record. */ }
    const raw = JSON.stringify(valid);
    localStorage.setItem(STORAGE_KEY, raw);
    if (allowRecovery) weightDrafts.clear();
    else weightDrafts.reconcile(valid.weights);
    if (allowRecovery) {
      detachedQuickDraft = null;
      workoutDrafts.clear();
      mealEntry.clearDrafts();
      restoreFoodLookup();
    }
    if (allowRecovery) quickSetDrafts.clear();
    else if (event?.kind === 'workout' && Object.hasOwn(event, 'draftRoutineId')) {
      const saved = valid.workouts.find(row => row.id === event.id);
      if (saved) {
        quickSetDrafts.remove(saved.exerciseId, event.draftRoutineId);
        if (saved.exerciseId === detachedQuickDraft?.exerciseId && event.draftRoutineId === detachedQuickDraft.routineId) detachedQuickDraft = null;
      }
    }
    undoState = undoable ? clone(state) : null; undoWasSettings = preserveContext;
    if (!preserveContext) {
      stopRecordCelebration(); clearTimeout(animationTimer);
      receiptExpanded = false;
      recordUndoState = nextFeedback || event?.kind === 'edit' ? clone(state) : null;
      feedback = nextFeedback; recordComparison = snapshot; compareBefore = false;
      activeParts = celebrate && !valid.settings.recordsOnly ? PARTS.filter(p => after.parts[p.id].xp > before.parts[p.id].xp).map(p => p.id) : [];
    }
    if (homeFacingChanged(state.settings, valid.settings)) homeBackOverride = null;
    sourceRaw = raw; state = valid; storageError = '';
    summaryState = valid; summaryDate = date; summary = after;
    if (reaction && !preserveContext) {
      const back = homeBack();
      recordReaction = { ...reaction, reducedMotion: reducedMotion(), scrollX: window.scrollX, scrollY: window.scrollY };
      if (!recordReaction.reducedMotion) recordReaction.studioBack = studioReactionBack(reaction.parts, back);
      try {
        const logged = tab === 'workout' && valid.workouts.find(row => row.id === event.id);
        let inlineGrowth = null;
        if (logged && currentWorkoutView() === 'catalog' && selectedExercise === logged.exerciseId) {
          const ex = exById(logged.exerciseId);
          const rows = [...ex.primary, ...ex.secondary].map(id => ({
            id, name: partName(id), primary: ex.primary.includes(id), before: before.parts[id], after: after.parts[id],
            gain: reaction.parts.find(part => part.id === id)?.xp || 0,
          }));
          const nextSet = workoutGrowth(valid, after, ex);
          const differentTargets = rows.some((row, i) => (row.gain > 0) !== (nextSet[i].gain > 0));
          inlineGrowth = { exerciseId: ex.id, result: growthContent(rows, true) };
          if (differentTargets) {
            inlineGrowth.savedFigure = growthFigureView(ex, rows, after.parts, {
              bodyType: valid.settings.bodyType, flipped: flippedGrowthExercise === ex.id, interactive: false,
            }).figure;
          }
        }
        celebrationPlayer.play(reaction, { parts: after.parts, bodyType: state.settings.bodyType, back: recordReaction.studioBack ?? back, reducedMotion: recordReaction.reducedMotion, inlineGrowth });
      }
      catch { stopRecordCelebration(); }
    }
    if (persistNow) void requestPersistence();
    if (close && sameView) closeModal();
    render();
    const gained = Math.round((after.totalXP - before.totalXP) * 10) / 10;
    const leveled = PARTS.filter(p => after.parts[p.id].level > before.parts[p.id].level).map(p => p.name);
    const details = celebrate && !valid.settings.recordsOnly ? gained > 0 ? ` +${num(gained)}XP${leveled.length ? ` · ${leveled.join('・')}がレベルアップ！` : ''}` : ' 履歴に保存しました。' : '';
    const receipt = $('#modal').open ? null : tab === 'workout' ? [...document.querySelectorAll('[data-current-receipt]')].find(row => row.getClientRects().length) : $('.record-confirmation') || $('.record-receipt');
    const receiptBounds = receipt?.getBoundingClientRect();
    const visibleBottom = window.innerWidth <= 760 ? $('.sidebar').getBoundingClientRect().top : window.innerHeight;
    const timerBounds = $('#rest-timer:not([hidden])')?.getBoundingClientRect();
    const behindTimer = receiptBounds && timerBounds &&
      receiptBounds.left < timerBounds.right && receiptBounds.right > timerBounds.left &&
      receiptBounds.top < timerBounds.bottom && receiptBounds.bottom > timerBounds.top;
    const receiptVisible = receiptBounds && receiptBounds.top >= 0 && receiptBounds.bottom <= visibleBottom && !behindTimer;
    if (!preserveContext && feedback && receiptVisible) {
      clearTimeout(toastTimer);
      $('#toast').classList.remove('visible');
      if (tab === 'workout') $('#record-status').textContent = `${receipt.querySelector('.saved-set-edit').textContent}、${message}`;
    } else if (!preserveContext && feedback && tab === 'workout' && receipt) {
      toast(message, undoable);
    } else {
      const background = nextFeedback?.backgroundReward, badge = nextFeedback?.badge;
      const art = !background && !badge && nextFeedback?.albumArt;
      toast(message + details + (art ? ' 原画が1枚届きました。' : ''), undoable, preserveContext ? '設定を戻す' : '取り消す', nextFeedback?.praise);
      if (!valid.settings.recordsOnly && !preserveContext && feedback) {
        const link = background ? button('background-reward', `新しい背景「${background.name}」を使う`, { id:background.id, class:'toast-undo' })
          : badge ? button('journey-peek', `バッジ「${badge.name}」を見る`, { id:'memories', class:'toast-undo' })
          : art ? `<a class="toast-undo" href="${albumURL(art)}" target="_blank" rel="noopener">原画を見る ↗</a>`
          : feedback.notebookExerciseId ? button('notebook', '練習ノートを開く', { id:feedback.notebookExerciseId, class:'toast-undo' })
          : button('tab', '相棒を見る', { id:'home', class:'toast-undo' });
        $('#toast').insertAdjacentHTML('beforeend', link);
      }
    }
    if (sameView && nextFeedback?.praise?.milestone) queueMicrotask(() => {
      if (feedback !== nextFeedback || nextFeedback.date !== today() || $('#modal').open) return;
      restoreModalFocus();
      showDayAward(nextFeedback.praise);
    });
    if (nextFeedback?.praise && !reducedMotion()) requestAnimationFrame(() => {
      if (feedback !== nextFeedback) return;
      const headerArc = $('.journal-heading .journal-arc');
      const bounds = headerArc?.getBoundingClientRect();
      const visibleHeader = bounds && bounds.top >= 0 && bounds.bottom <= visibleBottom;
      const arc = $('#day-award[open] .journal-arc') || (visibleHeader && headerArc) ||
        $('#toast.visible .journal-arc') || $('[data-current-receipt] .journal-arc') || $('.record-confirmation .journal-arc');
      arc?.querySelector('.arc-grain')?.animate?.([
        { opacity:0, transform:'translate(-.7em,-.52em)' },
        { opacity:1, transform:'translate(-.15em,-.08em)', offset:.65 },
        { opacity:1, transform:'translate(0,0)' },
      ], { duration:760, easing:'cubic-bezier(.18,.72,.28,1)' });
    });
    if (celebrate) sound();
    if (!preserveContext && !recordReaction && activeParts.length) animationTimer = setTimeout(() => { activeParts = []; if (tab === 'home') render(); }, 1600);
    return true;
  } catch (error) { return saveFailure(`保存できませんでした。${error.name === 'QuotaExceededError' ? '保存容量が不足しています。入力内容は残っています。バックアップを書き出してください。' : error.message}`, sameView); }
}
function releaseMealPhoto() { disposeMealPhoto?.(); disposeMealPhoto = null; }
function openModal(title, subtitle, content, wide = false) {
  $('#meal-delete-prompt[open]')?.close();
  releaseMealPhoto();
  if (recordReaction) stopRecordCelebration(true);
  const hadWorkoutDraft = captureWorkoutDraft();
  const modal = $('#modal');
  const openingNewView = !modal.open || modal.querySelector('#modal-title')?.textContent !== title;
  if (!modal.open) {
    const origin = document.activeElement;
    modalOrigin = origin?.closest('#app') ? { element: origin, action: origin.dataset.action, id: origin.dataset.id, className: origin.className, hash: location.hash } : null;
  }
  modal.classList.toggle('wide-modal', wide);
  modal.innerHTML = `<div class="modal-header"><div><h2 id="modal-title">${esc(title)}</h2>${subtitle ? `<p>${esc(subtitle)}</p>` : ''}</div>${button('close-modal', icon('close'), { class: 'icon-button', label: '閉じる' })}</div><div class="modal-content">${content}</div>`;
  if (!modal.open) modal.showModal();
  else modal.querySelector('button, input, select, textarea')?.focus({ preventScroll: true });
  if (hadWorkoutDraft) render();
  if (openingNewView) modal.scrollTop = 0;
}
function closeModal({ returnFocus = true } = {}) {
  $('#meal-delete-prompt[open]')?.close();
  releaseMealPhoto();
  captureWorkoutDraft();
  if (!returnFocus) modalOrigin = null;
  if ($('#modal').open) $('#modal').close();
  pendingConfirm = null;
}
function startRestTimer(seconds, origin) {
  if ($('#modal').open) {
    closeModal();
    restoreModalFocus();
    origin = document.activeElement;
  }
  restTimer.start(seconds, origin);
}
function restoreModalFocus() {
  // A close event can arrive after the next dialog has already opened.
  if (shareDialog.open || $('#modal').open || dayAward.open) return;
  const origin = modalOrigin; modalOrigin = null;
  if (!origin || origin.hash !== location.hash) return;
  const visible = element => element?.isConnected && element.getClientRects().length && !element.disabled;
  if (visible(origin.element)) { origin.element.focus({ preventScroll: true }); return; }
  const matches = [...document.querySelectorAll('#app [data-action]')].filter(element => element.dataset.action === origin.action && element.dataset.id === origin.id && visible(element));
  const resume = ['workout-form', 'workout-previous-sets', 'quick-workout', 'workout-resume'].includes(origin.action) && [...document.querySelectorAll('#app [data-action="workout-resume"]')].find(element => element.dataset.id === origin.id && visible(element));
  const target = matches.find(element => element.className === origin.className) || matches[0] || resume || $('#main');
  target?.focus({ preventScroll: true });
}
function confirmAction(title, description, action, label = '削除する') {
  openModal(title, '', `<p class="confirm-description">${esc(description)}</p><div class="form-actions">${button('close-modal', '戻る', { class: 'button button-light' })}${button('confirm', label, { class: 'button button-primary' })}</div>`);
  const openedAt = sourceRaw;
  pendingConfirm = () => openedAt === sourceRaw ? action() : saveFailure('別の画面で内容が更新されました。最新の内容を開き直してください。');
}
function confirmBackupRestore(fileName, imported, restore) {
  const rows = [
    ['体重', state.weights.length, imported.weights.length],
    ['食事', state.meals.length, imported.meals.length],
    ['筋トレ', state.workouts.length, imported.workouts.length],
    ['休養日の記録', state.restDays.length, imported.restDays.length],
    ['自作種目', state.customExercises.length, imported.customExercises.length],
    ['ルーティン', state.settings.workoutRoutines.length, imported.settings.workoutRoutines.length],
  ];
  const table = rows.filter(([, current, restored], i) => i < 3 || current || restored).map(([name, current, restored]) =>
    `<tr><th scope="row">${name}</th><td>${storageError ? '読取不可' : num(current) + '件'}</td><td>${num(restored)}件</td></tr>`).join('');
  openModal('バックアップから復元', '', `<p class="restore-file">${esc(fileName)}</p>
    <table class="restore-counts"><caption class="sr-only">復元前後の件数</caption><thead><tr><th scope="col">項目</th><th scope="col">現在</th><th scope="col">復元後</th></tr></thead><tbody>${table}</tbody></table>
    <p class="confirm-description">現在の記録・プロフィール・設定を、このバックアップで置き換えます。${state.settings.recordsOnly ? '' : '聞いたことばと以前に読んだお話のしおりは、現在のものとまとめて残します。'}</p>
    <div class="form-actions">${button('backup-back','戻る',{class:'button button-light'})}${button('confirm','置き換えて復元',{class:'button button-primary'})}</div>`);
  pendingConfirm = restore;
}
function storyModal(id) {
  const content = storyContent(state, readStories(state), id);
  if (!content) return;
  openModal('以前に読んだお話', '', content);
  $('#modal').scrollTop = 0;
}
function weeklyDigestModal(action = '') {
  const scroll = $('#modal').scrollTop;
  const comparisonOpen = $('#modal').open && !!$('#modal .weekly-digest-comparison')?.open;
  openModal('相棒と、一週間を振り返る', '', weeklyDigestView(state, currentDigest(digestOffset), { back: digestBack, comparisonOpen }), true);
  paintCharacters($('#modal'));
  $('#modal').scrollTop = action ? scroll : 0;
  if (action) $('#modal').querySelector(action === 'weekly-digest-week' ? `[data-action="weekly-digest-week"][data-id="${digestOffset}"]` : '[data-action="weekly-digest-turn"]')?.focus({ preventScroll: true });
}
function weeklyGoalModal() {
  const goal = state.settings.weeklyGoal;
  openModal('自分のペースを決める', '月曜から日曜まで、筋トレを記録する日数の目安です。', `<form id="weekly-goal-form"><p class="goal-intro">忙しい週は変えても、外しても大丈夫。連続記録は必要ありません。</p><fieldset class="goal-options"><legend>週の目標</legend>${[null,1,2,3,4,5,6,7].map(n => `<label><input type="radio" name="weeklyGoal" value="${n ?? ''}" ${goal === n || (!goal && n === null) ? 'checked' : ''}><span>${n ? `${n}<small>日</small>` : '決めない'}</span></label>`).join('')}</fieldset>${state.settings.recordsOnly ? '' : '<p class="field-help">目標を達成しない週も、経験値やレベルは減りません。</p>'}${formActions('このペースにする')}</form>`);
}
function formError(form, message) { const error = form.querySelector('.form-error'); error.textContent = message; error.focus(); }
function errorField() { return '<p class="form-error" role="alert" tabindex="-1"></p>'; }
function formActions(label = '記録する') { return `${errorField()}<div class="form-actions">${button('close-modal', 'キャンセル', { class: 'button button-light' })}<button type="submit" class="button button-primary">${icon('check')}${label}</button></div>`; }
function routineModal(row = null) {
  openModal(row ? 'ルーティンを編集' : 'ルーティンを作る', '', routineEditor(row, state, { esc, button, formActions, today:today(), selectedDate:routineDate || today() }));
  const form = $('#routine-form');
  bindRoutineExerciseSearch(form, state);
  syncScheduleFields(form);
  updateRoutineOrder(form, row?.exerciseIds || [], state, esc);
  if (row) editingDrafts.set(form, { list:'workoutRoutines', original:clone(row) });
}
const routineOrder = form => Array.from(form.querySelectorAll('[data-exercise-id]'), el => el.dataset.exerciseId);
function customExerciseInUse(id) {
  return state.settings.workoutRoutines.some(row => row.exerciseIds.includes(id)) || state.workouts.some(row => row.exerciseId === id) || workoutDrafts.has(id) || quickSetDrafts.has(id);
}
function customExerciseModal(row = null) {
  const locked = row && customExerciseInUse(row.id);
  const category = row?.category || (openExerciseGroups.size === 1 ? [...openExerciseGroups][0] : 'body');
  const recent = recentExerciseIds(state);
  const shortcuts = recent.map(id => button('recent-exercise', esc(exerciseDisplayName(exById(id))), { id, class: 'button button-light' }));
  const groups = EXERCISE_GROUPS.map(g => `<option value="${g.id}" ${g.id === category ? 'selected' : ''}>${g.name}</option>`).join('');
  const parts = PARTS.map(p => `<option value="${p.id}" ${p.id === (row?.part || exercisePart) ? 'selected' : ''}>${p.name}</option>`).join('');
  openModal(row ? '自作種目を編集' : '種目を作成', row ? '' : 'いつもの種目に名前をつけて、次回から一覧で選べます。', `<form id="custom-exercise-form">
    <label class="field">種目名<input name="name" required maxlength="60" autocomplete="off" placeholder="例：リュック加重スクワット" value="${esc(row?.name ?? exerciseQuery.trim().slice(0,60))}"></label>
    <div class="form-row"><label class="field">種類<select name="category" ${locked ? 'disabled' : ''}>${groups}</select></label><label class="field">主に鍛える部位<select name="part" required ${locked ? 'disabled' : ''}><option value="">選んでください</option>${parts}</select></label></div>
    <label class="field">記録の単位<select name="unit" ${locked ? 'disabled' : ''}><option value="回">回数（回）</option><option value="秒" ${row?.unit === '秒' ? 'selected' : ''}>時間（秒）</option></select></label>
    ${locked ? '<p class="field-help">記録・入力中のセット・ルーティンで使っている種目は、種類・部位・単位を固定します。</p>' : ''}
    <div class="form-row"><label class="field">初回の目安<div class="input-unit"><input name="count" type="number" inputmode="numeric" required min="1" max="86400" value="${row?.count ?? 10}"><span data-count-unit>${row?.unit || '回'}</span></div></label>
    <label class="field">セット数<div class="input-unit"><input name="sets" type="number" inputmode="numeric" required min="1" max="100" value="${row?.sets ?? 3}"><span>セット</span></div></label></div>
    ${formActions(row ? '変更を保存' : '種目を作成')}${row && !locked ? button('remove-custom-exercise','この種目を削除',{id:row.id,class:'text-button'}) : ''}</form>`);
  if (row) editingDrafts.set($('#custom-exercise-form'), { list: 'customExercises', original: clone(row) });
  $('#custom-exercise-form [name=name]').focus({ preventScroll: true });
}

// On mobile the keyboard can shrink the visual viewport without resizing the page.
function fitWeightDialog() {
  const modal = $('#modal[open]:has(#weight-form)');
  if (!modal) return;
  const viewport = window.visualViewport;
  const clipped = viewport && viewport.scale === 1 && viewport.height + 1 < innerHeight;
  modal.classList.toggle('weight-keyboard', Boolean(clipped));
  if (clipped) {
    modal.style.setProperty('--weight-dialog-center', `${viewport.offsetTop + viewport.height / 2}px`);
    modal.style.setProperty('--weight-dialog-height', `${viewport.height - 12}px`);
  }
}
window.visualViewport?.addEventListener('resize', fitWeightDialog);
window.visualViewport?.addEventListener('scroll', fitWeightDialog);

function weightForm(record = null) {
  const date = record?.date ?? today();
  const kg = record?.kg ?? '';
  const modeButtons = record ? '' : `<div class="weight-modes" role="group" aria-label="体重の表示">
    <button type="button" aria-controls="weight-form" aria-pressed="true">記録する</button>
    <button type="button" aria-controls="weight-review" aria-pressed="false">推移・履歴</button></div>`;
  openModal(record ? '体重の記録を編集' : '体重', '', `<form id="weight-form">
    <div class="weight-field-heading"><label for="measured-kg">測った体重</label><span class="weight-status">${recordMark(true)}<span data-weight-status id="weight-saved-value" role="status"></span></span></div>
    <label class="weight-value" for="measured-kg"><input id="measured-kg" type="text" name="kg" aria-label="測った体重（kg）" aria-describedby="weight-error weight-saved-value" inputmode="decimal" enterkeyhint="done" autocomplete="off" placeholder="例 62.4" autofocus required value="${esc(kg)}"><span aria-hidden="true">kg</span></label>
    ${record ? '' : '<button type="button" data-previous-weight class="text-button" hidden></button>'}
    ${dateFields(date, record?.date, '記録日')}
    ${record ? formActions('変更を保存') : `${errorField()}
      <button type="submit" class="button button-primary weight-save">体重を記録</button>`}</form>
    ${record ? '' : '<section id="weight-review" aria-label="体重の推移と最近の記録" hidden></section>'}`);
  const form = $('#weight-form');
  const error = form.querySelector('.form-error');
  error.id = 'weight-error';
  const clearInputError = () => {
    if (form.elements.kg.hasAttribute('aria-invalid')) {
      form.elements.kg.removeAttribute('aria-invalid');
      error.textContent = '';
    }
  };
  form.elements.kg.addEventListener('input', () => {
    clearInputError();
    refreshWeightStatus(form);
  });
  if (record) {
    editingDrafts.set(form, { list: 'weights', original: record });
    form.dataset.savedKg = String(record.kg);
    form.elements.date.addEventListener('input', () => refreshWeightStatus(form));
    refreshWeightStatus(form);
  } else {
    startWeightEntry(form, state, weightDrafts);
    const review = $('#weight-review');
    $('#modal .modal-header .icon-button').insertAdjacentHTML('beforebegin', modeButtons);
    const modes = $('#modal .weight-modes');
    modes.addEventListener('click', event => {
      const choice = event.target.closest('button');
      if (!choice) return;
      const reviewing = choice.getAttribute('aria-controls') === review.id;
      for (const button of modes.querySelectorAll('button')) button.setAttribute('aria-pressed', String(button === choice));
      if (reviewing) renderWeightReview(review, state.weights, today(), state.settings.profile.goalKg);
      review.hidden = !reviewing;
      form.hidden = reviewing;
      if (reviewing) choice.focus({ preventScroll: true });
      else form.elements.kg.focus();
      $('#modal').scrollTop = 0;
      fitWeightDialog();
    });
    review.addEventListener('click', event => {
      if (event.target.closest('[data-weight-start]')) modes.querySelector('[aria-controls="weight-form"]').click();
    });
    const changeDay = () => {
      if (form.dataset.entryDate === form.elements.date.value) return;
      clearInputError();
      refreshWeightEntry(form, state);
    };
    form.elements.date.addEventListener('input', changeDay);
    form.elements.date.addEventListener('change', changeDay);
    form.querySelector('[data-previous-weight]').addEventListener('click', event => {
      clearInputError();
      form.elements.kg.value = event.currentTarget.value;
      refreshWeightStatus(form);
      form.elements.kg.focus();
      form.elements.kg.select();
    });
  }
  form.elements.kg.focus();
  form.elements.kg.select();
  fitWeightDialog();
}

function workoutForm(exerciseId, record = null, setValues) {
  if (!record && workoutDrafts.has(exerciseId)) { workoutSetsModal(workoutDrafts.get(exerciseId)); return; }
  const ex = exById(exerciseId), last = lastWorkout(state, exerciseId);
  const v = { ...(record || last || ex), ...setValues };
  const fromDraft = setValues && quickSetDrafts.get(exerciseId, setValues.draftRoutineId);
  const carriedOver = fromDraft && fromDraft.date !== today();
  if (setValues && (last || carriedOver)) v.sets = 1;
  const prominentWeight = ex.usesWeight || v.weight != null || last?.weight != null;
  const weightField = `<label class="field">${exerciseGroup(ex) === 'weighted' ? '追加重量' : '重量'} <span class="optional">任意</span><div class="input-unit"><input type="number" name="weight" min="0" max="2000" step="${weightStep(v.weight)}" value="${esc(v.weight ?? '')}" inputmode="decimal" placeholder="未入力"><span>kg</span></div></label>`;
  const adding = !record && summary.todayWorkouts.some(r => r.exerciseId === exerciseId);
  const description = carriedOver ? '下書きの1セットを引き継ぎました。実施日を確認してください。' : !last ? `初回の目安は${ex.count}${ex.unit} × ${ex.sets}セットです。行った分に合わせて変更できます。`
    : setValues ? '入力中の1セットを引き継ぎました。' : adding ? '今日の分にもう1件追加します。' : `${shortDate(last.date)}の前回値です。今日できた分に合わせてください。`;
  const name = exerciseDisplayName(ex);
  openModal(record ? '筋トレの記録を編集' : adding ? `${name}を追加` : name, record ? name : description, `<form id="workout-form" data-exercise="${ex.id}" ${fromDraft ? `data-draft-routine="${esc(fromDraft.routineId || '')}"` : ''} ${record ? `data-record="${esc(record.id)}"` : ''}>
    <div class="form-row workout-main-fields${prominentWeight ? ' with-weight' : ''}">${prominentWeight ? weightField : ''}<label class="field">${ex.unit === '秒' ? '秒数' : '回数'}<div class="input-unit"><input type="number" name="count" min="1" max="86400" step="1" value="${v.count}" required inputmode="numeric"><span>${ex.unit}</span></div></label><label class="field sets-field">セット数<div class="input-unit"><input type="number" name="sets" min="1" max="100" step="1" value="${v.sets}" required inputmode="numeric"><span>セット</span></div></label></div>
    <p class="field-help">続けて行ったひとまとまりが1セットです。実際にできた分だけを入力してください。</p>${!record ? button('workout-by-set', '回数・重さが違うときは、セットごとに入力 →', { class: 'text-button workout-by-set-link' }) : ''}<details class="workout-extras" ${record || (setValues?.date && setValues.date !== today()) ? 'open' : ''}><summary>${prominentWeight ? '日付・メモ' : '日付・重さ・メモ'} <span id="workout-extra-summary"></span></summary><div class="form-row">${dateFields(record?.date || setValues?.date || today(), record?.date)}${prominentWeight ? '' : weightField}</div>
    <label class="field">メモ <span class="optional">任意</span><textarea name="memo" maxlength="500" rows="2" placeholder="今日の気づきをひとこと">${esc(record?.memo || '')}</textarea></label>
    ${record ? '<div class="xp-preview" id="xp-preview"></div>' : ''}<p class="field-help">今日から7日前まで入力できます。保存済みの記録は、元の日付のまま編集できます。</p></details>${record ? '' : '<div class="xp-preview" id="xp-preview"></div>'}${formActions(record ? '変更を保存' : adding ? 'この内容で追加' : '記録する')}</form>${!record ? previousWorkoutSetsEntry(previousWorkoutSetSummary(state, exerciseId)) : ''}`);
  if (record) editingDrafts.set($('#workout-form'), { list: 'workouts', original: state.workouts.find(row => row.id === record.id) });
  updateWorkoutPreview();
}
function workoutSetsModal(draft, error = null, focus = null) {
  openModal(exerciseDisplayName(exById(draft.exerciseId)), '', workoutSetsView(draft, { error, state }), true);
  $('#modal').scrollTop = 0;
  workoutDrafts.put(draft, state);
  if (!workoutDrafts.retained()) $('#workout-sets-form .workout-sets-resume-note').textContent = 'このページを開いている間、入力の続きを残せます。';
  updateSetGrowthPreview();
  if (focus || error) focusWorkoutSetField($('#workout-sets-form'), focus || error);
}
function changeWorkoutSetRows(action, index) {
  const form = $('#workout-sets-form'); if (!form) return;
  if (!exById(form.dataset.exercise)) return formError(form, '種目の設定が変更されました。種目一覧で選び直してください。');
  const draft = readWorkoutSetDraft(form);
  try {
    const next = action === 'workout-set-add' ? addWorkoutSetRow(draft, state) : removeWorkoutSetRow(draft, index);
    workoutSetsModal(next, null, { field: 'count', rowIndex: action === 'workout-set-add' ? next.rows.length - 1 : Math.min(index, next.rows.length - 1) });
  } catch (error) { workoutSetsModal(draft, error); }
}
function showWorkoutGrowth(target, ex, sets, date) {
  if (!ex) { target.textContent = '種目を選び直してください。'; return; }
  if (!Number.isInteger(sets) || sets < 1 || sets > 100) { target.textContent = 'セット数は1〜100の整数で入力してください。'; return; }
  if (!withinInputWindow(date)) { target.textContent = '実施日は今日から7日前までを選んでください。'; return; }
  const amounts = growthSummaryText(workoutGrowth(state, summary, ex, sets, date));
  target.innerHTML = `<b>${sets}セットの成長予告</b><span>${amounts}</span>`;
}
function updateSetGrowthPreview() {
  const form = $('#workout-sets-form');
  if (!form) return;
  const preview = form.querySelector('.sets-growth-preview');
  preview.hidden = state.settings.recordsOnly;
  if (preview.hidden) preview.textContent = '';
  else showWorkoutGrowth(preview, exById(form.dataset.exercise), form.querySelectorAll('.workout-set-row').length, form.elements.date.value);
}
function updateWorkoutPreview() {
  const form = $('#workout-form'); if (!form) return;
  const ex = exById(form.dataset.exercise), sets = Number(form.elements.sets.value);
  const preview = $('#xp-preview');
  preview.hidden = state.settings.recordsOnly;
  if (preview.hidden) preview.textContent = '';
  if (!ex) { formError(form, '種目の設定が変更されました。種目一覧で選び直してください。'); return; }
  if (!form.dataset.record) {
    const field = form.elements.sets;
    form.querySelector('[type=submit]').textContent = field.validity.valid ? `${field.valueAsNumber}セットを記録` : '記録する';
  }
  $('#workout-extra-summary').textContent = `${form.elements.date.value ? labelDate(form.elements.date.value) : '日付未入力'}${form.elements.weight.closest('details') ? ` · ${form.elements.weight.value !== '' ? `${form.elements.weight.value}kg` : '重さなし'}` : ''}${form.elements.memo.value.trim() ? ' · メモあり' : ''}`;
  if (preview.hidden) return;
  if (!form.dataset.record) { showWorkoutGrowth(preview, ex, sets, form.elements.date.value); return; }
  if (!form.elements.sets.validity.valid) { preview.textContent = 'セット数を確認してください。'; return; }
  preview.innerHTML = `<b>この記録の基本XP</b><span>${ex.primary.map(p => `${partName(p)} +${sets * RULES.primaryXP}`).concat(ex.secondary.map(p => `${partName(p)} +${sets * RULES.secondaryXP}`)).join('　')}</span><small>1日上限・食事ボーナスを反映して保存時に再計算します。</small>`;
}
function recentMealChoices() {
  const seen = new Set(), buttons = [];
  for (const meal of [...state.meals].sort(newestHistoryFirst)) {
    const name = meal.name.normalize('NFKC').trim();
    if (seen.has(name)) continue;
    seen.add(name);
    buttons.push(button('reuse-meal', esc(meal.name), { id:meal.id, class:'recent-meal-choice' }));
    if (buttons.length === 3) break;
  }
  return buttons.length ? `<fieldset class="recent-meals"><legend>前回の内容を使う</legend>${buttons.join('')}</fieldset>` : '';
}
function openMealPhoto() {
  openModal('写真から記録', '日本の料理は認識できないものが多い試験版です。候補は必ず確かめてください。', '<div id="meal-photo-draft"></div>');
  disposeMealPhoto = mountMealPhoto($('#meal-photo-draft'), {
    foods: state.foods, dateFields: dateFields(today()), mealSlotField: mealSlotField(selectedMealSlot), formActions,
    onSave(items, date, form) {
      if (!withinInputWindow(date)) return formError(form, '記録日は今日から7日前までを選んでください。');
      const next = clone(state);
      const ids = new Set(next.foods.map(f => f.id));
      const records = items.map(({ food, portions }) => {
        if (food.id && !ids.has(food.id)) {
          next.foods.push({ ...food });
          ids.add(food.id);
        }
        return makeMeal(food.id ? food : { ...food, id: id() }, date, portions, form.elements.mealSlot.value);
      });
      saveMeals(next, records, '写真で確認した食事', true);
    },
  });
}
function queryMealDraft(defaultAmount) {
  const { name, grams, ml, invalid } = foodSearchQuantity(foodQuery);
  return { name: invalid ? foodQuery : name, amount: ml != null ? ml + 'ml' : grams != null ? grams + 'g' : defaultAmount };
}
function quickMealForm(meal = queryMealDraft('')) {
  const name = (meal.name || foodQuery).trim().slice(0, 60);
  openModal('食事を記録', mealSlotLabel(selectedMealSlot), `<form id="food-form">
    <label class="field">食品名<input name="name" maxlength="60" value="${esc(name)}" required${name ? '' : ' autofocus'}></label>
    ${recentMealChoices()}<details class="food-details"><summary>量・栄養・記録日（任意）</summary>
    <label class="field">基準量<input name="amount" maxlength="60" value="${esc(meal.amount || '')}"></label>
    ${nutritionFields(meal)}${portionField({ name: '食べた量', amount: meal.amount || '1食分' }, 0, meal.portions ?? 1)}
    ${mealSlotField(selectedMealSlot)}${dateFields(today())}<label class="checkbox-field"><input type="checkbox" name="saveFood">定番の食品にも保存する</label>
    </details>${formActions('食事を記録')}</form>`);
  const form = $('#food-form');
  const preview = () => {
    const { date, mealSlot, amount, portions } = form.elements;
    const quantity = amount.value && Number(portions.value) > 0 ? portionLabel(amount.value, Number(portions.value)) : '';
    const destination = date.value ? shortDate(date.value) + 'の' : '';
    $('#modal .modal-header p').textContent = destination + mealSlotLabel(mealSlot.value) + (quantity ? ' · ' + quantity : '');
  };
  form.addEventListener('input', preview);
  form.addEventListener('change', preview);
  preview();
  (name ? form.querySelector('[type=submit]') : form.elements.name).focus({ preventScroll:true });
}
function foodForm(food = null, record = null, draft = queryMealDraft('1個')) {
  const isNew = !food && !record;
  const v = record || food || { name: draft.name.trim().slice(0, 60), amount: draft.amount };
  const nutrients = `<p class="field-help">基準量あたりの値を、分かる項目だけ入力してください。</p>${nutritionFields(v)}`;
  const baseFields = `<label class="field">料理・食品名<input name="name" maxlength="60" placeholder="例：わが家の豆カレー" value="${esc(v.name)}" required></label>
    <label class="field">基準量<input name="amount" maxlength="60" value="${esc(v.amount)}" placeholder="例：1皿、100g"></label>
    ${isNew ? '<p class="field-help">100gあたりの表示なら、基準量を100gにすると重さで記録できます</p>' : ''}
    ${nutrients}`;
  const title = record ? '食事の記録を編集' : food ? '定番の食品を編集' : '包装の表示から登録';
  openModal(title, food ? '今後この食品を選ぶときに使う値です。' : '', `<form id="food-form" ${isNew ? 'data-package-entry' : ''} ${food ? `data-food="${esc(food.id)}"` : ''} ${record ? `data-record="${esc(record.id)}"` : ''}>
    ${record ? `<h3>${esc(record.name)}</h3><div data-editable-portion>${singlePortionField(v, record.portions)}</div><details class="food-details"><summary>食品名・基準量・栄養値</summary>${baseFields}</details>` : baseFields}
    ${isNew ? `<div data-editable-portion>${singlePortionField(v)}</div>` : ''}
    ${!food ? `${mealSlotField(record ? record.mealSlot : selectedMealSlot, !!record)}<div id="food-form-preview" aria-live="polite"></div><details class="food-details" ${record && record.date !== today() ? 'open' : ''}><summary>記録日</summary>${dateFields(record?.date || today(), record?.date)}</details>` : ''}
    ${isNew ? `${errorField()}<div class="form-actions"><button type="submit" class="button button-primary">登録して記録</button><button type="submit" class="button button-light" name="registerOnly" formnovalidate>一覧に追加だけ</button></div>` : formActions('変更を保存')}</form>${record ? `<div class="record-row meal-edit-delete" data-kind="food">${button('delete-record', 'この記録を削除', { id:record.id, class:'text-button danger', label:record.name + 'の記録を削除' })}</div>` : ''}`);
  if (food || record) editingDrafts.set($('#food-form'), { list: record ? 'meals' : 'foods', original: record || food, refresh:updateFoodFormPreview });
  if (record || isNew) {
    const form = $('#food-form');
    mountEditablePortion(form, updateFoodFormPreview, () => ({ ...record, name:form.elements.name.value, amount:form.elements.amount.value }));
  }
  updateFoodFormPreview();
}
function updateFoodFormPreview() {
  if (!$('#food-form-preview')) return;
  const form = $('#food-form'), food = foodFormValues(new FormData(form)), select = form.elements.portions;
  for (const option of select.options) {
    if (option.value) option.textContent = portionLabel(food.amount || '1食分', Number(option.value));
  }
  const preview = $('#food-form-preview'), save = form.querySelector('[type=submit]');
  const existing = form.hasAttribute('data-package-entry') && matchingFood(state.foods, food);
  const note = existing ? '<p class="field-help">登録済みの定番と一致します。</p>' : '';
  try {
    const record = state.meals.find(meal => meal.id === form.dataset.record);
    const item = readSingleServing(form, existing || { ...food, foodId:record?.foodId });
    preview.innerHTML = note + portionPreview([item.food], [{ value:item.portions }]);
    save.disabled = !!form.querySelector('.draft-conflict');
  } catch (error) {
    preview.textContent = error.message;
    save.disabled = true;
  }
}
function readKcalOverride(form) {
  const field = form.elements.kcalOverride;
  if (!field || (field.value === '' && !field.validity.badInput)) return '';
  return field.valueAsNumber;
}
function readSingleServing(form, food) {
  const weight = form.elements.grams || form.elements.volume;
  let portions = Number(form.elements.portions.value);
  if (weight && !weight.disabled) {
    food = weighedServing(food, weight.value, weight.dataset.unit);
    weight.setAttribute('aria-invalid', String(Boolean(weight.value.trim() && !food)));
    if (!food) throw new Error((weight.dataset.unit === 'ml' ? '容量は0.1〜1000ml' : '食べた重さは0.1〜1000g') + '、小数1桁までです。基準量と栄養値も確認してください。');
    portions = 1;
  } else if (!portions) throw new Error('基準量が変わりました。食べた量を選んでください。');
  return { food:foodWithKcalOverride(food, portions, readKcalOverride(form)), portions };
}
function portionForm(key, mode, initialQuantity = null, unit = 'g') {
  const set = mode === 'set' ? state.mealSets.find(s => s.id === key) : null;
  const foods = set ? set.foodIds.map(id => state.foods.find(f => f.id === id)) : [state.foods.find(f => f.id === key)];
  if (foods.some(f => !f)) return;
  const source = !set && officialFoodSource(foods[0]);
  const lookup = $('#entry-query');
  const date = lookup && mode === 'food' ? mealEntry.entryDate() : today();
  openModal(set?.name || foods[0].name, '今回食べた量を選んでください。', `<form id="portion-form" data-id="${esc(key)}" data-mode="${mode}">
    ${mealSlotField(selectedMealSlot)}
    ${set ? foods.map((food, i) => portionField(food, i, set.portions?.[i] ?? 1, true)).join('') : singlePortionField(foods[0], 1, initialQuantity, unit)}
    <h3 class="portion-total-label">今回の記録分</h3><div id="portion-preview" aria-live="polite"></div>
    ${source ? `<p class="field-help">基準量は商品の公式栄養表示です。<a href="${esc(source)}" target="_blank" rel="noopener noreferrer">公式の栄養情報</a></p>` : ''}
    ${set ? '' : foodRecipeView(foods[0])}
    ${mode === 'food' ? `<details class="food-details"><summary>カロリーを直接入力（任意）</summary>
      <label class="field">食べた量の合計 kcal<input name="kcalOverride" type="number" inputmode="decimal" min="0" max="5000" step="any" aria-describedby="kcal-override-help"></label>
      <p class="field-help" id="kcal-override-help">表示にある合計kcalを入力できます。たんぱく質・脂質・炭水化物は料理の栄養比率から推定します。空欄なら選んだ量で計算します。</p></details>` : ''}
    <details class="food-details"${date !== today() ? ' open' : ''}><summary>記録日</summary>${dateFields(date)}</details>${formActions('この量で記録')}</form>
    ${set ? '' : button('food-edit', '定番の内容を編集', { id: key, class: 'text-button' })}`);
  if (mode === 'food' && lookup) {
    $('#portion-form').dataset.entrySlot = selectedMealSlot;
    $('#portion-form').dataset.entryQuery = lookup.value;
  }
  const form = $('#portion-form'), recipe = form.querySelector('.recipe-detail');
  const refresh = () => {
    const selects = [...form.querySelectorAll('[name=portions]')];
    const preview = $('#portion-preview');
    const total = readKcalOverride(form);
    try {
      if (set) preview.innerHTML = portionPreview(foods, selects);
      else {
        const item = readSingleServing(form, foods[0]);
        preview.innerHTML = portionPreview([item.food], [{ value:item.portions }], total);
        if (recipe) {
          const label = portionLabel(item.food.amount, item.portions);
          const fraction = item.food.amount.endsWith('ml')
            ? servingMillilitres(item.food) * item.portions / servingMillilitres(foods[0])
            : servingGrams(item.food.amount) * item.portions / servingGrams(foods[0].amount);
          updateRecipePortion(recipe, foods[0].amount, label, fraction);
        }
      }
      form.querySelector('[type=submit]').disabled = selects.every(select => select.value === '0') || !!form.querySelector('.draft-conflict');
    } catch (error) {
      preview.textContent = error.message;
      form.querySelector('[type=submit]').disabled = true;
      updateRecipePortion(recipe, foods[0].amount, '', null);
    }
  };
  editingDrafts.set(form, { list:set ? 'mealSets' : 'foods', original:set || foods[0], ingredients:set ? foods : [], refresh });
  mountMeasuredPortion(form, refresh, () => foods[0]);
  form.addEventListener('input', refresh);
  form.addEventListener('change', refresh);
  refresh();
}
function orderVisibleChildren(parent, ordered) {
  let next = parent.firstElementChild;
  for (const child of ordered) {
    while (next?.hidden) next = next.nextElementSibling;
    if (child === next) next = next.nextElementSibling;
    else parent.insertBefore(child, next);
  }
}
function filterExercises(openSingle = false) {
  const matches = findExercises(exerciseQuery, exercisePart, state).filter(ex => !customOnly || ex.custom);
  const searching = Boolean(exerciseQuery.trim());
  const picker = $('.exercise-picker');
  picker.toggleAttribute('data-filtered', searching || Boolean(exercisePart) || customOnly);
  const counts = new Map();
  for (const ex of matches) {
    const group = exerciseGroup(ex);
    counts.set(group, (counts.get(group) || 0) + 1);
  }
  if (openSingle) {
    openExerciseGroups.clear();
    if (exerciseQuery.trim() || exercisePart || customOnly) for (const group of counts.keys()) openExerciseGroups.add(group);
  }
  const groups = new Map([...picker.children].map(section => [section.dataset.group, section]));
  for (const section of groups.values()) {
    const group = section.dataset.group, count = counts.get(group) || 0;
    section.toggleAttribute('hidden', !count);
    section.toggleAttribute('open', openExerciseGroups.has(group));
    const label = section.querySelector('.group-count'), text = `${count}種目`;
    if (label.textContent !== text) label.textContent = text;
  }
  const ids = new Set(matches.map(ex => ex.id));
  const recent = $('.recent-exercises');
  if (recent) {
    for (const button of recent.querySelectorAll('button')) button.hidden = !ids.has(button.dataset.id);
    recent.hidden = searching || !recent.querySelector('button:not([hidden])');
  }
  if (!ids.has(selectedExercise)) selectedExercise = '';
  if (openSingle) {
    const preferred = matches.length === 1 ? matches[0] : exactExercise(matches, exerciseQuery);
    selectedExercise = preferred?.id ?? '';
  }
  const cards = new Map([...picker.querySelectorAll('.exercise-choice')].map(card => [card.dataset.exerciseId, card]));
  for (const [id, card] of cards) card.toggleAttribute('hidden', !ids.has(id));
  const active = picker.querySelector('.exercise-toggle[aria-expanded="true"]');
  if (active?.dataset.id !== selectedExercise) {
    if (active) {
      const previous = cards.get(active.dataset.id).querySelector('.exercise-editor');
      active.setAttribute('aria-expanded', 'false');
      previous.hidden = true;
      previous.replaceChildren();
    }
    const selected = cards.get(selectedExercise);
    if (selected) {
      const ex = exById(selectedExercise), panel = selected.querySelector('.exercise-editor');
      selected.querySelector('.exercise-toggle').setAttribute('aria-expanded', 'true');
      panel.hidden = false;
      const favoriteAction = state.settings.favorites.includes(ex.id) ? '' : button('favorites', 'いつもの種目に追加', { id:ex.id, class:'text-button', label:exerciseDisplayName(ex) + 'をいつもの種目に追加' });
      panel.innerHTML = quickSetCard(ex, true) + favoriteAction + (ex.custom ? button('edit-custom-exercise', '自作種目を編集', {id:ex.id, class:'text-button custom-edit'}) : '');
      const form = panel.querySelector('.quick-set-form');
      if (form) validateQuickSet(form);
      void paintCharacters(panel);
    }
  }
  const groupOrder = searching ? [...counts.keys()] : EXERCISE_GROUPS.map(group => group.id).filter(id => counts.has(id));
  orderVisibleChildren(picker, groupOrder.map(id => groups.get(id)));
  const groupedCards = new Map(groupOrder.map(id => [id, []]));
  for (const ex of matches) groupedCards.get(exerciseGroup(ex)).push(cards.get(ex.id));
  for (const [id, children] of groupedCards) orderVisibleChildren(groups.get(id).querySelector('.exercise-group-items'), children);
  $('#exercise-count').textContent = matches.length ? `${matches.length}種目` : customOnly && !state.customExercises.length ? '自作種目はまだありません。「種目を作成」から追加できます。' : exercisePart || customOnly ? '一致する種目がありません。「解除」で絞り込みを外すと全部位から探せます。' : '一致する種目がありません。ひらがなや部位名（例：むね、ふっきん）、器具名でも探せます。';
  $('.clear-exercise-search').hidden = !(exerciseQuery || exercisePart || customOnly);
}
function historyResults() {
  const {query,kind,from,to} = calendarHistoryDay ? {query:'', kind:'', from:calendarHistoryDay, to:calendarHistoryDay} : historyFilters;
  if (from && to && from > to) return '<p class="history-empty" role="status">開始日は終了日より前にしてください。</p>';
  const future = calendarHistoryDay && calendarHistoryDay > today();
  const words = query?.trim() ? query.normalize('NFKC').toLowerCase().trim().split(/\s+/) : [];
  const records = future ? [] : allRecords().filter(r => (!kind || r.kind === kind) && (!from || r.date >= from) && (!to || r.date <= to) && matchesHistoryWords(r, words));
  if (calendarHistoryDay) {
    const training = calendarTrainingDetails(state, calendarHistoryDay, today());
    const selected = calendarHistoryView === 'all' ? records : records.filter(row => row.kind === calendarHistoryView);
    const showTraining = calendarHistoryView === 'all' || calendarHistoryView === 'workout';
    const plans = showTraining ? training.plans : '';
    const showAll = selected.length < records.length || (!showTraining && training.plans)
      ? button('calendar-day-all', 'この日の全記録を見る', { class:'text-button calendar-day-all' }) : '';
    if (!selected.length) {
      const empty = future ? '予定' : calendarHistoryView === 'weight' ? '体重の記録' : calendarHistoryView === 'workout' ? '筋トレの記録' : calendarHistoryView === 'food' ? '食事の記録' : '記録';
      return (plans || `<p class="history-empty">この日の${empty}はありません。</p>`) + showAll;
    }
    const more = selected.length > historyLimit ? button('more-history', 'さらに30件を見る', { class:'button button-light history-more' }) : '';
    const dayNumber = continuedDates(state, today()).indexOf(calendarHistoryDay) + 1;
    if (calendarHistoryView === 'food') {
      const kcal = mealNutrition(selected).kcal;
      const total = kcal.value === null ? 'カロリー未入力' : nutrientText(kcal, 'kcal');
      const mealRows = selected.slice(0, historyLimit);
      const groups = [...Object.keys(MEAL_SLOTS), ''].map(slot => {
        const items = mealRows.filter(row => (row.mealSlot || '') === slot);
        return items.length ? `<section class="meal-log-group"><h3>${mealSlotLabel(slot)}</h3>${recordsList(items, true)}</section>` : '';
      });
      return `<p class="history-result-count">${selected.length}品 · ${total}</p>` + groups.join('') + more + showAll + dayRecordWords(dayNumber);
    }
    return (showTraining ? training.recorded : '') + recordsList(selected.slice(0, historyLimit)) + more + plans + showAll + dayRecordWords(dayNumber);
  }
  const groups = new Map();
  records.slice(0,historyLimit).forEach(r=>{ if(!groups.has(r.date)) groups.set(r.date,[]); groups.get(r.date).push(r); });
  return `<p class="history-result-count" role="status">${records.length}件${records.length > historyLimit ? `のうち${historyLimit}件を表示` : ''}</p>${records.length ? [...groups].map(([date,rows])=>`<section class="history-day"><h3><time datetime="${date}">${date.replaceAll('-',' / ')} <span>${labelDate(date)}</span></time><small>${rows.length}件</small></h3>${recordsList(rows)}</section>`).join('') : '<div class="history-empty">条件に合う記録はありません。<br>検索語や期間を変えてみてください。</div>'}${records.length>historyLimit ? button('more-history','さらに30件を見る',{class:'button button-light history-more'}) : ''}`;
}
function updateHistory() {
  const el = $('#history-results'); if (!el) return;
  el.innerHTML = historyResults();
}
function historyModal(day = null, view = 'all') {
  calendarHistoryDay = day;
  calendarHistoryView = view;
  if (day) {
    const suffix = day > today() ? 'の予定' : view === 'weight' ? 'の体重' : view === 'workout' ? 'の筋トレ' : view === 'food' ? 'の食事' : day === today() ? '' : 'の記録';
    openModal(calendarDayLabel(day) + suffix, '', '<div id="history-results" class="day-history" tabindex="-1"></div>', true);
    updateHistory();
    return;
  }
  if (![state.weights, state.meals, state.workouts, state.restDays].some(rows => rows.length)) {
    const message = storageError ? '保存データを読み込めませんでした。「バックアップとオフライン」で確認できます。'
      : '体重・食事・筋トレを記録すると、ここで見返したり編集したりできます。';
    openModal('記録の履歴', '', `<div id="history-results" tabindex="-1" class="history-empty">${message}</div>`);
    return;
  }
  openModal('記録の履歴', state.settings.recordsOnly ? '' : '編集や削除をすると、経験値と思い出も計算し直します。', `<div class="history-summary"><span>体重 <b>${state.weights.length}</b> 件</span><span>筋トレ <b>${state.workouts.length}</b> 件</span><span>食事 <b>${state.meals.length}</b> 件</span><span>続いた日 <b>${currentJourney().journey.days}</b> 日</span></div><div class="history-filters"><label class="search-field">${icon('search')}<input type="search" id="history-search" aria-label="記録を検索" placeholder="食品名・種目・日付など" value="${esc(historyFilters.query)}"></label><div class="history-filter-row"><label>種類<select id="history-kind">${[['','すべて'],['weight','体重'],['food','食事'],['workout','筋トレ'],['rest','休養']].map(([id,name])=>`<option value="${id}" ${historyFilters.kind===id?'selected':''}>${name}</option>`).join('')}</select></label><label>開始日<input id="history-from" type="date" value="${historyFilters.from}" max="${today()}"></label><label>終了日<input id="history-to" type="date" value="${historyFilters.to}" max="${today()}"></label></div>${button('clear-history','検索条件をリセット',{class:'text-button'})}</div><div id="history-results"></div>`, true);
  updateHistory();
}
function historyRowIndex(list, id) {
  return list ? [...list.querySelectorAll('[data-action="delete-record"]')].findIndex(button => button.dataset.id === id) : undefined;
}
function attachHistoryReturn(scroll, index) {
  const form = activeEntryForm(), edit = editingDrafts.get(form);
  if (!edit || scroll === undefined) return;
  edit.historyScroll = scroll;
  edit.historyIndex = index;
  const cancel = form.querySelector('.form-actions [data-action="close-modal"]');
  cancel.dataset.action = 'history-back';
  cancel.textContent = '一覧に戻る';
}
function restoreHistory(id, scroll, { message = '', undo = false, focusAction = 'edit-record', deletedIndex } = {}) {
  historyModal(calendarHistoryDay, calendarHistoryView);
  const results = $('#history-results');
  const buttons = [...results.querySelectorAll(`[data-action="${focusAction}"]`)];
  const deleted = deletedIndex !== undefined;
  const row = deleted ? buttons[Math.min(Math.max(0, deletedIndex), buttons.length - 1)] : buttons.find(el => el.dataset.id === id);
  let notice;
  if (message) {
    notice = document.createElement('div');
    notice.className = 'history-edit-notice';
    const undoButton = deleted ? button('history-undo-delete', '削除を取り消す', {id, class:'text-button'})
      : undo ? button('history-undo-edit', '訂正を取り消す', {id, class:'text-button'}) : '';
    notice.innerHTML = `<span role="status">${esc(message)}${row || deleted ? '' : ' 現在の表示範囲から外れました。'}</span>${undoButton}`;
    if (row) row.closest('.record-row').before(notice); else results.prepend(notice);
  }
  const modal = $('#modal');
  modal.scrollTop = row ? scroll : 0;
  const focus = deleted ? notice.querySelector('button') : row;
  (focus || $('#history-search') || results).focus({ preventScroll:true });
  if (row) {
    const headerBottom = modal.querySelector('.modal-header').getBoundingClientRect().bottom;
    const dialogBottom = modal.getBoundingClientRect().bottom;
    modal.scrollTop += dayHistoryScrollOffset(row.getBoundingClientRect(), headerBottom + 4, dialogBottom - 4, notice?.getBoundingClientRect().top);
  }
}
async function saveRecordDeletion(next, id, scroll, index, message) {
  const stillHere = captureSaveView();
  if (await commit(next, message, {close:scroll === undefined}) && scroll !== undefined && stillHere()) {
    restoreHistory(id, scroll, {message, deletedIndex:index, focusAction:'delete-record'});
  }
}
async function saveRecordEdit(form, next, record, date, message) {
  const scroll = editingDrafts.get(form)?.historyScroll, stillHere = captureSaveView();
  const saved = await commit(next, message, { close: scroll === undefined, event: { kind:'edit', id:record.id, date } });
  if (saved && scroll !== undefined && stillHere()) restoreHistory(record.id, scroll, { message, undo:true });
}
function forecastMarkup(id) {
  const f = growthForecast(state, id, today(), summary);
  if (!f) return '';
  const heading = f.showDays ? `次の体形の節目まで、今のペースならあと約${num(f.days)}日。` : f.reliable ? '輪郭は、記録するたび少しずつ育っています。' : '輪郭は少しずつ変化中。日数の目安は、記録が集まってから。';
  return `<div class="growth-forecast"><strong>${heading}</strong><p>次の節目まで 約${num(f.remainingXP)}XP</p><small>節目の間も姿は変わります。日数は最近の記録からの目安です。</small></div>`;
}
function partModal(id, more = false, keepView = false) {
  const scroll = $('#modal').scrollTop, previousLimit = partHistoryLimit;
  const comparisonOpen = (more || keepView) && activePartDetail === id && !!$('#modal .part-progress-comparison')?.open;
  const focused = document.activeElement, focusAction = focused?.dataset.action, focusId = focused?.dataset.id;
  const comparisonFocused = focused?.matches('.part-progress-comparison>summary');
  if (!keepView) { if (!more || activePartDetail !== id) partHistoryLimit = 30; else partHistoryLimit += 30; }
  activePartDetail = id;
  const p = summary.parts[id];
  const records = allRecords().filter(r => r.kind === 'workout' && [...exById(r.exerciseId).primary, ...exById(r.exerciseId).secondary].includes(id));
  openModal(`${partName(id)}の成長`, '少しずつ積み重なった、相棒の力。', `<div class="part-detail"><span class="detail-icon">${icon(id)}</span><strong><small>Lv.</small>${p.level}</strong><div><b>${num(p.xp)} XP</b><span>これまでの合計</span></div></div>${progress(p.progress, p.nextXP, `${partName(id)}の経験値`)}<p class="detail-progress">次のレベルまで あと ${num(p.nextXP - p.progress)}XP</p><div class="detail-stats"><div><span>鍛えた日</span><b>${new Set(records.map(r => r.date)).size}日</b></div><div><span>今日の経験値</span><b>+${num(p.todayXP)}XP</b></div><div><span>体形の段階</span><b>${p.stage + 1} / 5</b></div></div>${partProgressView(state, id)}<p class="field-help">${p.lastTrained ? `最後に鍛えた日：${p.lastTrained}。` : 'この部位の記録は、これから。'}休んでもレベル・XP・体形はそのままです。体形は累計XPに応じてゆっくり育ち、${num(RULES.shapeXPMax)}XPで最大になります。レベルはその後も積み重なります。</p>${forecastMarkup(id)}${button('part-exercises', `${partName(id)}に関係する種目を見る ${icon('arrow')}`, { id, class: 'button button-light part-exercises-link' })}<h3 class="modal-section-title">この部位の記録</h3><p class="history-result-count" role="status">${records.length}件${records.length > partHistoryLimit ? `のうち${partHistoryLimit}件を表示` : ''}</p>${recordsList(records.slice(0, partHistoryLimit))}${records.length > partHistoryLimit ? button('more-part-records', 'さらに30件を見る', { class: 'button button-light history-more' }) : ''}`);
  if (comparisonOpen) $('#modal .part-progress-comparison').open = true;
  paintCharacters($('#modal'));
  $('#modal').scrollTop = more || keepView ? scroll : 0;
  if (more) [...$('#modal').querySelectorAll('[data-action="edit-record"]')].find(el => el.dataset.id === records[previousLimit]?.id)?.focus({ preventScroll: true });
  if (keepView) (comparisonFocused ? $('#modal .part-progress-comparison>summary') : [...$('#modal').querySelectorAll('[data-action]')].find(element => element.dataset.action === focusAction && element.dataset.id === focusId))?.focus({ preventScroll: true });
}
function favoritesModal(candidateId = null) {
  const choices = exercisesFor(state).map(ex => `<label class="choice"><input type="checkbox" name="favorite" value="${ex.id}" ${(state.settings.favorites.includes(ex.id) || ex.id === candidateId) ? 'checked' : ''}><span>${esc(exerciseDisplayName(ex))}</span></label>`);
  openModal('いつもの種目', 'お気に入りにする種目を、3つまで選んでください。', `<label class="search-field">${icon('search')}<input type="search" id="favorite-search" placeholder="種目を検索" aria-label="お気に入りにする種目を検索"></label>
    <form id="favorites-form"><p id="favorite-selection" class="finder-count" role="status"></p><div id="favorite-picked" class="favorite-picked" role="group" aria-label="選択した種目を外す"></div><div class="choice-grid">${choices.join('')}</div><p id="favorite-empty" class="field-help" hidden>一致する種目がありません。</p>${formActions('お気に入りを保存')}</form>`);
  updateFavoriteSelection();
  if (candidateId) {
    $('#favorite-search').value = exById(candidateId).name;
    $('#favorite-search').dispatchEvent(new Event('input', { bubbles:true }));
  }
}
function updateFavoriteSelection() {
  const form = $('#favorites-form');
  const selected = [...form.querySelectorAll('input:checked')].map(input => exById(input.value));
  const extra = selected.length - 3;
  $('#favorite-selection').textContent = extra > 0 ? `あと${extra}種目外すと保存できます。` : `選択中 ${selected.length}/3`;
  $('#favorite-picked').innerHTML = selected.map(ex => button('favorite-remove', esc(exerciseDisplayName(ex)) + ' ×', {
    id:ex.id, class:'button button-light', label:exerciseDisplayName(ex) + 'を選択から外す',
  })).join('');
  form.querySelector('[type=submit]').disabled = extra > 0;
}
function partnerNameModal() {
  openModal('パートナーの名前', '呼びたくなる名前を、ひとつ。あとから変更できます。', `<form id="partner-name-form"><label class="field">名前<input name="partnerName" maxlength="12" value="${esc(partnerNameOf(state.settings))}" required autocomplete="off"></label>${formActions('この名前にする')}</form>`);
}
function recordHelpButton() {
  const title = state.settings.recordsOnly ? '入力のヒント' : 'サクラに聞く';
  return `<button type="button" class="text-button record-help" data-action="record-help" aria-haspopup="dialog">${icon('guide')}${title}</button>`;
}
function recordHelp() {
  const food = tab === 'food', plain = state.settings.recordsOnly;
  const topic = (question, hint, reply, action, label) => `<details name="record-help-topic"><summary>${question}</summary>
    ${plain ? `<p>${hint}</p>` : sakuraMessage(reply)}${button(action, label, { class:'button button-light' })}</details>`;
  const topics = food
    ? topic('量がわからない', '料理名だけでも記録できます。量や栄養はあとで編集できます。',
        '料理名だけで大丈夫。量が分かったら、あとで足せるよ。', 'quick-meal-entry', '名前だけで記録') +
      topic('包装の栄養表示を使いたい', '包装の表示を登録すると、次から食品名で呼び出せます。',
        '袋やパックに書いてある量と栄養を使えるよ。次からは食品名で探してね。', 'new-food', '包装の表示から登録')
    : topic('少し休みたい', '休憩の長さを選べます。入力中の回数や重量は保持されます。',
        '休む時間を選んでね。入力中の回数や重量は残るよ。', 'timer', '休憩タイマーを開く') +
      topic('記録を直したい', '履歴の「編集」から回数や重量を直せます。',
        '履歴で直したい記録を見つけたら、「編集」から回数や重量を変えられるよ。', 'history', '記録の履歴を見る');
  openModal(plain ? '入力のヒント' : 'サクラに聞く', food ? '食事の記録' : '筋トレの記録', `<div class="record-help-topics">${topics}</div>`);
}
function usageGuide() {
  if (state.settings.recordsOnly) {
    openModal('使い方ガイド', '', `<dl class="sakura-guide">
      <dt>体重</dt><dd>「体重」から日付と測定値を入力します。</dd>
      <dt>食事</dt><dd>「食事」で朝食・昼食などを選び、食品を検索して量を記録します。</dd>
      <dt>筋トレ</dt><dd>種目を選び、実施した回数や秒数をセットごとに記録します。</dd>
      <dt>記録の確認と編集</dt><dd>「カレンダー」の日付を押すと、その日の内訳を確認・編集できます。体重の推移は「体重グラフを見る」から開けます。</dd></dl>`);
    return;
  }
  const first = !state.weights.length && !state.workouts.length && !state.meals.length && !state.restDays.length;
  const line = sakuraHomeLine(todayChecks(state, today()), { first, resting: summary.paused || state.restDays.includes(today()) });
  openModal('サクラの使い方ガイド', '', `${sakuraMessage(line)}
    <dl class="sakura-guide">
      <dt>体重をつける</dt><dd>下の「体重」を押すと、すぐに測った値を入力できるよ。日付も選べるよ。「カレンダー」の「体重グラフを見る」から、これまでの推移を見られるよ。</dd>
      <dt>食事を残す</dt><dd>「食事」で朝食・昼食などを選んで、食べたものを検索してね。よく食べる組み合わせは「セットを作る」でまとめられるよ。</dd>
      <dt>筋トレを記録する</dt><dd>「筋トレ」の「いつもの種目」で、終えたセットの回数や秒数を入れてね。「種目を探す」では、鍛えたい部位から選べるよ。</dd>
      <dt>育ったところを見る</dt><dd>筋トレを残すと、${esc(partnerNameOf(state.settings))}の鍛えた部位に経験値が入るよ。「カレンダー」で、はじめの姿と比べてみてね。</dd>
    </dl>`);
}
function bodyTypeModal() {
  bodyTypeBack = false;
  bodyStageSplit = null;
  openModal('パートナーの姿と成長', '', `<form id="body-type-form">${bodyTypeOptions(state.settings.bodyType)}<div class="body-preview-controls">${bodyStageOptions()}${button('body-type-back', '後ろ姿を見る', { class: 'button button-light', icon: 'turn' })}</div><div id="body-type-preview"></div><p class="field-help body-stage-note">記録に応じて、鍛えた部位の体形が変わります。</p>${formActions('この姿にする')}</form>`, true);
  updateBodyTypePreview();
}
function updateStudioPose(form) {
  const back = form.elements.poseSide.value === 'back';
  const pose = studioPoseOf(form.elements.homePose.value, state.settings.bodyType);
  const gallery = form.querySelector('#studio-pose-gallery');
  if (gallery.hidden) {
    const figure = form.querySelector('#pose-sample-figure');
    const focusedSelect = document.activeElement === form.elements.poseFocus;
    figure.innerHTML = poseGrowthFigure(pose, state.settings.bodyType, back, summary.parts, form.elements.poseStage.value, form.elements.poseFocus?.value);
    if (focusedSelect) form.elements.poseFocus?.focus({preventScroll:true});
    paintCharacters(figure);
  } else if (gallery.querySelector('fieldset').dataset.back !== String(back)) {
    gallery.innerHTML = studioPoseOptions(summary.parts, pose.id, back, state.settings.bodyType);
    paintCharacters(gallery);
  }
}
function updateBodyTypePreview() {
  const form = $('#body-type-form');
  if (!form) return;
  const turn = form.querySelector('[data-action="body-type-back"]');
  turn.innerHTML = icon('turn') + (bodyTypeBack ? '正面を見る' : '後ろ姿を見る');
  $('#body-type-preview').innerHTML = bodyTypePreview(summary.parts, form.elements.bodyType.value, bodyTypeBack, summary.workoutDays > 0, $('#body-stage').value, bodyStageSplit);
  paintCharacters($('#body-type-preview'));
}
function revealBodyPreview(target) {
  const modal = $('#modal');
  const top = Math.max(modal.getBoundingClientRect().top, modal.querySelector('.modal-header').getBoundingClientRect().bottom) + 8;
  const bottom = $('#body-type-form > .form-actions').getBoundingClientRect().top - 8;
  const bounds = target.getBoundingClientRect();
  if (bounds.top < top || bounds.bottom > bottom) {
    modal.scrollTop += bounds.top - top - Math.max(0, (bottom - top - bounds.height) / 2);
  }
}
function profileModal() {
  const profile = state.settings.profile;
  const hasValues = Object.values(profile).some(value => value !== null);
  const targetField = PROFILE_FIELDS.find(field => field.key === 'calorieTarget');
  openModal('目標とプロフィール', 'どの項目も任意です。', `<form id="profile-form" class="profile-form">
    ${profileField(targetField, profile)}
    <div class="form-row">${PROFILE_FIELDS.filter(field => field !== targetField).map(field => profileField(field, profile)).join('')}</div>
    ${caloriePreviewPanel(profile)}
    <p class="profile-note">プロフィールはこのブラウザとJSONバックアップに保存されます。日ごとの測定値は「体重」から記録できます。</p>
    ${formActions('保存する')}${hasValues ? button('clear-profile', '保存したプロフィールを消去', { class: 'text-button profile-clear' }) : ''}</form>`);
}
function caloriePreviewPanel(profile) {
  return `<div class="calorie-preview" aria-live="polite">${caloriePreview(profile, latestKg())}</div>
    <p class="profile-note">目安です。医療的な指示ではありません。</p>`;
}
function calorieSetupModal() {
  const profile = state.settings.profile;
  const fields = calorieSetupFields(profile, latestKg());
  const manual = PROFILE_FIELDS.find(field => field.key === 'calorieTarget');
  openModal('目標カロリーの目安', fields ? '自動で計算するには、次の項目を入力してください。' : '', `<form id="calorie-setup-form" class="profile-form">
    ${fields ? `<div class="form-row">${fields}</div>` : ''}
    ${caloriePreviewPanel(profile)}
    ${profileField(manual, profile)}
    ${formActions(profile.calorieTarget === null ? 'この目安を使う' : '手入力の目安を保存')}
    ${profile.calorieTarget !== null ? '<button type="submit" name="resetTarget" class="text-button">自動の目安に戻す</button>' : ''}
    </form>`);
}
function updateCaloriePreview(form) {
  const data = new FormData(form);
  if (form.id === 'calorie-setup-form') {
    form.querySelector('.form-actions [type=submit]').textContent = data.get('calorieTarget').trim() ? '手入力の目安を保存' : 'この目安を使う';
  }
  const preview = form.querySelector('.calorie-preview');
  try {
    preview.innerHTML = caloriePreview(profileDraft(state.settings.profile, data), latestKg());
  } catch (error) {
    preview.textContent = error.message;
  }
}
async function saveProfile(next, message) {
  const form = $('#profile-form, #calorie-setup-form'), stillHere = captureSaveView();
  const saved = await commit(next, message);
  if (!saved && form && stillHere()) {
    // モーダルの外の通知だけでは保存失敗に気づけないため、入力欄のそばにも残す。
    formError(form, $('#toast > span')?.textContent || 'プロフィールを保存できませんでした。');
  }
}
function setForm(existing = null) {
  openModal(existing ? '食事セットを編集' : '食事セットを作る', 'よく食べる食品と、いつもの量を選んでください。', `<form id="set-form" ${existing ? `data-id="${esc(existing.id)}"` : ''}>
    <label class="field">セット名<input name="name" maxlength="60" value="${esc(existing?.name || '')}" placeholder="例：いつもの朝食" required></label>
    <label class="food-search">${icon('search')}<input type="search" id="set-search" aria-label="セットの食品を検索" placeholder="食品名で検索"></label>
    <p class="field-help" id="set-search-estimate" hidden>一般的な料理の目安</p><div class="set-choices">${foodSetRows(state.foods, existing)}</div><p id="set-selection" class="field-help" role="status"></p>
    <details class="food-details"><summary>食材をグラムで追加</summary><div data-set-ingredients></div></details>
    ${formActions('セットを保存')}</form>${existing ? button('delete-set', 'このセットを削除', { id: existing.id, class: 'text-button danger' }) : ''}`);
  const form = $('#set-form'), foods = [...state.foods];
  setDraftFoods.set(form, foods);
  mountIngredientPicker(form.querySelector('[data-set-ingredients]'), { label: 'セットに追加', foods,
    onPick(food) {
      const list = form.querySelector('.set-choices');
      let index = foods.findIndex(f => f.id === food.id);
      if (index === -1) {
        index = foods.push(food) - 1;
        list.insertAdjacentHTML('beforeend', foodSetRows([food], null));
        list.lastElementChild.dataset.index = index;
      }
      list.children[index].querySelector('input').checked = true;
      $('#set-search').value = '';
      updateSetChoices();
      form.querySelector('[data-set-ingredients]').closest('details').open = false;
    },
  });
  updateSetChoices();
}
function updateSetChoices() {
  const form = $('#set-form');
  const selected = [], foods = setDraftFoods.get(form);
  const found = findFoodCandidates(foods, $('#set-search').value);
  const candidates = new Set(found.matches);
  $('#set-search-estimate').hidden = !found.estimate || !candidates.size;
  for (const row of form.querySelectorAll('.set-choice')) {
    const food = foods[Number(row.dataset.index)], checked = row.querySelector('input').checked;
    row.hidden = !candidates.has(food);
    row.querySelector('select').hidden = !checked;
    row.querySelector('select').disabled = !checked;
    if (checked) selected.push(food.name);
  }
  $('#set-selection').textContent = selected.length ? `選択中 · ${selected.join('、')}` : '食品を選んでください。';
}
function saveMeals(next, records, name, close) {
  next.meals.push(...records);
  return commitMeals(next, records, name, close);
}
async function commitMeals(next, records, name, close) {
  const { date, mealSlot } = records[0], slotAtStart = selectedMealSlot;
  const destination = (date === today() ? '' : labelDate(date) + 'の') + mealSlotLabel(mealSlot);
  const saved = await commit(next, `${destination}に${name}を記録。`, { celebrate: true, undoable: true, close, event: { kind: 'meal', ids: records.map(r => r.id), name } });
  if (saved && tab === 'food' && !$('#modal').open && selectedMealSlot === slotAtStart && date === today() && selectedMealSlot !== mealSlot) { selectMealSlot(mealSlot); render(); }
  return saved;
}
function offlineMarkup() {
  const o = offlineState();
  return `<h3>オフラインで使う</h3><p>${o.available ? o.status === 'ready' ? 'オフラインの準備ができました。一度開いたこのURLから、通信がなくても記録できます。' : 'この端末にアプリを保存すると、通信がなくても起動できます。' : 'オフライン機能はHTTPS、またはこのPCのlocalhostで利用できます。'}</p>${o.available ? `<div class="settings-buttons">${o.status === 'ready' ? '<span class="offline-ready">✓ オフライン準備済み</span>' + button('check-update','更新を確認',{class:'text-button'}) : `<button class="button button-primary" data-action="enable-offline" ${o.status === 'loading' ? 'disabled' : ''}>${o.status === 'loading' ? '準備中…' : 'オフラインで使えるようにする'}</button>`}${o.installable ? button('install-app','この端末に追加',{class:'button button-light',icon:'plus'}) : ''}${o.update ? button('update-offline','新版を読み込む',{class:'button button-light'}) : ''}</div>` : ''}${o.status === 'error' ? '<p role="alert">準備できませんでした。通信とブラウザの空き容量を確認し、もう一度お試しください。</p>' : ''}<p class="field-help">初回の準備後は、通信があるうちに一度再読み込みしてください。ホーム画面への追加はブラウザのメニューからも行えます。端末間の同期はありません。記録のバックアップは引き続き必要です。</p>`;
}
function backupModal() {
  openModal('バックアップとオフライン', '', `<div class="settings-section"><h3>記録を守る</h3><p>記録は、このブラウザだけに保存されています。ブラウザのデータ削除・端末の変更で失われるため、定期的にJSONバックアップを書き出してください。</p><p class="field-help">最終書き出し：${state.settings.dataSafety.lastBackupAt ? esc(new Date(state.settings.dataSafety.lastBackupAt).toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' })) : 'まだありません'}。書き出したファイルの保存先もご確認ください。</p><div class="settings-buttons">${button('export', 'バックアップを書き出す', { class: 'button button-primary', icon: 'download' })}${button('import', 'JSONから復元', { class: 'button button-light', icon: 'upload' })}</div><input id="import-file" type="file" accept="application/json,.json" hidden>${storageError ? `${button('export-raw', '読み込めなかった元データを保存', { class: 'text-button' })}<p class="field-help">正常なバックアップを復元するまで、新しい記録は保存しません。</p>` : ''}</div>
    <div class="settings-section" id="offline-settings">${offlineMarkup()}</div>
    <div class="settings-section about"><h3>BODYARC（ボディアーク）について</h3><p>個人用プロトタイプ v${APP_VERSION} · データ形式 v${state.schemaVersion}<br>日本時間で日付を管理します。${state.settings.recordsOnly ? '' : `<br>ゲームルール v${RULES.version}。ゲーム内の数値は、現実の筋肉量や運動効果の推定ではありません。名称・デザイン・成長速度は調整中です。`}</p></div>`);
}
function preferencesModal(focusAction) {
  const toggle = (action, label, enabled) => `<button type="button" class="setting-row preference-toggle" role="switch" aria-checked="${enabled}" data-action="${action}"><span>${label}</span><span class="switch${enabled ? ' on' : ''}" aria-hidden="true"><span></span></span></button>`;
  const choices = [['partner', 'パートナーあり'], ['records', '記録のみ']].map(([id, label]) =>
    `<button type="button" data-action="display-mode" data-id="${id}" aria-pressed="${state.settings.recordsOnly === (id === 'records')}">${label}</button>`).join('');
  openModal('表示・音・休養', '', `<section class="settings-section"><h3 id="display-mode-title">表示モード</h3><div class="display-mode-options" role="group" aria-labelledby="display-mode-title">${choices}</div><p>どちらの表示でも、同じ記録を使えます。</p></section><div class="settings-section"><h3>表示と音</h3>${toggle('motion', '動きを減らす', state.settings.reducedMotion)}${toggle('sound', '記録したときの音', state.settings.sound)}</div>
    <div class="settings-section"><h3>休養</h3>${toggle('pause', '休養モード', summary.paused)}<p>長めに休むときに使えます。${state.settings.recordsOnly ? '休養中も体重・食事・筋トレを記録できます。' : '休養中も記録でき、育てたレベルや体形は引き継がれます。'}</p></div>`);
  if (focusAction) $('#modal').querySelector(focusAction === 'display-mode' ? '[data-action="display-mode"][aria-pressed="true"]' : `[data-action="${focusAction}"]`)?.focus({ preventScroll:true });
}
function previewModal() {
  previewStages = Object.fromEntries(PARTS.map(p => [p.id, { shape: Math.round(partShape(summary.parts[p.id])) }])); previewBack = homeBack();
  openModal('相棒の成長イメージ', '8部位を1〜999で試せます。記録やレベルは変わりません。', `<div class="shape-presets" aria-label="5つの基準形">${SHAPE_ANCHORS.map((value, i) => button('preview-preset', `<span class="shape-thumb">${characterSVG(Object.fromEntries(PARTS.map(p => [p.id, { shape: value }])), { bodyType: state.settings.bodyType, preview: true })}</span><strong>${SHAPE_NAMES[i]}</strong><small>${value}</small>`, { id: String(value), class: 'shape-preset' })).join('')}</div><div class="preview-layout"><div class="preview-stage"><div class="preview-character" id="preview-character"></div>${button('preview-turn', '正面 / 後ろ姿', { class: 'button button-light', icon: 'turn' })}<p id="preview-facing" class="field-help"></p></div><div class="preview-controls">${PARTS.map(p => `<div class="preview-range"><label for="shape-${p.id}">${p.name}</label><input id="shape-${p.id}" type="range" name="${p.id}" min="1" max="999" value="${previewStages[p.id].shape}" aria-label="${p.name}の成長量"><input type="number" name="${p.id}" min="1" max="999" step="1" value="${previewStages[p.id].shape}" aria-label="${p.name}の値"></div>`).join('')}<div class="preview-examples">${button('preview-mixed', '胸800・肩200を試す', { class: 'button button-light' })}${button('preview-current', 'いまの相棒に戻す', { class: 'text-button' })}</div></div></div><p class="field-help shape-note">1〜999は体形の確認用の値です。1つずつの小さな差は数字で、まとまった変化は輪郭と陰影で確認できます。実際の育成も同じ形状値で描画し、累計${num(RULES.shapeXPMax)}XPで999に届きます。</p>`, true);
  paintCharacters($('#modal'));
  updatePreview();
}
function updatePreview() {
  $('#preview-character').innerHTML = characterSVG(previewStages, { bodyType: state.settings.bodyType, back: previewBack, preview: true });
  $('#preview-facing').textContent = previewBack ? '後ろ姿 · 背中とお尻をチェック' : '正面 · 胸とお腹をチェック';
  document.querySelectorAll('.preview-range input').forEach(input => { input.value = previewStages[input.name].shape; });
  document.querySelectorAll('.shape-preset').forEach(btn => { btn.setAttribute('aria-pressed', String(PARTS.every(p => previewStages[p.id].shape === Number(btn.dataset.id)))); });
  paintCharacters($('#preview-character'));
}
function download(data, filename) {
  const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
document.addEventListener('click', async event => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  event.preventDefault();
  const { action, id: itemId } = target.dataset;
  if (tab === 'menu' && target.closest('.app-menu, .menu-heading')) target.focus({ preventScroll:true });
  if (action === 'share-day') { openDayShare(shareDialog, Number(itemId)); return; }
  if (action === 'chart-range') {
    const range = itemId === 'all' ? 'all' : Number(itemId);
    if (range === chartRange) return;
    chartRange = range;
    for (const button of target.parentElement.querySelectorAll('[data-action="chart-range"]')) {
      button.setAttribute('aria-pressed', String(button === target));
    }
    $('#weight-chart-content').innerHTML = weightChartSVG(state.weights, today(), chartRange, { goalKg: state.settings.profile.goalKg });
    return;
  }
  if (action === 'count-up' || action === 'count-down') {
    const input = target.form.elements.count;
    const step = countStep(exById(itemId).unit);
    input.value = Math.max(1, Math.min(86400, (Math.floor(input.valueAsNumber) || 0) + (action === 'count-up' ? step : -step)));
    updateQuickSet(input.form);
    target.form.querySelector('output').textContent = `${input.value}${exById(itemId).unit}`;
    return;
  }
  if (['quick-workout', 'quick-food', 'log-set'].includes(action) && repeatedQuickTap(action, itemId)) return;
  if (recordReaction && !['quick-workout', 'quick-food', 'log-set'].includes(action)) stopRecordCelebration(true);
  switch (action) {
    case 'home': case 'tab': {
      const route = action === 'home' ? 'home' : itemId;
      if (!tabs.includes(route)) break;
      closeModal();
      if (location.hash.slice(1) === route) showRoute(); else location.hash = route;
      break;
    }
    case 'weight-entry': target.focus({ preventScroll:true }); weightForm(); break;
    case 'my-badges': myBadgesModal(); break;
    case 'day-badge': {
      const badge = earnedDayBadges(continuedDates(state, today())).find(row => row.days === Number(itemId));
      if (badge) showDayAward(badge);
      break;
    }
    case 'routine-day':
      routineDate = itemId; selectedRoutineId = ''; render();
      $(`[data-action="routine-day"][data-id="${itemId}"]`)?.focus({ preventScroll:true }); break;
    case 'routine-start':
      if (!routineById(itemId)) break;
      selectedRoutineId = itemId; routineDate = ''; render();
      $('.routine-session h2')?.focus(); break;
    case 'routine-back':
      selectedRoutineId = ''; render(); $('.routine-week [aria-pressed=true]')?.focus(); break;
    case 'routine-new': routineModal(); break;
    case 'routine-edit': if (routineById(itemId)) routineModal(routineById(itemId)); break;
    case 'routine-delete': {
      const row = routineById(itemId);
      if (!row || !checkEditTarget(activeEntryForm())) break;
      confirmAction('ルーティンを削除', `「${row.name}」を予定から削除します。記録したセットは履歴に残ります。`, async () => {
        if (JSON.stringify(row) !== JSON.stringify(routineById(itemId))) return saveFailure('ルーティンが更新されました。開き直してください。');
        const updated = clone(state);
        updated.settings.workoutRoutines = updated.settings.workoutRoutines.filter(r => r.id !== itemId);
        if (await commit(updated, 'ルーティンを削除しました。') && selectedRoutineId === itemId) selectedRoutineId = '';
      }); break;
    }
    case 'routine-up': case 'routine-down': case 'routine-remove': {
      const form = target.form, ids = routineOrder(form), row = target.closest('[data-exercise-id]');
      const from = ids.indexOf(row.dataset.exerciseId), to = from + (action === 'routine-up' ? -1 : 1);
      if (action === 'routine-remove') ids.splice(from, 1);
      else if (to >= 0 && to < ids.length) [ids[from], ids[to]] = [ids[to], ids[from]];
      updateRoutineOrder(form, ids, state, esc);
      const focusId = action === 'routine-remove' ? ids[Math.min(from, ids.length - 1)] : row.dataset.exerciseId;
      const controls = Array.from(form.querySelectorAll('[data-exercise-id]')).find(el => el.dataset.exerciseId === focusId);
      (controls?.querySelector(`[data-action="${action}"]:enabled`) || controls?.querySelector('button:enabled') || form.elements.exerciseQuery).focus();
      break;
    }
    case 'workout-view':
      detachedQuickDraft = null;
      if (itemId === currentWorkoutView() && !selectedRoutineId) break;
      chosenWorkoutView = itemId; selectedRoutineId = ''; render();
      document.querySelector(`[data-action="workout-view"][data-id="${itemId}"]`).focus({ preventScroll:true });
      break;
    case 'partner-settings': {
      const row = (action, label, glyph) => button(action, `<span>${label}</span>${icon('chevron')}`, { class:'menu-row', icon:glyph });
      openModal('相棒の設定', '', `<div class="menu-list">${row('turn', homeBack() ? '正面を見る' : '後ろ姿を見る', 'turn')}${row('background-picker', '背景を変更', 'landscape')}${row('studio-pose', 'ポーズ画集を見る', 'landscape')}${row('body-type', '姿と成長を見る', 'sprout')}${row('partner-name', '名前を変更', 'edit')}</div>`);
      break;
    }
    case 'calorie-setup': calorieSetupModal(); break;
    case 'enable-offline': enableOffline(); break;
    case 'install-app': showInstallHelp(); break;
    case 'dismiss-install': if (await saveSafety({ installDismissed: true })) render(); break;
    case 'check-update': checkOfflineUpdate().then(found => toast(found ? '新版を準備しています。準備後に「新版を読み込む」が表示されます。' : '最新の状態です。')).catch(() => toast('更新を確認できませんでした。通信を確認してください。')); break;
    case 'update-offline': updateOffline(); break;
    case 'settings': backupModal(); break;
    case 'preferences': preferencesModal(); break;
    case 'profile': profileModal(); break;
    case 'body-type': bodyTypeModal(); break;
    case 'studio-pose': {
      const back = homeBack();
      const pose = galleryPose(state.settings);
      openModal('ポーズ画集', '', `<form id="studio-pose-form"><fieldset class="studio-pose-facing"><legend>画集で見る向き</legend>
        <label><input type="radio" name="poseSide" value="front" ${back ? '' : 'checked'}><span>正面</span></label>
        <label><input type="radio" name="poseSide" value="back" ${back ? 'checked' : ''}><span>後ろ姿</span></label>
        </fieldset><div id="studio-pose-gallery">${studioPoseOptions(summary.parts, pose.id, back, state.settings.bodyType)}</div>
        <section id="studio-pose-sample" aria-label="選んだポーズの成長見本" hidden><figure id="pose-sample-figure"></figure>${poseGrowthStages()}</section>
        <div class="form-actions"><button type="button" class="text-button" data-action="studio-pose-sample" aria-controls="studio-pose-sample" aria-expanded="false">成長の見本</button>
        ${button('close-modal', '閉じる', { class: 'button button-light' })}</div></form>`, true);
      paintCharacters($('#studio-pose-form'));
      break;
    }
    case 'studio-pose-sample': {
      const form = target.form, gallery = form.querySelector('#studio-pose-gallery'), sample = form.querySelector('#studio-pose-sample');
      const opening = sample.hidden;
      gallery.hidden = opening;
      sample.hidden = !opening;
      target.setAttribute('aria-expanded', String(opening));
      target.textContent = opening ? 'ポーズ一覧へ' : '成長の見本';
      updateStudioPose(form);
      if (opening) {
        $('#modal').scrollTop = 0;
        form.querySelector('[name=poseStage]:checked').focus({ preventScroll: true });
      } else {
        form.querySelector('#pose-sample-figure').replaceChildren();
        const selected = gallery.querySelector(':checked');
        selected.focus({ preventScroll: true });
        selected.closest('label').scrollIntoView({ block: 'center' });
      }
      break;
    }
    case 'body-stage-open': {
      bodyStageSplit = null;
      const select = $('#body-stage');
      select.value = itemId;
      updateBodyTypePreview();
      const figure = $('#body-type-preview figure');
      figure.tabIndex = -1;
      figure.focus({ preventScroll: true });
      revealBodyPreview(figure);
      break;
    }
    case 'body-type-back': bodyTypeBack = !bodyTypeBack; updateBodyTypePreview(); break;
    case 'body-stage-solo': {
      const range = $('#body-stage-divider');
      range.value = range.value === itemId ? '50' : itemId;
      range.dispatchEvent(new Event('input', { bubbles: true }));
      break;
    }
    case 'body-stage-overlay': {
      bodyStageSplit = bodyStageSplit === null ? 50 : null;
      updateBodyTypePreview();
      const control = $('#body-stage-divider') || $('#body-type-preview [data-action="body-stage-overlay"]');
      control.focus({ preventScroll: true });
      revealBodyPreview($('#body-type-preview figure'));
      break;
    }
    case 'body-stage-list': {
      bodyStageSplit = null;
      $('#body-stage').value = 'all';
      updateBodyTypePreview();
      const card = $('#body-type-preview').querySelector(`[data-id="${itemId}"]`);
      card.focus({ preventScroll: true });
      revealBodyPreview(card);
      break;
    }
    case 'clear-profile': {
      const next = clone(state);
      next.settings.profile = emptyProfile();
      saveProfile(next, 'プロフィールを消去しました。'); break;
    }
    case 'record-help': target.focus({ preventScroll:true }); recordHelp(); break;
    case 'sakura-guide': usageGuide(); break;
    case 'partner-name': partnerNameModal(); break;
    case 'home-workout-sets': homeWorkoutSets(itemId, Number(target.dataset.page || 0)); break;
    case 'edit-home-set': homeSetForm(state.workouts.find(row => row.id === itemId), Number(target.dataset.offset), Number(target.dataset.number)); break;
    case 'today-workouts': {
      const records = allRecords().filter(r => r.kind === 'workout' && r.exerciseId === itemId && r.date === today());
      if (records.length === 1) workoutForm(itemId, records[0]);
      else if (records.length) openModal(`今日の${exById(itemId).name}`, `${records.length}件の記録`, recordsList(records));
      break;
    }
    case 'calendar-day':
      target.focus({ preventScroll:true });
      historyLimit = 30; historyModal(itemId, target.closest('.calendar-card')?.dataset.view); $('#modal').scrollTop = 0; break;
    case 'calendar-day-all':
      historyLimit = 30; historyModal(calendarHistoryDay); break;
    case 'calendar-plan': {
      const { plans } = calendarTrainingDetails(state, itemId, today());
      if (plans) {
        target.focus({ preventScroll:true });
        openModal(calendarDayLabel(itemId) + 'の予定', '', plans, true);
      }
      break;
    }
    case 'history': historyLimit = 30; historyModal(); break;
    case 'weight-history': {
      historyFilters = { query:'', kind:'weight', from:'', to:'' };
      historyLimit = 30;
      historyModal();
      if (itemId) [...document.querySelectorAll('#history-results [data-action="edit-record"]')].find(row => row.dataset.id === itemId)?.click();
      break;
    }
    case 'receipt-history': { const result = visibleFeedback(); if (!result) break; historyFilters = { query: '', kind: result.kind === 'workout' ? 'workout' : result.kind === 'meal' ? 'food' : '', from: result.date, to: result.date }; historyLimit = 30; historyModal(); break; }
    case 'more-history': historyLimit += 30; updateHistory(); break;
    case 'clear-history': historyFilters = {query:'',kind:'',from:'',to:''}; historyLimit=30; historyModal(); $('#history-search').focus(); break;
    case 'growth-turn': {
      flippedGrowthExercise = flippedGrowthExercise === itemId ? '' : itemId;
      const oldPanel = target.closest('.exercise-growth'), ex = exById(itemId);
      oldPanel.outerHTML = oneSetGrowthView(ex);
      const panel = $('.exercise-growth');
      void paintCharacters(panel);
      panel.querySelector('.growth-turn').focus({ preventScroll: true });
      break;
    }
    case 'new-exercise': customExerciseModal(); break;
    case 'edit-custom-exercise': customExerciseModal(state.customExercises.find(row => row.id === itemId)); break;
    case 'remove-custom-exercise': {
      const row = state.customExercises.find(row => row.id === itemId);
      if (!row || customExerciseInUse(itemId) || !checkEditTarget(activeEntryForm())) break;
      confirmAction('自作種目を削除', `「${row.name}」を一覧から削除します。`, () => {
        if (customExerciseInUse(itemId) || JSON.stringify(state.customExercises.find(ex => ex.id === itemId)) !== JSON.stringify(row)) return saveFailure('この種目が更新されました。一覧で最新の内容を確認してください。');
        const next = clone(state);
        next.customExercises = next.customExercises.filter(ex => ex.id !== itemId);
        next.settings.favorites = next.settings.favorites.filter(id => id !== itemId);
        commit(next, '自作種目を削除しました。');
      }); break;
    }
    case 'toggle-exercise-group': {
      if (openExerciseGroups.has(itemId)) openExerciseGroups.delete(itemId);
      else openExerciseGroups.add(itemId);
      filterExercises(); break;
    }
    case 'recent-exercise': {
      openExerciseGroups.add(exerciseGroup(exById(itemId)));
      selectedExercise = itemId;
      filterExercises();
      const editorButton = $(`[data-action="select-exercise"][data-id="${itemId}"]`);
      editorButton.focus({ preventScroll: true });
      editorButton.scrollIntoView({ block: 'start', behavior: 'instant' });
      break;
    }
    case 'select-exercise': {
      detachedQuickDraft = null;
      selectedExercise = selectedExercise === itemId ? '' : itemId;
      filterExercises();
      if (target.getBoundingClientRect().top < 0) target.scrollIntoView({block:'start', behavior:'instant'});
      break;
    }
    case 'clear-exercise-search': {
      exercisePart = ''; exerciseQuery = ''; customOnly = false; openExerciseGroups.clear(); selectedExercise = ''; $('#exercise-custom-only').checked = false; $('#exercise-search').value = ''; $('#exercise-part').value = '';
      filterExercises(); $('#exercise-search').focus(); break;
    }
    case 'more-part-records': if (activePartDetail) partModal(activePartDetail, true); break;
    case 'part-exercises': {
      if (!PARTS.some(part => part.id === itemId)) break;
      chosenWorkoutView = 'catalog'; exercisePart = itemId; exerciseQuery = ''; customOnly = false;
      openExerciseGroups.clear();
      for (const ex of findExercises('', itemId, state)) openExerciseGroups.add(exerciseGroup(ex));
      closeModal();
      if (location.hash.slice(1) === 'workout') showRoute();
      else location.hash = 'workout';
      break;
    }
    case 'show-weight-chart':
      $('#weight-chart-panel').open = true;
      $('#weight-chart-title').focus({ preventScroll: true });
      $('#weight-chart-panel').scrollIntoView({ block: 'start', behavior: 'instant' });
      break;
    case 'continuity-copy': copyContinuity(); break;
    case 'calendar-view':
      calendarView = itemId;
      render(); break;
    case 'calendar-month': {
      const current = today().slice(0, 7);
      const first = (calendarMonth || current) + '-01';
      const month = itemId === 'current' ? current : shiftDate(first, itemId === 'prev' ? -1 : 31).slice(0, 7);
      calendarMonth = month === current ? null : month;
      render(); break;
    }
    case 'journey-peek':
      journeyDestination = itemId;
      if (tab === 'journey') showRoute(); else location.hash = 'journey';
      break;
    case 'notebook': notebookModal(itemId); break;
    case 'exercise-history': exerciseHistoryModal(itemId); break;
    case 'compare-turn': comparisonBack = !comparisonBack; render(); break;
    case 'more-memories': memoryLimit += 12; render(); break;
    case 'timer':
      if (!$('#modal').open) target.focus({preventScroll:true});
      openModal('ひと休みタイマー', '次のセットまで、好きな時間でひと休み。', `<div class="timer-presets">${[30,60,90,120,180].map(n=>button('timer-start',`${n}秒`,{id:String(n),class:'button button-light'})).join('')}</div><form id="timer-form"><label class="field">時間を決める<div class="input-unit"><input type="number" name="seconds" value="90" min="1" max="3600" step="1" inputmode="numeric" required><span>秒</span></div></label><p class="field-help">音は設定でオンにできます。画面を閉じている間の通知には対応していません。</p>${formActions('タイマーを開始')}</form>`); break;
    case 'timer-start': startRestTimer(Number(itemId), target); break;
    case 'weekly-goal': weeklyGoalModal(); break;
    case 'weekly-digest': digestOffset = 0; digestBack = false; weeklyDigestModal(); break;
    case 'weekly-digest-week': if (itemId === '0' || itemId === '-1') { digestOffset = Number(itemId); weeklyDigestModal(action); } break;
    case 'weekly-digest-turn': digestBack = !digestBack; weeklyDigestModal(action); break;
    case 'turn': {
      const next = clone(state);
      const { backKey } = homePoseKeys(state.settings.bodyType);
      next.settings[backKey] = !homeBack();
      if (next.settings[backKey] === state.settings[backKey]) { homeBackOverride = null; closeModal(); render(); }
      else commit(next, next.settings[backKey] ? '相棒を後ろ姿にしました。' : '相棒を正面にしました。');
      break;
    }
    case 'show-back': homeBackOverride = true; render(); break;
    case 'journey-compare':
      compareBefore = itemId === 'before' && !!recordComparison;
      if (tab !== 'journey') { journeyDestination = 'comparison'; location.hash = 'journey'; }
      else render();
      break;
    case 'story': storyModal(itemId); break;
    case 'background-picker': {
      target.focus({ preventScroll: true });
      openModal('相棒の背景', '体重・食事・筋トレのどれかを記録すると、その日を1日と数えます。', backgroundOptions(state.settings, currentJourney().journey.days), true);
      break;
    }
    case 'background-reward':
    case 'background-select': {
      const background = BACKGROUNDS.find(option => option.id === itemId);
      if (!background || !backgroundAvailable(itemId, currentJourney().journey.days, state.settings)) break;
      if (background.id === preferredBackgroundId(state.settings)) {
        closeModal();
        break;
      }
      const next = clone(state);
      next.settings.backgroundMode = background.mode;
      if (background.mode === 'journey') next.settings.landscape = background.id;
      if (background.mode === 'souvenir') next.settings.scene = background.id;
      commit(next, `背景を「${background.name}」にしました。`);
      break;
    }
    case 'part': partModal(itemId); break;
    case 'preview': previewModal(); break;
    case 'preview-turn': previewBack = !previewBack; updatePreview(); break;
    case 'preview-preset': previewStages = Object.fromEntries(PARTS.map(p => [p.id, { shape: Number(itemId) }])); updatePreview(); break;
    case 'preview-mixed': previewStages = Object.fromEntries(PARTS.map(p => [p.id, { shape: p.id === 'chest' ? 800 : p.id === 'shoulders' ? 200 : 500 }])); previewBack = false; updatePreview(); break;
    case 'preview-current': previewStages = Object.fromEntries(PARTS.map(p => [p.id, { shape: Math.round(partShape(summary.parts[p.id])) }])); previewBack = homeBack(); updatePreview(); break;
    case 'close-modal': closeModal(); break;
    case 'confirm': { const run = pendingConfirm; pendingConfirm = null; await run?.(); break; }
    case 'dismiss-stage': if (feedback) feedback = { ...feedback, stageChanges: [] }; render(); break;
    case 'dismiss-toast': $('#toast').classList.remove('visible'); break;
    case 'quick-workout': { if (workoutDrafts.has(itemId)) { workoutSetsModal(workoutDrafts.get(itemId)); break; } const record = makeWorkout(state, itemId), next = clone(state); next.workouts.push(record); commit(next, `${exById(itemId).name}を記録。`, { celebrate: true, close: false, event: { kind: 'workout', id: record.id } }); break; }
    case 'workout-by-set': {
      const form = $('#workout-form'); if (!form || form.dataset.record) break;
      try {
        const draft = createWorkoutSetDraft(form.dataset.exercise, Object.fromEntries(new FormData(form)), state);
        workoutSetsModal(draft, null, { field: 'count', rowIndex: 0 });
        if (form.hasAttribute('data-draft-routine')) quickSetDrafts.remove(draft.exerciseId, form.dataset.draftRoutine);
      }
      catch (error) { formError(form, error.message); form.elements.namedItem(error.field)?.focus(); }
      break;
    }
    case 'workout-set-add': case 'workout-set-remove': changeWorkoutSetRows(action, Number(target.dataset.index)); break;
    case 'workout-previous-sets': openPreviousWorkout(itemId); break;
    case 'workout-resume': if (workoutDrafts.has(itemId)) workoutSetsModal(workoutDrafts.get(itemId)); break;
    case 'quick-set-reset': {
      const form = target.form;
      quickSetDrafts.remove(form.dataset.exercise, form.dataset.draftRoutine);
      detachedQuickDraft = null;
      render();
      document.querySelector(`main .quick-set-form[data-exercise="${CSS.escape(form.dataset.exercise)}"]`)?.elements.count.focus();
      break;
    }
    case 'quick-set-resume': {
      const pending = quickSetDrafts.get(itemId, target.dataset.routineId);
      if (!pending || !exById(itemId)) break;
      const routine = routineById(pending.routineId);
      detachedQuickDraft = pending.routineId && !routine?.exerciseIds.includes(itemId) ? pending : null;
      if (routine?.exerciseIds.includes(itemId)) {
        chosenWorkoutView = 'routines'; selectedRoutineId = routine.id;
      } else if (!detachedQuickDraft && state.settings.favorites.includes(itemId)) {
        chosenWorkoutView = 'favorites'; currentSetExercise = itemId;
      } else {
        chosenWorkoutView = 'catalog'; selectedExercise = itemId;
        exerciseQuery = ''; exercisePart = ''; customOnly = false;
        openExerciseGroups.add(exerciseGroup(exById(itemId)));
      }
      render();
      const form = document.querySelector(`main .quick-set-form[data-exercise="${CSS.escape(itemId)}"]`);
      form?.elements.count.focus();
      break;
    }
    case 'workout-set-discard': {
      const form = $('#workout-sets-form'); if (!form) break;
      form.dataset.draftCleared = 'true'; workoutDrafts.remove(form.dataset.exercise); closeModal(); render(); toast('この下書きを破棄しました。保存済みの記録はそのままです。'); break;
    }
    case 'workout-set-timer': {
      const form = $('#workout-sets-form'); if (!form) break;
      timerDraftExercise = form.dataset.exercise; captureWorkoutDraft();
      openModal('ひと休みタイマー', '入力したセットは下書きに残っています。', `<div class="timer-presets">${[30,60,90,120,180].map(seconds => button('timer-start', `${seconds}秒`, { id: String(seconds), class: 'button button-light' })).join('')}</div>${button('workout-resume', 'セットの入力に戻る', { id: timerDraftExercise, class: 'button button-light' })}<p class="field-help">休憩後は筋トレの「入力の続き」から再開できます。</p>`);
      break;
    }
    case 'workout-form': {
      const setForm = target.closest('.quick-set-card')?.querySelector('.quick-set-form');
      const weight = setForm?.elements.weight;
      if (weight && !weight.reportValidity()) break;
      const values = setForm ? { count:setForm.elements.count.value, weight:readQuickWeight(setForm), date:setForm.dataset.date,
        draftRoutineId:setForm.dataset.draftRoutine } : undefined;
      workoutForm(itemId, null, values);
      break;
    }
    case 'favorites': favoritesModal(itemId || null); break;
    case 'favorite-remove': {
      const input = [...target.form.elements.favorite].find(field => field.value === itemId);
      if (input) input.checked = false;
      updateFavoriteSelection();
      ($('#favorite-picked button') || $('#favorite-search')).focus({ preventScroll:true });
      break;
    }
    case 'meal-slot': if (Object.hasOwn(MEAL_SLOTS, itemId)) { selectMealSlot(itemId); render(); } break;
    case 'meal-log': {
      const group = document.getElementById('meal-log-' + itemId);
      if (group) { $('#today-meals').open = true; group.focus({ preventScroll: true }); group.scrollIntoView({ block: 'start' }); }
      break;
    }
    case 'repeat-meal': {
      const date = today();
      if (date !== lastDate) { refreshDate(); break; }
      const previous = previousMeal(state.meals, date, selectedMealSlot);
      if (previous?.date !== itemId) break;
      const records = previous.meals.map(meal => makeMeal(meal, date, meal.portions, selectedMealSlot));
      if (await saveMeals(clone(state), records, records.length + '品', false)) $('.meal-slots [aria-pressed=true]')?.focus({ preventScroll: true });
      break;
    }
    case 'pick-meal-history': openMealReuse(); $('#meal-reuse-form [name=source]')?.focus(); break;
    case 'meal-reuse': openMealReuse(); break;
    case 'quick-food': { const food = state.foods.find(f => f.id === itemId); if (food) saveMeals(clone(state), [makeMeal(food, today(), 1, tab === 'food' ? selectedMealSlot : suggestedMealSlot())], food.name, false); break; }
    case 'ingredient-picker': openIngredientPicker(); break;
    case 'ingredient-meal': openIngredientMeal(); break;
    case 'food-browse': toggleFoodResults(!foodBrowseOpen); break;
    case 'expand-foods': {
      const index = $('#food-results').querySelectorAll('.food-result').length;
      extraFoodRows += FOOD_PAGE_SIZE; updateFoodResults();
      const next = $('#food-results').querySelectorAll('.food-result')[index]?.querySelector('button');
      next?.focus({ preventScroll:true }); next?.scrollIntoView({ block:'nearest' });
      break;
    }
    case 'collapse-foods': extraFoodRows = 0; updateFoodResults(); $('#food-search').focus(); break;
    case 'weighed-food': {
      const { grams, ml } = foodSearchQuantity(foodQuery);
      portionForm(itemId, 'food', ml ?? grams, ml != null ? 'ml' : 'g');
      break;
    }
    case 'portion-food': portionForm(itemId, 'food'); break;
    case 'portion-set': portionForm(itemId, 'set'); break;
    case 'meal-photo': openMealPhoto(); break;
    case 'quick-meal-entry': quickMealForm(); break;
    case 'reuse-meal': {
      const meal = state.meals.find(row => row.id === itemId);
      if (meal) quickMealForm(meal);
      break;
    }
    case 'new-food': foodForm(); break;
    case 'food-edit': foodForm(state.foods.find(f => f.id === itemId)); break;
    case 'new-set': setForm(); break;
    case 'edit-set': setForm(state.mealSets.find(s => s.id === itemId)); break;
    case 'delete-set': {
      const next = clone(state);
      confirmAction('食事セットを削除', 'セットだけを削除します。記録済みの食事は残ります。', () => { next.mealSets = next.mealSets.filter(s => s.id !== itemId); commit(next, '食事セットを削除しました。'); }); break;
    }
    case 'log-set': {
      const set = state.mealSets.find(s => s.id === itemId);
      if (set) saveMeals(clone(state), set.foodIds.map((id, i) => makeMeal(state.foods.find(f => f.id === id), today(), set.portions?.[i], selectedMealSlot)), set.name, false);
      break;
    }
    case 'reload-edit': {
      const form = activeEntryForm();
      const edit = editingDrafts.get(form);
      const current = edit && currentEditRow(edit);
      if (current && form.id === 'home-set-form') { homeWorkoutSets(current.exerciseId); break; }
      if (current && form.id === 'portion-form') { portionForm(current.id, form.dataset.mode); break; }
      if (current && edit.list === 'workouts') workoutForm(current.exerciseId, current);
      else if (current && edit.list === 'weights') weightForm(current);
      else if (current && edit.list === 'workoutRoutines') routineModal(current);
      else if (current && edit.list === 'customExercises') customExerciseModal(current);
      else if (current) foodForm(edit.list === 'foods' ? current : null, edit.list === 'meals' ? current : null);
      if (current) attachHistoryReturn(edit.historyScroll, edit.historyIndex);
      break;
    }
    case 'edit-record': {
      const list = target.closest('#history-results');
      const scroll = list ? $('#modal').scrollTop : undefined;
      const index = historyRowIndex(list, itemId);
      const workout = state.workouts.find(r => r.id === itemId), meal = state.meals.find(r => r.id === itemId);
      const weight = state.weights.find(r => r.id === itemId);
      if (weight) weightForm(weight);
      else if (workout) workoutForm(workout.exerciseId, workout);
      else if (meal) foodForm(null, meal);
      if (workout || meal || weight) attachHistoryReturn(scroll, index);
      break;
    }
    case 'history-back': {
      const edit = editingDrafts.get(activeEntryForm());
      if (edit) restoreHistory(edit.original.id, edit.historyScroll);
      break;
    }
    case 'history-delete-back': {
      pendingConfirm = null;
      restoreHistory(itemId, Number(target.dataset.scroll), { focusAction:'delete-record' });
      break;
    }
    case 'history-undo-delete':
    case 'history-undo-edit': {
      const deletion = action === 'history-undo-delete';
      const snapshot = deletion ? undoState : recordUndoState;
      if (!snapshot) break;
      const scroll = $('#modal').scrollTop, stillHere = captureSaveView();
      const message = deletion ? '削除を取り消しました。' : '訂正を取り消しました。';
      if (await commit(undoRecordWithSettings(snapshot, state), message, { close:false, resetContext:true, undoable:false })) {
        quickTaps.clear();
        if (stillHere()) restoreHistory(itemId, scroll, {message, focusAction:deletion ? 'delete-record' : 'edit-record'});
      }
      break;
    }
    case 'cancel-meal-delete':
      $('#meal-delete-prompt').close();
      break;
    case 'confirm-meal-delete': {
      const prompt = $('#meal-delete-prompt'), form = activeEntryForm();
      if (!prompt.open) break;
      prompt.close();
      if (!form || form.dataset.record !== prompt.dataset.record || !checkEditTarget(form)) break;
      const next = clone(state);
      next.meals = next.meals.filter(row => row.id !== form.dataset.record);
      const edit = editingDrafts.get(form);
      saveRecordDeletion(next, form.dataset.record, edit?.historyScroll, edit?.historyIndex, '記録を削除しました。');
      break;
    }
    case 'delete-record': {
      if (target.closest('.meal-edit-delete')) {
        const form = activeEntryForm();
        if (!form || form.dataset.record !== itemId || !checkEditTarget(form)) break;
        const prompt = $('#meal-delete-prompt');
        prompt.dataset.record = itemId;
        $('#meal-delete-description').textContent = mealDeleteNote(state.settings.recordsOnly);
        prompt.showModal();
        break;
      }
      const kind = target.closest('.record-row').dataset.kind;
      const list = target.closest('#history-results');
      const scroll = list ? $('#modal').scrollTop : undefined;
      const index = historyRowIndex(list, itemId), next = clone(state);
      confirmAction('この記録を削除しますか？', kind === 'food' ? mealDeleteNote(state.settings.recordsOnly) : state.settings.recordsOnly ? '削除直後は取り消せます。' : '記録を削除し、経験値・レベル・思い出を再計算します。削除直後は取り消せます。', () => {
        if (kind === 'weight') return saveRecordDeletion(removeWeight(next, itemId), itemId, scroll, index, '体重の記録を削除しました。');
        if (kind === 'rest') next.restDays = next.restDays.filter(date => date !== itemId.slice(5));
        else if (kind === 'food') next.meals = next.meals.filter(row => row.id !== itemId);
        else if (kind === 'workout') next.workouts = next.workouts.filter(row => row.id !== itemId);
        return saveRecordDeletion(next, itemId, scroll, index, '記録を削除しました。');
      });
      if (scroll !== undefined) {
        const back = $('#modal .form-actions [data-action="close-modal"]');
        Object.assign(back.dataset, { action:'history-delete-back', id:itemId, scroll });
      }
      break;
    }
    case 'pause': {
      const next = clone(state);
      const period = next.restPeriods.find(p => p.end === null), stillHere = captureSaveView();
      if (period) period.end = today();
      else { const last = next.restPeriods.find(p => p.end === today()); if (last) last.end = null; else next.restPeriods.push({ start: today(), end: null }); }
      if (await commit(next, period ? '休養モードを解除しました。' : '休養モードにしました。', { close: false }) && stillHere()) preferencesModal('pause'); break;
    }
    case 'display-mode': {
      const next = clone(state);
      const stillHere = captureSaveView();
      next.settings.recordsOnly = itemId === 'records';
      if (next.settings.recordsOnly !== state.settings.recordsOnly && await commit(next, '表示モードを変更しました。', { close:false }) && stillHere()) preferencesModal(action);
      break;
    }
    case 'motion': case 'sound': { const next = clone(state), stillHere = captureSaveView(); const key = action === 'motion' ? 'reducedMotion' : 'sound'; next.settings[key] = !next.settings[key]; if (await commit(next, '設定を保存しました。', { close: false }) && stillHere()) preferencesModal(action); break; }
    case 'undo-record': {
      if (!recordUndoState) break;
      const exerciseId = target.closest('[data-set-exercise]')?.dataset.setExercise;
      const previous = undoRecordWithSettings(recordUndoState, state);
      const message = feedback?.kind === 'edit' ? '訂正を取り消しました。' : '直前の記録を取り消しました。';
      if (await commit(previous, message, { resetContext: true })) {
        undoState = null; quickTaps.clear(); $('#toast').querySelector('[data-action="undo"]')?.remove();
        if (exerciseId) document.querySelector(currentWorkoutView() === 'catalog' ? `.exercise-toggle[data-id="${exerciseId}"]` : `.quick-set-form[data-exercise="${exerciseId}"] [type=submit]`)?.focus({ preventScroll:true });
      }
      break;
    }
    case 'undo': {
      if (!undoState) break;
      const previous = clone(undoState);
      if (state.settings.praisedOn) previous.settings.praisedOn = state.settings.praisedOn;
      previous.settings.dataSafety = clone(state.settings.dataSafety);
      previous.settings.insightHistory = clone(state.settings.insightHistory);
      if (await commit(previous, '直前の操作を取り消しました。', { resetContext: !undoWasSettings })) { undoState = null; quickTaps.clear(); $('#toast').querySelector('[data-action="undo"]')?.remove(); }
      break;
    }
    case 'export': exportBackup(); break;
    case 'export-raw': download(sourceRaw || '', `BODYARC-recovery-${today()}.json`); break;
    case 'import': $('#import-file').click(); break;
    case 'backup-back':
      pendingConfirm = null;
      backupModal();
      $('#modal [data-action="import"]').focus();
      break;
  }
});

document.addEventListener('toggle', event => {
  if (!event.target.isConnected) return;
  if (event.target.matches('.receipt-breakdown')) receiptExpanded = event.target.open;
  if (event.target.matches('.home-record-details')) homeDetailsOpen = event.target.open;
  if (event.target.matches('.home-today-more')) homeTodayExpanded = event.target.open;
}, true);

// IME の確定 Enter でブラウザが暗黙送信しても、文字の確定操作はそのまま通す。
let composingField = null, imeEnter = null;
document.addEventListener('compositionstart', event => { composingField = event.target; }, true);
function clearComposingField(event) {
  if (composingField === event.target) composingField = null;
}
document.addEventListener('compositionend', clearComposingField, true);
document.addEventListener('focusout', clearComposingField, true);
document.addEventListener('keydown', event => {
  imeEnter = null;
  const field = event.target;
  if (!(field instanceof HTMLInputElement) || !field.form) return;
  const enter = event.key === 'Enter' || event.code === 'Enter' || event.code === 'NumpadEnter' || event.keyCode === 13;
  if ((enter || event.keyCode === 229) && (event.isComposing || event.keyCode === 229 || composingField === field)) {
    imeEnter = event;
    if (enter) event.stopPropagation();
  }
}, true);
document.addEventListener('keyup', () => {
  const key = imeEnter;
  if (key) setTimeout(() => { if (imeEnter === key) imeEnter = null; }, 0);
}, true);
document.addEventListener('pointerdown', () => { imeEnter = null; }, true);
function cancelImeSubmit(event) {
  event.preventDefault();
  event.stopImmediatePropagation();
}
document.addEventListener('click', event => {
  if (!imeEnter || event.detail !== 0) return;
  const submitter = event.target.closest?.('button,input');
  if (submitter?.form === imeEnter.target.form && ['submit','image'].includes(submitter.type)) cancelImeSubmit(event);
}, true);
document.addEventListener('submit', event => {
  if (imeEnter && event.target === imeEnter.target.form) cancelImeSubmit(event);
}, true);

document.addEventListener('submit', async event => {
  const form = event.target; event.preventDefault();
  if (form.id === 'exercise-search-form') {
    filterExercises(true);
    const result = $('.exercise-group[open]:not([hidden]) .exercise-toggle[aria-expanded="true"]') || $('.exercise-group[open]:not([hidden]) .exercise-choice:not([hidden]) .exercise-toggle') || $('.exercise-group:not([hidden]) summary') || $('[data-action="new-exercise"]');
    result.focus();
    return;
  }
  if (!checkEditTarget(form)) return;
  if (form.dataset.exercise && !exById(form.dataset.exercise)) return formError(form, 'この種目が見つかりません。種目一覧で選び直してください。');
  const data = new FormData(form), next = clone(state);
  try {
    if (form.id === 'routine-form') {
      const original = editingDrafts.get(form)?.original, mode = data.get('mode');
      const name = data.get('name').trim(), exerciseIds = routineOrder(form);
      if (!name) return formError(form, 'ルーティン名を入力してください。');
      if (!exerciseIds.length) return formError(form, '種目を1つ以上追加してください。');
      const schedule = { mode };
      if (mode === 'weekday') {
        schedule.weekdays = data.getAll('weekday').map(Number);
        if (!schedule.weekdays.length) return formError(form, '行う曜日を選んでください。');
      } else if (mode === 'interval') schedule.restDays = form.elements.restDays.valueAsNumber;
      const row = { id:original?.id || 'routine-' + id(), name, exerciseIds, schedule };
      if (original) next.settings.workoutRoutines = next.settings.workoutRoutines.map(old => old.id === row.id ? row : old);
      else next.settings.workoutRoutines.push(row);
      commit(next, 'ルーティンを保存しました。');
    } else if (form.id === 'weight-form') {
      const date = data.get('date');
      let kg;
      try { kg = parseWeightText(data.get('kg')); }
      catch (error) {
        form.querySelector('.form-error').textContent = error.message;
        form.elements.kg.setAttribute('aria-invalid', 'true');
        form.elements.kg.focus();
        return;
      }
      const original = editingDrafts.get(form)?.original;
      if (!withinInputWindow(date) && date !== original?.date) return formError(form, '記録日は今日から7日前までを選んでください。');
      if (original) {
        if (state.weights.some(row => row.date === date && row.id !== original.id)) return formError(form, 'この日には体重の記録があります。履歴でその日の記録を編集してください。');
        const edited = upsertWeight(removeWeight(state, original.id), { ...original, date, kg });
        saveRecordEdit(form, edited, original, date, '体重の記録を更新しました。');
      } else {
        const existing = state.weights.find(row => row.date === date);
        if (date !== form.dataset.entryDate || (existing?.id ?? '') !== form.dataset.weightId || String(existing?.kg ?? '') !== form.dataset.savedKg) {
          refreshWeightEntry(form, state);
          return formError(form, 'この日の保存内容を読み直しました。体重を確認してから保存してください。');
        }
        if (existing) {
          if (existing.kg === kg) { closeModal(); toast(`${labelDate(date)}は ${kg}kg で記録済みです。`); return; }
          saveRecordEdit(form, upsertWeight(state, { ...existing, kg }), existing, date, `${labelDate(date)}の体重を${kg}kgに更新しました。`);
          return;
        }
        const saved = upsertWeight(state, { date, kg, createdAt: new Date().toISOString() });
        commit(saved, `${labelDate(date)}の体重 ${kg}kg を記録しました。`, { event: { kind: 'weight', id: saved.weights.find(row => row.date === date).id } });
      }
    } else if (form.id === 'custom-exercise-form') {
      const original = editingDrafts.get(form)?.original;
      const row = { id: original?.id || `custom-${id()}`, name: data.get('name'), category: form.elements.category.value, part: form.elements.part.value, unit: form.elements.unit.value, count: Number(data.get('count')), sets: Number(data.get('sets')) };
      if (original && ['category','part','unit'].some(key => original[key] !== row[key])) {
        if (customExerciseInUse(original.id)) return formError(form, 'この種目は記録・下書き・ルーティンで使用中です。種類・部位・単位を変更するには新しい種目を作成してください。');
        // A draft open in another tab must not be saved under a different unit or body part.
        row.id = `custom-${id()}`;
        next.settings.favorites = next.settings.favorites.map(id => id === original.id ? row.id : id);
      }
      const rows = original ? next.customExercises.map(ex => ex.id === original.id ? row : ex) : [...next.customExercises, row];
      next.customExercises = validateCustomExercises(rows, { checkStandardName: item => item === row && item.name !== original?.name });
      if (await commit(next, original ? '自作種目を更新しました。' : '種目を作成しました。')) {
        exerciseQuery = ''; exercisePart = ''; customOnly = true; selectedExercise = row.id;
        openExerciseGroups.clear(); openExerciseGroups.add(row.category); render();
        const toggle = document.querySelector(`.exercise-toggle[data-id="${row.id}"]`);
        if (toggle) {
          modalOrigin = { element: toggle, hash: location.hash };
          toggle.focus({ preventScroll: true });
          toggle.scrollIntoView({ block: 'nearest', behavior: 'instant' });
        }
      }
    } else if (form.matches('.quick-set-form, #quick-set-date-form')) {
      const choosingDate = form.id === 'quick-set-date-form';
      const { exercise: exerciseId, routineId, draftRoutine: draftRoutineId } = form.dataset;
      if (!form.isConnected || !form.reportValidity()) return;
      const draft = choosingDate ? quickSetDrafts.get(exerciseId, draftRoutineId) : readQuickSetDraft(form);
      if (!draft) { closeModal(); render(); toast('下書きが見つかりません。記録を確認してください。'); return; }
      if (choosingDate ? form.dataset.reviewDate !== today() : draft.date !== today()) {
        if (!choosingDate) quickSetDrafts.set(draft);
        quickSetDateModal(draft, routineId);
        refreshDate();
        return;
      }
      if (routineId && !routineById(routineId)?.exerciseIds.includes(exerciseId)) { closeModal(); render(); toast('ルーティンが更新されました。「入力の続き」から種目を確認してください。'); return; }
      const date = choosingDate ? event.submitter?.value : draft.date;
      const values = quickSetRecordValues(draft, date);
      if (repeatedQuickTap('quick-workout', exerciseId)) return;
      const record = makeWorkout(state, exerciseId, { ...values, ...(routineId && { routineId }) });
      next.workouts.push(record);
      // 初回の記録で上に「最近やった種目」が出ると入力欄が下がり、下部タブの裏に隠れる。記録前と同じ画面位置に戻す。
      const anchorTop = form.closest('#modal') ? null : form.getBoundingClientRect().top;
      const message = choosingDate ? `${shortDate(date)}に${exById(exerciseId).name} ${values.count}${exById(exerciseId).unit}を1セット記録。` : `${exById(exerciseId).name}を1セット記録。`;
      if (!await commit(next, message, { celebrate:date === today(), close:choosingDate, event:{ kind:'workout', id:record.id, draftRoutineId } })) return;
      const moved = anchorTop === null ? null : document.querySelector(`main .quick-set-form[data-exercise="${exerciseId}"]`);
      const shift = moved ? moved.getBoundingClientRect().top - anchorTop : 0;
      if (Math.abs(shift) > 1) window.scrollBy({ top: shift, behavior: 'instant' });
    } else if (form.id === 'timer-form') { startRestTimer(Number(data.get('seconds')));
    } else if (form.id === 'home-set-form') {
      const { original, offset } = editingDrafts.get(form);
      const count = form.elements.count.valueAsNumber;
      const weight = parseWorkoutWeight(data.get('weight'), original.weight);
      if (!Number.isInteger(count) || count < 1 || count > 86400) return formError(form, '回数・秒数は1〜86400の整数で入力してください。');
      if (Number.isNaN(weight)) return formError(form, '重量は0〜2000kgの範囲で小数第1位まで入力してください。');
      const updated = reviseWorkoutSet(state, original.id, offset, count, weight);
      if (updated === state) { closeModal(); return; }
      saveRecordEdit(form, updated, original, original.date, 'このセットの記録を更新しました。');
    } else if (form.id === 'workout-form') {
      const existing = state.workouts.find(r => r.id === form.dataset.record);
      if (form.dataset.record && !existing) return formError(form, 'この筋トレの記録は、すでに削除されています。');
      if (!withinInputWindow(data.get('date')) && data.get('date') !== existing?.date) return formError(form, '実施日は今日から7日前までを選んでください。');
      const values = { count: Number(data.get('count')), sets: Number(data.get('sets')), weight: data.get('weight') === '' ? null : Number(data.get('weight')), date: data.get('date'), memo: data.get('memo').trim() };
      if (existing) {
        next.workouts = next.workouts.map(r => r.id === existing.id ? { ...r, ...values } : r);
        saveRecordEdit(form, next, existing, values.date, '筋トレの記録を更新しました。');
      } else {
        const record = makeWorkout(state, form.dataset.exercise, values);
        next.workouts.push(record);
        const draftContext = form.hasAttribute('data-draft-routine') ? { draftRoutineId:form.dataset.draftRoutine } : {};
        commit(next, `${exById(form.dataset.exercise).name}を記録。`, { celebrate:true, event:{ kind:'workout', id:record.id, ...draftContext } });
      }
    } else if (form.id === 'workout-sets-form') {
      const draft = readWorkoutSetDraft(form);
      workoutDrafts.put(draft, state);
      let records;
      try { records = makeWorkoutSetRecords(state, draft); }
      catch (error) { workoutSetsModal(draft, error); return; }
      next.workouts.push(...records);
      form.dataset.draftCleared = 'true';
      if (await commit(next, `${exById(draft.exerciseId).name}の${records.length}セットを記録。`, { celebrate: true, event: { kind: 'workout', id: records.at(-1).id, ids: records.map(record => record.id) } })) { workoutDrafts.remove(draft.exerciseId); render(); }
      else delete form.dataset.draftCleared;
    } else if (form.id === 'portion-form') {
      const date = data.get('date');
      if (!withinInputWindow(date)) return formError(form, '記録日は今日から7日前までを選んでください。');
      const slot = data.get('mealSlot');
      if (form.dataset.mode === 'food') {
        const source = state.foods.find(food => food.id === form.dataset.id);
        const item = readSingleServing(form, source);
        const saved = await saveMeals(next, [makeMeal(item.food, date, item.portions, slot)], source.name, true);
        if (saved && form.dataset.entrySlot) mealEntry.finishLookup(form.dataset.entrySlot, form.dataset.entryQuery);
        return;
      }
      const set = state.mealSets.find(row => row.id === form.dataset.id);
      const portions = data.getAll('portions').map(Number);
      const records = set.foodIds.flatMap((id, i) => portions[i] ? [makeMeal(state.foods.find(f => f.id === id), date, portions[i], slot)] : []);
      if (!records.length) return formError(form, '食べた食品を1つ以上選んでください。');
      saveMeals(next, records, set.name, true);
    } else if (form.id === 'food-form') {
      const existing = state.meals.find(r => r.id === form.dataset.record);
      const food = state.foods.find(f => f.id === form.dataset.food);
      const registerOnly = event.submitter?.name === 'registerOnly';
      if (registerOnly && [...form.querySelectorAll('input:not([type=date]):not([name=grams]):not([name=volume])')].some(field => !field.reportValidity())) return;
      const date = data.get('date');
      if (!food && !registerOnly && !withinInputWindow(date) && date !== existing?.date) return formError(form, '記録日は今日から7日前までを選んでください。');
      const values = foodFormValues(data);
      if (!values.name) return formError(form, '食品名を入力してください。');
      if (existing) {
        const item = readSingleServing(form, { ...values, foodId:existing.foodId });
        next.meals = next.meals.map(r => r.id === existing.id ? { ...r, ...item.food, date, mealSlot: data.get('mealSlot') || undefined, portions:item.portions } : r);
        saveRecordEdit(form, next, existing, date, '食事の記録を更新しました。');
      } else if (food) {
        next.foods = next.foods.map(f => f.id === food.id ? { ...f, ...values } : f);
        commit(next, '定番の食品を更新しました。');
      } else if (registerOnly) {
        const match = matchingFood(state.foods, values);
        const item = match ?? { ...values, id: id(), icon: 'meal' };
        if (match) closeModal();
        else {
          next.foods.unshift(item);
          if (!await commit(next, `「${item.name}」を自分の食品に追加しました。`)) return;
        }
        if (mobileLayout.matches) mealEntry.revealFood(item);
        foodBrowseOpen = true; foodCategory = foodGroup(item); foodQuery = item.name; extraFoodRows = 0;
        render();
      } else if (form.hasAttribute('data-package-entry')) {
        const field = form.elements.grams || form.elements.volume;
        const measured = field && !field.disabled ? {value:field.value, unit:field.dataset.unit} : null;
        const registered = registerAndRecordFood(next, {
          ...values, portions: Number(form.elements.portions.value), mealSlot: data.get('mealSlot'), date, createdAt: new Date().toISOString(),
        }, measured);
        commitMeals(registered, [registered.meals.at(-1)], values.name, true);
      } else {
        const newFood = { ...values, id: id(), icon: 'meal' };
        if (data.has('saveFood')) next.foods.unshift(newFood);
        saveMeals(next, [makeMeal(newFood, date, Number(data.get('portions')), data.get('mealSlot'))], newFood.name, true);
      }
    } else if (form.id === 'body-type-form') {
      next.settings.bodyType = data.get('bodyType');
      commit(next, 'パートナーの姿を変更しました。記録と成長を引き継ぎました。');
    } else if (form.id === 'calorie-setup-form') {
      const reset = event.submitter?.name === 'resetTarget';
      if (reset) data.set('calorieTarget', '');
      const draft = profileDraft(next.settings.profile, data);
      if (!reset && effectiveTarget(draft, latestKg()).source === 'none') {
        return formError(form, '自動の目安に必要な項目を入力するか、目標カロリーを手で入力してください。');
      }
      next.settings.profile = draft;
      saveProfile(next, reset ? '自動の目安に戻しました。' : 'カロリーの目安を保存しました。');
    } else if (form.id === 'profile-form') {
      next.settings.profile = profileFromForm(data);
      saveProfile(next, 'プロフィールを保存しました。');
    } else if (form.id === 'weekly-goal-form') {
      next.settings.weeklyGoal = data.get('weeklyGoal') === '' ? null : Number(data.get('weeklyGoal'));
      commit(next, '今週からのペースを保存しました。');
    } else if (form.id === 'partner-name-form') {
      const name = data.get('partnerName').trim();
      if (!name) return formError(form, '名前を入力してください。');
      next.settings.partnerName = name;
      next.settings.partnerNamed = true;
      commit(next, `${name}。これからも、よろしく。`);
    } else if (form.id === 'favorites-form') {
      const favorites = data.getAll('favorite'); if (favorites.length > 3) return formError(form, 'お気に入りにできるのは3種目までです。');
      next.settings.favorites = favorites; commit(next, 'いつもの筋トレを更新しました。');
    } else if (form.id === 'set-form') {
      const foodIds = data.getAll('food'); if (!foodIds.length || foodIds.length > 30) return formError(form, '食品を1〜30個選んでください。');
      const name = data.get('name').trim(); if (!name) return formError(form, 'セット名を入力してください。');
      const portions = [...form.querySelectorAll('.set-choice select:enabled')].map(select => Number(select.value));
      const set = { id: form.dataset.id || id(), name, foodIds, ...(portions.some(q => q !== 1) && { portions }) };
      const selected = new Set(foodIds), known = new Set(next.foods.map(f => f.id));
      next.foods.push(...setDraftFoods.get(form).filter(f => selected.has(f.id) && !known.has(f.id)));
      if (form.dataset.id) next.mealSets = next.mealSets.map(s => s.id === set.id ? set : s); else next.mealSets.push(set);
      commit(next, '食事セットを保存しました。');
    }
  } catch (error) { formError(form, error.message); }
});
// 折りたたんだ詳細に入力エラーがある場合も、ブラウザのエラー表示を見える位置へ出す。
document.addEventListener('invalid', event => {
  const details = event.target.closest('#workout-form details, .food-details');
  if (details) details.open = true;
}, true);
// WebKit places the caret on mouseup, after focus has selected the previous set's value.
let enteringQuickField = null;
document.addEventListener('mousedown', event => {
  const input = event.target;
  enteringQuickField = event.button === 0 && input !== document.activeElement && input.matches('.quick-set-form input') ? input : null;
});
document.addEventListener('mouseup', event => {
  if (event.target === enteringQuickField) {
    event.preventDefault();
    enteringQuickField.select();
  }
  enteringQuickField = null;
});
document.addEventListener('focusin', event => {
  selectSetCard(event);
  // 再描画で入力中の欄にフォーカスを戻すときは全選択しない（次の1文字で値が置き換わるため）。
  if (event.target.matches('.quick-set-form input') && !restoringQuickFocus) event.target.select();
  if (['food-search','entry-query'].includes(event.target.id)) {
    foodSearchFullHeight = Math.max(innerHeight, window.visualViewport?.height ?? 0);
    if (event.target.id === 'food-search' && (foodQuery.trim() || !$('#meal-entry-reuse'))) toggleFoodResults(true);
    showFoodCandidateAboveKeyboard();
  }
});
document.addEventListener('pointerdown', selectSetCard);
document.addEventListener('input', event => {
  if (event.target.id === 'body-stage-divider') {
    bodyStageSplit = event.target.valueAsNumber;
    event.target.setAttribute('aria-valuetext', stageDividerLabel(bodyStageSplit));
    const comparison = event.target.closest('.body-overlay');
    comparison.style.setProperty('--split', bodyStageSplit + '%');
    for (const choice of comparison.querySelectorAll('[data-action="body-stage-solo"]')) {
      choice.setAttribute('aria-pressed', String(choice.dataset.id === event.target.value));
    }
    return;
  }
  if (event.target.closest('#calorie-setup-form, #profile-form')) { updateCaloriePreview(event.target.form); return; }
  if (event.target.matches('.quick-set-form input')) { updateQuickSet(event.target.form); return; }
  if (event.target.closest('#workout-sets-form')) { captureWorkoutDraft(); refreshWorkoutSetDateLabels($('#workout-sets-form'), today()); }
  if (event.target.matches('#workout-sets-form [name=date]')) updateSetGrowthPreview();
  if (event.target.id === 'favorite-search') {
    const ids = new Set(findExercises(event.target.value, '', state).map(ex => ex.id));
    for (const input of $('#favorites-form').elements.favorite) input.closest('label').hidden = !ids.has(input.value);
    $('#favorite-empty').hidden = ids.size > 0;
  }
  if (event.target.matches('#favorites-form [name=favorite]')) updateFavoriteSelection();
  if (event.target.id === 'exercise-search') { detachedQuickDraft = null; exerciseQuery = event.target.value; filterExercises(true); }
  if (event.target.id === 'entry-query') showFoodCandidateAboveKeyboard();
  if (event.target.id === 'food-search') { foodQuery = event.target.value; extraFoodRows = 0; toggleFoodResults(true); updateFoodResults(); showFoodCandidateAboveKeyboard(); }
  if (event.target.closest('#food-form')) updateFoodFormPreview();
  if (event.target.closest('#set-form') && (event.target.id === 'set-search' || event.target.name === 'food')) updateSetChoices();
  const historyKey = {'history-search':'query','history-kind':'kind','history-from':'from','history-to':'to'}[event.target.id];
  if (historyKey) { historyFilters[historyKey] = event.target.value; historyLimit = 30; updateHistory(); }
  if (event.target.closest('#workout-form')) updateWorkoutPreview();
  if (event.target.closest('#workout-sets-form') && event.target.hasAttribute('aria-invalid')) {
    const error = document.getElementById(event.target.getAttribute('aria-describedby'));
    if (error) error.textContent = '';
    event.target.removeAttribute('aria-invalid'); event.target.removeAttribute('aria-describedby');
    event.target.closest('.workout-set-row')?.classList.remove('has-error');
  }
  if (event.target.matches('.preview-range input') && event.target.value !== '') { previewStages[event.target.name].shape = Math.round(clampShape(event.target.value)); updatePreview(); }
});
document.addEventListener('change', async event => {
  if (event.target.id === 'calendar-month-picker') {
    const month = event.target.value;
    if (/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      calendarMonth = month === today().slice(0,7) ? null : month;
      render();
      $('#calendar-month-picker')?.focus({preventScroll:true});
    }
    return;
  }
  if (event.target.id === 'favorite-exercise') {
    const card = event.target.closest('.favorite-exercises').querySelector(`[data-set-exercise="${CSS.escape(event.target.value)}"]`);
    if (card) activateSetCard(card);
    return;
  }
  if (event.target.form?.id === 'routine-form') {
    const field = event.target, form = field.form;
    if (field.name === 'mode') syncScheduleFields(form);
    if (field.name === 'exercise' && field.value) {
      const ids = routineOrder(form);
      if (!ids.includes(field.value)) updateRoutineOrder(form, [...ids, field.value], state, esc);
      field.value = '';
    }
    return;
  }
  if (event.target.id === 'food-category') {
    foodCategory = event.target.value; extraFoodRows = 0;
    toggleFoodResults(true); updateFoodResults(); return;
  }
  if (event.target.id === 'exercise-custom-only') { customOnly = event.target.checked; filterExercises(true); return; }
  if (event.target.matches('#custom-exercise-form [name=unit]')) {
    const form = event.target.form, seconds = event.target.value === '秒';
    form.querySelector('[data-count-unit]').textContent = event.target.value;
    if (form.elements.count.value === (seconds ? '10' : '30')) form.elements.count.value = seconds ? 30 : 10;
    if (form.elements.sets.value === (seconds ? '3' : '1')) form.elements.sets.value = seconds ? 1 : 3;
    return;
  }
  if (event.target.id === 'exercise-part') { exercisePart = event.target.value; filterExercises(true); return; }
  if (event.target.id === 'notebook-page') { notebookModal(event.target.value); $('#notebook-page')?.focus({ preventScroll:true }); return; }
  if (event.target.id === 'history-exercise') { exerciseHistoryModal(event.target.value); $('#history-exercise').focus({ preventScroll: true }); return; }
  if (event.target.matches('#body-type-form [name=bodyType], #body-stage')) {
    if (event.target.id === 'body-stage') bodyStageSplit = null;
    updateBodyTypePreview();
    if (event.target.id === 'body-stage' && event.target.value === 'all') revealBodyPreview($('#body-type-preview .body-stage-card'));
    return;
  }
  if (event.target.matches('#studio-pose-form [name=poseSide], #studio-pose-form [name=poseStage], #studio-pose-form [name=poseFocus]')) {
    updateStudioPose(event.target.form);
    return;
  }
  if (event.target.id !== 'import-file') return;
  const input = event.target, file = input.files[0]; if (!file) return;
  input.disabled = true;
  backupMessage('バックアップを確認しています。', false);
  try {
    const imported = await readBackupFile(file);
    if (!input.isConnected || !$('#modal').open) return;
    const previewedAt = sourceRaw;
    const restore = async () => {
      if (previewedAt !== sourceRaw) {
        backupMessage('別の画面で内容が更新されました。ファイルをもう一度選んで、復元内容を確認してください。');
        return;
      }
      imported.settings.dataSafety = dataSafetyAfterRestore(imported.settings.dataSafety, state.settings.dataSafety);
      if (await commit(imported, 'バックアップを復元しました。', { allowRecovery: true })) { undoState = null; $('#toast').querySelector('[data-action="undo"]')?.remove(); }
      else { backupMessage($('#toast').textContent || '復元できませんでした。元の記録は変更していません。'); if ($('#modal').open) pendingConfirm = restore; }
    };
    confirmBackupRestore(file.name, imported, restore);
  } catch (error) { if (input.isConnected && $('#modal').open) backupMessage(`復元できませんでした。${error instanceof SyntaxError ? 'JSON形式のファイルを選んでください。' : error.message}`); }
  finally { input.value = ''; input.disabled = false; }
});
shareDialog.addEventListener('click', event => {
  if (event.target !== shareDialog) return;
  const rect = shareDialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) shareDialog.close();
});
dayAward.addEventListener('click', event => {
  if (event.target.closest('.day-award-close')) { dayAward.close(); return; }
  if (event.target !== dayAward) return;
  const rect = dayAward.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dayAward.close();
});
$('#modal').addEventListener('click', event => { if (event.target === $('#modal')) { const rect = $('#modal').getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeModal(); } });
$('#modal').addEventListener('cancel', event => {
  const back = event.currentTarget.querySelector('[data-action="history-back"], [data-action="history-delete-back"], [data-action="backup-back"]');
  if (back) { event.preventDefault(); back.click(); }
});
$('#modal').addEventListener('close', () => {
  if (!$('#modal').open) {
    calendarHistoryDay = null;
    releaseMealPhoto();
  }
  pendingConfirm = null;
  if (!$('#modal').open && $('#workout-sets-form')) render();
  restoreModalFocus();
});
window.addEventListener('storage', event => {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  const draft = activeEntryForm();
  try {
    const wasProtected = !!storageError, previous = state, raw = localStorage.getItem(STORAGE_KEY); sourceRaw = raw; state = raw ? validateState(JSON.parse(raw)) : emptyState();
    if (homeFacingChanged(previous.settings, state.settings)) homeBackOverride = null;
    if (!wasProtected && settingsOnlyChange(previous, state)) {
      if (recordReaction && reducedMotion()) stopRecordCelebration();
      // Hearing a line in another tab is not a new workout. Keep the batch
      // receipt/comparison and undo only the record, retaining synced settings.
      if (undoState && !undoWasSettings) undoState = undoRecordWithSettings(undoState, state);
      else { undoState = null; $('#toast').querySelector('[data-action="undo"]')?.remove(); }
      if (draft) checkEditTarget(draft);
      else if (JSON.stringify(previous.settings) !== JSON.stringify(state.settings)) closeModal();
      render();
      return;
    }
    if (shareDialog.open) shareDialog.close();
    if (dayAward.open) dayAward.close();
    undoState = null; feedback = null; activeParts = []; clearComparison(); storageError = '';
    if (!draft) closeModal();
    render();
    if (draft) {
      if (!checkEditTarget(draft)) return;
      if (wasProtected) {
        const error = draft.querySelector('.form-error'); if (error) error.textContent = '';
        noticeDraftUpdate(draft, '保存データを読み直しました。入力内容は残っています。内容を確認してから保存できます。');
      } else if (!settingsOnlyChange(previous, state)) noticeDraftUpdate(draft, '別の画面の記録を反映しました。入力内容は残っています。重複がないか確認してから保存してください。');
    } else toast('別の画面の変更を反映しました。');
  } catch {
    undoState = null; feedback = null; activeParts = []; clearComparison(); storageError = '別の画面の保存データを読み込めませんでした。メニューの「バックアップとオフライン」を確認してください。';
    if (!draft) closeModal();
    render();
    if (draft) saveFailure(`${storageError}入力内容は残しています。元の保存データを上書きしません。`);
  }
});
function showRoute() {
  if (shareDialog.open) shareDialog.close();
  if (dayAward.open) dayAward.close();
  stopRecordCelebration();
  const destinationTab = tabs.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home';
  if (tab === 'food' && destinationTab !== 'food') keepFoodDraft();
  if (tab !== 'food' && destinationTab === 'food' && !mealEntry.hasInput()) selectMealSlot(suggestedMealSlot());
  tab = destinationTab;
  $('#toast').hidden = toastOrigin !== tab;
  closeModal(); render();
  let destination = $('#main');
  if (tab === 'journey' && journeyDestination && !state.settings.recordsOnly) {
    if (journeyDestination === 'comparison') {
      $('[data-journey-section="growth"]').open = true;
      destination = $('#comparison-title');
    } else {
      $('[data-journey-section="archive"]').open = true;
      const shelf = $(`[data-journey-section="${journeyDestination}"]`);
      shelf.open = true;
      destination = shelf.querySelector('summary');
    }
    destination.scrollIntoView({block:'start', behavior:'instant'});
  } else window.scrollTo({top:0, behavior:'instant'});
  journeyDestination = null;
  destination.focus({preventScroll:true});
}
$('.skip-link')?.addEventListener('click', event => {
  event.preventDefault();
  const main = $('#main');
  main.scrollIntoView({block:'start', behavior:'instant'});
  main.focus({preventScroll:true});
});
window.addEventListener('hashchange', showRoute);
function refreshDate() {
  if (today() === lastDate) return;
  if (shareDialog.open) shareDialog.close();
  if (dayAward.open) dayAward.close();
  const digestOpen = $('#modal').open && !!$('#modal .weekly-digest');
  const partOpen = $('#modal').open && !!$('#modal .part-detail') && activePartDetail;
  const notebookPage = $('#modal[open] [data-notebook-page]')?.dataset.notebookPage;
  const pagePickerFocused = document.activeElement?.id === 'notebook-page';
  const focusAction = document.activeElement?.dataset.action;
  mealEntry.updateEmptyDates();
  if (!mealEntry.hasInput() && !$('#modal[open] #entry-detail-form')) selectedMealSlot = suggestedMealSlot();
  lastDate = today(); routineDate = ''; homeDetailsOpen = !mobileLayout.matches; homeTodayExpanded = false; restoreFoodLookup(); feedback = null; undoState = null; activeParts = []; clearComparison(); render();
  const dateChoice = $('#modal[open] #quick-set-date-form');
  if (dateChoice && dateChoice.dataset.reviewDate !== lastDate) {
    const draft = quickSetDrafts.get(dateChoice.dataset.exercise, dateChoice.dataset.draftRoutine);
    if (draft && exById(draft.exerciseId)) quickSetDateModal(draft, dateChoice.dataset.routineId);
    else closeModal();
  }
  else if ($('#modal[open] .set-log-list')) closeModal();
  else if ($('#modal').open && $('#meal-reuse-form')) { closeModal(); toast('日付が変わりました。記録する食事を選んでください。'); }
  else if (digestOpen) weeklyDigestModal(['weekly-digest-week', 'weekly-digest-turn'].includes(focusAction) ? focusAction : '');
  else if (partOpen) partModal(activePartDetail, false, true);
  else if (notebookPage) {
    if (!currentNotebook().length) closeModal();
    else {
      notebookModal(notebookPage);
      if (pagePickerFocused) $('#notebook-page')?.focus({ preventScroll:true });
    }
  }
  else if ($('#modal').open) {
    refreshDateInputs($('#modal'), lastDate);
    if ($('#workout-form')) updateWorkoutPreview();
    for (const time of $('#modal').querySelectorAll('#history-results time[datetime]')) {
      const label = time.querySelector('span'); if (label) label.textContent = labelDate(time.dateTime);
      for (const date of time.closest('.history-day').querySelectorAll('.record-date')) date.textContent = labelDate(time.dateTime);
    }
  }
}
window.addEventListener('focus', () => { refreshDate(); refreshSceneTime(); });
document.addEventListener('visibilitychange', () => { document.documentElement.classList.toggle('page-hidden', document.hidden); if (document.visibilityState === 'visible') { refreshDate(); refreshSceneTime(); } else stopRecordCelebration(true); });
motionPreference.addEventListener('change', () => { stopRecordCelebration(); if (tab === 'home') render(); });
window.addEventListener('pagehide', () => stopRecordCelebration());
window.addEventListener('resize', () => stopRecordCelebration(true));
window.addEventListener('scroll', () => {
  if (recordReaction && (Math.abs(window.scrollX - recordReaction.scrollX) > 1 || Math.abs(window.scrollY - recordReaction.scrollY) > 1)) stopRecordCelebration(true);
}, { passive: true });
setInterval(() => { refreshDate(); refreshSceneTime(); maybeBackupReminder(); }, 30000);
setTimeout(maybeBackupReminder, 1800);
watchOffline(() => { const el = $('#offline-settings'); if (el) el.innerHTML = offlineMarkup(); });
const mealEntry = createMealEntry({
  context: () => ({state, slot: selectedMealSlot}),
  openModal, closeModal, render, formActions, button, dateFields, labelDate,
  acceptQuickFood: key => !repeatedQuickTap('quick-food', key),
  setQuery(value) {
    foodQuery = value;
    const link = $('#ingredient-link');
    if (link) link.innerHTML = ingredientLink();
  },
  save(items, date) {
    if (today() !== lastDate) { refreshDate(); toast('日付が変わりました。内容を確認してください。'); return false; }
    if (!withinInputWindow(date)) { toast('記録日は今日から7日前までを選んでください。'); return false; }
    const next = clone(state);
    const records = items.map(({food, portions, keep}) => {
      let foodId = food.id;
      if (keep) {
        const existing = next.foods.find(item => item.name === food.name && item.amount === food.amount &&
          ['kcal','protein','carbs','fat'].every(key => item[key] === food[key]));
        if (existing) foodId = existing.id;
        else next.foods.unshift({...food, icon: 'meal'});
      }
      return makeMeal({...food, foodId}, date, portions, selectedMealSlot);
    });
    return saveMeals(next, records, records.length === 1 ? records[0].name : records.length + '品', false);
  },
});
function rememberFoodLookup() {
  mealEntry.setLookup({text:foodQuery, group:foodCategory, extra:extraFoodRows, catalog:foodBrowseOpen});
}
function restoreFoodLookup() {
  const lookup = mealEntry.readLookup();
  foodQuery = lookup.text;
  foodCategory = lookup.group;
  extraFoodRows = lookup.extra;
  foodBrowseOpen = lookup.catalog;
}
function selectMealSlot(slot) {
  if (slot === selectedMealSlot) return;
  if (!mobileLayout.matches) rememberFoodLookup();
  selectedMealSlot = slot;
  if (!mobileLayout.matches) restoreFoodLookup();
  mealEntry.persistDrafts();
}
mobileLayout.addEventListener('change', () => {
  if (mobileLayout.matches) rememberFoodLookup();
  else restoreFoodLookup();
  if (tab === 'food') render();
});
function keepFoodDraft() {
  if (tab !== 'food') return;
  if (!mobileLayout.matches) rememberFoodLookup();
  mealEntry.persistDrafts();
}
window.addEventListener('pagehide', keepFoodDraft);
document.addEventListener('visibilitychange', () => { if (document.hidden) keepFoodDraft(); });
if (mealEntry.restoredSlot) {
  selectedMealSlot = mealEntry.restoredSlot;
  restoreFoodLookup();
}
restTimer = createRestTimer({ onFinish: () => sound() });
render();
showLaunch();

function showLaunch() {
  const screen = $('#launch-screen');
  if (!screen) return;
  const navigation = performance.getEntriesByType('navigation')[0];
  if ((location.hash && location.hash !== '#home') || storageError || reducedMotion() || document.hidden || (navigation && navigation.type !== 'navigate')) {
    screen.remove();
    return;
  }
  const events = new AbortController();
  const options = { signal:events.signal };
  const finish = () => {
    clearTimeout(fallback);
    events.abort();
    screen.remove();
  };
  const fallback = setTimeout(finish, 2600);
  screen.addEventListener('animationend', event => { if (event.target === screen) finish(); }, options);
  screen.addEventListener('click', finish, options);
  window.addEventListener('keydown', finish, options);
  window.addEventListener('pagehide', finish, options);
  window.addEventListener('hashchange', finish, options);
  document.addEventListener('visibilitychange', finish, options);
  motionPreference.addEventListener('change', finish, options);
  screen.hidden = false;
  screen.querySelector('.launch-mark')?.setCurrentTime(0);
}
