import { h, sheet, toast } from './util.js';
import * as store from './store.js';
import { fmt } from './dates.js';
import { goalProgress } from './lifepure.js';
import { celebrate } from './walker.js';
import { me, nameOf, WHO, field, group, chips, focusSoon, confirmDelete } from './uikit.js';

function editGoal(id) {
  const old = id ? store.get('goals', id) : null;
  let who = old?.who || me(), steps = (old?.steps || []).map(s => ({ ...s }));
  const title = h('input', { type: 'text', value: old?.title || '', maxLength: 80, placeholder: 'Save for a trip, learn to swim...' });
  const due = h('input', { type: 'date', value: old?.due || '' });
  const finished = h('input', { type: 'checkbox', checked: !!old?.done });
  const list = h('div', { class: 'stack' });
  const newStep = h('input', { type: 'text', maxLength: 80, placeholder: 'Add a small step', 'aria-label': 'New step' });
  const drawSteps = () => list.replaceChildren(...steps.map((s, i) => h('div', { class: 'row' },
    h('label', { class: 'check grow' }, h('input', { type: 'checkbox', checked: s.done, 'aria-label': s.t, onChange: e => { s.done = e.target.checked; } }), s.t),
    h('button', { type: 'button', class: 'x', 'aria-label': `Remove step ${s.t}`, onClick: () => { steps.splice(i, 1); drawSteps(); } }, '✕'))));
  const addStep = () => { const t = newStep.value.trim(); if (!t) return; steps.push({ t, done: false }); newStep.value = ''; drawSteps(); newStep.focus(); };
  drawSteps();
  sheet(old ? 'Edit goal' : 'New goal', close => {
    if (!old) focusSoon(title);
    return [
      field('Goal', title), field('Target date (optional)', due),
      group('Whose goal?', chips(WHO, who, v => { who = v; })),
      group('Steps', h('div', { class: 'stack' }, list,
        h('div', { class: 'row' }, newStep, h('button', { type: 'button', class: 'btn ghost', onClick: addStep }, 'Add step')))),
      h('label', { class: 'check' }, finished, 'We did it, mark this goal as done'),
      h('div', { class: 'row' },
        old && h('button', { class: 'btn ghost danger', onClick: () => confirmDelete('goal', () => { store.remove('goals', id); close(); }) }, 'Delete'),
        h('button', { class: 'btn primary', onClick: () => {
          const t = title.value.trim();
          if (!t) return toast('Give the goal a name');
          addStep();
          const rec = { ...(id && { id }), title: t, who, due: due.value || '', steps, done: finished.checked };
          const was = old ? goalProgress(old).pct : 0;
          store.upsert('goals', rec);
          if (goalProgress(rec).pct === 100 && was < 100) celebrate();
          close();
        } }, 'Save'))
    ];
  });
}

export function mount(root) {
  function render() {
    const goals = store.list('goals').sort((a, b) => (goalProgress(a).pct === 100) - (goalProgress(b).pct === 100) || a.title.localeCompare(b.title));
    root.replaceChildren(h('div', { class: 'stack' },
      h('div', { class: 'row spread' }, h('h2', {}, 'Goals'), h('button', { class: 'chip add', onClick: () => editGoal() }, '+ New goal')),
      !goals.length && h('div', { class: 'card empty' }, h('h3', {}, 'No goals yet'),
        h('p', { class: 'muted' }, 'Big things you want to do, broken into small steps.'),
        h('button', { class: 'btn primary', onClick: () => editGoal() }, 'Add a goal')),
      goals.map(g => {
        const p = goalProgress(g);
        return h('button', { class: 'card goal', 'aria-label': `Open goal ${g.title}`, onClick: () => editGoal(g.id) },
          h('div', { class: 'row spread' }, h('b', {}, p.pct === 100 ? `🎉 ${g.title}` : g.title), h('span', { class: 'pill' }, nameOf(g.who))),
          h('div', { class: 'bar', role: 'progressbar', 'aria-valuenow': String(p.pct), 'aria-valuemin': '0', 'aria-valuemax': '100' }, h('i', { style: `width:${p.pct}%` })),
          h('small', {}, p.total ? `${p.done} of ${p.total} steps` : 'No steps yet', g.due && ` · by ${fmt(g.due, { day: 'numeric', month: 'long', year: 'numeric' })}`));
      })));
  }
  render();
  const unsub = store.subscribe(() => render());     // refresh itself whenever data changes (yours or from sync)
  return { update() {}, destroy: () => { unsub(); root.replaceChildren(); } };
}
