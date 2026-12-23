import { DATA_KEY, META_KEY, DATA_SCHEMA, PEOPLE } from './config.js';
import { canon } from './util.js';

const COLLS = ['events', 'tasks', 'countdowns', 'focus', 'habits', 'habitLogs', 'journal', 'goals', 'board', 'gratitude', 'prefs', 'lists', 'listItems'];
const UNSAFE = new Set(['__proto__', 'constructor', 'prototype']);
const uid = () => crypto.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
const blank = () => ({ schema: DATA_SCHEMA, people: {
  manaswini: { name: 'Manaswini', email: '', updatedAt: 0 },
  prajyot: { name: 'Prajyot', email: '', updatedAt: 0 } },
  ...Object.fromEntries(COLLS.map(c => [c, {}])) });
const blankMeta = () => ({ me: '', theme: 'cream', clientId: '', fileId: '', email: '', lastSync: 0, welcomed: false, walker: true, deviceId: uid() });

let db = blank(), m = blankMeta(), timer = 0, ready = false;
const subs = new Set();
const emit = type => subs.forEach(fn => fn(type));
const read = key => {
  const raw = localStorage.getItem(key);
  try { return raw && JSON.parse(raw); }
  catch { localStorage.setItem(key + '.corrupt', raw); return null; }
};
const write = (key, v) => {
  try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) { console.error('Could not save', e); }
};
const save = () => { clearTimeout(timer); timer = setTimeout(flush, 150); };
export function flush() {
  if (!timer) return;
  clearTimeout(timer); timer = 0;
  write(DATA_KEY, db);
}

// apply a record if it is newer; ties break the same way on both phones
function take(target, id, rec) {
  if (id === '__proto__' || !rec || typeof rec !== 'object') return false;
  const old = Object.hasOwn(target, id) ? target[id] : null;
  const a = rec.updatedAt || 0, b = old?.updatedAt || 0;
  if (old && (a < b || (a === b && canon(rec) <= canon(old)))) return false;
  target[id] = { ...rec };
  return true;
}
function absorb(other) {
  if (!other || typeof other !== 'object') throw new Error('Not a planner file');
  if (other.schema > DATA_SCHEMA) throw new Error('Data is from a newer app. Please update.');
  let changed = false;
  for (const p of PEOPLE) changed = take(db.people, p, other.people?.[p]) || changed;
  // also keep collections a newer version added, so an older phone can never wipe them when it uploads
  const names = new Set([...COLLS, ...Object.keys(other).filter(k => k !== 'schema' && k !== 'people' && other[k] && typeof other[k] === 'object' && !Array.isArray(other[k]))]);
  for (const c of names) {
    if (UNSAFE.has(c)) continue;
    if (!Object.hasOwn(db, c)) db[c] = {};
    for (const [id, rec] of Object.entries(other[c] || {})) changed = take(db[c], id, rec) || changed;
  }
  return changed;
}

export function init() {
  if (ready) return;
  ready = true;
  m = { ...m, ...read(META_KEY) };
  write(META_KEY, m);
  const saved = read(DATA_KEY);
  if (saved) try { absorb(saved); } catch (e) { console.error(e); }
  addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => document.hidden && flush());
}

export function meta(patch) {
  if (patch) { Object.assign(m, patch); write(META_KEY, m); emit('meta'); }
  return m;
}
export const data = () => db;
export const subscribe = fn => { subs.add(fn); return () => subs.delete(fn); };
export const list = coll => Object.values(db[coll]).filter(r => !r.deleted);
export const get = (coll, id) => db[coll][id]?.deleted ? undefined : db[coll][id];
// stays ahead of the old stamp even if the other phone's clock runs fast
const stamp = old => Math.max(Date.now(), (old?.updatedAt || 0) + 1);
const changed = () => { save(); emit('local'); };

export function upsert(coll, rec) {
  const id = rec.id || uid(), old = db[coll][id];
  db[coll][id] = { ...old, deleted: false, ...rec, id, updatedAt: stamp(old) };
  changed();
  return db[coll][id];
}
export function remove(coll, id) {
  db[coll][id] = { id, deleted: true, updatedAt: stamp(db[coll][id]) };
  changed();
}
export function setPerson(id, patch) {
  db.people[id] = { ...db.people[id], ...patch, updatedAt: stamp(db.people[id]) };
  changed();
}
export function merge(remote) {
  const did = absorb(remote);
  if (did) { save(); emit('remote'); }
  return did;
}
export const snapshot = () => structuredClone(db);
export const exportBackup = () => JSON.stringify(db, null, 2);

// brings back what is in the backup; items added since then are kept
export function importBackup(text) {
  const file = JSON.parse(text);
  if (!file || !(file.schema <= DATA_SCHEMA) || !COLLS.some(c => file[c])) throw new Error('Not a usable backup');
  let count = 0;
  for (const c of COLLS)
    for (const [id, rec] of Object.entries(file[c] || {})) {
      if (id === '__proto__' || !rec || rec.deleted || canon(rec) === canon(db[c][id])) continue;
      db[c][id] = { ...rec, id, updatedAt: stamp(db[c][id]) };
      count++;
    }
  if (count) changed();
  return count;
}

export function resetLocal() {
  clearTimeout(timer); timer = 0;
  localStorage.removeItem(DATA_KEY);
  localStorage.removeItem(META_KEY);
  db = blank(); m = blankMeta();
  emit('meta');
}
