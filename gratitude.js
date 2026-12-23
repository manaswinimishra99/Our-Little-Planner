import { h, sheet, toast, confirmSheet } from './util.js';
import * as store from './store.js';
import { today, fmt } from './dates.js';
import { weekendOf, effectiveReveal } from './lifepure.js';
import { sealNote, openNote } from './vault.js';
import { celebrate } from './walker.js';
import { me, nameOf, field, typing } from './uikit.js';

const LONG = { day: 'numeric', month: 'long', year: 'numeric' };
const SHORT = { day: 'numeric', month: 'long' };
const opened = new Map();                              // note id + stamp -> plain text, kept only while the app is open

export function mount(root) {
  let alive = true;
  const revealOn = () => effectiveReveal(store.get('prefs', 'gratitude')?.revealOn || '', today());

  function changeDate() {
    const input = h('input', { type: 'date', value: revealOn(), min: today(), 'aria-label': 'Reveal date' });
    sheet('When should the notes open?', close => [
      h('p', { class: 'muted' }, 'This only applies to notes you write from now on. Notes already sealed keep their own date.'),
      field('Reveal date', input),
      h('button', { class: 'btn primary', onClick: () => {
        if (!input.value || input.value <= today()) return toast('Pick a day after today');
        store.upsert('prefs', { id: 'gratitude', revealOn: input.value });
        close();
      } }, 'Save')]);
  }

  async function seal(text) {
    const weekend = weekendOf(today()), reveal = revealOn(), who = me();
    const sealed = await sealNote(text, reveal);
    store.upsert('gratitude', { id: `${who}|${weekend}`, who, weekend, revealOn: reveal, ...sealed });
    toast('Sealed 💌');
    celebrate();
  }

  async function render(force) {
    if (!force && typing(root)) return;
    const day = today(), weekend = weekendOf(day), who = me(), reveal = revealOn();
    const notes = store.list('gratitude').sort((a, b) => b.weekend.localeCompare(a.weekend) || a.who.localeCompare(b.who));
    const open = notes.filter(n => day >= n.revealOn), sealed = notes.filter(n => day < n.revealOn);
    const mine = store.get('gratitude', `${who}|${weekend}`);
    const keep = root.querySelector('textarea')?.value || '';          // never lose half-written words to a refresh
    const text = h('textarea', { 'aria-label': 'Gratitude note', maxLength: 600, rows: 5, placeholder: 'What are you thankful for this weekend?', value: keep });
    const send = h('button', { class: 'btn primary', onClick: async () => {
      const t = text.value.trim();
      if (!t) return toast('Write a few words first');
      if (mine && !(await confirmSheet('Replace your sealed note?', 'You cannot read the old one, so this swaps it for the new one.', 'Replace'))) return;
      send.disabled = true;
      text.value = '';                                  // clear first so the refresh after sealing starts empty
      try { await seal(t); } catch { text.value = t; toast('Could not seal the note'); }
      send.disabled = false;
    } }, 'Seal note');

    const texts = await Promise.all(open.map(async n => {
      const key = `${n.id}|${n.updatedAt}`;
      if (!opened.has(key)) opened.set(key, await openNote(n, day, n.revealOn).catch(() => '(this note could not be opened)'));
      return opened.get(key);
    }));
    if (!alive || (!force && typing(root))) return;

    root.replaceChildren(h('div', { class: 'stack' },
      h('h1', {}, '💌 Weekend gratitude'),
      h('div', { class: 'card stack' },
        h('p', {}, 'Write one thankful note each weekend. Notes are sealed, and you both open them together on the reveal day.'),
        h('div', { class: 'row spread' }, h('b', {}, `Opens on ${fmt(reveal, LONG)}`), h('button', { class: 'chip', onClick: changeDate }, 'Change date')),
        h('small', { class: 'muted' }, 'A sealed envelope, not a bank vault: the app will not open a note early, and Drive only holds scrambled text. It cannot stop a very determined person with technical skills.')),
      open.length > 0 && h('div', { class: 'card stack' }, h('h2', {}, '🎉 Time to open your notes'),
        open.map((n, i) => h('div', { class: 'note' }, h('b', {}, `${nameOf(n.who)} · weekend of ${fmt(n.weekend, SHORT)}`), h('p', {}, texts[i])))),
      h('div', { class: 'card stack' },
        h('b', {}, `This weekend (${fmt(weekend, SHORT)})`),
        mine && h('p', { class: 'muted' }, 'You have sealed a note for this weekend ✓. You can seal a new one to replace it.'),
        text, send),
      sealed.length > 0 && h('div', { class: 'card rows' }, h('b', {}, 'Sealed notes'),
        sealed.map(n => h('div', { class: 'rowbtn' }, h('span', { class: 'badge' }, '💌'),
          h('span', { class: 'grow' }, h('b', {}, `${nameOf(n.who)} · weekend of ${fmt(n.weekend, SHORT)}`), h('small', {}, `Sealed until ${fmt(n.revealOn, LONG)}`)))))));
  }
  render(true);
  const unsub = store.subscribe(() => render());
  return { update: () => render(), destroy: () => { alive = false; unsub(); root.replaceChildren(); } };
}
