const SIZE = 48;

const GRADIENTS = {
  red: ["#ff8676", "#d42a3c"],
  gold: ["#ffe58f", "#e79c14"],
  amber: ["#ffc65c", "#c4700a"],
  green: ["#77e6a1", "#12934d"],
  pine: ["#46c482", "#0c6441"],
  blue: ["#86c9ff", "#2867dc"],
  ice: ["#f1faff", "#9dd0f5"],
  cyan: ["#9af5f1", "#149fbe"],
  pink: ["#ffc0da", "#ec639f"],
  purple: ["#cfaeff", "#6f3fd2"],
  wood: ["#d2955c", "#74421f"],
  bake: ["#f6cb86", "#c27c30"],
  snow: ["#ffffff", "#d9e6f6"],
  dark: ["#4c5785", "#171c3a"],
  orange: ["#ffb560", "#ee5f1b"],
  steel: ["#eef3f9", "#93a3bc"],
  cream: ["#fff6e2", "#eecb8e"],
};

const DEFS = Object.entries(GRADIENTS)
  .map(([id, [from, to]]) => `<linearGradient id="pi-${id}" gradientUnits="userSpaceOnUse" x1="10" y1="4" x2="38" y2="44"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>`)
  .join("");

const star = (cx, cy, outer, inner, points = 5) => {
  const out = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = (Math.PI * i) / points - Math.PI / 2;
    out.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return out.join(" ");
};
const spark = (cx, cy, r, fill = "#fff") => `<polygon points="${star(cx, cy, r, r * 0.32, 4)}" fill="${fill}"/>`;
const arms = (arm) => [0, 60, 120, 180, 240, 300].map((deg) => `<g transform="rotate(${deg} 24 24)">${arm}</g>`).join("");
const heart = "M24 41C10 31 5 23 5 15.5A9.5 9.5 0 0 1 24 12a9.5 9.5 0 0 1 19 3.5C43 23 38 31 24 41z";

