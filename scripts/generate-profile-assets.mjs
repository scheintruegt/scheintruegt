// Generates the SVG building blocks used by README.md (assets/profile/*.svg).
// GitHub strips <style>/style attributes from README HTML, so every card is an
// SVG image. The avatar is embedded as a data URI because SVGs loaded through
// <img> cannot reference external files.
//
// Usage: node scripts/generate-profile-assets.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'assets', 'profile');
const AVATAR = join(root, 'assets', 'profile.jpg');

const W = 840; // design width of every card; README scales images to 100%
const C = {
  card: '#12141C',
  item: '#1D2130',
  chip: '#262B3D',
  icon: '#343B57',
  text: '#ECE9F4',
  muted: '#A9A8C0',
  blob: '#D9D4E8', // wing lavender
  blobDim: '#6F7AA0', // slate blue
  accent: '#C23B45', // tie red
};
const FONT = "'Google Sans','Product Sans','Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif";

const f = (n) => +n.toFixed(2);
const svg = (w, h, body, title) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}" font-family="${FONT}">\n<title>${title}</title>\n${body}\n</svg>\n`;
const write = (name, content) => writeFileSync(join(outDir, name), content);

// ---------- shapes ----------
// Closed path of r(t) = R * (1 + amp * shape(cos(n * (t - rot)))) around (cx, cy).
function radial(cx, cy, R, n, amp, rot = 0, sharp = 0) {
  const pts = [];
  const steps = 360;
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    let k = Math.cos(n * (t - rot));
    if (sharp) k = Math.tanh(sharp * k) / Math.tanh(sharp);
    const r = R * (1 + amp * k);
    pts.push(`${f(cx + r * Math.cos(t))} ${f(cy + r * Math.sin(t))}`);
  }
  return `M${pts.join('L')}Z`;
}

// ---------- icons ----------
const ICON = {
  pin: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z',
  code: 'M9.4 16.6 4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0 4.6-4.6-4.6-4.6L16 6l6 6-6 6-1.4-1.4z',
  user: 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
  palette:
    'M12 3a9 9 0 0 0 0 18c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c2.76 0 5-2.24 5-5 0-4.42-4.03-8-9-8zM6.5 12a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm3-4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm3 4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z',
  star: 'M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z',
  // Fedora logo (Simple Icons).
  fedora:
    'M12.001 0C5.376 0 .008 5.369.004 11.992H.002v9.287h.002A2.726 2.726 0 0 0 2.73 24h9.275c6.626-.004 11.993-5.372 11.993-11.997C23.998 5.375 18.628 0 12 0zm2.431 4.94c2.015 0 3.917 1.543 3.917 3.671 0 .197.001.395-.03.619a1.002 1.002 0 0 1-1.137.893 1.002 1.002 0 0 1-.842-1.175 2.61 2.61 0 0 0 .013-.337c0-1.207-.987-1.672-1.92-1.672-.934 0-1.775.784-1.777 1.672.016 1.027 0 2.046 0 3.07l1.732-.012c1.352-.028 1.368 2.009.016 1.998l-1.748.013c-.004.826.006.677.002 1.093 0 0 .015 1.01-.016 1.776-.209 2.25-2.124 4.046-4.424 4.046-2.438 0-4.448-1.993-4.448-4.437.073-2.515 2.078-4.492 4.603-4.469l1.409-.01v1.996l-1.409.013h-.007c-1.388.04-2.577.984-2.6 2.47a2.438 2.438 0 0 0 2.452 2.439c1.356 0 2.441-.987 2.441-2.437l-.001-7.557c0-.14.005-.252.02-.407.23-1.848 1.883-3.256 3.754-3.256z',
  heart:
    'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
  telegram:
    'M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z',
  discord:
    'M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z',
};
// Fedora logo split into its badge silhouette and the "f" so each can be filled separately.
const [FEDORA_BADGE, FEDORA_F] = ICON.fedora.split('zm').map((d, n) => (n ? 'M12.001 0m' + d : d + 'z'));

// Octicon mark-github, 16x16 grid.
const GITHUB =
  'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z';

// Draws an icon from a `grid`-unit path at (x, y) with the given pixel size.
const glyph = (d, x, y, size, fill, grid = 24) =>
  `<path transform="translate(${f(x)} ${f(y)}) scale(${f(size / grid)})" d="${d}" fill="${fill}"/>`;

