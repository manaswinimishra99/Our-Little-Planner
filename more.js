import { h } from './util.js';
import * as settings from './settings.js';
import * as store from './store.js';
import { isOn, anyLife } from './partspure.js';

const SOON = [['💰', 'Budget tracker'], ['🍽️', 'Food log']];
const EXTRAS = { life: ['🌱', 'Life planner', () => import('./life.js')],
  gratitude: ['💌', 'Weekend gratitude', () => import('./gratitude.js')],
  lists: ['🛒', 'Shared lists', () => import('./lists.js')] };

function mountExtra(root, id) {
  const slot = h('div', {});
  root.replaceChildren(h('div', { class: 'screen extra' }, h('a', { class: 'back', href: '#/more' }, '← More'), slot));
  let inner = null, alive = true;
  EXTRAS[id][2]().then(m => { if (alive) inner = m.mount(slot); }).catch(() => { slot.textContent = 'Could not load this part. Please refresh.'; });
  return { update() {}, destroy: () => { alive = false; inner?.destroy?.(); root.replaceChildren(); } };
}

export function mount(root, { sub } = {}) {
  if (EXTRAS[sub]) return mountExtra(root, sub);
  const slot = h('div', {});
  const meta = store.meta(), tiles = Object.entries(EXTRAS).filter(([id]) => id === 'life' ? anyLife(meta) : isOn(meta, id));
  root.replaceChildren(h('div', { class: 'screen more' },
    h('h1', {}, 'More'),
    tiles.length > 0 && h('div', { class: 'card' }, h('b', {}, 'Together'),
      h('div', { class: 'tiles' }, tiles.map(([id, [e, t]]) =>
        h('a', { class: 'tile-link', href: `#/more/${id}` }, h('span', { class: 'tile-icon' }, e), h('span', { class: 'tile-label' }, t))))),
    h('div', { class: 'card' }, h('b', {}, 'Coming next'),
      h('div', { class: 'rows' }, SOON.map(([e, t]) =>
        h('div', { class: 'rowbtn' }, h('span', { class: 'badge' }, e), h('span', { class: 'grow' }, h('b', {}, t)), h('span', { class: 'pill' }, 'Soon'))))),
    h('h2', {}, 'Settings'),
    slot));
  const inner = settings.mount(slot);
  return { update: inner.update, destroy: () => { inner.destroy(); root.replaceChildren(); } };
}
