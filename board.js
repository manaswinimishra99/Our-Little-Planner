import { h, sheet, toast } from './util.js';
import * as store from './store.js';
import { fitSize, BOARD_LIMITS } from './lifepure.js';
import { me, field, group, chips, focusSoon, confirmDelete } from './uikit.js';

const COLORS = [['#f6d6cf', 'Rose'], ['#f7e6b8', 'Sun'], ['#d5e8d4', 'Sage'], ['#cfe3f1', 'Sky'], ['#e3d7f1', 'Lilac'], ['#f3d9c4', 'Peach']];
const MAX_SIDE = 360, MAX_CHARS = 60000;

// photos are shrunk to a few KB so the shared data file stays light
async function shrink(file) {
  const bmp = await createImageBitmap(file);
  const { w, h: hh } = fitSize(bmp.width, bmp.height, MAX_SIDE);
  const c = document.createElement('canvas');
  c.width = w; c.height = hh;
  c.getContext('2d').drawImage(bmp, 0, 0, w, hh);
  let url = c.toDataURL('image/jpeg', 0.72);
  if (url.length > MAX_CHARS) url = c.toDataURL('image/jpeg', 0.5);
  return url;
}

function addWords() {
  let color = COLORS[0][0];
  const text = h('input', { type: 'text', maxLength: 60, placeholder: 'A little house by the sea', 'aria-label': 'Words' });
  sheet('Add words', close => {
    focusSoon(text);
    return [field('Your words', text),
      group('Colour', chips(COLORS.map(([c, n]) => [c, n]), color, v => { color = v; })),
      h('button', { class: 'btn primary', onClick: () => {
        const t = text.value.trim();
        if (!t) return toast('Write something first');
        if (store.list('board').filter(b => b.kind === 'words').length >= BOARD_LIMITS.words) return toast('That is plenty of words. Remove one first.');
        store.upsert('board', { kind: 'words', text: t, color, who: me(), createdAt: Date.now() });
        close();
      } }, 'Add to board')];
  });
}

function openTile(tile) {
  sheet(tile.kind === 'photo' ? 'Photo' : 'Words', close => [
    tile.kind === 'photo' ? h('img', { class: 'board-full', src: tile.img, alt: tile.caption || 'Vision board photo' }) : h('p', { class: 'board-words-big', style: `background:${tile.color}` }, tile.text),
    h('button', { class: 'btn ghost danger', onClick: () => confirmDelete('board item', () => { store.remove('board', tile.id); close(); }) }, 'Delete')
  ]);
}

export function mount(root) {
  const file = h('input', { type: 'file', accept: 'image/*', hidden: true, 'aria-label': 'Choose a photo', onChange: async e => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    if (store.list('board').filter(b => b.kind === 'photo').length >= BOARD_LIMITS.photos) return toast(`The board holds ${BOARD_LIMITS.photos} photos. Remove one to add another.`);
    try { store.upsert('board', { kind: 'photo', img: await shrink(f), who: me(), createdAt: Date.now() }); }
    catch { toast('Could not read that picture'); }
  } });
  function render() {
    const tiles = store.list('board').sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    root.replaceChildren(h('div', { class: 'stack' },
      h('div', { class: 'row spread' }, h('h2', {}, 'Vision board'),
        h('div', { class: 'row' }, h('button', { class: 'chip add', onClick: () => file.click() }, '+ Photo'), h('button', { class: 'chip add', onClick: addWords }, '+ Words'))),
      file,
      tiles.length ? h('div', { class: 'board' }, tiles.map(t => h('button', { class: `tile ${t.kind}`, 'aria-label': t.kind === 'photo' ? 'Photo' : t.text, onClick: () => openTile(t), style: t.kind === 'words' ? `background:${t.color}` : '' },
        t.kind === 'photo' ? h('img', { src: t.img, alt: '' }) : h('span', {}, t.text)))) :
        h('div', { class: 'card empty' }, h('h3', {}, 'Your board is empty'),
          h('p', { class: 'muted' }, 'Add photos and words for the life you are dreaming of, together.'))));
  }
  render();
  const unsub = store.subscribe(() => render());     // refresh itself whenever data changes (yours or from sync)
  return { update() {}, destroy: () => { unsub(); root.replaceChildren(); } };
}
