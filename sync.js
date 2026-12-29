import * as store from './store.js';
import { DEFAULT_CLIENT_ID, FILE_NAME, PEOPLE, pickClientId } from './config.js';
import { chooseFile } from './syncpure.js';
import { canon } from './util.js';

const SCOPE = 'openid email profile https://www.googleapis.com/auth/drive';
const FILES = 'https://www.googleapis.com/drive/v3/files';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3/files';
const TOKEN_KEY = 'olp.token';

let token = null, status = 'off', error = '', busy = null, again = false, gis = null, auto = false;
try { token = JSON.parse(sessionStorage.getItem(TOKEN_KEY)); } catch {}
const listeners = new Set();
const clientId = () => pickClientId(DEFAULT_CLIENT_ID, store.meta().clientId);
const live = () => token && token.exp > Date.now();
const set = (s, msg = '') => { status = s; error = msg; listeners.forEach(fn => fn(s, msg)); };
const clearToken = () => { token = null; sessionStorage.removeItem(TOKEN_KEY); };

export const getStatus = () => status;
export const getError = () => error;
export const onStatus = fn => { listeners.add(fn); fn(status, error); return () => listeners.delete(fn); };

const loadGis = () => gis ||= new Promise((ok, fail) => {
  if (window.google?.accounts) return ok();
  const s = document.createElement('script');
  s.src = 'https://accounts.google.com/gsi/client';
  s.onload = ok;
  s.onerror = () => { gis = null; s.remove(); fail(new Error('Google sign-in did not load')); };
  document.head.append(s);
});

function requestToken(silent, scope = SCOPE) {
  return new Promise((ok, fail) => {
    if (silent) setTimeout(() => fail(new Error('Please reconnect')), 10000);
    google.accounts.oauth2.initTokenClient({
      client_id: clientId(), scope, login_hint: store.meta().email || undefined,
      callback: r => r.error ? fail(new Error(r.error_description || r.error)) : ok(r),
      error_callback: e => fail(new Error(e.type === 'popup_failed_to_open' ? 'Pop-up was blocked' : 'Sign-in was not finished'))
    }).requestAccessToken({ prompt: '' });
  });
}

// A short-lived token for one extra permission (the calendar import). It is never saved and never used for syncing.
export async function requestScopeToken(scope) {
  if (!clientId()) throw new Error('Add your Google Client ID in Settings first');
  if (!window.google?.accounts) await loadGis();
  const r = await requestToken(false, scope);
  if (!r.scope?.includes(scope)) throw new Error('Please allow the Calendar permission');
  return r.access_token;
}

export async function connect({ interactive = true } = {}) {
  if (!clientId()) { set('off'); return false; }
  try {
    // no await when already loaded, so the tap still counts for the pop-up
    if (!window.google?.accounts) await loadGis();
    const r = await requestToken(!interactive);
    if (!r.scope?.includes('auth/drive')) throw new Error('Please allow Drive access');
    token = { value: r.access_token, exp: Date.now() + (r.expires_in - 60) * 1000 };
    sessionStorage.setItem(TOKEN_KEY, JSON.stringify(token));
    const who = await (await api('https://www.googleapis.com/oauth2/v3/userinfo')).json();
    store.meta({ email: who.email });
    await syncNow();
    return status === 'idle' || status === 'no-file';
  } catch (e) {
    set(interactive ? 'error' : 'needs-auth', e.message);
    return false;
  }
}

async function api(url, opts = {}) {
  if (!token) throw Object.assign(new Error('Please reconnect'), { status: 401 });
  const res = await fetch(url, { ...opts, cache: 'no-store', headers: { ...opts.headers, Authorization: `Bearer ${token.value}` } });
  if (res.status === 401) clearToken();
  if (!res.ok) throw Object.assign(new Error(`Google returned error ${res.status}`), { status: res.status });
  return res;
}

