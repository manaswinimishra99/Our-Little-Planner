import { h, toast } from './util.js';
import * as store from './store.js';
import * as audio from './audio.js';
import { mushroom } from './monster.js';
import { today, ymd, startOfWeek, addDays, fmtTime, fmt } from './dates.js';
import { celebrate } from './walker.js';
import { isOn } from './partspure.js';
import { openCalm } from './calm.js';

const KEY = 'olp.timer';
const CIRC = 2 * Math.PI * 44;
const PRESETS = [15, 25, 45, 60];

// ---------- pure helpers (tested in node) ----------
export function fmtClock(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}
export function remainingMs(st, now) {
  if (st.status === 'running') return Math.max(0, st.endsAt - now);
  if (st.status === 'paused') return st.remaining;
  return 0;
}
export const elapsedMinutes = (st, now) => Math.floor((st.planned * 60000 - remainingMs(st, now)) / 60000);

export function summarize(records, who, todayStr) {
  const mon = startOfWeek(todayStr), sun = addDays(mon, 6);
  let todayMin = 0, weekMin = 0;
  for (const r of records) {
    if (r.deleted || r.who !== who) continue;
    const day = ymd(new Date(r.startedAt));
    if (day === todayStr) todayMin += r.minutes;
    if (day >= mon && day <= sun) weekMin += r.minutes;
  }
  return { todayMin, weekMin };
}
export const latest = (records, n = 8) => records.filter(r => !r.deleted).sort((a, b) => b.endedAt - a.endedAt).slice(0, n);

// ---------- the engine lives outside any screen, so it keeps running on other tabs ----------
let st = { status: 'idle' }, tick = 0, wake = null;
const listeners = new Set();
const emit = type => listeners.forEach(fn => fn(type));
const save = () => { try { st.status === 'idle' ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
const who = () => store.meta().me || 'manaswini';
const safe = fn => { try { return fn(); } catch (e) { console.warn(e); } };

async function wakeOn() {
  try {
    if (!wake && navigator.wakeLock) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); }
  } catch {}
}
const wakeOff = () => { safe(() => wake?.release()); wake = null; };
if (typeof document !== 'undefined')
  document.addEventListener('visibilitychange', () => { if (!document.hidden && st.status === 'running') wakeOn(); });

function ensureTick() {
  if (tick) return;
  tick = setInterval(() => {
    if (st.status !== 'running') return;
    if (Date.now() >= st.endsAt) finish(); else emit('tick');
  }, 500);
}
function reset() { clearInterval(tick); tick = 0; st = { status: 'idle', sound: st.sound }; save(); safe(() => audio.stop()); wakeOff(); emit('state'); }
function log(minutes, completed, endedAt) {
  store.upsert('focus', { who: st.who || who(), minutes, plannedMinutes: st.planned, startedAt: st.startedAt, endedAt, completed });
}
function notifyDone() {
  safe(() => {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted')
      navigator.serviceWorker?.ready.then(r => r.showNotification('Focus time is done 🍅', { body: 'Take a little breather.', icon: './icon-192.png', tag: 'focus-done' })).catch(() => {});
  });
}
function finish() {
  log(st.planned, true, Date.now());
  safe(() => audio.stop());
  safe(() => audio.chime());
  notifyDone();
  safe(() => navigator.userActivation?.hasBeenActive && navigator.vibrate?.([200, 100, 200]));
  reset();
  celebrate();
}

export function startTimer(minutes, sound) {
  const now = Date.now();
  st = { status: 'running', planned: minutes, startedAt: now, endsAt: now + minutes * 60000, sound, who: who() };
  save(); ensureTick(); wakeOn();
  safe(() => audio.play(sound));
  safe(() => typeof Notification !== 'undefined' && Notification.permission === 'default' && Notification.requestPermission());
  emit('state');
}
export function pauseTimer() {
  if (st.status !== 'running') return;
  st = { ...st, status: 'paused', remaining: Math.max(0, st.endsAt - Date.now()), endsAt: undefined };
  save(); safe(() => audio.stop()); wakeOff(); emit('state');
}
export function resumeTimer() {
  if (st.status !== 'paused') return;
  st = { ...st, status: 'running', endsAt: Date.now() + st.remaining, remaining: undefined };
  save(); ensureTick(); wakeOn(); safe(() => audio.play(st.sound)); emit('state');
}
export function stopTimer() {
  if (st.status === 'idle') return;
  const mins = elapsedMinutes(st, Date.now());
  if (mins >= 1) log(mins, false, Date.now());
  reset();
}
export function setSound(id) {
  st.sound = id;
  if (st.status !== 'idle') save();
  if (st.status === 'running') safe(() => audio.play(id));
  emit('sound');
}
export const getTimer = () => st;

// call once at app start: picks up a timer that was running when the page closed
export function resumeEngine() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(KEY)); } catch {}
  if (!saved || saved.status === 'idle') return;
  st = saved;
  if (st.status === 'running') {
    if (st.endsAt <= Date.now()) { log(st.planned, true, st.endsAt); reset(); return; }
    ensureTick(); wakeOn();
    safe(() => audio.play(st.sound)); // may stay silent until the next tap
  }
  emit('state');
}

