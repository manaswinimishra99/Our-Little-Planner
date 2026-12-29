export const APP_VERSION = '1.0.27'; // bump together with CACHE in sw.js
// The Google client ID is public (it is not the client secret), so it is built in: nobody has to type it.
export const DEFAULT_CLIENT_ID = '847604414892-flncb8db13gjigufbf2jovuoira9atoq.apps.googleusercontent.com';
export const pickClientId = (builtIn, saved) => String(builtIn || saved || '').trim();
export const DATA_SCHEMA = 1;
export const FILE_NAME = 'our-planner-data.json';
export const META_KEY = 'olp.meta';
export const DATA_KEY = 'olp.data';
export const PEOPLE = ['manaswini', 'prajyot'];
export const THEMES = ['bench', 'library', 'herbarium', 'kintsugi']; // Bench radio (default, light), Library lamp (dark), Herbarium plate (light, green paper), Kintsugi lacquer (dark, gold); older saved themes move to Bench radio
export const THEME_NAMES = { bench: 'Bench radio', library: 'Library lamp', herbarium: 'Herbarium plate', kintsugi: 'Kintsugi lacquer' };
export const THEME_COLORS = { bench: '#d9d8d3', library: '#14241f', herbarium: '#e9ebdc', kintsugi: '#1a1316' };
export const normTheme = t => THEMES.includes(t) ? t : THEMES[0];
// Put a theme on the page: the data-theme attribute and the browser bar colour.
export function showTheme(t) {
  if (typeof document === 'undefined') return;
  t = normTheme(t);
  document.documentElement.dataset.theme = t;
  const m = document.querySelector('meta[name=theme-color]');
  if (m) m.content = THEME_COLORS[t];
}
