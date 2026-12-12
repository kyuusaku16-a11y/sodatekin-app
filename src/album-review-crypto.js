// Catalog: 16-byte salt followed by an envelope. Each envelope starts with a fresh 12-byte IV.
const encoder = new TextEncoder();

export async function reviewKey(password, salt) {
  const material = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt }, material,
    { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export function envelopeParams(id, iv) {
  return { name: 'AES-GCM', iv, additionalData: encoder.encode('bodyarc/album-review/v1/' + id) };
}

export function openEnvelope(key, id, bytes) {
  return crypto.subtle.decrypt(envelopeParams(id, bytes.subarray(0, 12)), key, bytes.subarray(12));
}
