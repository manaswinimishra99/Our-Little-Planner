import { h } from './util.js';
import { phaseAt, roundsDone } from './breathpure.js';

// A full-screen breathing pause: a soft circle, the words, and a Done button. Runs until Done.
export function openCalm() {
  const label = h('div', { class: 'calm-word', 'aria-live': 'polite' }, 'Get comfortable');
  const count = h('div', { class: 'calm-count' }, '');
  const rounds = h('p', { class: 'calm-rounds muted' }, '');
  const circle = h('div', { class: 'calm-circle' });
  let timer = 0, last = '';
  const key = e => e.key === 'Escape' && close();
  const close = () => {
    clearInterval(timer);
    removeEventListener('keydown', key);
    wrap.classList.add('out');
    setTimeout(() => wrap.remove(), 220);
  };
  const wrap = h('div', { class: 'calm', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Calm corner' },
    h('div', { class: 'calm-stage' }, circle, h('div', { class: 'calm-text' }, label, count)),
    rounds,
    h('button', { type: 'button', class: 'btn primary calm-done', onClick: close }, 'Done'));
  addEventListener('keydown', key);
  document.body.append(wrap);
  const t0 = performance.now();
  const tick = () => {
    const t = (performance.now() - t0) / 1000, p = phaseAt(t);
    label.textContent = p.label;
    count.textContent = String(p.left);
    const n = roundsDone(t);
    rounds.textContent = n ? `${n} round${n === 1 ? '' : 's'}` : 'Breathe with the circle. Tap Done when you are ready.';
    if (p.id !== last) { // move once per phase; the browser eases it over the phase
      last = p.id;
      circle.style.transitionDuration = /hold/.test(p.id) ? '0s' : '4s';
      circle.style.transform = `scale(${p.scale})`;
    }
  };
  circle.style.transform = 'scale(0.55)';
  requestAnimationFrame(() => requestAnimationFrame(tick)); // start small, then let the first breath in grow
  timer = setInterval(tick, 200);
  return close;
}
