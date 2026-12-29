import { h } from './util.js';
import * as store from './store.js';
import * as sync from './sync.js';
import { monster } from './monster.js';
import { THEMES, PEOPLE, DEFAULT_CLIENT_ID } from './config.js';

const THEME_NAMES = { bench: 'Bench radio' };
const STEPS = 4;

export function mount(root, { onDone } = {}) {
  let step = 0, me = '';
  const keep = {}; // typed values survive re-rendering between steps

  const finish = () => { store.meta({ welcomed: true }); onDone?.(); };
  const go = n => { step = n; render(); };
  const next = (label = 'Next', disabled = false, on = () => go(step + 1)) =>
    h('button', { class: 'btn primary', disabled, onClick: on }, label);
  const back = () => step > 0 && h('button', { class: 'btn ghost', onClick: () => go(step - 1) }, 'Back');

  function stepHello() {
    return [h('div', { class: 'hero', html: monster(150, 'bob') }), h('h1', {}, 'Welcome home'),
      h('p', { class: 'muted' }, 'A cozy little place for the two of you to plan days, remember dates and focus together.'),
      next("Let's begin")];
  }
  function stepWho() {
    const card = id => h('button', { type: 'button', class: 'card pick', 'data-me': id, 'aria-pressed': String(me === id),
      onClick: () => { me = id; render(); } }, h('b', {}, store.data().people[id].name));
    return [h('h1', {}, "Who's holding this phone?"), h('div', { class: 'picks' }, PEOPLE.map(card)),
      h('div', { class: 'row' }, back(), next('Next', !me, () => { store.meta({ me }); go(2); }))];
  }
  function stepLook() {
    const cur = store.meta().theme;
    const tile = t => h('button', { type: 'button', class: 'tile', 'data-theme-tile': t, 'aria-pressed': String(cur === t),
      onClick: () => { store.meta({ theme: t }); document.documentElement.dataset.theme = t; render(); } }, THEME_NAMES[t]);
    const mail = id => h('label', {}, `${store.data().people[id].name} Gmail`,
      h('input', { type: 'email', value: store.data().people[id].email, placeholder: 'name@gmail.com', autocomplete: 'off',
        'aria-label': `${NAMES(id)} Gmail`,
        onChange: e => store.setPerson(id, { email: e.target.value.trim() }) }));
    const pick = THEMES.length > 1;
    return [h('h1', {}, pick ? 'Pick your look' : 'Your Gmail addresses'), pick && h('div', { class: 'tiles' }, THEMES.map(tile)),
      h('p', { class: 'muted' }, 'Gmail addresses are optional now, you can add them later.'),
      PEOPLE.map(mail), h('div', { class: 'row' }, back(), next())];
  }
  function stepLink() {
    const id = h('input', { type: 'text', value: keep.cid ?? store.meta().clientId, autocomplete: 'off',
      placeholder: 'xxxx.apps.googleusercontent.com', 'aria-label': 'Google client ID',
      onInput: e => { keep.cid = e.target.value; } });
    const save = () => { if (!DEFAULT_CLIENT_ID) store.meta({ clientId: id.value.trim() }); };
    return [h('h1', {}, 'Link your Google'),
      h('p', { class: 'muted' }, 'This keeps your plans safely in your own Google Drive and shared between your phones.'),
      !DEFAULT_CLIENT_ID && h('label', {}, 'Google client ID', id),
      h('button', { class: 'btn primary', onClick: () => { save(); finish(); sync.connect(); } }, 'Connect Google'),
      h('button', { class: 'btn ghost', onClick: () => { save(); finish(); } }, 'Skip for now'),
      back()];
  }
  const NAMES = id => store.data().people[id].name;

  function render() {
    const body = [stepHello, stepWho, stepLook, stepLink][step]();
    root.replaceChildren(h('div', { class: 'screen welcome' },
      h('div', { class: 'dots', 'aria-hidden': 'true' }, Array.from({ length: STEPS }, (_, i) => h('i', { class: i === step ? 'on' : '' }))),
      h('div', { class: 'stack' }, body)));
  }
  render();
  return { update() {}, destroy: () => root.replaceChildren() };
}
