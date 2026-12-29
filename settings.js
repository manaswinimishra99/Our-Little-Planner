import { h, toast, confirmSheet } from './util.js';
import * as store from './store.js';
import { PARTS, isOn, partPatch } from './partspure.js';
import * as sync from './sync.js';
import { THEMES, PEOPLE, DEFAULT_CLIENT_ID, APP_VERSION, pickClientId } from './config.js';
import { monster } from './monster.js';
import { openCalendarImport } from './calimport.js';

const THEME_NAMES = { cream: 'Cream', blush: 'Blush', night: 'Night', winter: 'Winter' };
const NAMES = { manaswini: 'Manaswini', prajyot: 'Prajyot' };

export function statusLabel() {
  const m = store.meta();
  if (!pickClientId(DEFAULT_CLIENT_ID, m.clientId)) return 'Local only';
  const s = sync.getStatus();
  if (s === 'syncing') return 'Syncing...';
  if (s === 'idle') return 'Synced';
  return m.email || s === 'needs-auth' || s === 'error' || s === 'off' ? 'Reconnect needed' : 'Set up sync';
}

export function mount(root) {
  const editing = () => root.contains(document.activeElement) && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName);
  const unsub = sync.onStatus(() => render());

  function personCard(id) {
    const p = store.data().people[id];
    return h('div', { class: 'card person', 'data-person': id },
      h('div', { class: 'row' }, h('b', {}, NAMES[id])),
      h('label', {}, 'Name', h('input', { type: 'text', value: p.name, maxLength: 40,
        onChange: e => store.setPerson(id, { name: e.target.value.trim() || NAMES[id] }) })),
      h('label', {}, 'Gmail', h('input', { type: 'email', value: p.email, placeholder: 'name@gmail.com', autocomplete: 'off',
        onChange: e => store.setPerson(id, { email: e.target.value.trim() }) })));
  }

  function download() {
    const a = h('a', { href: URL.createObjectURL(new Blob([store.exportBackup()], { type: 'application/json' })),
      download: 'our-planner-backup.json' });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  async function restore(e) {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    try {
      const n = store.importBackup(await f.text());
      toast(n ? `Restored ${n} item${n === 1 ? '' : 's'}` : 'Nothing new to restore');
    } catch { toast('That is not a usable backup'); }
  }
  async function reset() {
    if (!(await confirmSheet('Reset this phone?', 'This clears the planner stored on this phone. Your Google Drive copy is not touched.', 'Reset'))) return;
    store.resetLocal();
    location.reload();
  }

  function syncCard() {
    const m = store.meta(), label = statusLabel(), hasId = !!pickClientId(DEFAULT_CLIENT_ID, m.clientId);
    return h('div', { class: 'card' },
      h('div', { class: 'row spread' }, h('b', {}, 'Sync with Google Drive'), h('span', { class: 'pill' }, label)),
      m.email && h('p', { class: 'muted' }, m.email),
      sync.getError() && label !== 'Synced' && h('p', { class: 'muted' }, sync.getError()),
      !DEFAULT_CLIENT_ID && h('label', {}, 'Google client ID',
        h('input', { type: 'text', value: m.clientId, placeholder: 'xxxx.apps.googleusercontent.com', autocomplete: 'off',
          onChange: e => { store.meta({ clientId: e.target.value.trim() }); render(true); } })),
      hasId && h('div', { class: 'row' },
        label !== 'Synced' && h('button', { class: 'btn primary', onClick: () => sync.connect() }, 'Connect Google'),
        m.email && label === 'Synced' && h('button', { class: 'btn ghost', onClick: () => sync.syncNow() }, 'Sync now'),
        m.email && label === 'Synced' && h('button', { class: 'btn ghost', onClick: () => sync.shareWithPartner().then(() => toast('Shared with your partner'), e => toast(e.message || 'Could not share')) }, 'Share with partner'),
        h('button', { class: 'btn ghost', onClick: openCalendarImport }, 'Import from Google Calendar'),
        m.email && h('button', { class: 'btn ghost', onClick: () => { sync.signOut(); render(true); } }, 'Sign out')));
  }

  function render(force) {
    if (!force && editing()) return;
    const m = store.meta();
    const top = root.querySelector('.screen')?.scrollTop;
    root.replaceChildren(h('div', { class: 'settings' },
      h('div', { class: 'card' }, h('b', {}, 'This phone belongs to'),
        h('div', { class: 'chips' }, PEOPLE.map(id =>
          h('button', { type: 'button', 'aria-pressed': String(m.me === id), onClick: () => { store.meta({ me: id }); render(true); } },
            store.data().people[id].name)))),
      h('div', { class: 'card' }, h('b', {}, 'Theme'),
        h('div', { class: 'chips' }, THEMES.map(t =>
          h('button', { type: 'button', 'aria-pressed': String(m.theme === t),
            onClick: () => { store.meta({ theme: t }); document.documentElement.dataset.theme = t; render(true); } }, THEME_NAMES[t])))),
      h('div', { class: 'card parts' }, h('b', {}, 'Parts you use'),
        h('p', { class: 'muted' }, 'Switch off what you do not need. It disappears from the app on this phone. Nothing is deleted.'),
        h('div', { class: 'rows' }, PARTS.map(([id, emoji, name]) => {
          const on = isOn(m, id);
          return h('div', { class: 'part' }, h('span', { class: 'temoji' }, emoji), h('span', { class: 'grow' }, h('b', {}, name)),
            h('button', { type: 'button', class: 'switch', role: 'switch', 'aria-checked': String(on), 'aria-label': name,
              onClick: () => { store.meta(partPatch(store.meta(), id, !on)); render(true); } }, h('i')));
        }))),
      PEOPLE.map(personCard),
      syncCard(),
      h('div', { class: 'card' }, h('b', {}, 'Your data'),
        h('div', { class: 'row' },
          h('button', { class: 'btn ghost', onClick: download }, 'Download backup (JSON)'),
          h('label', { class: 'btn ghost filebtn' }, 'Restore backup', h('input', { type: 'file', accept: 'application/json,.json', hidden: true, onChange: restore }))),
        h('button', { class: 'btn danger', onClick: reset }, 'Reset this phone')),
      h('p', { class: 'muted center' }, h('span', { html: monster(48, 'bob') }), h('br'), `Our Little Planner v${APP_VERSION}`)));
    if (top) root.querySelector('.screen')?.scrollTo(0, top);
  }
  render(true);
  return { update: () => render(), destroy: () => { unsub(); root.replaceChildren(); } };
}
