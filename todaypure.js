// What belongs on Home's "Today" card. Pure: takes plain lists, returns plain data.
import { onDate, isDone } from './repeatpure.js';
import { doneOn } from './lifepure.js';

export const TODAY_CAP = 4;

export function todayPlan({ events, tasks, habits, logs }, date, cap = TODAY_CAP) {
  const all = [
    ...onDate(events, date).sort((a, b) => a.start - b.start).map(rec => ({ kind: 'event', id: rec.id, rec })),
    ...onDate(tasks, date).filter(t => !isDone(t, date)).map(rec => ({ kind: 'todo', id: rec.id, rec })),
    ...habits.filter(hb => !doneOn(hb, logs, date)).map(rec => ({ kind: 'habit', id: rec.id, rec }))
  ];
  return { items: all.slice(0, cap), more: Math.max(0, all.length - cap), total: all.length };
}
