// Small shared building blocks for the Life planner and gratitude screens.
import { h, confirmSheet } from './util.js';
import * as store from './store.js';
import { PEOPLE } from './config.js';

export const me = () => store.meta().me || PEOPLE[0];
export const nameOf = id => id === 'both' ? 'Both' : store.data().people[id]?.name || id;
export const WHO = [['manaswini', 'Manaswini'], ['prajyot', 'Prajyot'], ['both', 'Both']];
export const field = (label, input) => h('label', {}, label, input);
export const group = (label, node) => h('div', { class: 'group' }, h('span', { class: 'lbl' }, label), node);
export const focusSoon = el => setTimeout(() => el.focus(), 80);
export const confirmDelete = (what, then) =>
  confirmSheet(`Delete this ${what}?`, 'It will disappear for both of you.', 'Delete').then(ok => ok && then());

// a row of exclusive chips; onPick gets the chosen id
export function chips(options, current, onPick) {
  const row = h('div', { class: 'chips' });
  const draw = () => [...row.children].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === current)));
  for (const [id, label] of options)
    row.append(h('button', { type: 'button', 'data-id': id, 'aria-pressed': 'false', onClick: () => { current = id; draw(); onPick(id); } }, label));
  draw();
  return row;
}

// true while the person is typing in one of our fields, so a sync never wipes what they are writing
export const typing = root => root.contains(document.activeElement) && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName);
