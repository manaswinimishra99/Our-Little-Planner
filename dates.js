const pad = n => String(n).padStart(2, '0');
export const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const today = () => ymd(new Date());
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
export const addMonths = (s, n) => { const d = parse(s); return ymd(new Date(d.getFullYear(), d.getMonth() + n, 1)); };
export const startOfWeek = s => addDays(s, -((parse(s).getDay() + 6) % 7)); // Monday
const utc = s => { const d = parse(s); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); };
export const daysBetween = (a, b) => Math.round((utc(b) - utc(a)) / 864e5);
export const dayOfYear = (s = today()) => daysBetween(s.slice(0, 4) + '-01-01', s) + 1;
export const fmt = (s, opts) => parse(s).toLocaleDateString('en-IN', opts);
export const toHM = m => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
export const fromHM = s => { const [a, b] = s.split(':').map(Number); return a * 60 + b; };
export const fmtTime = m => `${Math.floor(m / 60) % 12 || 12}:${pad(m % 60)} ${m % 1440 < 720 ? 'am' : 'pm'}`;

export function nextOccurrence(date, yearly, from = today()) {
  if (!yearly) return date;
  const [, m, d] = date.split('-').map(Number);
  const inYear = y => ymd(new Date(y, m - 1, Math.min(d, new Date(y, m, 0).getDate())));
  const y = Number(from.slice(0, 4));
  return inYear(y) >= from ? inYear(y) : inYear(y + 1);
}

export function ordinal(n) {
  const t = n % 100;
  return n + (t > 10 && t < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
}

export function greeting(h = new Date().getHours()) {
  return h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : h < 21 ? 'Good evening' : 'Good night';
}
