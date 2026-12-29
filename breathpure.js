// Box breathing, four seconds each: in, hold, out, hold. Pure.
export const PHASES = [
  { id: 'in', label: 'Breathe in', secs: 4 }, { id: 'hold1', label: 'Hold', secs: 4 },
  { id: 'out', label: 'Breathe out', secs: 4 }, { id: 'hold2', label: 'Hold', secs: 4 }];
export const CYCLE = PHASES.reduce((n, p) => n + p.secs, 0);
const SMALL = 0.55;

// scale is where the circle is heading during the phase: full while breathing in and holding, small while breathing out and holding
const SCALE = { in: 1, hold1: 1, out: SMALL, hold2: SMALL };
export function phaseAt(t) {
  const x = Number.isFinite(t) && t > 0 ? t % CYCLE : 0;
  let start = 0;
  for (const p of PHASES) {
    if (x < start + p.secs) return { id: p.id, label: p.label, left: Math.max(1, Math.ceil(start + p.secs - x)), scale: SCALE[p.id] };
    start += p.secs;
  }
  return { id: 'in', label: 'Breathe in', left: 4, scale: 1 };
}

export const roundsDone = t => Number.isFinite(t) && t > 0 ? Math.floor(t / CYCLE) : 0;
