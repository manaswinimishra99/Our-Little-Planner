import { h, sheet, toast } from './util.js';
import * as store from './store.js';
import { today, fmt, addDays } from './dates.js';
import { moodAverage } from './lifepure.js';
import { me, nameOf, typing } from './uikit.js';

export const MOODS = ['😞', '🙁', '😐', '🙂', '😄'];
const DAY = { weekday: 'short', day: 'numeric', month: 'short' };
const entryId = (who, date) => `${who}|${date}`;

function moodRow(current, onPick) {
  const row = h('div', { class: 'moods' });
  const draw = () => [...row.children].forEach((b, i) => b.setAttribute('aria-pressed', String(current === i + 1)));
  MOODS.forEach((e, i) => row.append(h('button', { type: 'button', 'aria-label': `Mood ${i + 1} of 5`, onClick: () => { current = current === i + 1 ? 0 : i + 1; draw(); onPick(current); } }, e)));
  draw();
  return row;
}

function save(who, date, mood, text) {
  const t = text.trim();
  if (!mood && !t) return toast('Pick a mood or write a line first');
  store.upsert('journal', { id: entryId(who, date), who, date, mood, text: t });
  toast('Saved');
  return true;
}

function openEntry(rec) {
  const mine = rec.who === me();
  let mood = rec.mood || 0;
  const text = h('textarea', { 'aria-label': 'Journal entry', maxLength: 1000, rows: 6, value: rec.text || '', readOnly: !mine });
  sheet(`${nameOf(rec.who)}, ${fmt(rec.date, DAY)}`, close => [
    mine ? moodRow(mood, v => { mood = v; }) : h('p', { class: 'big-mood' }, MOODS[rec.mood - 1] || ''),
    text,
    mine && h('div', { class: 'row' }, h('button', { class: 'btn primary', onClick: () => save(rec.who, rec.date, mood, text.value) && close() }, 'Save'))
  ]);
}

export function mount(root) {
  function render(force) {
    if (!force && typing(root)) return;
    const who = me(), day = today(), mineToday = store.get('journal', entryId(who, day));
    const all = store.list('journal').sort((a, b) => b.date.localeCompare(a.date) || a.who.localeCompare(b.who));
    const week = all.filter(e => e.who === who && e.date > addDays(day, -7)), avg = moodAverage(week);
    let mood = mineToday?.mood || 0;
    const text = h('textarea', { 'aria-label': 'Journal entry', maxLength: 1000, rows: 5, placeholder: 'How was today? A line or two is plenty.', value: mineToday?.text || '' });
    root.replaceChildren(h('div', { class: 'stack' },
      h('h2', {}, 'Journal and mood'),
      h('div', { class: 'card stack' },
        h('b', {}, `Today, ${fmt(day, DAY)}`),
        moodRow(mood, v => { mood = v; }), text,
        h('button', { class: 'btn primary', onClick: () => save(who, day, mood, text.value) }, mineToday ? 'Update today' : 'Save today'),
        avg > 0 && h('p', { class: 'muted' }, `Your mood this week: ${avg} out of 5 ${MOODS[Math.round(avg) - 1]}`)),
      h('h2', {}, 'Recent'),
      all.length ? h('div', { class: 'card rows' }, all.slice(0, 14).map(e =>
        h('button', { class: 'rowbtn', onClick: () => openEntry(e) },
          h('span', { class: 'badge' }, MOODS[e.mood - 1] || '📝'),
          h('span', { class: 'grow' }, h('b', {}, `${nameOf(e.who)} · ${fmt(e.date, DAY)}`), h('small', {}, (e.text || '').slice(0, 70) || 'No words, just a mood'))))) :
        h('p', { class: 'muted' }, 'Your entries will appear here.')));
  }
  render(true);
  const unsub = store.subscribe(() => render());
  return { update() {}, destroy: () => { unsub(); root.replaceChildren(); } };
}
