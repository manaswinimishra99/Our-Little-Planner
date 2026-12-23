// Pure helpers for the Google Calendar import (no network, no page), so they can be tested on their own.
import { addDays } from './dates.js';

const BIRTHDAYS_ID = '#contacts@group.v.calendar.google.com';
const norm = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');

export const isBirthdayCalendar = cal => String(cal.id || '').endsWith(BIRTHDAYS_ID) || norm(cal.summary) === 'birthdays';

export function windowFor(from) {
  return { timeMin: `${from}T00:00:00Z`, timeMax: `${addDays(from, 366)}T00:00:00Z` };
}

export function toSpecial(ev, fromBirthdays) {
  const title = String(ev.summary || '').trim();
  const date = ev.start?.date || ev.start?.dateTime?.slice(0, 10);
  if (ev.status === 'cancelled' || !title || !date) return null;
  const gid = ev.recurringEventId || ev.id;
  const bp = ev.birthdayProperties?.type;
  const card = fromBirthdays || ev.eventType === 'birthday';
  let kind = 'other';
  if (card) kind = bp === 'anniversary' ? 'anniversary' : bp === 'custom' || bp === 'other' ? 'other' : 'birthday';
  else if (/birthday|b'day|bday/i.test(title)) kind = 'birthday';
  else if (/anniversary/i.test(title)) kind = 'anniversary';
  const yearly = card ? true : !!ev.recurringEventId && kind !== 'other';
  return { gid, title, date, kind, yearly };
}

// one row per event: earliest instance wins, and the same thing found in two calendars is shown once
export function collapse(items) {
  const seenId = new Set(), seenKey = new Set(), out = [];
  for (const it of [...items].sort((a, b) => a.date.localeCompare(b.date) || norm(a.title).localeCompare(norm(b.title)) || a.gid.localeCompare(b.gid))) {
    const key = norm(it.title) + '|' + it.date;
    if (seenId.has(it.gid) || seenKey.has(key)) continue;
    seenId.add(it.gid); seenKey.add(key); out.push(it);
  }
  return out;
}

export function markDuplicates(items, have) {
  return items.map(it => ({ ...it, dup: have.some(c => c.gcalId === it.gid ||
    (norm(c.title) === norm(it.title) && (c.date === it.date || ((c.yearly || it.yearly) && c.date.slice(5) === it.date.slice(5))))) }));
}
