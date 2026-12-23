import { h, sheet, confirmSheet, toast } from './util.js';
import * as store from './store.js';
import { today, toHM, fromHM } from './dates.js';

const WHO = [['manaswini', 'Manaswini'], ['prajyot', 'Prajyot'], ['both', 'Both']];
const KINDS = [['anniversary', '💕 Anniversary'], ['birthday', '🎂 Birthday'], ['other', '✨ Other']];

const field = (label, input) => h('label', {}, label, input);
const text = (value, props = {}) => h('input', { type: 'text', value, maxLength: 80, ...props });

// a row of exclusive chips; onPick gets the chosen id
function chips(options, current, onPick) {
  const row = h('div', { class: 'chips' });
  const draw = () => [...row.children].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === current)));
  for (const [id, label] of options)
    row.append(h('button', { type: 'button', 'data-id': id, 'data-who': id, 'aria-pressed': 'false',
      onClick: () => { current = id; draw(); onPick(id); } }, label));
  draw();
  return row;
}
const group = (label, node) => h('div', { class: 'group' }, h('span', { class: 'lbl' }, label), node);
const myOwner = () => store.meta().me || 'both';
const focusSoon = el => setTimeout(() => el.focus(), 80);

function confirmDelete(what, then) {
  confirmSheet(`Delete this ${what}?`, 'It will disappear for both of you.', 'Delete').then(ok => ok && then());
}

export function openEventEditor({ id, date, start, end } = {}) {
  const old = id ? store.get('events', id) : null;
  const s0 = old?.start ?? start ?? Math.min(Math.max(new Date().getHours() + 1, 6), 22) * 60;
  const e0 = old?.end ?? end ?? s0 + 60;
  let who = old?.who || myOwner();
  const title = text(old?.title || '', { placeholder: 'What is happening?' });
  const day = h('input', { type: 'date', value: old?.date || date || today() });
  const from = h('input', { type: 'time', value: toHM(s0) });
  const to = h('input', { type: 'time', value: toHM(e0) });
  const notes = h('textarea', { rows: 3, value: old?.notes || '', placeholder: 'Anything to remember' });
  sheet(old ? 'Edit event' : 'New event', close => {
    if (!old) focusSoon(title);
    return [
      field('Title', title), field('Date', day),
      h('div', { class: 'row' }, h('div', { class: 'grow' }, field('Starts', from)), h('div', { class: 'grow' }, field('Ends', to))),
      group('Whose is it?', chips(WHO, who, v => { who = v; })),
      field('Notes', notes),
      h('div', { class: 'row' },
        old && h('button', { class: 'btn ghost danger', onClick: () => confirmDelete('event', () => { store.remove('events', id); close(); }) }, 'Delete'),
        h('button', { class: 'btn primary', onClick: () => {
          const t = title.value.trim(), a = fromHM(from.value), b = fromHM(to.value);
          if (!t) return toast('Give it a title');
          if (!day.value) return toast('Pick a date');
          if (Number.isNaN(a) || Number.isNaN(b)) return toast('Pick a start and end time');
          if (b <= a) return toast('End must be after start');
          store.upsert('events', { ...(id && { id }), title: t, date: day.value, start: a, end: b, who, notes: notes.value.trim() });
          close();
        } }, 'Save'))
    ];
  });
}

export function openTodoEditor({ id, date } = {}) {
  const old = id ? store.get('tasks', id) : null;
  let who = old?.who || myOwner();
  const title = text(old?.title || '', { placeholder: 'What needs doing?' });
  const day = h('input', { type: 'date', value: old?.date || date || today() });
  sheet(old ? 'Edit to-do' : 'New to-do', close => {
    if (!old) focusSoon(title);
    return [
      field('Title', title), field('Date', day),
      group('Whose is it?', chips(WHO, who, v => { who = v; })),
      h('div', { class: 'row' },
        old && h('button', { class: 'btn ghost danger', onClick: () => confirmDelete('to-do', () => { store.remove('tasks', id); close(); }) }, 'Delete'),
        h('button', { class: 'btn primary', onClick: () => {
          const t = title.value.trim();
          if (!t) return toast('Give it a title');
          if (!day.value) return toast('Pick a date');
          store.upsert('tasks', { ...(id && { id }), title: t, date: day.value, done: old?.done ?? false, who });
          close();
        } }, 'Save'))
    ];
  });
}

export function openCountdownEditor({ id } = {}) {
  const old = id ? store.get('countdowns', id) : null;
  let kind = old?.kind || 'anniversary';
  const title = text(old?.title || '', { placeholder: 'Anniversary, birthday, trip...' });
  const day = h('input', { type: 'date', value: old?.date || today() });
  const yearly = h('input', { type: 'checkbox', checked: old ? !!old.yearly : kind !== 'other' });
  sheet(old ? 'Edit special date' : 'New special date', close => {
    if (!old) focusSoon(title);
    return [
      field('Title', title), field('Date', day),
      group('What kind?', chips(KINDS, kind, v => { kind = v; yearly.checked = v !== 'other'; })),
      h('label', { class: 'check' }, yearly, 'Repeats every year'),
      h('div', { class: 'row' },
        old && h('button', { class: 'btn ghost danger', onClick: () => confirmDelete('special date', () => { store.remove('countdowns', id); close(); }) }, 'Delete'),
        h('button', { class: 'btn primary', onClick: () => {
          const t = title.value.trim();
          if (!t) return toast('Give it a title');
          if (!day.value) return toast('Pick a date');
          store.upsert('countdowns', { ...(id && { id }), title: t, date: day.value, kind, yearly: yearly.checked });
          close();
        } }, 'Save'))
    ];
  });
}

export function openAddMenu({ date } = {}) {
  sheet('Add', close => {
    const pick = open => () => { close(); open(); };
    return h('div', { class: 'stack' },
      h('button', { class: 'btn ghost', onClick: pick(() => openEventEditor({ date })) }, 'New event'),
      h('button', { class: 'btn ghost', onClick: pick(() => openTodoEditor({ date })) }, 'New to-do'),
      h('button', { class: 'btn ghost', onClick: pick(() => openCountdownEditor()) }, 'New special date'));
  });
}
