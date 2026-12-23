const svg = (box, body, size, cls = '') =>
  `<svg class="${cls}" viewBox="0 0 ${box} ${box}" width="${size}" height="${size}" aria-hidden="true">${body}</svg>`;
const eyes = y => [38, 62].map(x =>
  `<circle cx="${x}" cy="${y}" r="10" fill="#fff"/><circle cx="${x + 1}" cy="${y + 1}" r="5.5" fill="#2d2430"/><circle cx="${x + 3}" cy="${y - 2}" r="2" fill="#fff"/>`).join('');
const cheeks = y => `<g fill="#f08c94" opacity=".7"><ellipse cx="26" cy="${y}" rx="6" ry="4"/><ellipse cx="74" cy="${y}" rx="6" ry="4"/></g>`;

// the plush penguin: blue fuzzy body, big white face and belly, orange beak and feet
export const monster = (size = 96, cls = 'bob') => svg(100,
  `<ellipse cx="26.5" cy="57" rx="7.5" ry="15" transform="rotate(10 26.5 57)" fill="#6c759b"/>
  <g class="flip-r"><ellipse cx="73.5" cy="57" rx="8" ry="15.5" transform="rotate(-10 73.5 57)" fill="#6c759b"/></g>
  <rect x="27" y="38" width="46" height="55" rx="22" fill="#7d86ab"/>
  <rect x="29.6" y="40" width="40.8" height="47" rx="19" fill="#fffdf8"/>
  <ellipse cx="50" cy="22.5" rx="24.5" ry="22.5" fill="#7d86ab"/>
  <ellipse cx="50" cy="20.5" rx="21" ry="17" fill="#fffdf8"/>
  <g fill="#2d2430"><circle cx="40" cy="15" r="3.2"/><circle cx="60" cy="15" r="3.2"/></g>
  <g fill="#fff"><circle cx="41.1" cy="13.9" r="1.1"/><circle cx="61.1" cy="13.9" r="1.1"/></g>
  <path d="M46.5 17Q50 15.5 53.5 17Q53 25 51.5 30Q50 31 49 30Q47 25 46.5 17Z" fill="#f0a644"/>
  <g fill="#f2a24a"><ellipse cx="38.3" cy="91" rx="9.5" ry="5"/><ellipse cx="61.7" cy="91" rx="9.5" ry="5"/>
  ${[32.8, 38.3, 43.8, 56.2, 61.7, 67.2].map(x => `<ellipse cx="${x}" cy="93.5" rx="4.2" ry="6"/>`).join('')}</g>`, size, cls);

// the plush mushroom (from the photos): round muted-pink cap with a seam and gathered edge, three stitched
// cream spots, two upright cat ears, and a flat cream base with a tiny smile
export const mushroom = (size = 96, cls = 'bob') => svg(100,
  `<g transform="translate(3 9) scale(.94)">
  <g transform="rotate(-24 24 9)"><ellipse cx="24" cy="8" rx="8" ry="12.5" fill="#f2dfcc" stroke="#e0c4b0" stroke-width="1"/><ellipse cx="26.5" cy="10" rx="4.4" ry="8.6" fill="#dcb0a6"/></g>
  <g transform="rotate(24 76 9)"><ellipse cx="76" cy="8" rx="8" ry="12.5" fill="#f2dfcc" stroke="#e0c4b0" stroke-width="1"/><ellipse cx="73.5" cy="10" rx="4.4" ry="8.6" fill="#dcb0a6"/></g>
  <path d="M19 64Q16 94 50 95Q84 94 81 64Z" fill="#fbf2e6"/>
  <path d="M24 91Q50 99 76 91" stroke="#e9d9c6" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  <path d="M5 62C1 26 24 9 50 9C76 9 99 26 95 62Q50 76 5 62Z" fill="#cfa59c"/>
  <ellipse cx="34" cy="24" rx="16" ry="8" fill="#fff" opacity=".1" transform="rotate(-20 34 24)"/>
  <path d="M50 9Q48 20 51 29" stroke="#bd918a" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>
  <path d="M12 63Q50 75 88 63" stroke="#dcb8b0" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".85"/>
  <path d="M22 66Q24 61 22 58M33 69Q35 63 33 60M44 71Q45 65 44 62M56 71Q55 65 56 62M67 69Q65 63 67 60M78 66Q76 61 78 58" stroke="#b9908a" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".6"/>
  <g fill="#f8f1e4" stroke="#fffaf0" stroke-width="1.5" stroke-dasharray="2 2">
    <ellipse cx="24" cy="44" rx="9.5" ry="14" transform="rotate(-10 24 44)"/>
    <ellipse cx="78" cy="50" rx="8.5" ry="12" transform="rotate(10 78 50)"/>
    <ellipse cx="68" cy="20" rx="9.5" ry="6.2" transform="rotate(-24 68 20)"/></g>
  <circle cx="34" cy="80" r="3.8" fill="#4b2824"/><circle cx="34" cy="80" r="2.2" fill="#2f1815"/>
  <circle cx="66" cy="80" r="3.8" fill="#4b2824"/><circle cx="66" cy="80" r="2.2" fill="#2f1815"/>
  <path d="M46.5 85Q50 88.2 53.5 85" stroke="#4b2824" stroke-width="2" fill="none" stroke-linecap="round"/>
  <ellipse cx="25" cy="85" rx="5" ry="3" fill="#f3bdb5" opacity=".5"/><ellipse cx="75" cy="85" rx="5" ry="3" fill="#f3bdb5" opacity=".5"/></g>`, size, cls);

const icon = d => svg(24, `<path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`, 22);
export const icons = {
  home: icon('M4 11L12 4l8 7M6 10v10h12V10M10 20v-5h4v5'),
  plan: icon('M5 6h14v14H5zM5 10h14M9 3v5M15 3v5'),
  focus: icon('M12 7a7 7 0 100 14 7 7 0 000-14zM12 11v3l2 2M9 3h6'),
  more: icon('M5 12h.01M12 12h.01M19 12h.01')
};
