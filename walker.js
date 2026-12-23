// The little penguin that strolls above the tab bar while the app is open.
import * as store from './store.js';
import { h } from './util.js';
import { monster } from './monster.js';

export const SPEED = 38;                 // px per second
const SIZE = 40, EDGE = 6, MIN_WALK = 70, JUMP_MS = 900;

export function nextTarget(x, w, rnd = Math.random) {
  const min = EDGE, max = Math.max(EDGE, w - SIZE - 12);
  const left = x - MIN_WALK >= min, right = x + MIN_WALK <= max;
  const r = Math.min(1, Math.max(0, rnd()));
  let t;
  if (left && right) t = r < 0.5 ? min + (x - MIN_WALK - min) * (r * 2) : x + MIN_WALK + (max - x - MIN_WALK) * ((r - 0.5) * 2);
  else if (right) t = x + MIN_WALK + (max - x - MIN_WALK) * r;
  else if (left) t = min + (x - MIN_WALK - min) * r;
  else t = x - min > max - x ? min : max;           // a very narrow screen: just go to the far end
  t = Math.round(Math.min(max, Math.max(min, t)));
  return { x: t, dir: t > x ? 1 : -1, ms: Math.round(Math.abs(t - x) / SPEED * 1000) };
}

export function pickAction(rnd = Math.random) {
  const r = rnd();
  return r < 0.5 ? 'walk' : r < 0.8 ? 'wave' : 'rest';
}

export function celebrate() { window.dispatchEvent(new CustomEvent('olp-celebrate')); }

let el, sprite, timer = 0, x = EDGE, walk = null, started = false;

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wanted = () => store.meta().walker !== false && !calm();
const room = () => el.clientWidth || 358;

function place(px, ms = 0) {
  x = px;
  sprite.style.transitionDuration = ms + 'ms';
  sprite.style.transform = `translateX(${px}px)`;
  el.dataset.x = String(Math.round(px));
}
function nowX() {                                  // where the penguin is right now, mid-walk or not
  if (!walk) return x;
  const moved = Math.min(walk.ms, Date.now() - walk.t0) / 1000 * SPEED * walk.dir;
  return Math.round(Math.min(Math.max(walk.from, walk.to), Math.max(Math.min(walk.from, walk.to), walk.from + moved)));
}
function later(ms, fn) { clearTimeout(timer); timer = setTimeout(fn, ms); }
function state(s) { el.dataset.state = s; }

function stroll() {
  walk = null;
  const a = pickAction();
  if (a === 'wave') { state('wave'); return later(1700, stroll); }
  if (a === 'rest') { state('rest'); return later(1800 + Math.round(Math.random() * 2200), stroll); }
  const t = nextTarget(x, room());
  if (t.ms < 200) { state('rest'); return later(800, stroll); }
  state('walk'); el.dataset.dir = String(t.dir);
  walk = { from: x, to: t.x, dir: t.dir, ms: t.ms, t0: Date.now() };
  void sprite.offsetWidth;                         // so the move animates from where it stands
  place(t.x, t.ms); x = walk.from;                 // x stays "from" until the walk ends or is cut short
  later(t.ms, () => { x = t.x; stroll(); });
}

function halt() {
  clearTimeout(timer); timer = 0;
  if (walk) { const here = nowX(); walk = null; place(here); }
}

function sync() {
  if (!el) return;
  const on = wanted();
  el.hidden = !on;
  if (!on) { halt(); return; }
  if (!timer) { state('rest'); later(600, stroll); }
}

function onCelebrate() {
  if (!el || el.hidden) return;
  halt();
  state('jump');
  later(JUMP_MS, stroll);
}

export function startWalker() {
  if (started) return;
  started = true;
  sprite = h('div', { class: 'sprite', html: monster(SIZE, '') });
  el = h('div', { class: 'walker', 'aria-hidden': 'true', 'data-state': 'rest' }, sprite);
  document.body.append(el);
  x = Math.round(EDGE + Math.random() * 60);
  place(x);
  store.subscribe(t => { if (t === 'meta') sync(); });
  window.addEventListener('olp-celebrate', onCelebrate);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', sync);
  sync();
}
