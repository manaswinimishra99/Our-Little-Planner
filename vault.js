// Sealed gratitude notes. The words are scrambled (AES-GCM) with a key built from the reveal date and a random salt.
// This is a sealed envelope, not a bank vault: the app will not open a note before its date, and the stored text is unreadable
// in Drive, but someone who reads this code and tries hard could work out the key. That is the honest limit of an app with no server.
const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

async function keyFor(revealOn, salt) {
  const base = await crypto.subtle.importKey('raw', enc.encode(`olp-gratitude|${revealOn}`), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, base,
    { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export async function sealNote(text, revealOn) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyFor(revealOn, salt), enc.encode(text));
  return { salt: b64(salt), iv: b64(iv), data: b64(data) };
}

export async function openNote(note, today, revealOn) {
  if (today < revealOn) throw new Error('Not yet, this note opens on its reveal date');
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(note.iv) }, await keyFor(revealOn, unb64(note.salt)), unb64(note.data));
  return dec.decode(plain);
}
