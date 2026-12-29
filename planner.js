import { h, confirmSheet } from './util.js';
import * as store from './store.js';
import { today, ymd, parse, addDays, startOfWeek, daysBetween, fmt, fmtTime, toHM, nextOccurrence } from './dates.js';
import { openEventEditor, openAddMenu, openTodoEditor } from './editors.js';
import { celebrate } from './walker.js';
import { onDate, isDone, donePatch, isRepeating } from './repeatpure.js';

const HOUR = 56, FIRST = 360, LAST = 1440; // grid runs 06:00 to 24:00, 56px per hour
const EMOJI = { anniversary: '💕', birthday: '🎂', other: '✨' };
const VIEWS = [['month', 'Month'], ['week', 'Week'], ['day', 'Day']];

// ---------- pure helpers (tested in node) ----------
export function monthGrid(anchor) {
  const first = anchor.slice(0, 8) + '01', start = startOfWeek(first);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

// greedy lanes: events that overlap (even through a chain) share the width of the cluster
export function layoutLanes(events) {
  const sorted = [...events].sort((a, b) => a.start - b.start || b.end - a.end);
  const out = [];
  let cluster = [], laneEnds = [], clusterEnd = -1;
  const close = () => { cluster.forEach(e => e.lanes = laneEnds.length); out.push(...cluster); cluster = []; laneEnds = []; };
  for (const ev of sorted) {
    if (cluster.length && ev.start >= clusterEnd) close();
    let lane = laneEnds.findIndex(end => end <= ev.start);
    if (lane < 0) lane = laneEnds.length;
    laneEnds[lane] = ev.end;
    clusterEnd = Math.max(cluster.length ? clusterEnd : -1, ev.end);
    cluster.push({ ...ev, lane });
  }
  close();
  return out;
}

export function specialsOn(countdowns, date) {
  return countdowns.filter(c => c.yearly ? date >= c.date && nextOccurrence(c.date, true, date) === date : c.date === date);
}

export const snapMinutes = (m, step) => Math.round(m / step) * step;
export const yToMinutes = y => FIRST + y / HOUR * 60;
export const minutesToY = m => (m - FIRST) / 60 * HOUR;

export function shift(view, anchor, dir) {
  if (view === 'day') return addDays(anchor, dir);
  if (view === 'week') return addDays(anchor, 7 * dir);
  const d = parse(anchor), last = new Date(d.getFullYear(), d.getMonth() + dir + 1, 0).getDate();
  return ymd(new Date(d.getFullYear(), d.getMonth() + dir, Math.min(d.getDate(), last)));
}

export function rangeTitle(view, anchor) {
  if (view === 'month') return fmt(anchor, { month: 'long', year: 'numeric' });
  if (view === 'day') return fmt(anchor, { weekday: 'long', day: 'numeric', month: 'long' });
  const a = startOfWeek(anchor), b = addDays(a, 6);
  if (a.slice(0, 7) === b.slice(0, 7)) return `${fmt(a, { day: 'numeric' })} – ${fmt(b, { day: 'numeric', month: 'long' })}`;
  return `${fmt(a, { day: 'numeric', month: 'short' })} – ${fmt(b, { day: 'numeric', month: 'short' })}`;
}

// true when the view already shows today, so the Today button has nothing to do
export function isCurrent(view, anchor, t = today()) {
  if (view === 'day') return anchor === t;
  if (view === 'week') return startOfWeek(anchor) === startOfWeek(t);
  return anchor.slice(0, 7) === t.slice(0, 7);
}

// ---------- screen ----------
let view = 'month', anchor = today(); // kept while you visit other tabs
const myOwner = () => store.meta().me || 'both';
const eventsOn = date => onDate(store.list('events'), date);

// lets Home open the Plan tab on a chosen day
export function showDay(date) { view = 'day'; anchor = date; }

export function mount(root) {
  let drag = null, deferred = false, skipClick = false, needScroll = true, nowTimer = 0;
  let body, todoList, todoInput;

  const setView = v => { view = v; needScroll = true; render(); };
  const go = (v, date) => { anchor = date; view = v; needScroll = true; render(); };

  function monthView() {
    const t = today(), cells = monthGrid(anchor), cds = store.list('countdowns');
    return h('div', { class: 'month-wrap' },
      h('div', { class: 'month dow' }, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(n => h('small', {}, n))),
      h('div', { class: 'month' }, cells.map(date => {
        const evs = eventsOn(date).sort((a, b) => a.start - b.start), specials = specialsOn(cds, date);
        return h('button', { type: 'button', class: 'cell' + (date.slice(0, 7) !== anchor.slice(0, 7) ? ' off' : '') + (date === t ? ' today' : ''),
          'data-date': date, 'aria-label': `${fmt(date, { weekday: 'long', day: 'numeric', month: 'long' })}, ${evs.length} events`,
          onClick: () => go('day', date) },
          h('span', { class: 'num' }, String(Number(date.slice(8))), specials.map(s => h('i', { class: 'bdg', title: s.title }, EMOJI[s.kind] || '✨'))),
          evs.slice(0, 2).map(e => h('span', { class: 'ev-chip', 'data-who': e.who }, e.title)),
          evs.length > 2 && h('span', { class: 'more' }, `+${evs.length - 2} more`));
      })));
  }

  function timeGrid(days) {
    const t = today(), cds = store.list('countdowns');
    const specials = days.map(d => specialsOn(cds, d));
    const hours = h('div', { class: 'hours' }, Array.from({ length: (LAST - FIRST) / 60 }, (_, i) => h('span', {}, fmtTime((i + 6) * 60).replace(':00', ''))));
    const cols = days.map(date => {
      const col = h('div', { class: 'col', 'data-date': date, onClick: e => tapSlot(e, col, date) });
      layoutLanes(eventsOn(date)).forEach(e => col.append(eventNode(e)));
      if (date === t) col.append(h('div', { class: 'now', style: `top:${minutesToY(nowMinutes())}px` }));
      return col;
    });
    return h('div', { class: 'tg', style: `--days:${days.length}` },
      h('div', { class: 'tg-top' },
        h('div', { class: 'tg-head' }, h('span'), days.map(d => h('button', { type: 'button', class: 'dayhead' + (d === t ? ' today' : ''), onClick: () => go('day', d) },
          fmt(d, { weekday: 'short' }), ' ', fmt(d, { day: 'numeric' })))),
        specials.some(s => s.length) && h('div', { class: 'tg-head allday' }, h('span', {}, '☀'),
          specials.map(list => h('div', {}, list.map(s => h('span', { class: 'sp' }, `${EMOJI[s.kind] || '✨'} ${s.title}`)))))),
      h('div', { class: 'tg-body' }, hours, cols));
  }

  const nowMinutes = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };

  function eventNode(e) {
    const top = Math.max(0, minutesToY(Math.max(e.start, FIRST)));
    const height = Math.max(22, minutesToY(Math.min(Math.max(e.end, FIRST + 15), LAST)) - top);
    const lanes = e.lanes || 1, lane = e.lane || 0;
    return h('div', { class: 'ev', role: 'button', tabindex: 0, 'data-id': e.id, 'data-who': e.who, 'aria-label': e.title,
      style: `top:${top}px;height:${height}px;left:calc(${lane} / ${lanes} * 100%);width:calc(100% / ${lanes} - 2px)`,
      onKeydown: ev => ev.key === 'Enter' && openEventEditor({ id: e.id }) },
      h('b', {}, e.title), h('small', {}, `${fmtTime(e.start)} – ${fmtTime(e.end)}`), h('div', { class: 'grip' }));
  }

  function tapSlot(e, col, date) {
    if (skipClick || e.target.closest('.ev')) return;
    const y = e.clientY - col.getBoundingClientRect().top;
    const start = Math.min(Math.max(Math.floor(yToMinutes(y) / 30) * 30, FIRST), LAST - 60);
    openEventEditor({ date, start, end: start + 60 });
  }

  // ----- drag and resize (pointer events) -----
  function arm() {
    if (!drag || drag.armed) return;
    drag.armed = true;
    drag.el.classList.add('drag');
    try { drag.el.setPointerCapture(drag.pid); } catch {}
    try { navigator.vibrate?.(10); } catch {}
  }
  const blockScroll = e => { if (drag?.armed && e.cancelable) e.preventDefault(); };
  function cleanup() {
    if (!drag) return;
    clearTimeout(drag.timer);
    document.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerup', onUp);
    document.removeEventListener('pointercancel', onUp);
    document.removeEventListener('touchmove', blockScroll);
    drag.el.classList.remove('drag');
    try { drag.el.releasePointerCapture(drag.pid); } catch {}
  }
  function onDown(e) {
    const el = e.target.closest?.('.ev');
    if (!el || drag || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const rec = store.get('events', el.dataset.id);
    if (!rec) return;
    const grip = !!e.target.closest('.grip');
    drag = { el, rec, grip, pid: e.pointerId, touch: e.pointerType !== 'mouse', x0: e.clientX, y0: e.clientY, armed: false, pending: null,
      cols: [...root.querySelectorAll('.col')], timer: 0 };
    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
    document.addEventListener('pointercancel', onUp);
    document.addEventListener('touchmove', blockScroll, { passive: false });
    if (grip) arm();
    else if (drag.touch) drag.timer = setTimeout(arm, 380); // a long press, so scrolling still works
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.pid) return;
    const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0, dist = Math.hypot(dx, dy);
    if (!drag.armed) {
      if (!drag.touch && dist >= 6) arm();
      else if (drag.touch && dist > 8) { cleanup(); drag = null; return; } // the finger is scrolling
      else return;
    }
    e.preventDefault?.();
    const { rec, el } = drag;
    if (drag.grip) {
      const end = Math.min(LAST, Math.max(rec.start + 15, snapMinutes(rec.end + dy / HOUR * 60, 15)));
      el.style.height = Math.max(22, minutesToY(end) - minutesToY(rec.start)) + 'px';
      drag.pending = { end };
    } else {
      const dur = rec.end - rec.start;
      const start = Math.min(LAST - dur, Math.max(Math.min(FIRST, rec.start), snapMinutes(rec.start + dy / HOUR * 60, 15)));
      const col = drag.cols.find(c => { const r = c.getBoundingClientRect(); return e.clientX >= r.left && e.clientX < r.right; }) ?? (drag.cols.length === 1 ? drag.cols[0] : null);
      if (col && col !== el.parentNode) { col.append(el); el.style.left = '0'; el.style.width = 'calc(100% - 2px)'; }
      el.style.top = Math.max(0, minutesToY(start)) + 'px';
      el.querySelector('small').textContent = `${fmtTime(start)} – ${fmtTime(start + dur)}`;
      drag.pending = { start, end: start + dur, date: el.parentNode.dataset.date };
    }
  }
  function onUp() {
    if (!drag) return;
    const d = drag;
    cleanup();
    drag = null;
    if (d.armed) {
      skipClick = true; setTimeout(() => { skipClick = false; });
      const p = d.pending;
      if (p && isRepeating(d.rec)) delete p.date;          // a repeating event only changes time, so the whole series keeps its days
      if (p && Object.entries(p).some(([k, v]) => d.rec[k] !== v)) store.upsert('events', { ...d.rec, ...p });
      else { render(); openEventEditor({ id: d.rec.id }); } // nothing moved: it was a tap that rested a little long
    } else {
      skipClick = true; setTimeout(() => { skipClick = false; });
      openEventEditor({ id: d.rec.id });
    }
    if (deferred) { deferred = false; render(); }
  }

  // ----- to-dos for the chosen day -----
  function renderTodos() {
    const tasks = onDate(store.list('tasks'), anchor).sort((a, b) => isDone(a, anchor) - isDone(b, anchor));
    const drop = t => { store.remove('tasks', t.id); renderTodos(); };
    todoList.replaceChildren(...(tasks.length ? tasks.map(t => h('div', { class: 'todo' },
      h('input', { type: 'checkbox', checked: isDone(t, anchor), 'aria-label': t.title,
        onChange: e => { store.upsert('tasks', { ...t, ...donePatch(t, anchor, e.target.checked) }); renderTodos(); if (e.target.checked) celebrate(); } }),
      h('button', { type: 'button', class: 'todo-title', 'aria-label': `Edit ${t.title}`, onClick: () => openTodoEditor({ id: t.id }) },
        t.title, isRepeating(t) && h('small', { class: 'rep-tag' }, '🔁')),
      h('i', { class: 'dot', 'data-who': t.who }),
      h('button', { type: 'button', class: 'x', 'aria-label': `Delete ${t.title}`,
        onClick: () => isRepeating(t) ? confirmSheet('Delete this repeating to-do?', 'It will disappear on every day, for both of you.', 'Delete').then(ok => ok && drop(t)) : drop(t) }, '✕')))
      : [h('p', { class: 'muted' }, 'Nothing to do yet. Add something small.')]));
  }
  function todoCard() {
    todoList = h('div', { class: 'todolist' });
    const add = () => {
      const title = todoInput.value.trim();
      if (!title) return;
      todoInput.value = ''; // clear first, the upsert may redraw
      store.upsert('tasks', { title, date: anchor, done: false, who: myOwner() });
      renderTodos();
      todoInput.focus();
    };
    todoInput = h('input', { type: 'text', 'aria-label': 'New to-do', placeholder: 'Add a to-do for this day', maxLength: 100, enterKeyHint: 'done',
      onKeydown: e => e.key === 'Enter' && (e.preventDefault(), add()) });
    renderTodos();
    return h('div', { class: 'card todos' }, h('h3', {}, 'To-dos'), todoList,
      h('div', { class: 'row' }, h('div', { class: 'grow' }, todoInput), h('button', { type: 'button', class: 'btn primary add', onClick: add }, 'Add to-do')));
  }

  // ----- drawing -----
  function renderBody() {
    const oldTg = body.querySelector('.tg'), keep = oldTg ? oldTg.scrollTop : null;
    const days = view === 'week' ? Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(anchor), i)) : [anchor];
    body.replaceChildren(view === 'month' ? monthView() : timeGrid(days));
    const tg = body.querySelector('.tg');
    if (tg) {
      if (needScroll || keep == null) {
        const n = anchor === today() || (view === 'week' && days.includes(today())) ? nowMinutes() - 90 : 480;
        tg.scrollTop = Math.max(0, minutesToY(Math.max(FIRST, n)));
        needScroll = false;
      } else tg.scrollTop = keep;
    }
  }

  function render() {
    const y = scrollY;
    const bar = h('header', { class: 'planbar' },
      h('div', { class: 'row' },
        h('button', { type: 'button', class: 'chip', 'aria-label': 'Previous', onClick: () => { anchor = shift(view, anchor, -1); needScroll = true; render(); } }, '‹'),
        h('h2', { class: 'plan-title grow' }, rangeTitle(view, anchor)),
        h('button', { type: 'button', class: 'chip', 'aria-label': 'Next', onClick: () => { anchor = shift(view, anchor, 1); needScroll = true; render(); } }, '›')),
      h('div', { class: 'row spread' },
        h('button', { type: 'button', class: 'chip', disabled: isCurrent(view, anchor), onClick: () => { anchor = today(); needScroll = true; render(); } }, 'Today'),
        h('div', { class: 'seg' }, VIEWS.map(([id, label]) => h('button', { type: 'button', 'aria-pressed': String(view === id), onClick: () => setView(id) }, label)))));
    body = h('div', { class: 'planbody' });
    const screen = h('div', { class: 'screen plan' }, bar, body);
    renderBody();
    if (view === 'day') screen.append(todoCard()); else { todoInput = null; todoList = null; }
    screen.append(h('button', { type: 'button', class: 'fab', 'aria-label': 'Add', onClick: () => openAddMenu({ date: anchor }) }, '+'));
    root.replaceChildren(screen);
    if (y) scrollTo(0, y);
  }

  function update() {
    if (drag?.armed) { deferred = true; return; } // never redraw under a finger
    if (view === 'day' && todoInput?.isConnected && document.activeElement === todoInput) { renderBody(); renderTodos(); return; }
    render();
  }

  root.addEventListener('pointerdown', onDown);
  nowTimer = setInterval(() => {
    const line = root.querySelector('.now');
    if (line) line.style.top = minutesToY(nowMinutes()) + 'px';
  }, 60000);
  render();
  return {
    update,
    destroy() { cleanup(); drag = null; clearInterval(nowTimer); root.removeEventListener('pointerdown', onDown); root.replaceChildren(); }
  };
}
