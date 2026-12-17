import { STORAGE_KEY } from './model.js';

let databasePromise;
function openWriterDatabase() {
  if (databasePromise) return databasePromise;
  databasePromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(STORAGE_KEY + '.write-lock', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('writer');
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      db.onclose = () => { databasePromise = undefined; };
      db.onversionchange = () => { db.close(); databasePromise = undefined; };
      resolve(db);
    };
  }).catch(error => {
    databasePromise = undefined;
    throw error;
  });
  return databasePromise;
}

// The readwrite transaction serializes the synchronous localStorage update.
// The lock database itself contains no user records.
async function idbWriteLock(write) {
  const db = await openWriterDatabase();
  let transaction;
  try {
    transaction = db.transaction('writer', 'readwrite');
  } catch (error) {
    if (error.name !== 'InvalidStateError') throw error;
    databasePromise = undefined;
    transaction = (await openWriterDatabase()).transaction('writer', 'readwrite');
  }
  return new Promise((resolve, reject) => {
    const turn = transaction.objectStore('writer').get('turn');
    let wrote = false, result;
    turn.onsuccess = () => {
      try { result = write(); wrote = true; }
      catch (error) { reject(error); }
    };
    transaction.oncomplete = () => resolve(result);
    transaction.onabort = () => wrote ? resolve(result) : reject(transaction.error);
  });
}

export function lockedWrite(write) {
  if (navigator.locks?.request) return navigator.locks.request(STORAGE_KEY + '.write', write);
  return idbWriteLock(write);
}
