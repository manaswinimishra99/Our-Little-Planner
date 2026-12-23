// Shared lists. Pure: plain records in, plain data out.
const byOrder = (a, b) => (a.added || 0) - (b.added || 0) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

export const itemsOf = (items, listId) => {
  const mine = items.filter(i => i.listId === listId);
  return [...mine.filter(i => !i.done).sort(byOrder), ...mine.filter(i => i.done).sort(byOrder)];
};
export const leftCount = (items, listId) => items.filter(i => i.listId === listId && !i.done).length;
export const tickedIds = (items, listId) => items.filter(i => i.listId === listId && i.done).map(i => i.id);

export function summary(listItems) {
  if (!listItems.length) return 'Empty';
  const left = listItems.filter(i => !i.done).length;
  return left ? `${left} left` : 'All done';
}