// ---------- screen ----------
let draft = '25', pick = 'rain';
export function mount(root) {
  if (st.sound) pick = st.sound;
  let clock, arc, label;
  const names = id => store.data().people[id].name;

  const soundChips = () => h('div', { class: 'chips' }, audio.SOUNDS.map(s =>
    h('button', { type: 'button', 'aria-pressed': String(pick === s.id), onClick: () => { pick = s.id; setSound(s.id); } }, s.label)));

  function begin() {
    const n = Number(draft);
    if (!draft.trim() || !Number.isInteger(n) || n < 1 || n > 180) return toast('Pick 1 to 180 minutes');
    startTimer(n, pick);
  }

  function idleCard() {
    const input = h('input', { type: 'number', inputMode: 'numeric', min: 1, max: 180, value: draft, 'aria-label': 'Custom minutes', placeholder: 'Minutes',
      onInput: e => { draft = e.target.value; chipsRow.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.textContent === draft))); } });
    const chipsRow = h('div', { class: 'chips' }, PRESETS.map(m => h('button', { type: 'button', 'aria-pressed': String(draft === String(m)),
      onClick: () => { draft = String(m); input.value = draft; chipsRow.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.textContent === draft))); } }, String(m))));
    return h('div', { class: 'card stack' },
      h('b', {}, 'How many minutes?'), chipsRow, h('label', {}, 'Custom minutes (1 to 180)', input),
      h('b', {}, 'Calming sound'), soundChips(),
      h('button', { type: 'button', class: 'btn primary', onClick: begin }, 'Start focusing'));
  }

  function runningCard() {
    clock = h('span', { class: 'time' }); label = h('small', { class: 'muted' });
    const ring = h('div', { class: 'ring' }, h('div', { class: 'clock' }, clock, label),
      h('span', { html: `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle class="arc" cx="50" cy="50" r="44" stroke-dasharray="${CIRC}"/></svg>` }));
    arc = ring.querySelector('.arc');
    paint();
    return h('div', { class: 'card stack' }, ring,
      h('div', { class: 'row' },
        st.status === 'running' ? h('button', { type: 'button', class: 'btn ghost', onClick: pauseTimer }, 'Pause')
          : h('button', { type: 'button', class: 'btn primary', onClick: resumeTimer }, 'Resume'),
        h('button', { type: 'button', class: 'btn ghost danger', onClick: stopTimer }, 'Stop')),
      h('b', {}, 'Sound'), soundChips());
  }

  function paint() {
    if (!clock || st.status === 'idle') return;
    const rem = remainingMs(st, Date.now()), total = st.planned * 60000;
    clock.textContent = fmtClock(rem);
    label.textContent = st.status === 'paused' ? 'paused' : 'focusing';
    arc.setAttribute('stroke-dashoffset', String(CIRC * (1 - rem / total)));
  }

  function logCard() {
    const recs = store.list('focus'), t = today();
    const rows = latest(recs, 8);
    const when = r => {
      const d = new Date(r.endedAt), day = ymd(d);
      const label = day === t ? 'Today' : day === addDays(t, -1) ? 'Yesterday' : fmt(day, { day: 'numeric', month: 'short' });
      return `${label}, ${fmtTime(d.getHours() * 60 + d.getMinutes())}`;
    };
    return h('div', { class: 'card focus-log' }, h('h3', {}, 'Focus log'),
      ['manaswini', 'prajyot'].map(id => {
        const s = summarize(recs, id, t);
        return h('div', { class: 'tot row' }, h('i', { class: 'dot', 'data-who': id }), h('b', { class: 'grow' }, names(id)),
          h('span', { class: 'muted' }, `Today ${fmtMin(s.todayMin)} · Week ${fmtMin(s.weekMin)}`));
      }),
      rows.length ? rows.map(r => h('div', { class: 'log row' }, h('i', { class: 'dot', 'data-who': r.who }),
        h('span', { class: 'grow' }, `${names(r.who)} · ${when(r)}`), h('span', {}, `${r.minutes} min${r.completed ? ' ✓' : ''}`)))
        : h('p', { class: 'muted' }, 'No sessions yet. Your first one will show up here.'));
  }

  function render() {
    clock = arc = label = null;
    root.replaceChildren(h('div', { class: 'screen focus' },
      h('div', { class: 'center' }, h('div', { html: mushroom(110, 'bob') }), h('h1', {}, 'Focus time')),
      st.status === 'idle' ? idleCard() : runningCard(),
      st.status === 'idle' && isOn(store.meta(), 'calm') && h('button', { type: 'button', class: 'btn ghost breathe', onClick: openCalm }, '🌿 Breathe for a moment'),
      logCard()));
  }

  const off = (fn => (listeners.add(fn), () => listeners.delete(fn)))(type => type === 'tick' ? paint() : render());
  render();
  return {
    update() { if (root.contains(document.activeElement) && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) return; render(); },
    destroy() { off(); root.replaceChildren(); }
  };
}

const fmtMin = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`;