// oldest match wins so both phones pick the same file; ignore strangers' files
async function findFile() {
  const q = new URLSearchParams({ q: `name='${FILE_NAME}' and trashed=false`, orderBy: 'createdTime',
    fields: 'files(id,ownedByMe,owners(emailAddress))', pageSize: '20' });
  const { files } = await (await api(`${FILES}?${q}`)).json();
  const ours = PEOPLE.map(p => store.data().people[p].email.trim().toLowerCase()).filter(Boolean);
  const pick = chooseFile(files, ours);
  sharedCandidate = pick.candidate;
  return pick.id;
}

let sharedCandidate = null;
export const getSharedCandidate = () => sharedCandidate;
export function useSharedFile(id) { store.meta({ fileId: id }); sharedCandidate = null; return syncNow(); }

async function createFile() {
  const b = 'olp' + Date.now();
  const part = v => `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(v)}\r\n`;
  const res = await api(`${UPLOAD}?uploadType=multipart&fields=id`, { method: 'POST',
    headers: { 'Content-Type': `multipart/related; boundary=${b}` },
    body: part({ name: FILE_NAME, mimeType: 'application/json' }) + part(store.snapshot()) + `--${b}--` });
  return (await res.json()).id;
}

export async function shareWithPartner() {
  const { fileId, me } = store.meta();
  const other = PEOPLE.find(p => p !== (me || PEOPLE[0]));
  const emailAddress = store.data().people[other].email.trim();
  if (!fileId || !emailAddress) throw new Error('Connect Google and add your partner’s Gmail first');
  await api(`${FILES}/${fileId}/permissions?sendNotificationEmail=false`, { method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'user', role: 'writer', emailAddress }) });
}

async function run(create) {
  if (!clientId()) return set('off');
  if (!live()) return set('needs-auth');
  if (!navigator.onLine) return set('error', 'Offline, saved on this phone');
  set('syncing');
  try {
    let id = store.meta().fileId || await findFile(), note = '';
    if (!id) {
      if (!create) return set('no-file');
      id = await createFile();
      store.meta({ fileId: id });
      await shareWithPartner().catch(e => { note = 'File created but not shared: ' + e.message; });
    } else {
      store.meta({ fileId: id });
      const remote = await (await api(`${FILES}/${id}?alt=media`)).json();
      store.merge(remote);
      const merged = store.snapshot();
      if (canon(merged) !== canon(remote))
        await api(`${UPLOAD}/${id}?uploadType=media`, { method: 'PATCH',
          headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(merged) });
    }
    store.meta({ lastSync: Date.now() });
    set('idle', note);
  } catch (e) {
    if (e.status === 403 || e.status === 404) store.meta({ fileId: '' });
    set(e.status === 401 ? 'needs-auth' : 'error', e.message);
  }
}

export function syncNow({ create = false } = {}) {
  if (busy) {
    if (create) return busy.then(() => syncNow({ create }));
    again = true;
    return busy;
  }
  busy = run(create).finally(() => {
    busy = null;
    if (again) { again = false; if (status === 'idle') syncNow(); }
  });
  return busy;
}

export function signOut() {
  if (token) window.google?.accounts.oauth2.revoke(token.value, () => {});
  clearToken();
  store.meta({ email: '', fileId: '', lastSync: 0 });
  set(clientId() ? 'needs-auth' : 'off');
}

export function startAuto() {
  if (auto) return;
  auto = true;
  let timer;
  const tick = () => { if (!document.hidden && store.meta().email) syncNow(); };
  store.subscribe(type => { if (type === 'local') { clearTimeout(timer); timer = setTimeout(tick, 4000); } });
  document.addEventListener('visibilitychange', tick);
  addEventListener('online', tick);
  setInterval(tick, 60000);
  if (!clientId()) return set('off');
  set('needs-auth');
  loadGis().then(() => store.meta().email && (live() ? syncNow() : connect({ interactive: false })))
    .catch(e => set('error', e.message));
}
