// "Import from Google Calendar": read-only, you review a tick-list, and only ticked items are added as special dates.
import * as store from './store.js';
import * as sync from './sync.js';
import { h, sheet, toast } from './util.js';
import { today, fmt } from './dates.js';
import { isBirthdayCalendar, toSpecial, collapse, markDuplicates, windowFor } from './calpure.js';

const SCOPE = 'https://www.googleapis.com/auth/calendar.readonly';
const BASE = 'https://www.googleapis.com/calendar/v3';
const EMOJI = { birthday: '🎂', anniversary: '💕', other: '✨' };

async function get(token, url) {
  const res = await fetch(url, { cache: 'no-store', headers: { Authorization: `Bearer ${token}` } });
  if (res.ok) return res.json();
  let reason = '';
  try { const j = await res.json(); reason = j.error?.errors?.[0]?.reason || j.error?.status || ''; } catch {}
  throw Object.assign(new Error(`Google returned error ${res.status}`), { status: res.status, reason });
}

function explain(e) {
  if (e.status === 403 && /accessNotConfigured|SERVICE_DISABLED/i.test(e.reason || ''))
    return 'The Google Calendar API is not switched on yet. Turn it on in your Google Cloud project (GOOGLE_SETUP.md shows where), then try again.';
  if (e.status === 403) return 'Google did not allow calendar access. Close this, tap Import again and allow the Calendar permission.';
  if (e.status === 401) return 'Google signed you out. Close this and try again.';
  return e.message || 'Something went wrong. Please try again.';
}

async function calendarEvents(token, cal, win) {
  const out = [];
  let pageToken = '';
  for (let i = 0; i < 6; i++) {                       // up to 1500 events per calendar is plenty
    const q = new URLSearchParams({ singleEvents: 'true', maxResults: '250', timeMin: win.timeMin, timeMax: win.timeMax, ...(pageToken && { pageToken }) });
    const page = await get(token, `${BASE}/calendars/${encodeURIComponent(cal.id)}/events?${q}`);
    out.push(...(page.items || []));
    if (!(pageToken = page.nextPageToken)) break;
  }
  return out;
}

export function openCalendarImport() {
  let closed = false;
  const body = h('div', { class: 'stack' });
  const close = sheet('Import from Google Calendar', () => body, () => { closed = true; });
  const show = (...kids) => { if (!closed) body.replaceChildren(...kids); };
  const stop = text => show(h('p', {}, text), h('div', { class: 'row' }, h('button', { class: 'btn primary', onClick: close }, 'Close')));

  async function start() {
    show(h('p', { class: 'muted' }, 'Connecting to Google...'));
    try {
      const token = await sync.requestScopeToken(SCOPE);
      const { items } = await get(token, `${BASE}/users/me/calendarList?minAccessRole=reader&maxResults=250`);
      pickCalendars(token, (items || []).filter(c => c.accessRole !== 'freeBusyReader')
        .sort((a, b) => isBirthdayCalendar(b) - isBirthdayCalendar(a) || !!b.primary - !!a.primary));
    } catch (e) { stop(explain(e)); }
  }

  function pickCalendars(token, cals) {
    if (!cals.length) return stop('No calendars were found in this Google account.');
    const boxes = cals.map(c => h('input', { type: 'checkbox', 'aria-label': c.summary || c.id, checked: isBirthdayCalendar(c) }));
    show(h('p', {}, 'Which calendars should I look through? I only read the next 12 months, and nothing is added until you say so.'),
      h('div', { class: 'stack' }, cals.map((c, i) => h('label', { class: 'check' }, boxes[i], c.summary || c.id))),
      h('div', { class: 'row' }, h('button', { class: 'btn primary', onClick: async () => {
        const chosen = cals.filter((_, i) => boxes[i].checked);
        if (!chosen.length) return toast('Tick at least one calendar');
        show(h('p', { class: 'muted' }, 'Reading your calendars...'));
        try {
          const win = windowFor(today());
          const found = [];
          for (const cal of chosen)
            for (const ev of await calendarEvents(token, cal, win)) { const s = toSpecial(ev, isBirthdayCalendar(cal)); if (s) found.push(s); }
          review(markDuplicates(collapse(found), store.list('countdowns')), () => pickCalendars(token, cals));
        } catch (e) { stop(explain(e)); }
      } }, 'Next')));
  }

  function review(rows, back) {
    const fresh = rows.filter(r => !r.dup);
    if (!fresh.length) return show(
      h('p', {}, rows.length ? 'Nothing new in the next year. Everything I found is already in your special dates.' : 'Nothing found in the next year for those calendars.'),
      h('div', { class: 'row' }, h('button', { class: 'btn ghost', onClick: back }, 'Back'), h('button', { class: 'btn primary', onClick: close }, 'Close')));
    const boxes = rows.map(r => h('input', { type: 'checkbox', 'aria-label': r.title, checked: !r.dup, disabled: r.dup, onChange: count }));
    const add = h('button', { class: 'btn primary', onClick: () => {
      const picked = rows.filter((_, i) => boxes[i].checked && !rows[i].dup);
      for (const r of picked) store.upsert('countdowns', { title: r.title, date: r.date, kind: r.kind, yearly: r.yearly, gcalId: r.gid });
      toast(`Added ${picked.length} special date${picked.length === 1 ? '' : 's'}`);
      close();
    } });
    function count() {
      const n = rows.filter((r, i) => boxes[i].checked && !r.dup).length;
      add.textContent = `Add ${n} special date${n === 1 ? '' : 's'}`;
      add.disabled = n === 0;
    }
    show(h('h3', {}, 'Choose what to add'),
      h('div', { class: 'stack' }, rows.map((r, i) => h('label', { class: 'check' }, boxes[i],
        h('span', { class: 'grow' }, `${EMOJI[r.kind] || '✨'} ${r.title}`, h('br'),
          h('small', {}, r.dup ? 'Already added' : fmt(r.date, { day: 'numeric', month: 'long', year: r.yearly ? undefined : 'numeric' }) + (r.yearly ? ' · every year' : ''))))) ),
      h('div', { class: 'row' }, h('button', { class: 'btn ghost', onClick: back }, 'Back'), add));
    count();
  }

  start();
  return close;
}
