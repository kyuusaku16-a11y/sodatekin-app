import { id, STORAGE_KEY } from './model.js';
import { lockedWrite } from './record-write-lock.js';

// Keep existing JSON in place until localStorage fills up. After that, the
// same key identifies a committed snapshot and still notifies other tabs.
const prefix = 'bodyarc-idb:';
const isPointer = value => value?.startsWith(prefix);
const storeName = 'snapshots';

async function transaction(mode, operation) {
  const db = await new Promise((resolve, reject) => {
    const request = indexedDB.open(STORAGE_KEY + '.records', 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, mode);
      const request = operation(tx.objectStore(storeName));
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error || request.error);
    });
  } finally { db.close(); }
}

const snapshots = {
  read: key => transaction('readonly', store => store.get(key)),
  stage: (key, text) => transaction('readwrite', store => store.add(text, key)),
  remove: key => transaction('readwrite', store => store.delete(key)),
};

export async function readSnapshot(raw, store = snapshots) {
  if (!isPointer(raw)) return raw;
  const text = await store.read(raw);
  if (typeof text !== 'string' || !text.length) throw new Error('保存済みの記録が見つかりません。');
  return text;
}

export async function loadSnapshot(storage = localStorage, store = snapshots) {
  for (;;) {
    const raw = storage.getItem(STORAGE_KEY);
    try {
      const text = await readSnapshot(raw, store);
      if (storage.getItem(STORAGE_KEY) === raw) return { raw, text };
    } catch (error) {
      // A concurrent writer may already have discarded an older snapshot.
      if (storage.getItem(STORAGE_KEY) === raw) throw error;
    }
  }
}

// Called inside lockedWrite. Only publish a pointer once the IDB transaction
// has committed. A failed switch leaves the prior JSON or snapshot intact.
export async function writeSnapshot(expected, text, storage = localStorage, store = snapshots) {
  function publish(value) {
    if (storage.getItem(STORAGE_KEY) !== expected) throw new Error('別の画面で更新されました。内容を確認してから保存してください。');
    storage.setItem(STORAGE_KEY, value);
    return value;
  }
  if (!isPointer(expected)) {
    try { return publish(text); }
    catch (error) { if (error.name !== 'QuotaExceededError') throw error; }
  }
  const key = prefix + id();
  try { await store.stage(key, text); }
  catch (error) {
    if (error.name === 'QuotaExceededError') throw error;
    throw new Error('端末の保存領域を利用できません。元の記録は変更していません。');
  }
  try {
    // The fallback lock covers synchronous work only. Reacquire it for CAS.
    if (navigator.locks?.request) publish(key);
    else await lockedWrite(() => publish(key));
  } catch (error) {
    void store.remove(key).catch(() => {});
    throw error;
  }
  if (isPointer(expected)) void store.remove(expected).catch(() => {});
  return key;
}
