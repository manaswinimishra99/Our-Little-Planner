import * as store from './store.js';
import * as sync from './sync.js';
import { h, confirmSheet } from './util.js';
import { monster, icons } from './monster.js';
import { DEFAULT_CLIENT_ID, pickClientId, normTheme } from './config.js';

const TABS = [['home', 'Home'], ['plan', 'Plan'], ['focus', 'Focus'], ['more', 'More']];
const SCREENS = {
  home: () => import('./home.js'),
  plan: () => import('./planner.js'),
  focus: () => import('./pomodoro.js'),
  more: () => import('./more.js')
};

store.init();
const app = document.getElementById('app');
const applyTheme = () => {
  const t = normTheme(store.meta().theme);
  if (store.meta().theme !== t) store.meta({ theme: t });
  document.documentElement.dataset.theme = t;
};
applyTheme();

let shell = null, current = null, route = '', token = 0, enterTimer = 0, promptedNoFile = false;

function chipLabel(status) {
  if (!pickClientId(DEFAULT_CLIENT_ID, store.meta().clientId)) return 'Local only';
  return { idle: 'Synced', syncing: 'Syncing...', 'needs-auth': 'Reconnect', error: 'Reconnect', 'no-file': 'Set up sync', off: 'Local only' }[status] || 'Local only';
}

function askFirstSetup() {
  const c = sync.getSharedCandidate();
  if (c) return confirmSheet('A planner was shared with you', `${c.owner} shared a planner file with you on Google Drive. Use it as your shared planner?`, 'Use it')
    .then(ok => ok ? sync.useSharedFile(c.id) : askFirstSetupNew());
  return askFirstSetupNew();
}

function askFirstSetupNew() {
  return confirmSheet('Are you the first to set this up?',
    'If yes, I will create the shared planner file in your Google Drive and share it with your partner. If your partner already did this, choose Cancel and ask them to share it with you.',
    'Yes').then(ok => ok && sync.syncNow({ create: true }));
}

function chipTap() {
  const s = sync.getStatus();
  if (!pickClientId(DEFAULT_CLIENT_ID, store.meta().clientId)) { location.hash = '#/more'; return; }
  if (s === 'no-file') askFirstSetup();
  else if (s === 'needs-auth' || s === 'error' || s === 'off') sync.connect();
  else if (s === 'idle') sync.syncNow();
}

function buildShell() {
  const chip = h('button', { class: 'chip', onClick: chipTap }, 'Local only');
  const bar = h('header', { class: 'topbar' }, h('span', { class: 'logo', html: monster(30, '') }), h('b', {}, 'Our Planner'), chip);
  const tabs = h('nav', { class: 'tabbar', 'aria-label': 'Main' }, TABS.map(([id, label]) =>
    h('a', { class: 'tab', href: `#/${id}`, 'data-tab': id }, h('span', { html: icons[id] }), label)));
  document.body.append(bar, tabs);
  const paint = (s = sync.getStatus()) => {
    chip.textContent = chipLabel(s);
    if (s === 'no-file' && !promptedNoFile) { promptedNoFile = true; askFirstSetup(); }
  };
  sync.onStatus(s => paint(s));
  store.subscribe(t => { if (t === 'meta') { applyTheme(); paint(); } else current?.update?.(); });
  return { chip, bar, tabs, paint };
}

function placeholder(root, id) {
  root.replaceChildren(h('div', { class: 'screen' }, h('div', { class: 'card center' }, h('div', { html: monster(96, 'bob') }),
    h('h2', {}, TABS.find(t => t[0] === id)[1]), h('p', { class: 'muted' }, 'This part arrives in Step 4'))));
  return { update() {}, destroy: () => root.replaceChildren() };
}

async function show() {
  const full = location.hash.replace('#/', ''), [id, sub] = full.split('/');
  if (!SCREENS[id]) { location.hash = '#/home'; return; }
  if (full === route) return;
  route = full;
  const mine = ++token;
  current?.destroy?.(); current = null;
  shell.tabs.querySelectorAll('.tab').forEach(a => a.dataset.tab === id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  let mod;
  try { mod = await SCREENS[id](); } catch { mod = null; }
  if (mine !== token) return;
  try { current = mod ? mod.mount(app, { sub }) : placeholder(app, id); }
  catch (e) { console.error(e); current = placeholder(app, id); }
  window.scrollTo(0, 0);
  app.classList.add('enter');
  clearTimeout(enterTimer);
  enterTimer = setTimeout(() => app.classList.remove('enter'), 900);
}

function start() {
  shell = buildShell();
  addEventListener('hashchange', show);
  if (!location.hash.startsWith('#/')) location.hash = '#/home'; else show();
  sync.startAuto();
  import('./pomodoro.js').then(m => m.resumeEngine()).catch(() => {}); // picks up a timer left running
  import('./walker.js').then(m => m.startWalker()).catch(() => {});
}

async function boot() {
  if (store.meta().welcomed) return start();
  const w = await import('./welcome.js');
  const ui = w.mount(app, { onDone: () => { ui.destroy(); applyTheme(); start(); } });
}
boot();

if ('serviceWorker' in navigator) {
  // when a new version takes over, reload once so the page never runs half old, half new files
  const hadWorker = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadWorker && !reloaded) { reloaded = true; location.reload(); } });
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
