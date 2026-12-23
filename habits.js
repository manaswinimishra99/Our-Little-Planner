import { h, sheet, toast } from './util.js';
import * as store from './store.js';
import { today } from './dates.js';
import { owners, logId, doneOn, streak, weekDots } from './lifepure.js';
import { celebrate } from './walker.js';
import { me, nameOf, WHO, field, group, chips, focusSoon, confirmDelete } from './uikit.js';

const EMOJI = ['💧', '🏃', '📖', '🧘', '🥗', '😴', '🦷', '🌿', '✍️', '🎧', '🧹', '💊'];

function editHabit(id) {
  const old = id ? store.get('habits', id) : null;
  let emoji = old?.emoji || EMOJI[0], who = old?.who || me();
  const title = h('input', { type: 'text', value: old?.title || '', maxLength: 60, placeholder: 'Drink water, read, walk...' });
  sheet(old ? 'Edit habit' : 'New habit', close => {
    if (!old) focusSoon(title);
    return [
      field('Habit', title),
      group('Pick an icon', chips(EMOJI.map(e => [e, e]), emoji, v => { emoji = v; })),
      group('Whose habit?', chips(WHO, who, v => { who = v; })),
      h('div', { class: 'row' },
        old && h('button', { class: 'btn ghost danger', onClick: () => confirmDelete('habit', () => { store.remove('habits', id); close(); }) }, 'Delete'),
        h('button', { class: 'btn primary', onClick: () => {
          const t = title.value.trim();
          if (!t) return toast('Give it a name');
          store.upsert('habits', { ...(id && { id }), title: t, emoji, who });
          close();
        } }, 'Save'))
    ];
  });
}

export function mount(root) {
  function render() {
    const day = today(), habits = store.list('habits').sort((a, b) => a.title.localeCompare(b.title)), logs = store.list('habitLogs');
    root.replaceChildren(h('div', { class: 'stack' },
      h('div', { class: 'row spread' }, h('h2', {}, 'Habits'), h('button', { class: 'chip add', onClick: () => editHabit() }, '+ New habit')),
      !habits.length && h('div', { class: 'card empty' }, h('h3', {}, 'No habits yet'),
        h('p', { class: 'muted' }, 'Small things you want to do every day. Tick them off and watch the streak grow.'),
        h('button', { class: 'btn primary', onClick: () => editHabit() }, 'Add a habit')),
      habits.map(habit => {
        const n = streak(habit, logs, day);
        return h('div', { class: 'card habit' },
          h('button', { class: 'habit-head', 'aria-label': `Edit ${habit.title}`, onClick: () => editHabit(habit.id) },
            h('span', { class: 'badge' }, habit.emoji || '✨'),
            h('span', { class: 'grow' }, h('b', {}, habit.title),
              h('small', {}, n ? `🔥 ${n} day${n === 1 ? '' : 's'} in a row` : 'Start today'))),
          h('div', { class: 'week', 'aria-hidden': 'true' }, weekDots(habit, logs, day).map(d => h('i', { class: d.done ? 'on' : '' }))),
          h('div', { class: 'ticks' }, owners(habit).map(who => {
            const done = logs.some(l => l.id === logId(habit.id, day, who) && l.done);
            return h('button', { type: 'button', class: 'tick', 'data-who': who, 'aria-pressed': String(done),
              'aria-label': `${nameOf(who)}: ${habit.title}`,
              onClick: () => {
                store.upsert('habitLogs', { id: logId(habit.id, day, who), habitId: habit.id, date: day, who, done: !done });
                if (!done) celebrate();
              } }, h('span', {}, done ? '✓' : ''), nameOf(who));
          })));
      })));
  }
  render();
  const unsub = store.subscribe(() => render());     // refresh itself whenever data changes (yours or from sync)
  return { update() {}, destroy: () => { unsub(); root.replaceChildren(); } };
}
