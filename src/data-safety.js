const DAY = 86400000;
export const REMIND_AGAIN_DAYS = 30;
export const emptyDataSafety = () => ({ persistRequested: false, installDismissed: false, lastBackupAt: null, backupReminderShown: false, backupReminderAt: null });
// 永続化の要求とホーム追加の案内は端末ごとの状態。別ブラウザの値で省略しない。
export const dataSafetyAfterRestore = (imported, current) => ({ ...imported, persistRequested: current.persistRequested, installDismissed: current.installDismissed });
function isoOrNull(value, message) {
  const at = value ?? null;
  if (at !== null && (typeof at !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(at) || !Number.isFinite(Date.parse(at)) || new Date(at).toISOString() !== at)) throw new Error(message);
  return at;
}
export function validateDataSafety(input) {
  if (input === undefined) return emptyDataSafety();
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('データ保護設定の形式が正しくありません。');
  const result = emptyDataSafety();
  for (const key of ['persistRequested', 'installDismissed', 'backupReminderShown']) {
    if (input[key] !== undefined && typeof input[key] !== 'boolean') throw new Error('データ保護設定の形式が正しくありません。');
    result[key] = input[key] ?? false;
  }
  result.lastBackupAt = isoOrNull(input.lastBackupAt, '最終バックアップ日時が正しくありません。');
  result.backupReminderAt = isoOrNull(input.backupReminderAt, 'バックアップ案内の日時が正しくありません。');
  return result;
}
export function needsPersistence(state, event) {
  return !state.settings.dataSafety.persistRequested && ['weight', 'workout', 'meal', 'rest'].includes(event?.kind) &&
    state.workouts.length + state.meals.length + state.weights.length + state.restDays.length > 0;
}
export async function requestPersistence(navigatorLike = globalThis.navigator) {
  try { return typeof navigatorLike?.storage?.persist === 'function' ? !!(await navigatorLike.storage.persist()) : false; }
  catch { return false; }
}
export function isIOSSafari(navigatorLike = globalThis.navigator, windowLike = globalThis.window) {
  const ua = navigatorLike?.userAgent || '';
  const ios = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigatorLike?.maxTouchPoints > 1);
  const standalone = navigatorLike?.standalone || windowLike?.matchMedia?.('(display-mode: standalone)').matches;
  return ios && /Version\//.test(ua) && /Safari\//.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/.test(ua) && !standalone;
}
export function shouldSuggestInstall(state, recordedDays, safari = isIOSSafari()) {
  return safari && recordedDays >= 3 && !state.settings.dataSafety.installDismissed;
}
export function shouldRemindBackup(state, now = Date.now()) {
  const safety = state.settings.dataSafety;
  // 体重だけを続けている人も守れるよう、体重の記録も数える。
  const records = [...state.workouts, ...state.meals, ...(state.weights ?? [])];
  if (new Set(records.map(r => r.id)).size < 10) return false;
  // 未書き出しの場合は最初の保存日時から14日。実施日の後日入力では前倒ししない。
  const from = safety.lastBackupAt ? Date.parse(safety.lastBackupAt) : records.reduce((min, r) => Math.min(min, Date.parse(r.createdAt)), Infinity);
  if (!Number.isFinite(from) || now - from < 14 * DAY) return false;
  if (!safety.backupReminderShown) return true;
  // 案内を閉じたままでも、30日ごとに一度だけ思い出してもらう。案内日時のない旧データは基準から44日。
  const shownAt = safety.backupReminderAt ? Date.parse(safety.backupReminderAt) : from + 14 * DAY;
  return now - shownAt >= REMIND_AGAIN_DAYS * DAY;
}