// Cursor with spark rays, used by the website button.
const clickIcon = (x, y, size, fill) =>
  `<g transform="translate(${f(x)} ${f(y)}) scale(${f(size / 24)})" fill="${fill}" stroke="${fill}" stroke-linecap="round">` +
  '<path d="M9 9l4.5 12 2-5 5-2z" stroke-linejoin="round"/>' +
  '<path d="M12 2v3M4.2 4.2l2.1 2.1M2 12h3M19.8 4.2l-2.1 2.1" fill="none" stroke-width="2"/></g>';

// ---------- animation helpers (SMIL: renders inside <img> on GitHub) ----------
const spin = (cx, cy, dur, dir = 1) =>
  `<animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="${360 * dir} ${cx} ${cy}" dur="${dur}s" repeatCount="indefinite"/>`;
const float = (dx, dy, dur, begin = 0) =>
  `<animateTransform attributeName="transform" type="translate" values="0 0;${dx} ${dy};0 0" dur="${dur}s" begin="-${begin}s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" keyTimes="0;.5;1"/>`;
const pulse = (from, to, dur, begin = 0) =>
  `<animate attributeName="opacity" values="${from};${to};${from}" dur="${dur}s" begin="-${begin}s" repeatCount="indefinite"/>`;

// A feather pointing along -y from its quill base, swaying around that base.
const feather = (x, y, angle, len, w, fill, opacity, sway, begin = 0) => {
  const leaf = `M0 0C${w} ${f(-len * 0.2)} ${w} ${f(-len * 0.7)} 0 ${-len}C${-w} ${f(-len * 0.7)} ${-w} ${f(-len * 0.2)} 0 0Z`;
  return `<g transform="translate(${x} ${y}) rotate(${angle})" opacity="${opacity}"><g>` +
    `<animateTransform attributeName="transform" type="rotate" values="${-sway};${sway};${-sway}" dur="9s" begin="-${begin}s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" keyTimes="0;.5;1"/>` +
    `<path d="${leaf}" fill="${fill}"/><path d="M0 0V${f(-len * 0.9)}" stroke="${C.card}" stroke-opacity=".35" stroke-width="1.5" stroke-linecap="round"/></g></g>`;
};

// ---------- hero ----------
function hero() {
  const H = 300;
  const photo = readFileSync(AVATAR).toString('base64');
  const AV = 215;
  const ax = 42;
  const ay = (H - AV) / 2;
  const cx = ax + AV / 2;
  const cy = ay + AV / 2;
  const tx = Math.round(W * 0.35);

  const chip = (x, y, label, icon, chars) => {
    const textLen = f(chars * 6.7);
    const w = 14 + 18 + 8 + textLen + 14;
    return {
      w,
      svg:
        `<rect x="${f(x)}" y="${y}" width="${f(w)}" height="36" rx="12" fill="${C.chip}"/>` +
        glyph(icon, x + 14, y + 9, 18, C.text) +
        `<text x="${f(x + 14 + 18 + 8)}" y="${y + 23}" font-size="14.5" fill="${C.text}" textLength="${textLen}" lengthAdjust="spacing">${label}</text>`,
    };
  };
  const c1 = chip(tx, 232, 'Cologne, Germany', ICON.pin, 16);
  const c2 = chip(tx + c1.w + 8, 232, 'CSS, HTML, JS, node.js, Shell, Python', ICON.code, 37);

  const body = `<defs>
<radialGradient id="glow"><stop offset="0" stop-color="${C.blobDim}" stop-opacity=".42"/><stop offset="1" stop-color="${C.blobDim}" stop-opacity="0"/></radialGradient>
<clipPath id="card"><rect width="${W}" height="${H}" rx="28"/></clipPath>
<clipPath id="face"><path d="${radial(cx, cy, 100, 8, 0.04, Math.PI / 8)}">${spin(cx, cy, 30)}</path></clipPath>
</defs>
<g clip-path="url(#card)">
<rect width="${W}" height="${H}" fill="${C.card}"/>
<circle cx="${cx}" cy="${cy}" r="190" fill="url(#glow)">${pulse(1, 0.55, 6)}</circle>
<!-- wing: three feathers fanning out of the top-right corner -->
${[[205, 140, 0], [225, 130, 3], [245, 108, 6]]
  .map(([ang, len, d]) => feather(838, -8, ang, len, 20, C.blob, 0.85, 3, d))
  .join('')}
<g>${spin(cx, cy, 30)}<path d="${radial(cx, cy, 103, 8, 0.055)}" fill="${C.text}"/></g>
<g>${spin(cx, cy, 20, -1)}<circle cx="${cx}" cy="${cy}" r="116" fill="none" stroke="${C.text}" stroke-opacity=".35" stroke-width="1.5" stroke-dasharray="3 9" stroke-linecap="round"/>
<circle cx="${cx}" cy="${cy - 116}" r="4.5" fill="${C.accent}"/></g>
<g clip-path="url(#face)">
<rect x="${ax}" y="${ay}" width="${AV}" height="${AV}" fill="#0b0c12"/>
<image x="${ax}" y="${ay}" width="${AV}" height="${AV}" preserveAspectRatio="xMidYMid slice" href="data:image/jpeg;base64,${photo}"/>
</g>
<text x="${tx}" y="86" font-size="19" fill="${C.accent}">i am</text>
<text x="${tx - 3}" y="150" font-size="64" font-weight="700" fill="${C.text}" textLength="388" lengthAdjust="spacingAndGlyphs">scheintruegt</text>
<text x="${tx}" y="190" font-size="18" fill="${C.muted}" textLength="${f(55 * 7.4)}" lengthAdjust="spacing">I enjoy building things, exploring new technologies and</text>
<text x="${tx}" y="215" font-size="18" fill="${C.muted}" textLength="${f(58 * 7.4)}" lengthAdjust="spacing">creating projects that make everyday life a little better.</text>
${c1.svg}
${c2.svg}
</g>`;
  write('hero.svg', svg(W, H, body, 'scheintruegt - I enjoy building things, exploring new technologies and creating projects that make everyday life a little better. Cologne, Germany. CSS, HTML, JS, node.js, Shell, Python'));
}

