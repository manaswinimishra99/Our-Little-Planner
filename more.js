import { h } from './util.js';
import * as settings from './settings.js';

const SOON = [['💰', 'Budget tracker'], ['🍽️', 'Food log'], ['🌱', 'Life planner'], ['💌', 'Weekend gratitude']];

export function mount(root) {
  const slot = h('div', {});
  root.replaceChildren(h('div', { class: 'screen more' },
    h('h1', {}, 'More'),
    h('div', { class: 'card' }, h('b', {}, 'Coming next'),
      h('div', { class: 'rows' }, SOON.map(([e, t]) =>
        h('div', { class: 'rowbtn' }, h('span', { class: 'badge' }, e), h('span', { class: 'grow' }, h('b', {}, t)), h('span', { class: 'pill' }, 'Soon'))))),
    h('h2', {}, 'Settings'),
    slot));
  const inner = settings.mount(slot);
  return { update: inner.update, destroy: () => { inner.destroy(); root.replaceChildren(); } };
}
