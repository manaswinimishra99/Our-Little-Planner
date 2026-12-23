const svg = (box, body, size, cls = '') =>
  `<svg class="${cls}" viewBox="0 0 ${box} ${box}" width="${size}" height="${size}" aria-hidden="true">${body}</svg>`;
const eyes = y => [38, 62].map(x =>
  `<circle cx="${x}" cy="${y}" r="10" fill="#fff"/><circle cx="${x + 1}" cy="${y + 1}" r="5.5" fill="#2d2430"/><circle cx="${x + 3}" cy="${y - 2}" r="2" fill="#fff"/>`).join('');
const cheeks = y => `<g fill="#f08c94" opacity=".7"><ellipse cx="26" cy="${y}" rx="6" ry="4"/><ellipse cx="74" cy="${y}" rx="6" ry="4"/></g>`;

export const monster = (size = 96, cls = 'bob') => svg(100,
  `<path d="M28 26Q21 9 27 7Q37 12 39 22ZM72 26Q79 9 73 7Q63 12 61 22Z" fill="#f3d9a4"/>
  <ellipse cx="35" cy="90" rx="11" ry="6" fill="#5f9e68"/><ellipse cx="65" cy="90" rx="11" ry="6" fill="#5f9e68"/>
  <path d="M50 17C78 17 89 37 89 58C89 82 72 90 50 90S11 82 11 58C11 37 22 17 50 17Z" fill="#83c387"/>
  ${eyes(48)}${cheeks(64)}<path d="M39 66Q50 78 61 66" stroke="#2d2430" stroke-width="3.5" fill="none" stroke-linecap="round"/>`, size, cls);

export const tomato = (size = 96, cls = 'bob') => svg(100,
  `<circle cx="50" cy="57" r="37" fill="#e4604c"/>${eyes(53)}${cheeks(68)}
  <path d="M43 70Q50 76 57 70" stroke="#2d2430" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M50 24L38 12L44 24L27 24L43 31L40 40L50 31L60 40L57 31L73 24L56 24L62 12Z" fill="#5f9e68"/>`, size, cls);

const icon = d => svg(24, `<path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`, 22);
export const icons = {
  home: icon('M4 11L12 4l8 7M6 10v10h12V10M10 20v-5h4v5'),
  plan: icon('M5 6h14v14H5zM5 10h14M9 3v5M15 3v5'),
  focus: icon('M12 7a7 7 0 100 14 7 7 0 000-14zM12 11v3l2 2M9 3h6'),
  more: icon('M5 12h.01M12 12h.01M19 12h.01')
};
