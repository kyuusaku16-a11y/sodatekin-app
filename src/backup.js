import { SCHEMA_VERSION, today, validateState } from './model.js';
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
