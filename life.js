import { h } from './util.js';
import * as habits from './habits.js';
import * as journal from './journal.js';
import * as goals from './goals.js';
import * as board from './board.js';

const TABS = [['habits', 'Habits', habits], ['journal', 'Journal', journal], ['goals', 'Goals', goals], ['board', 'Board', board]];
let tab = 'habits';                                   // remembered while you move around the app

export function mount(root) {
  const slot = h('div', {});
  const seg = h('div', { class: 'seg life-tabs' }, TABS.map(([id, label]) =>
    h('button', { type: 'button', 'data-tab': id, 'aria-pressed': String(id === tab), onClick: () => show(id) }, label)));
  root.replaceChildren(h('div', { class: 'life' }, h('h1', {}, '🌱 Life planner'), seg, slot));
  let inner = null;
  function show(id) {
    tab = id;
    inner?.destroy();
    seg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tab === id)));
    inner = TABS.find(t => t[0] === id)[2].mount(slot);
  }
  show(tab);
  return { update() {}, destroy: () => { inner?.destroy(); root.replaceChildren(); } };
}
