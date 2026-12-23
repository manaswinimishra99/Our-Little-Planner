import { h, sheet, toast } from './util.js';
import * as store from './store.js';
import { itemsOf, tickedIds, summary } from './listpure.js';
import { field, focusSoon, confirmDelete } from './uikit.js';
import { celebrate } from './walker.js';

let openId = '';                                    // the list you were looking at, kept while you move around the app

function editList(id, after) {
  const old = id ? store.get('lists', id) : null;
  const title = h('input', { type: 'text', value: old?.title || '', maxLength: 60, placeholder: 'Groceries, packing, movies...' });
  sheet(old ? 'Rename list' : 'New list', close => {
    if (!old) focusSoon(title);
    return [
      field('Name', title),
      h('div', { class: 'row' },
        old && h('button', { class: 'btn ghost danger', onClick: () => confirmDelete('list', () => {
          store.list('listItems').filter(i => i.listId === id).forEach(i => store.remove('listItems', i.id));
          store.remove('lists', id); openId = ''; close(); after?.(); }) }, 'Delete'),
        h('button', { class: 'btn primary', onClick: () => {
          const t = title.value.trim();
          if (!t) return toast('Give it a name');
          const rec = store.upsert('lists', { ...(id && { id }), title: t });
          if (!id) openId = rec.id;
          close(); after?.();
        } }, 'Save'))
    ];
  });
}

export function mount(root) {
  let input = null;

  function renderIndex() {
    const lists = store.list('lists').sort((a, b) => a.title.localeCompare(b.title)), items = store.list('listItems');
    root.replaceChildren(h('div', { class: 'stack lists' },
      h('div', { class: 'row spread' }, h('h2', {}, '🛒 Shared lists'), h('button', { class: 'chip add', onClick: () => editList(null, render) }, '+ New list')),
      !lists.length && h('div', { class: 'card empty' }, h('h3', {}, 'No lists yet'),
        h('p', { class: 'muted' }, 'Groceries, packing, things to watch. Both of you can add and tick.'),
        h('button', { class: 'btn primary', onClick: () => editList(null, render) }, 'Start a list')),
      lists.length > 0 && h('div', { class: 'card rows' }, lists.map(l =>
        h('button', { class: 'rowbtn', onClick: () => { openId = l.id; render(); } },
          h('span', { class: 'grow' }, h('b', {}, l.title)),
          h('span', { class: 'when' }, summary(items.filter(i => i.listId === l.id))))))));
    input = null;
  }

  function renderList(list) {
    const items = itemsOf(store.list('listItems'), list.id), ticked = tickedIds(items, list.id);
    const add = () => {
      const text = input.value.trim();
      if (!text) return;
      input.value = '';                             // clear first, the upsert redraws
      store.upsert('listItems', { listId: list.id, text, done: false, added: Date.now() });
      render(); input?.focus();
    };
    const keep = input?.value || '';
    input = h('input', { type: 'text', 'aria-label': 'New item', placeholder: 'Add an item', maxLength: 100, enterKeyHint: 'done', value: keep,
      onKeydown: e => e.key === 'Enter' && (e.preventDefault(), add()) });
    root.replaceChildren(h('div', { class: 'stack lists' },
      h('div', { class: 'row spread' },
        h('button', { class: 'back linkbtn', onClick: () => { openId = ''; render(); } }, '← Lists'),
        h('button', { class: 'chip', 'aria-label': 'Rename or delete list', onClick: () => editList(list.id, render) }, '✎')),
      h('h2', {}, list.title),
      h('div', { class: 'card' },
        h('div', { class: 'row' }, h('div', { class: 'grow' }, input), h('button', { class: 'btn primary add', onClick: add }, 'Add')),
        items.length ? h('div', { class: 'todolist' }, items.map(i => h('div', { class: 'todo' },
          h('input', { type: 'checkbox', checked: !!i.done, 'aria-label': i.text,
            onChange: e => { store.upsert('listItems', { ...i, done: e.target.checked }); if (e.target.checked) celebrate(); render(); } }),
          h('span', {}, i.text),
          h('button', { type: 'button', class: 'x', 'aria-label': `Delete ${i.text}`, onClick: () => { store.remove('listItems', i.id); render(); } }, '✕'))))
          : h('p', { class: 'muted' }, 'Nothing here yet. Add the first item.'),
        ticked.length > 0 && h('button', { class: 'btn ghost', onClick: () => { ticked.forEach(id => store.remove('listItems', id)); render(); } }, `Clear ticked (${ticked.length})`))));
  }

  // your own taps always redraw; a change arriving from the other phone waits while you are typing an item
  function render(fromSync) {
    if (fromSync === true && input?.isConnected && document.activeElement === input) return;
    const list = openId && store.get('lists', openId);
    if (list) renderList(list); else { openId = ''; renderIndex(); }
  }
  render();
  const unsub = store.subscribe(type => render(type === 'remote'));
  return { update() {}, destroy: () => { unsub(); root.replaceChildren(); } };
}
