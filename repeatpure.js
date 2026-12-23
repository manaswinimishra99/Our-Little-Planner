// Repeating to-dos and events. Pure: nothing here touches the page or the store.
// A repeating record is stored once; its days are worked out, never copied.
import { parse } from './dates.js';

export const REPEATS = [['never', 'Never'], ['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly']];
const KNOWN = new Set(['daily', 'weekly', 'monthly']);
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const isRepeating = rec => typeof rec.repeat === 'string' && KNOWN.has(rec.repeat);
export const weekdays = rec => rec.repDays?.length ? [...rec.repDays].sort((a, b) => a - b) : [parse(rec.date).getDay()];

export function occursOn(rec, date) {
  if (!isRepeating(rec)) return rec.date === date;
  if (date < rec.date) return false;
  if (rec.repeat === 'daily') return true;
  if (rec.repeat === 'weekly') return weekdays(rec).includes(parse(date).getDay());
  const want = Number(rec.date.slice(8)), d = parse(date);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  return d.getDate() === Math.min(want, last);
}

export const onDate = (list, date) => list.filter(r => occursOn(r, date));

export const isDone = (task, date) => isRepeating(task) ? !!task.doneDates?.includes(date) : !!task.done;

// the fields to save when a to-do is ticked or unticked on one day
export function donePatch(task, date, on) {
  if (!isRepeating(task)) return { done: on };
  const rest = (task.doneDates || []).filter(d => d !== date);
  return { doneDates: (on ? [...rest, date] : rest).sort() };
}

export function repeatLabel(rec) {
  if (!isRepeating(rec)) return '';
  const tail = ' · never ends';
  if (rec.repeat === 'daily') return 'Repeats every day' + tail;
  if (rec.repeat === 'weekly') return 'Repeats every ' + weekdays(rec).map(i => DAY_NAMES[i]).join(', ') + tail;
  const n = Number(rec.date.slice(8)), t = n % 100;
  const nth = n + (t > 10 && t < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  return `Repeats on the ${nth} of each month` + tail;
}

