import { h, sheet } from './util.js';
import * as store from './store.js';
import { fmt, fmtTime, nextOccurrence } from './dates.js';
import { onDate, isDone, donePatch, isRepeating } from './repeatpure.js';
import { openEventEditor, openTodoEditor, openCountdownEditor } from './editors.js';
import { celebrate } from './walker.js';

const EMOJI = { anniversary: '💕', birthday: '🎂', other: '✨' };

// A small panel from the top: what is already on this day, then three ways to add something.
export function openDayPeek(date, { openDay } = {}) {
  const events = onDate(store.list('events'), date).sort((a, b) => a.start - b.start);
  const tasks = onDate(store.list('tasks'), date);
  const specials = store.list('countdowns').filter(c => c.yearly ? date >= c.date && nextOccurrence(c.date, true, date) === date : c.date === date);
  const title = fmt(date, { weekday: 'long', day: 'numeric', month: 'long' });

  sheet(title, close => {
    const pick = open => () => { close(); open(); };
    const rows = [
      ...events.map(e => h('button', { type: 'button', class: 'peek-row', 'data-who': e.who, 'aria-label': e.title, onClick: pick(() => openEventEditor({ id: e.id })) },
        h('i', { class: 'dot', 'data-who': e.who }),
        h('span', { class: 'grow' }, h('b', {}, e.title), h('small', {}, `${fmtTime(e.start)} – ${fmtTime(e.end)}`)))),
      ...tasks.map(t => h('div', { class: 'peek-row todo' },
        h('input', { type: 'checkbox', checked: isDone(t, date), 'aria-label': t.title,
          onChange: e => { store.upsert('tasks', { ...t, ...donePatch(t, date, e.target.checked) }); if (e.target.checked) celebrate(); } }),
        h('button', { type: 'button', class: 'todo-title grow', 'aria-label': `Edit ${t.title}`, onClick: pick(() => openTodoEditor({ id: t.id })) },
          t.title, isRepeating(t) && h('small', { class: 'rep-tag' }, '🔁')))),
      ...specials.map(c => h('button', { type: 'button', class: 'peek-row special', 'aria-label': c.title, onClick: pick(() => openCountdownEditor({ id: c.id })) },
        h('span', { class: 'emoji', 'aria-hidden': 'true' }, EMOJI[c.kind] || '✨'),
        h('span', { class: 'grow' }, h('b', {}, c.title), h('small', {}, c.yearly ? 'Special date, every year' : 'Special date'))))
    ];
    return h('div', { class: 'stack peek' },
      rows.length ? h('div', { class: 'peek-list' }, rows) : h('p', { class: 'muted' }, 'Nothing planned yet.'),
      h('small', { class: 'muted' }, 'Add to this day'),
      h('div', { class: 'peek-add' },
        h('button', { type: 'button', class: 'btn ghost', 'aria-label': 'New event', onClick: pick(() => openEventEditor({ date })) }, '+ Event'),
        h('button', { type: 'button', class: 'btn ghost', 'aria-label': 'New to-do', onClick: pick(() => openTodoEditor({ date })) }, '+ To-do'),
        h('button', { type: 'button', class: 'btn ghost', 'aria-label': 'New special date', onClick: pick(() => openCountdownEditor({ date })) }, '+ Special date')),
      openDay && h('button', { type: 'button', class: 'linkbtn', onClick: pick(openDay) }, 'Open the full day'));
  }, null, { top: true });
}
