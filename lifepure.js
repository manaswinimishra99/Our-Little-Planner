// Pure helpers for the Life planner and gratitude notes (no page, no storage), so they can be tested on their own.
import { addDays, startOfWeek } from './dates.js';

export const PEOPLE_IDS = ['manaswini', 'prajyot'];
export const owners = habit => habit.who === 'both' ? PEOPLE_IDS : [habit.who];
export const logId = (habitId, date, who) => `${habitId}|${date}|${who}`;

// one record per habit, day and person, so two phones ticking at once never clash
export function doneOn(habit, logs, date) {
  const ticked = new Set(logs.filter(l => l.done && !l.deleted).map(l => l.id));
  return owners(habit).every(w => ticked.has(logId(habit.id, date, w)));
}

export function streak(habit, logs, from) {
  let day = doneOn(habit, logs, from) ? from : addDays(from, -1);   // today still open: the streak is alive
  let n = 0;
  while (doneOn(habit, logs, day)) { n++; day = addDays(day, -1); }
  return n;
}

export const weekDots = (habit, logs, from) =>
  Array.from({ length: 7 }, (_, i) => addDays(from, i - 6)).map(date => ({ date, done: doneOn(habit, logs, date) }));

export function goalProgress(goal) {
  const steps = goal.steps || [], done = steps.filter(s => s.done).length, total = steps.length;
  const pct = goal.done ? 100 : total ? Math.round(done / total * 100) : 0;
  return { done, total, pct };
}

export function moodAverage(entries) {
  const m = entries.map(e => e.mood).filter(n => n > 0);
  return m.length ? Math.round(m.reduce((a, b) => a + b, 0) / m.length * 10) / 10 : 0;
}

// the Saturday of the Monday-to-Sunday week
export const weekendOf = date => addDays(startOfWeek(date), 5);

// a future date you chose is kept; otherwise the next 31 December that is still ahead
export function effectiveReveal(pref, from) {
  if (pref && pref > from) return pref;
  const y = Number(from.slice(0, 4)), thisYear = `${y}-12-31`;
  return thisYear > from ? thisYear : `${y + 1}-12-31`;
}

// shrink a picture to fit inside max x max, never enlarging it
export function fitSize(w, h, max) {
  const k = Math.min(1, max / Math.max(w, h));
  return { w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)) };
}
export const BOARD_LIMITS = { photos: 12, words: 20 };
