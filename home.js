import { h } from './util.js';
import * as store from './store.js';
import { today, nextOccurrence, daysBetween, ordinal, fmt, fmtTime, greeting } from './dates.js';
import { quoteOfDay } from './quotes.js';
import { openCountdownEditor } from './editors.js';
import { openCalendarImport } from './calimport.js';
import { DEFAULT_CLIENT_ID, pickClientId } from './config.js';
import { todayPlan } from './todaypure.js';
import { scaleRows } from './scalepure.js';
import { onDate } from './repeatpure.js';
import { donePatch, repeatLabel } from './repeatpure.js';
import { owners, logId } from './lifepure.js';
import { openEventEditor, openTodoEditor } from './editors.js';
import { showDay } from './planner.js';
import { celebrate } from './walker.js';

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

const initial = id => (store.data().people[id]?.name || id)[0].toUpperCase();

export function mount(root) {
  let comingOpen = false;

  function todayCard(day) {
    const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
    const dayEvents = onDate(store.list('events'), day);
    const scale = scaleRows(dayEvents, nowMin);
    const onScale = scale.filter(r => r.kind === 'event').length;
    // Timed events live on the ruler; the four-item cap covers everything else.
    const plan = todayPlan({ events: dayEvents.filter(e => !Number.isFinite(e.start)), tasks: store.list('tasks'), habits: store.list('habits'), logs: store.list('habitLogs') }, day);
    plan.total += onScale;
    if (!plan.total) return null;
    const ruler = scale.length > 0 && h('div', { class: 'ruler', role: 'list' }, scale.map(r => {
      if (r.kind === 'now')
        return h('div', { class: 'rnow', role: 'listitem', 'data-kind': 'now', 'aria-label': `Now, ${fmtTime(r.min)}` },
          h('span', { class: 'rtime' }, fmtTime(r.min).replace(' ', '')), h('i', { class: 'rpin' }));
      return h('button', { type: 'button', class: 'rev', role: 'listitem', 'data-kind': 'event', 'data-state': r.state,
        onClick: () => openEventEditor({ id: r.rec.id }) },
        h('span', { class: 'rtime' }, fmtTime(r.rec.start).replace(' ', '')),
        h('span', { class: 'grow' }, h('b', {}, r.rec.title), Number.isFinite(r.rec.end) && h('small', {}, `until ${fmtTime(r.rec.end).replace(' ', '')}`)));
    }));
    const row = item => {
      const r = item.rec;
      if (item.kind === 'event')
        return h('button', { type: 'button', class: 'trow', onClick: () => openEventEditor({ id: r.id }) },
          h('span', { class: 'ttime' }, fmtTime(r.start).replace(' ', '')), h('span', { class: 'grow' }, h('b', {}, r.title)));
      if (item.kind === 'todo')
        return h('div', { class: 'trow' },
          h('button', { type: 'button', class: 'tcheck', 'aria-label': `Done: ${r.title}`, onClick: () => {
            store.upsert('tasks', { ...r, ...donePatch(r, day, true) }); celebrate(); render(); } }),
          h('button', { type: 'button', class: 'grow ttitle', onClick: () => openTodoEditor({ id: r.id }) },
            h('b', {}, r.title), r.repeat && r.repeat !== 'never' && h('small', {}, '🔁 ' + repeatLabel(r).replace(' · never ends', '').replace('Repeats ', '').toLowerCase())));
      const logs = store.list('habitLogs');
      return h('div', { class: 'trow' }, h('span', { class: 'temoji' }, r.emoji || '✨'), h('span', { class: 'grow' }, h('b', {}, r.title)),
        h('span', { class: 'tticks' }, owners(r).map(who => {
          const on = logs.some(l => l.id === logId(r.id, day, who) && l.done);
          return h('button', { type: 'button', class: 'tick mini', 'data-who': who, 'aria-pressed': String(on), 'aria-label': `${store.data().people[who]?.name || who}: ${r.title}`,
            onClick: () => { store.upsert('habitLogs', { id: logId(r.id, day, who), habitId: r.id, date: day, who, done: !on }); if (!on) celebrate(); render(); } }, initial(who));
        })));
    };
    return h('div', { class: 'card today' },
      h('div', { class: 'row spread' }, h('h2', {}, 'Today'), h('small', { class: 'muted' }, `${plan.total} thing${plan.total === 1 ? '' : 's'}`)),
      ruler,
      plan.items.map(row),
      plan.more > 0 && h('button', { type: 'button', class: 'more-link', onClick: () => { showDay(day); location.hash = '#/plan'; } }, `and ${plan.more} more ›`));
  }

  function render() {
    const me = store.meta().me, name = store.data().people[me]?.name || 'there';
    const items = upcoming(store.list('countdowns'));
    const [first, ...others] = items;
    const rest = withinDays(others);
    const hero = h('div', { class: 'card empty' },
      h('h3', {}, 'Add your first special date'),
      h('p', { class: 'muted' }, 'Anniversaries, birthdays, trips. We will count the days for you.'),
      h('button', { class: 'btn primary', onClick: () => openCountdownEditor() }, 'Add special date'),
      pickClientId(DEFAULT_CLIENT_ID, store.meta().clientId) && h('button', { class: 'btn ghost', onClick: openCalendarImport }, 'Import from Google Calendar'));
    const slim = first && (() => { const d = describe(first);
      return h('div', { class: 'card countdown slim', role: 'button', tabindex: 0, 'aria-label': first.rec.title,
        onClick: () => openCountdownEditor({ id: first.rec.id }),
        onKeydown: e => e.key === 'Enter' && openCountdownEditor({ id: first.rec.id }) },
        h('span', { class: 'badge' }, d.emoji),
        h('span', { class: 'grow' }, h('b', { class: 'title' }, first.rec.title), h('small', { class: 'muted' }, d.sub)),
        h('span', { class: 'when' }, inDays(first.days))); })();
    root.replaceChildren(h('div', { class: 'screen home' },
      h('p', { class: 'muted date' }, fmt(today(), { weekday: 'long', ...DAY })),
      h('h1', {}, `${greeting()},`, h('br'), name),
      h('p', { class: 'quote' }, `“${quoteOfDay(today())}”`),
      todayCard(today()),
      first ? slim : hero,
      rest.length > 0 && h('button', { type: 'button', class: 'coming-line', 'aria-expanded': String(comingOpen),
        onClick: () => { comingOpen = !comingOpen; render(); } },
        h('span', {}, `Coming up · ${rest.length} in the next ${COMING_UP_DAYS} days`), h('span', {}, comingOpen ? '⌃' : '›')),
      rest.length > 0 && comingOpen && h('div', { class: 'card rows' }, rest.map(i => {
        const d = describe(i);
        return h('button', { class: 'rowbtn', onClick: () => openCountdownEditor({ id: i.rec.id }) },
          h('span', { class: 'badge' }, d.emoji),
          h('span', { class: 'grow' }, h('b', {}, i.rec.title), h('small', {}, d.sub)),
          h('span', { class: 'when' }, inDays(i.days)));
      }))));
  }
  render();
  const tick = setInterval(render, 60000); // keeps the now pin moving
  return { update: render, destroy: () => { clearInterval(tick); root.replaceChildren(); } };
}
