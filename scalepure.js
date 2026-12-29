// The ruled scale on Home: today's timed events in order, with a "now" pin between past and coming. Pure.
export const DEFAULT_LEN = 60; // an event with no end counts as one hour

export function scaleRows(events, nowMin) {
  const timed = events.filter(e => Number.isFinite(e.start)).sort((a, b) => a.start - b.start);
  if (!timed.length) return [];
  const state = e => {
    const end = Number.isFinite(e.end) && e.end > e.start ? e.end : e.start + DEFAULT_LEN;
    return nowMin >= end ? 'past' : nowMin >= e.start ? 'live' : 'next';
  };
  const rows = timed.map(rec => ({ kind: 'event', rec, state: state(rec) }));
  const at = rows.findIndex(r => r.state === 'next');
  rows.splice(at === -1 ? rows.length : at, 0, { kind: 'now', min: nowMin });
  return rows;
}