const ICONS = {
  snowflake: `<g fill="none" stroke="@blue" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${arms('<path d="M24 22V5M24 10l-4.5-4M24 10l4.5-4M24 16.5l-3.5-3M24 16.5l3.5-3"/>')}</g><circle cx="24" cy="24" r="4" fill="@snow" stroke="@blue" stroke-width="2"/>`,
  cookie: `<circle cx="24" cy="24" r="18" fill="@bake"/><path d="M11 18a14 14 0 0 1 12-8" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.5" stroke-linecap="round"/><g fill="#5b3216"><circle cx="17" cy="20" r="2.6"/><circle cx="29" cy="15" r="2.3"/><circle cx="32" cy="27" r="2.8"/><circle cx="21" cy="31" r="2.4"/><circle cx="25" cy="23" r="1.8"/><circle cx="14" cy="28" r="1.6"/><circle cx="29" cy="35" r="1.7"/></g>`,
  chest: `<path d="M6 21v-5a8 8 0 0 1 8-8h20a8 8 0 0 1 8 8v5z" fill="@wood"/><path d="M6 21v-5a8 8 0 0 1 8-8h20a8 8 0 0 1 8 8v1H6z" fill="#fff" fill-opacity=".16"/><rect x="6" y="21" width="36" height="20" rx="3" fill="@wood"/><g fill="@gold"><rect x="11" y="8" width="4" height="33"/><rect x="33" y="8" width="4" height="33"/><rect x="6" y="19" width="36" height="4"/></g><rect x="19.5" y="17" width="9" height="11" rx="2.5" fill="@gold" stroke="#8a5606" stroke-width="1.2"/><path d="M24 21v3.5" stroke="#5b3704" stroke-width="2.2" stroke-linecap="round"/>`,
  diamond: `<polygon points="14,8 34,8 44,20 24,43 4,20" fill="@cyan"/><polygon points="14,8 34,8 30,20 18,20" fill="#fff" fill-opacity=".55"/><polygon points="14,8 18,20 4,20" fill="#fff" fill-opacity=".28"/><polygon points="34,8 44,20 30,20" fill="#064f6b" fill-opacity=".22"/><polygon points="18,20 30,20 24,43" fill="#fff" fill-opacity=".22"/><polygon points="30,20 44,20 24,43" fill="#064f6b" fill-opacity=".28"/>${spark(39, 9, 4)}`,
  emerald: `<polygon points="17,4 31,4 40,13 40,35 31,44 17,44 8,35 8,13" fill="@green"/><polygon points="19,10 29,10 34,15 34,33 29,38 19,38 14,33 14,15" fill="#fff" fill-opacity=".28"/><polygon points="19,10 14,15 14,27" fill="#fff" fill-opacity=".5"/><polygon points="29,38 34,33 34,21" fill="#06522a" fill-opacity=".28"/>`,
  tree: `<rect x="21" y="37" width="6" height="8" rx="1.5" fill="@wood"/><g fill="@pine"><path d="M24 20l16 18H8z"/><path d="M24 12l13 15H11z"/><path d="M24 5l9.5 12h-19z"/></g><g fill="#fff" fill-opacity=".9"><path d="M14.5 17c3 2.2 6 2.2 9.5 0 3.5 2.2 6.5 2.2 9.5 0l-3.2-4H17.7z" fill-opacity=".0"/><path d="M11 27c4.5 3 8.5 0 13 2s8.5-1 13-2l-2.6-3c-3 1.5-7 3-10.4 1.5S17 25 13.6 24z"/><path d="M8 38c5.5 3 10.5 0 16 2s10.5-1 16-2l-2.7-3c-4 1.5-9 3-13.3 1.5S15 35 10.7 35z"/></g><circle cx="19" cy="22" r="2" fill="@red"/><circle cx="29" cy="31" r="2" fill="@gold"/><circle cx="17" cy="32" r="2" fill="@blue"/><circle cx="28" cy="20.5" r="1.7" fill="@gold"/><polygon points="${star(24, 6, 5.5, 2.3)}" fill="@gold"/>`,
  heart: `<path d="${heart}" fill="#dde5f0"/><path d="M24 41C10 31 5 23 5 15.5A9.5 9.5 0 0 1 24 12z" fill="@red"/><path d="M10 15a5 5 0 0 1 6-4" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.5" stroke-linecap="round"/><path d="M24 12v29" stroke="#fff" stroke-width="1.5"/>`,
  ingot: `<polygon points="8,23 40,23 45,37 3,37" fill="@gold"/><polygon points="13,13 35,13 40,23 8,23" fill="#fff3bd"/><polygon points="3,37 45,37 44,40 4,40" fill="#a4670a"/><path d="M15 17h14" stroke="#fff" stroke-width="2" stroke-linecap="round"/>${spark(39, 11, 4.5, "#ffd866")}`,
  star: `<polygon points="${star(24, 25, 20, 8.5)}" fill="@gold" stroke="@gold" stroke-width="2" stroke-linejoin="round"/><polygon points="${star(24, 25, 9, 4)}" fill="#fff" fill-opacity=".55"/>${spark(8, 9, 4, "#8fc6ff")}${spark(41, 38, 3.2, "#8fc6ff")}`,
  golem: `<path d="M13 30l-8-5M35 30l8-5" stroke="@wood" stroke-width="2.8" stroke-linecap="round"/><circle cx="24" cy="34" r="11" fill="@snow" stroke="#c3d4eb" stroke-width="1.2"/><circle cx="24" cy="31" r="1.5" fill="#2b3350"/><circle cx="24" cy="37" r="1.5" fill="#2b3350"/><rect x="22.5" y="3" width="3" height="5" rx="1.5" fill="@green"/><rect x="13" y="6" width="22" height="19" rx="6" fill="@orange"/><path d="M19 7c-3 5-3 12 0 17M29 7c3 5 3 12 0 17" fill="none" stroke="#b9440c" stroke-opacity=".5" stroke-width="1.4"/><g fill="#3a1c06"><path d="M17 13l5 1.5-5 2.5z"/><path d="M31 13l-5 1.5 5 2.5z"/><path d="M18 19.5h12l-2 3h-2l-1-1.5-1 1.5h-4z"/></g>`,
  gift: `<rect x="8" y="21" width="32" height="22" rx="3" fill="@red"/><rect x="5.5" y="14" width="37" height="9" rx="3" fill="@red"/><rect x="5.5" y="14" width="37" height="4" rx="2" fill="#fff" fill-opacity=".2"/><rect x="20.5" y="14" width="7" height="29" fill="@gold"/><g fill="@gold" stroke="#b9770b" stroke-width="1"><path d="M24 14c-2.5-8-13-9.5-12-3.5.7 4 7 4.2 12 3.5z"/><path d="M24 14c2.5-8 13-9.5 12-3.5-.7 4-7 4.2-12 3.5z"/></g><circle cx="24" cy="13.5" r="2.6" fill="#fff0b3"/>`,
  map: `<path d="M6 11l12-3 12 3 12-3v29l-12 3-12-3-12 3z" fill="@cream" stroke="#c99d55" stroke-width="1.2" stroke-linejoin="round"/><path d="M18 8v29M30 11v29" stroke="#c99d55" stroke-opacity=".6" stroke-width="1.2"/><path d="M11 31c3-6 7-2 10-7s5-3 9-6" fill="none" stroke="#8a5a22" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 4"/><path d="M32 13l6 6M38 13l-6 6" stroke="@red" stroke-width="3.2" stroke-linecap="round"/><circle cx="11" cy="32" r="2.2" fill="@blue"/>`,
  bucket: `<path d="M9 17C9 1 39 1 39 17" fill="none" stroke="#7d8aa3" stroke-width="2.6" stroke-linecap="round"/><path d="M9 16h30l-4 24a3.5 3.5 0 0 1-3.5 3h-15A3.5 3.5 0 0 1 13 40z" fill="@steel"/><path d="M11 27h26l-.6 4H11.6z" fill="#6f7f9b" fill-opacity=".35"/><ellipse cx="24" cy="16.5" rx="15" ry="4.5" fill="#fff" stroke="#aab8cd" stroke-width="1.5"/><ellipse cx="20" cy="15.8" rx="5" ry="1.3" fill="#e8f0fa"/>`,
  lantern: `<circle cx="24" cy="26" r="19" fill="#ffd866" fill-opacity=".22"/><circle cx="24" cy="6.5" r="3" fill="none" stroke="@dark" stroke-width="2.2"/><path d="M14 17l4-7.5h12l4 7.5z" fill="@dark"/><rect x="15" y="17" width="18" height="20" rx="3" fill="#fff6d2" stroke="@dark" stroke-width="2.4"/><path d="M24 21c1.5 3.5 5 5 5 9a5 5 0 0 1-10 0c0-2.6 1.7-3.8 2.6-6 .9 1.4 1.5 1.8 2.4-3z" fill="@orange"/><path d="M24 27c.8 1.5 2.3 2.3 2.3 4a2.3 2.3 0 0 1-4.6 0c0-1.7 1.5-2.5 2.3-4z" fill="#fff0a8"/><rect x="12.5" y="36" width="23" height="6" rx="2.5" fill="@dark"/>`,
  boot: `<path d="M16 8h13v17c7 2 14 4 14 11v4H14z" fill="@cyan"/><path d="M29 25c7 2 14 4 14 11H31z" fill="#fff" fill-opacity=".25"/><rect x="14" y="5" width="17" height="7" rx="3.5" fill="@snow" stroke="#c3d4eb" stroke-width="1"/><rect x="12" y="38" width="32" height="5" rx="2.5" fill="@dark"/><path d="M19 18h6M19 23h6" stroke="#fff" stroke-opacity=".8" stroke-width="2" stroke-linecap="round"/>${spark(7, 30, 4.5, "#7cc0ff")}${spark(8, 41, 3, "#a9d7ff")}`,
  campfire: `<path d="M24 4c2 7.5 11 10.5 11 20a11 11 0 0 1-22 0c0-5.5 3.3-7.7 4.4-12 2 3.3 3.3 4.4 4.4 4.4 1.1-4.4 0-8 2.2-12.4z" fill="@orange"/><path d="M24 18c1 3.5 5.5 5.5 5.5 10a5.5 5.5 0 0 1-11 0c0-3.3 3.3-5.5 5.5-10z" fill="#ffe27a"/><g fill="@wood"><rect x="6" y="36" width="36" height="6.5" rx="3.2" transform="rotate(-9 24 39)"/><rect x="6" y="36" width="36" height="6.5" rx="3.2" transform="rotate(9 24 39)"/></g><circle cx="38.5" cy="36.5" r="2" fill="#f0c592"/><circle cx="9.5" cy="36.5" r="2" fill="#f0c592"/>`,
  mitten: `<ellipse cx="36.5" cy="22" rx="4.6" ry="8" transform="rotate(28 36.5 22)" fill="@pink"/><path d="M13 31V17a10 10 0 0 1 20 0v14z" fill="@pink"/><path d="M17 16a6 6 0 0 1 5-5" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.4" stroke-linecap="round"/><g fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round">${[0, 60, 120].map((d) => `<path d="M23 16.5v9" transform="rotate(${d} 23 21)"/>`).join("")}</g><rect x="11" y="30" width="24" height="12" rx="4" fill="@snow" stroke="#c3d4eb" stroke-width="1"/><path d="M17 33v6M23 33v6M29 33v6" stroke="#c3d4eb" stroke-width="1.6" stroke-linecap="round"/>`,
  apple: `<path d="M24 14.5c-4.5-5.5-16-4-16 8.5 0 10.5 7.5 21 16 17 8.5 4 16-6.5 16-17 0-12.5-11.5-14-16-8.5z" fill="@gold"/><path d="M13 21c.5-3.5 2.5-5.5 5.5-6" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="2.6" stroke-linecap="round"/><path d="M24 15c0-4 .8-6.5 3-9" fill="none" stroke="@wood" stroke-width="2.6" stroke-linecap="round"/><path d="M27 9c4-4.5 9.5-4 11-1.5-3.5 3.5-8 4.5-11 1.5z" fill="@green"/>${spark(39, 20, 3.5)}${spark(8, 37, 3, "#ffd866")}`,
  rocket: `<g transform="rotate(38 24 24)"><rect x="23" y="30" width="2.4" height="16" rx="1.2" fill="@wood"/><rect x="18" y="12" width="12" height="21" rx="2.5" fill="@red"/><rect x="18" y="17" width="12" height="4" fill="#fff" fill-opacity=".9"/><rect x="18" y="25" width="12" height="4" fill="#fff" fill-opacity=".9"/><path d="M17 12.5l7-10.5 7 10.5z" fill="@blue" stroke="@blue" stroke-width="1.5" stroke-linejoin="round"/></g>${spark(9, 12, 5, "#ffcf4a")}${spark(14, 28, 3.2, "#ff8676")}${spark(21, 6, 2.6, "#86c9ff")}`,
  snowball: `<circle cx="20" cy="26" r="16" fill="@snow" stroke="#c3d4eb" stroke-width="1.2"/><path d="M9 21a12 12 0 0 1 9-9" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M30 36c-5 5-13 6-19 2" fill="none" stroke="#bfd0e8" stroke-width="2" stroke-linecap="round"/><g transform="translate(26 22) scale(.46)"><polygon points="17,4 31,4 40,13 40,35 31,44 17,44 8,35 8,13" fill="@green" transform="translate(0 0)"/><polygon points="19,10 29,10 34,15 34,33 29,38 19,38 14,33 14,15" fill="#fff" fill-opacity=".35"/></g>`,
  enderchest: `<path d="M6 21v-5a8 8 0 0 1 8-8h20a8 8 0 0 1 8 8v5z" fill="@dark"/><path d="M6 17v-1a8 8 0 0 1 8-8h20a8 8 0 0 1 8 8v1z" fill="#fff" fill-opacity=".12"/><rect x="6" y="21" width="36" height="20" rx="3" fill="@dark"/><rect x="6" y="19" width="36" height="4" fill="@purple"/><rect x="19" y="15.5" width="10" height="13" rx="2.5" fill="@green" stroke="#083f25" stroke-width="1.2"/><rect x="22.5" y="19" width="3" height="6" rx="1" fill="#06251a"/><g fill="@purple"><rect x="10" y="28" width="3" height="3" rx=".6"/><rect x="34" y="31" width="3.5" height="3.5" rx=".6"/><rect x="13" y="34" width="2.4" height="2.4" rx=".5"/><rect x="38" y="3" width="3" height="3" rx=".6"/><rect x="4" y="5" width="2.4" height="2.4" rx=".5"/></g>`,
  carrot: `<g fill="@green"><path d="M30 17c-1-6.5 1.5-11 6-13 .5 5.5-.5 10-6 13z"/><path d="M31 18c5-4.5 10.5-5 13-2.5-4 3.5-8.5 4.8-13 2.5z"/><path d="M30.5 17.5c2-5 6-8 10-8-1 4.5-4.5 7.5-10 8z"/></g><path d="M30.5 14.5c5 4 3.5 9.5-1.5 14.5L12.5 41.5c-3.5 2.6-7.5-1.4-5-5L19 20.5c4-5.5 8.5-8.5 11.5-6z" fill="@orange"/><path d="M22 20l3.5 2.5M17 27l3.5 2.5M24.5 30l2.5 2M13 34l2.8 2" stroke="#b9440c" stroke-opacity=".6" stroke-width="1.8" stroke-linecap="round"/><path d="M12 34l8-11" stroke="#fff" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/>`,
  moon: `<path d="M29 5A19.5 19.5 0 1 0 43 34 16 16 0 0 1 29 5z" fill="@gold"/><path d="M12 22a12 12 0 0 1 8-10" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.6" stroke-linecap="round"/>${spark(37, 13, 5, "#86c9ff")}${spark(41, 25, 3, "#b9dcff")}${spark(30, 21, 2.4, "#b9dcff")}`,
  anchor: `<g fill="none" stroke="@purple" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="9" r="4"/><path d="M24 13v28M15 20h18M7 27c1.5 9 8.5 14 17 14s15.5-5 17-14M7 27l-3 5.5M7 27l5.5 2.5M41 27l3 5.5M41 27l-5.5 2.5"/></g>${spark(39, 9, 4.5, "#ffcf4a")}${spark(8, 12, 3, "#ffcf4a")}${spark(34, 34, 2.2, "#fff")}`,
  cake: `<rect x="4" y="40" width="40" height="4" rx="2" fill="@steel"/><rect x="7" y="21" width="34" height="19" rx="3" fill="@bake"/><path d="M7 31h34" stroke="#fff3d6" stroke-width="2.4"/><path d="M7 25a4 4 0 0 1 4-4h26a4 4 0 0 1 4 4v3.5c-1 3.2-4.8 3.2-5.7 0-1 3.5-4.7 3.5-5.7 0-1 4-4.7 4-5.7 0-1 3.5-4.7 3.5-5.7 0-1 3.2-4.7 3.2-5.5 0z" fill="@snow" stroke="#c3d4eb" stroke-width=".8"/><g fill="@red"><circle cx="14" cy="18.5" r="3"/><circle cx="24" cy="17.5" r="3"/><circle cx="34" cy="18.5" r="3"/></g><path d="M24 14.5V8" stroke="@blue" stroke-width="2.4" stroke-linecap="round"/><path d="M24 2.5c1.5 1.8 2 2.8 2 3.7a2 2 0 0 1-4 0c0-.9.5-1.9 2-3.7z" fill="@orange"/>`,
  totem: `<rect x="7" y="21" width="34" height="8" rx="4" fill="@amber"/><rect x="17" y="18" width="14" height="20" rx="3" fill="@gold"/><rect x="17" y="38" width="5.5" height="6" rx="2" fill="@amber"/><rect x="25.5" y="38" width="5.5" height="6" rx="2" fill="@amber"/><rect x="13" y="3" width="22" height="17" rx="4.5" fill="@gold"/><rect x="13" y="3" width="22" height="6" rx="3" fill="#fff" fill-opacity=".35"/><rect x="17" y="9.5" width="4.5" height="4.5" rx="1" fill="@green"/><rect x="26.5" y="9.5" width="4.5" height="4.5" rx="1" fill="@green"/><path d="M20.5 16.5h7" stroke="#7a4b06" stroke-width="2" stroke-linecap="round"/><path d="M21 25h6" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>`,
  blizzard: `<path d="M13 27a8.5 8.5 0 0 1 1.2-16.9A11.5 11.5 0 0 1 36 12.5 7.3 7.3 0 0 1 35 27z" fill="@ice" stroke="#86b5dc" stroke-width="1.3" stroke-linejoin="round"/><path d="M15 16a7 7 0 0 1 7-6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><g fill="none" stroke="@blue" stroke-width="2.6" stroke-linecap="round"><path d="M6 33h17c4 0 4-5 .5-5"/><path d="M14 39h23c4.5 0 4.5 5.5.5 5.5"/></g>${spark(32, 33, 3.6, "#5aa4f0")}${spark(41, 31, 2.6, "#86c9ff")}${spark(8, 41, 2.8, "#86c9ff")}`,
  coin: `<circle cx="24" cy="24" r="19" fill="@gold"/><circle cx="24" cy="24" r="19" fill="none" stroke="#b9770b" stroke-width="1.4"/><circle cx="24" cy="24" r="13.5" fill="none" stroke="#b9770b" stroke-opacity=".55" stroke-width="1.6"/><path d="M9.5 19A15.5 15.5 0 0 1 19 9.5" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="2.6" stroke-linecap="round"/><g fill="none" stroke="#9a5f06" stroke-width="2.2" stroke-linecap="round"><circle cx="24" cy="17.5" r="2"/><path d="M24 19.5V32M19.5 23h9M17 27c.8 3.5 3.7 5 7 5s6.2-1.5 7-5"/></g>`,
  mug: `<path d="M17 8c-2-2.5 2-3.5 0-6M25 8c-2-2.5 2-3.5 0-6" fill="none" stroke="#aab8cd" stroke-width="2.2" stroke-linecap="round"/><path d="M34 21h3.5a5.5 5.5 0 0 1 0 11H34" fill="none" stroke="@red" stroke-width="3.8" stroke-linecap="round"/><path d="M8 14h27v21a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8z" fill="@red"/><rect x="8" y="11" width="27" height="6.5" rx="3.2" fill="#6a3d20"/><rect x="13" y="9.5" width="7" height="5.5" rx="1.8" fill="#fff" stroke="#d5dfee" stroke-width=".8"/><rect x="22" y="10.5" width="6.5" height="5" rx="1.8" fill="#fff" stroke="#d5dfee" stroke-width=".8" transform="rotate(-12 25 13)"/>${spark(21.5, 30, 6.5, "#fff")}`,
  bell: `<circle cx="24" cy="40" r="4" fill="@amber"/><path d="M24 9c8 0 11.5 6.5 11.5 14v7l4.5 7H8l4.5-7v-7C12.5 15.5 16 9 24 9z" fill="@gold"/><path d="M17 20c.5-3.5 2.2-5.5 5-6.5" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="2.6" stroke-linecap="round"/><path d="M11 33h26" stroke="#b9770b" stroke-opacity=".6" stroke-width="1.8"/><g fill="@red"><path d="M24 8.5l-9-5.5v10z"/><path d="M24 8.5l9-5.5v10z"/><circle cx="24" cy="8.5" r="3"/></g>`,
  pickaxe: `<path d="M11 41L33 15" stroke="@wood" stroke-width="4.6" stroke-linecap="round"/><path d="M9 15C19 3 37 4 44 19c-9-7-20-8.5-30-1z" fill="@cyan"/><path d="M14 13.5C21 8 31 7.5 38 12" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>${spark(40, 34, 4, "#86c9ff")}`,
  sword: `<path d="M43 5l-.5 6.5L21 33l-6-6L36.5 5.5z" fill="@ice" stroke="#7fb0d8" stroke-width="1.3" stroke-linejoin="round"/><path d="M41 7L18 30" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M11 24l13 13" stroke="@gold" stroke-width="4.8" stroke-linecap="round"/><path d="M15.5 32.5L9 39" stroke="@wood" stroke-width="4.6" stroke-linecap="round"/><circle cx="7.5" cy="40.5" r="3.2" fill="@gold"/>`,
  hourglass: `<path d="M14 8h20c0 9-7.5 11.5-7.5 16S34 31 34 40H14c0-9 7.5-11.5 7.5-16S14 17 14 8z" fill="@ice" stroke="#86b5dc" stroke-width="1.3"/><path d="M17.5 14h13c-1.2 4-4 6-6.5 8.5-2.5-2.5-5.3-4.5-6.5-8.5z" fill="@amber"/><path d="M16.5 39c1-5 4.5-7.5 7.5-7.5s6.5 2.5 7.5 7.5z" fill="@amber"/><path d="M24 23v8" stroke="@amber" stroke-width="1.6" stroke-dasharray="1.5 2"/><rect x="10" y="4" width="28" height="5" rx="2.5" fill="@gold"/><rect x="10" y="39" width="28" height="5" rx="2.5" fill="@gold"/>`,
  crown: `<path d="M7 36L4 13l11 10 9-16 9 16 11-10-3 23z" fill="@gold" stroke="@gold" stroke-width="2" stroke-linejoin="round"/><path d="M24 12l5 9h-10z" fill="#fff" fill-opacity=".35"/><rect x="6" y="35" width="36" height="7.5" rx="2.5" fill="@amber"/><circle cx="24" cy="38.7" r="2.6" fill="@red"/><circle cx="14" cy="38.7" r="2.2" fill="@blue"/><circle cx="34" cy="38.7" r="2.2" fill="@blue"/>`,
  duo: `<g transform="translate(-3 -3) scale(.9)"><path d="${heart}" fill="@red"/><path d="M10 15a5 5 0 0 1 6-4" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.5" stroke-linecap="round"/></g><g transform="translate(24 23) scale(.5)"><path d="${heart}" fill="@pink" stroke="#fff" stroke-width="4"/></g>`,
};

export const ICON_NAMES = Object.keys(ICONS);
const body = (name) => {
  if (!ICONS[name]) throw new Error(`No icon called ${name}`);
  return ICONS[name].replace(/@([a-z]+)/g, (_, id) => {
    if (!GRADIENTS[id]) throw new Error(`Icon ${name} uses unknown gradient ${id}`);
    return `url(#pi-${id})`;
  });
};

export function iconSvg(name, size = 28) {
  return `<svg class="icon" viewBox="0 0 ${SIZE} ${SIZE}" width="${size}" height="${size}" aria-hidden="true">${body(name)}</svg>`;
}

export function iconFile(name) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" width="${SIZE * 8}" height="${SIZE * 8}"><defs>${DEFS}</defs>${body(name)}</svg>`;
}

export function mountIconDefs() {
  if (document.getElementById("pi-defs")) return;
  const holder = document.createElement("div");
  holder.innerHTML = `<svg id="pi-defs" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>${DEFS}</defs></svg>`;
  document.body.prepend(holder.firstChild);
}
