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