// ---------- social row ----------
// The card is sliced into [cap][button]...[button][cap] images so each button
// can be its own clickable <img>; the slices tile into one seamless card.
const H_SOCIAL = 90;
const BTN_H = 46;
const BTN_GAP = 10; // gap between buttons (half on each side of a slice)
const buttons = [
  { id: 'telegram', label: 'Telegram', chars: 8, bg: '#229ED9', fg: '#FFFFFF', icon: (x, y) => glyph(ICON.telegram, x, y, 24, '#FFFFFF') },
  { id: 'discord', label: 'Discord', chars: 7, bg: '#5865F2', fg: '#FFFFFF', icon: (x, y) => glyph(ICON.discord, x, y, 24, '#FFFFFF') },
  { id: 'github', label: 'GitHub', chars: 6, bg: '#0A0B10', fg: '#FFFFFF', icon: (x, y) => glyph(GITHUB, x, y, 24, '#FFFFFF', 16) },
  { id: 'website', label: 'slat.cc/samy', chars: 12, bg: '#FFFFFF', fg: '#111111', icon: (x, y) => clickIcon(x, y, 24, '#111111') },
];

function social() {
  const pad = 16;
  const slices = buttons.map((b) => {
    const textLen = f(b.chars * (b.id === 'website' ? 8 : 8.4));
    const w = pad + 24 + 10 + textLen + pad;
    const sliceW = Math.round(w + BTN_GAP);
    const x = (sliceW - w) / 2;
    const y = (H_SOCIAL - BTN_H) / 2;
    const body =
      `<rect width="${sliceW}" height="${H_SOCIAL}" fill="${C.card}"/>` +
      `<rect x="${f(x)}" y="${y}" width="${f(w)}" height="${BTN_H}" rx="16" fill="${b.bg}"/>` +
      b.icon(x + pad, y + (BTN_H - 24) / 2) +
      `<text x="${f(x + pad + 24 + 10)}" y="${y + 29}" font-size="16" font-weight="700" fill="${b.fg}" textLength="${textLen}" lengthAdjust="spacing">${b.label}</text>`;
    write(`social-${b.id}.svg`, svg(sliceW, H_SOCIAL, body, b.label));
    return { id: b.id, w: sliceW };
  });
  const used = slices.reduce((s, b) => s + b.w, 0);
  const left = Math.floor((W - used) / 2);
  const right = W - used - left;
  const r = 28;
  const v = H_SOCIAL - 2 * r;
  write('social-cap-left.svg', svg(left, H_SOCIAL, `<path d="M${left} 0H${r}a${r} ${r} 0 0 0-${r} ${r}v${v}a${r} ${r} 0 0 0 ${r} ${r}H${left}z" fill="${C.card}"/>`, ''));
  write('social-cap-right.svg', svg(right, H_SOCIAL, `<path d="M0 0H${right - r}a${r} ${r} 0 0 1 ${r} ${r}v${v}a${r} ${r} 0 0 1-${r} ${r}H0z" fill="${C.card}"/>`, ''));
  return { left, right, slices };
}

