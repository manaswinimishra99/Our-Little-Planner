// "Parts you use": which optional parts this phone shows. Pure.
export const PARTS = [['habits', '🌱', 'Habits'], ['journal', '📝', 'Journal and mood'], ['goals', '🎯', 'Goals'],
  ['board', '🖼️', 'Vision board'], ['gratitude', '💌', 'Weekend gratitude'], ['lists', '🛒', 'Shared lists'], ['calm', '🌿', 'Calm corner'], ['walker', '🐧', 'Walking penguin']];
const LIFE = ['habits', 'journal', 'goals', 'board'];

// off only when the saved value is exactly false; anything else counts as on
export const isOn = (meta, id) => id === 'walker' ? meta.walker !== false
  : !(meta.parts && Object.hasOwn(meta.parts, id) && meta.parts[id] === false);

export const partPatch = (meta, id, on) => id === 'walker' ? { walker: on }
  : { parts: { ...(meta.parts && typeof meta.parts === 'object' ? meta.parts : {}), [id]: on } };

export const lifeParts = meta => LIFE.filter(id => isOn(meta, id));
export const anyLife = meta => lifeParts(meta).length > 0;
