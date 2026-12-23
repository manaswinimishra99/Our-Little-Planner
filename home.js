import { h } from './util.js';
import * as store from './store.js';
import { today, nextOccurrence, daysBetween, ordinal, fmt, greeting } from './dates.js';
import { quoteOfDay } from './quotes.js';
import { openCountdownEditor } from './editors.js';
import { openCalendarImport } from './calimport.js';
import { DEFAULT_CLIENT_ID } from './config.js';

const EMOJI = { anniversary: '💕', birthday: '🎂', other: '✨' };
const DAY = { day: 'numeric', month: 'long' };

export function upcoming(countdowns, from = today()) {
  return countdowns
    .map(rec => { const next = nextOccurrence(rec.date, !!rec.yearly, from); return { rec, next, days: daysBetween(from, next) }; })
    .filter(i => i.days >= 0)
    .sort((a, b) => a.days - b.days || a.rec.title.localeCompare(b.rec.title));
}

export const COMING_UP_DAYS = 15;
export const withinDays = (items, n = COMING_UP_DAYS) => items.filter(i => i.days <= n);

export function describe({ rec, next, days }) {
  const n = Number(next.slice(0, 4)) - Number(rec.date.slice(0, 4));
  const when = fmt(next, DAY);
  let sub = fmt(next, { ...DAY, year: 'numeric' });
  if (rec.yearly && n > 0) {
    if (rec.kind === 'anniversary') sub = `${ordinal(n)} anniversary on ${when}`;
    else if (rec.kind === 'birthday') sub = `turns ${n} on ${when}`;
    else sub = when;
  }
  return { emoji: days === 0 ? '🎉' : EMOJI[rec.kind] || '✨', big: days === 0 ? 'today!' : String(days), sub };
}

const inDays = days => days === 0 ? 'today!' : `in ${days} ${days === 1 ? 'day' : 'days'}`;

export function mount(root) {
  function render() {
    const me = store.meta().me, name = store.data().people[me]?.name || 'there';
    const items = upcoming(store.list('countdowns'));
    const [first, ...others] = items;
    const rest = withinDays(others);
    let hero;
    if (first) {
      const d = describe(first);
      hero = h('div', { class: 'card countdown', role: 'button', tabindex: 0, 'aria-label': first.rec.title,
        onClick: () => openCountdownEditor({ id: first.rec.id }),
        onKeydown: e => e.key === 'Enter' && openCountdownEditor({ id: first.rec.id }) },
        h('div', { class: 'emoji' }, d.emoji),
        h('div', { class: 'title' }, first.rec.title),
        h('div', { class: 'big' }, d.big),
        first.days > 0 && h('div', { class: 'unit' }, first.days === 1 ? 'day to go' : 'days to go'),
        h('div', { class: 'muted' }, d.sub));
    } else {
      hero = h('div', { class: 'card empty' },
        h('h3', {}, 'Add your first special date'),
        h('p', { class: 'muted' }, 'Anniversaries, birthdays, trips. We will count the days for you.'),
        h('button', { class: 'btn primary', onClick: () => openCountdownEditor() }, 'Add special date'),
        (store.meta().clientId || DEFAULT_CLIENT_ID) && h('button', { class: 'btn ghost', onClick: openCalendarImport }, 'Import from Google Calendar'));
    }
    root.replaceChildren(h('div', { class: 'screen home' },
      h('p', { class: 'muted date' }, fmt(today(), { weekday: 'long', ...DAY })),
      h('h1', {}, `${greeting()},`, h('br'), name),
      h('div', { class: 'card quote' }, `“${quoteOfDay(today())}”`),
      hero,
      first && h('div', { class: 'row spread' }, h('h2', {}, 'Coming up'),
        h('button', { class: 'chip add', onClick: () => openCountdownEditor() }, '+ Add')),
      first && rest.length === 0 && h('p', { class: 'muted' }, `Nothing else in the next ${COMING_UP_DAYS} days.`),
      rest.length > 0 && h('div', { class: 'card rows' }, rest.map(i => {
        const d = describe(i);
        return h('button', { class: 'rowbtn', onClick: () => openCountdownEditor({ id: i.rec.id }) },
          h('span', { class: 'badge' }, d.emoji),
          h('span', { class: 'grow' }, h('b', {}, i.rec.title), h('small', {}, d.sub)),
          h('span', { class: 'when' }, inDays(i.days)));
      }))));
  }
  render();
  return { update: render, destroy: () => root.replaceChildren() };
}
