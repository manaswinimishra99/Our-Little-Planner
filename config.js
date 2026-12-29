export const APP_VERSION = '1.0.22'; // bump together with CACHE in sw.js
// The Google client ID is public (it is not the client secret), so it is built in: nobody has to type it.
export const DEFAULT_CLIENT_ID = '847604414892-flncb8db13gjigufbf2jovuoira9atoq.apps.googleusercontent.com';
export const pickClientId = (builtIn, saved) => String(builtIn || saved || '').trim();
export const DATA_SCHEMA = 1;
export const FILE_NAME = 'our-planner-data.json';
export const META_KEY = 'olp.meta';
export const DATA_KEY = 'olp.data';
export const PEOPLE = ['manaswini', 'prajyot'];
export const THEMES = ['bench']; // Bench radio is the only look; older saved themes move to it
export const normTheme = t => THEMES.includes(t) ? t : THEMES[0];
