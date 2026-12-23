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

// the plush mushroom: dusty pink cap with stitched white spots and little ears, cream base, tiny smile
export const mushroom = (size = 96, cls = 'bob') => svg(100,
  `<ellipse cx="25" cy="17" rx="7" ry="11" transform="rotate(-24 25 17)" fill="#f7e6e0"/>
  <ellipse cx="25" cy="18" rx="3.6" ry="7" transform="rotate(-24 25 18)" fill="#efc9c3"/>
  <ellipse cx="75" cy="17" rx="7" ry="11" transform="rotate(24 75 17)" fill="#f7e6e0"/>
  <ellipse cx="75" cy="18" rx="3.6" ry="7" transform="rotate(24 75 18)" fill="#efc9c3"/>
  <path d="M20 62Q18 93 50 94Q82 93 80 62Z" fill="#fdf4ea"/>
  <path d="M26 90Q50 98 74 90" stroke="#ecdccb" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M6 62C3 24 28 9 50 9C72 9 97 24 94 62Q50 74 6 62Z" fill="#d4a29c"/>
  <path d="M14 62Q50 72 86 62" stroke="#e6bdb7" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>
  <path d="M34 66Q36 62 34 60M50 68Q51 63 50 61M66 66Q64 62 66 60" stroke="#c18f89" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>
  <g fill="#fbf4ee" stroke="#fff" stroke-width="1.4" stroke-dasharray="2.2 2.2">
    <ellipse cx="25" cy="42" rx="9" ry="12.5" transform="rotate(-14 25 42)"/>
    <ellipse cx="77" cy="49" rx="8" ry="11.5" transform="rotate(12 77 49)"/>
    <ellipse cx="70" cy="19" rx="9" ry="6" transform="rotate(-22 70 19)"/></g>
  <circle cx="37" cy="78" r="3.7" fill="#4a2a28"/><circle cx="63" cy="78" r="3.7" fill="#4a2a28"/>
  <path d="M46 83.5Q50 87 54 83.5" stroke="#4a2a28" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  <ellipse cx="29" cy="84" rx="5" ry="3.2" fill="#f4b9b3" opacity=".55"/><ellipse cx="71" cy="84" rx="5" ry="3.2" fill="#f4b9b3" opacity=".55"/>`, size, cls);

const icon = d => svg(24, `<path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`, 22);
export const icons = {
  home: icon('M4 11L12 4l8 7M6 10v10h12V10M10 20v-5h4v5'),
  plan: icon('M5 6h14v14H5zM5 10h14M9 3v5M15 3v5'),
  focus: icon('M12 7a7 7 0 100 14 7 7 0 000-14zM12 11v3l2 2M9 3h6'),
  more: icon('M5 12h.01M12 12h.01M19 12h.01')
};
