import { h } from './util.js';
import * as settings from './settings.js';

const SOON = [['💰', 'Budget tracker'], ['🍽️', 'Food log']];
const EXTRAS = { life: ['🌱', 'Life planner', 'Habits, journal, goals, vision board', () => import('./life.js')],
  gratitude: ['💌', 'Weekend gratitude', 'Sealed notes, opened together', () => import('./gratitude.js')] };

function mountExtra(root, id) {
  const slot = h('div', {});
  root.replaceChildren(h('div', { class: 'screen extra' }, h('a', { class: 'back', href: '#/more' }, '← More'), slot));
  let inner = null, alive = true;
  EXTRAS[id][3]().then(m => { if (alive) inner = m.mount(slot); }).catch(() => { slot.textContent = 'Could not load this part. Please refresh.'; });
  return { update() {}, destroy: () => { alive = false; inner?.destroy?.(); root.replaceChildren(); } };
}

export function mount(root, { sub } = {}) {
  if (EXTRAS[sub]) return mountExtra(root, sub);
  const slot = h('div', {});
  root.replaceChildren(h('div', { class: 'screen more' },
    h('h1', {}, 'More'),
    h('div', { class: 'card' }, h('b', {}, 'Together'),
      h('div', { class: 'rows' }, Object.entries(EXTRAS).map(([id, [e, t, sub]]) =>
        h('a', { class: 'rowbtn', href: `#/more/${id}` }, h('span', { class: 'badge' }, e), h('span', { class: 'grow' }, h('b', {}, t), h('small', {}, sub)), h('span', {}, '›'))))),
    h('div', { class: 'card' }, h('b', {}, 'Coming next'),
      h('div', { class: 'rows' }, SOON.map(([e, t]) =>
        h('div', { class: 'rowbtn' }, h('span', { class: 'badge' }, e), h('span', { class: 'grow' }, h('b', {}, t)), h('span', { class: 'pill' }, 'Soon'))))),
    h('h2', {}, 'Settings'),
    slot));
  const inner = settings.mount(slot);
  return { update: inner.update, destroy: () => { inner.destroy(); root.replaceChildren(); } };
}