// ---------- about ----------
function about() {
  const pad = 26;
  const rowH = 46;
  const gap = 8;
  const top = 90;
  const items = [
    ['Fullstack-Developer', (x, y) => glyph(ICON.code, x, y, 18, C.text)],
    // Fedora: the logo replaces the grey circle (third value).
    ['Fedora User', (x, y) => glyph(FEDORA_BADGE, x - 5, y - 5, 28, C.icon) + glyph(FEDORA_F, x - 5, y - 5, 28, '#fff'), true],
    ['Open Source Lover', (x, y) => glyph(ICON.heart, x, y, 18, C.text)],
    ['Google Hater', (x, y) => `<circle cx="${f(x + 9)}" cy="${f(y + 9)}" r="7" fill="none" stroke="${C.text}" stroke-width="2"/><path d="M${f(x + 4)} ${f(y + 14)}L${f(x + 14)} ${f(y + 4)}" stroke="${C.text}" stroke-width="2"/>`],
    ['Goat', (x, y) => glyph(ICON.star, x, y, 18, C.text)],
  ];
  const H = top + items.length * rowH + (items.length - 1) * gap + pad;
  const rows = items
    .map(([label, icon, bare], i) => {
      const y = top + i * (rowH + gap);
      return (
        `<rect x="${pad}" y="${y}" width="${W - 2 * pad}" height="${rowH}" rx="16" fill="${C.item}"/>` +
        (bare ? '' : `<circle cx="${pad + 24}" cy="${y + rowH / 2}" r="14" fill="${C.icon}"/>`) +
        icon(pad + 24 - 9, y + rowH / 2 - 9) +
        `<text x="${pad + 52}" y="${y + 29}" font-size="17.5" fill="${C.text}">${label}</text>` +
        `<text x="${W - pad - 20}" y="${y + 28}" font-size="13" font-weight="600" text-anchor="end" fill="${C.blobDim}" letter-spacing="1">${String(i + 1).padStart(2, '0')}</text>`
      );
    })
    .join('\n');
  // heading: slowly turning scalloped badge with a feather, title, fading accent line
  const bx = pad + 20;
  const by = pad + 20;
  const body = `<rect width="${W}" height="${H}" rx="28" fill="${C.card}"/>
<defs><linearGradient id="line"><stop offset="0" stop-color="${C.accent}"/><stop offset=".12" stop-color="${C.blobDim}" stop-opacity=".7"/><stop offset="1" stop-color="${C.blobDim}" stop-opacity="0"/></linearGradient></defs>
<g><path d="${radial(bx, by, 18.5, 8, 0.085, Math.PI / 8)}" fill="${C.blob}">${spin(bx, by, 40)}</path></g>
<g transform="translate(${bx} ${by}) rotate(35) translate(0 11)"><path d="M0 0C8 -4 8 -16 0 -22C-8 -16 -8 -4 0 0Z" fill="${C.card}"/><path d="M0 2V-18" stroke="${C.blob}" stroke-width="1.6" stroke-linecap="round"/></g>
<text x="${pad + 52}" y="${by + 10}" font-size="29" font-weight="600" fill="${C.text}">About me</text>
<rect x="${pad}" y="${top - 18}" width="${W - 2 * pad}" height="2" rx="1" fill="url(#line)"/>
${rows}`;
  write('about.svg', svg(W, H, body, 'About me: Fullstack-Developer, Fedora User, Open Source Lover, Google Hater, Goat'));
}

mkdirSync(outDir, { recursive: true });
hero();
const s = social();
about();
console.log(JSON.stringify(s));
