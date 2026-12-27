// Draws the SVGs in assets/ from public GitHub data. No dependencies, no token.
// Run: node scripts/build.mjs
import { writeFile, mkdir } from 'node:fs/promises';

const USER = 'rrrr08';
const OUT = new URL('../assets/', import.meta.url);

// ---- Edit these -----------------------------------------------------------
const ABOUT = [
  ['Name', 'Rudraksh Fanse'],
  ['Role', 'Full-stack and AI developer'],
  ['Languages', 'TypeScript, Python'],
  ['Web', 'Next.js, FastAPI, Tailwind CSS'],
  ['Data', 'PostgreSQL, MongoDB, Redis, Firebase'],
  ['AI', 'PyTorch, RAG, LangGraph, Gemini'],
  ['Open source', 'Merged into djangoproject.com'],
];
const PROJECTS = [
  { file: 'heirloom', name: 'Heirloom', tag: 'RAG engine', accent: '#fdba74',
    text: ["Answers questions from a family's voice", 'archive and plays the clip as proof.'], tech: 'FastAPI · React · MongoDB Atlas' },
  { file: 'enfinity', name: 'Enfinity Vision', tag: 'Computer vision', accent: '#6ee7b7',
    text: ['Labels off-road terrain in photos with', 'a fine-tuned DINOv2 segmentation model.'], tech: 'PyTorch · Next.js · Hugging Face' },
  { file: 'joy-juncture', name: 'Joy Juncture', tag: 'E-commerce', accent: '#fcd34d',
    text: ['A board game store with playable games,', 'events, points and leaderboards.'], tech: 'Next.js · Firebase · Redis' },
  { file: 'genesis', name: 'Genesis', tag: 'AI agents', accent: '#7dd3fc',
    text: ['Writes blogs, posts and images from chat,', 'with agents that plan, write and review.'], tech: 'LangGraph · FastAPI · Next.js' },
  { file: 'long-wait-fund', name: 'Long Wait Fund', tag: 'AI for good', accent: '#f9a8d4',
    text: ['Predicts which shelter pets will wait', 'longest and steers gifts to them first.'], tech: 'JavaScript · Python' },
  { file: 'prism', name: 'PRISM', tag: 'Developer tool', accent: '#a5b4fc',
    text: ['Turns a public web page into a cached', 'REST API, using vision to find the schema.'], tech: 'Next.js · FastAPI · Playwright' },
];
// ---------------------------------------------------------------------------

const MONO = "ui-monospace,SFMono-Regular,'Cascadia Code',Consolas,'DejaVu Sans Mono',monospace";
const SANS = "-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const BG = '#0b1220', LINE = '#24324a', TEXT = '#e6edf6', DIM = '#93a4bd', GREEN = '#4ade80';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const svg = (w, h, label, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">\n${body}\n</svg>\n`;
const frame = (w, h) => `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="12" fill="${BG}" stroke="${LINE}"/>`;

async function get(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'profile-readme' }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`${url} returned ${res.status}`);
  return res.text();
}

export function parseDays(html) {
  const counts = new Map();
  for (const m of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contribution/g))
    counts.set(m[1], m[2] === 'No' ? 0 : Number(m[2].replace(/,/g, '')));
  const days = [];
  for (const [tag] of html.matchAll(/<td[^>]*\bdata-date="[^>]*>/g)) {
    const date = tag.match(/data-date="([^"]+)"/)[1];
    const id = tag.match(/\bid="([^"]+)"/)?.[1];
    if (!counts.has(id)) throw new Error(`No contribution count for ${date}`);
    days.push({ date, count: counts.get(id) });
  }
  if (days.length < 360) throw new Error(`Expected a year of days, got ${days.length}`);
  return days.sort((a, b) => a.date.localeCompare(b.date));
}

// GitHub's headline total can differ from the sum of the daily counts, so use
// the headline: it is the number visitors see on the profile itself.
export function parseTotal(html) {
  const m = html.match(/([\d,]+)\s+contributions?\s+in the last year/);
  if (!m) throw new Error('No yearly total found');
  return Number(m[1].replace(/,/g, ''));
}

export function summarise(days, total) {
  let run = 0, streak = 0;
  for (const d of days) streak = Math.max(streak, (run = d.count ? run + 1 : 0));
  return {
    total,
    active: days.filter((d) => d.count).length,
    best: Math.max(...days.map((d) => d.count)),
    streak,
  };
}

function banner() {
  const w = 840, h = 320;
  const art = ['██████╗ ███████╗', '██╔══██╗██╔════╝', '██████╔╝█████╗  ', '██╔══██╗██╔══╝  ', '██║  ██║██║     ', '╚═╝  ╚═╝╚═╝     '];
  // Drawn as blocks, so the monogram looks the same whatever font the reader has.
  const cell = 13;
  const blocks = art.flatMap((row, y) => [...row].map((c, x) => (c === '█' ? `<rect x="${46 + x * cell}" y="${106 + y * cell * 1.7}" width="${cell - 1.5}" height="${cell * 1.7 - 2}" rx="1.5" class="b" style="animation-delay:${(x * 0.05).toFixed(2)}s"/>` : ''))).join('');
  const rows = ABOUT.map(([k, v], i) => {
    const y = 122 + i * 25;
    return `<text x="300" y="${y}" fill="${GREEN}">${esc(k)}</text><text x="420" y="${y}" fill="${TEXT}">${esc(v)}</text>`;
  }).join('\n');
  return svg(w, h, `Terminal window. ${ABOUT.map((r) => r.join(': ')).join('. ')}.`, `<style>
.b{fill:url(#g);animation:p 4s ease-in-out infinite}
.c{animation:k 1.1s steps(1) infinite}
@keyframes p{50%{opacity:.55}}
@keyframes k{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){.b,.c{animation:none}}
</style>
<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="46" y1="100" x2="254" y2="240"><stop stop-color="${GREEN}"/><stop offset="1" stop-color="#38bdf8"/></linearGradient></defs>
${frame(w, h)}
<path d="M.5 40.5h${w - 1}" stroke="${LINE}"/>
<circle cx="22" cy="21" r="5.5" fill="#f87171"/><circle cx="41" cy="21" r="5.5" fill="#fbbf24"/><circle cx="60" cy="21" r="5.5" fill="${GREEN}"/>
<g font-family="${MONO}" font-size="15">
<text x="${w / 2}" y="26" fill="${DIM}" font-size="13" text-anchor="middle">${USER}@github: ~</text>
<text x="300" y="80" fill="${DIM}">$ <tspan fill="${TEXT}">whoami</tspan></text>
${rows}
<text x="300" y="${122 + ABOUT.length * 25}" fill="${DIM}">$</text><rect class="c" x="318" y="${109 + ABOUT.length * 25}" width="9" height="17" fill="${GREEN}"/>
</g>
${blocks}`);
}

function city(days, s) {
  const w = 840, h = 380;
  const tx = 11, ty = 5.2, ox = 172, oy = 70;
  const first = new Date(days[0].date + 'T00:00:00Z').getUTCDay();
  const cells = days.map((d, i) => ({ ...d, col: Math.floor((i + first) / 7), row: (i + first) % 7 }));
  cells.sort((a, b) => a.col + a.row - (b.col + b.row));
  const shades = [['#1c2a40', '#152033', '#111a2a'], ['#0f766e', '#0b5750', '#083f3a'], ['#14b8a6', '#0d8478', '#0a635a'], ['#4ade80', '#22a65a', '#187a42'], ['#bbf7d0', '#5fd68b', '#3aa765']];
  const blocks = cells.map(({ col, row, count }) => {
    // Square root keeps one very busy day from flattening the rest.
    const f = s.best ? Math.sqrt(count / s.best) : 0;
    const z = count ? 6 + f * 58 : 2;
    const [top, left, right] = shades[count ? Math.min(4, 1 + Math.floor(f * 3.99)) : 0];
    const x = ox + (col - row) * tx, y = oy + (col + row) * ty - z, a = tx * 0.9, b = ty * 0.9;
    const n = (v) => +v.toFixed(1);
    return `<path fill="${top}" d="M${n(x)} ${n(y - b)}l${n(a)} ${n(b)}l${n(-a)} ${n(b)}l${n(-a)} ${n(-b)}z"/><path fill="${left}" d="M${n(x - a)} ${n(y)}l${n(a)} ${n(b)}v${n(z)}l${n(-a)} ${n(-b)}z"/><path fill="${right}" d="M${n(x + a)} ${n(y)}l${n(-a)} ${n(b)}v${n(z)}l${n(a)} ${n(-b)}z"/>`;
  }).join('\n');
  const stats = [[s.total, 'contributions'], [s.active, 'active days'], [s.best, 'busiest day'], [s.streak, 'longest streak']];
  const boxes = stats.map(([v, l], i) => `<text x="${32 + (i % 2) * 150}" y="${282 + Math.floor(i / 2) * 58}" fill="${TEXT}" font-size="28" font-weight="700">${v}</text><text x="${32 + (i % 2) * 150}" y="${301 + Math.floor(i / 2) * 58}" fill="${DIM}" font-size="13">${l}</text>`).join('');
  return svg(w, h, `The last year on GitHub: ${stats.map((r) => r.join(' ')).join(', ')}.`, `${frame(w, h)}
<g font-family="${SANS}"><text x="${w - 32}" y="42" text-anchor="end" fill="${TEXT}" font-size="17" font-weight="600">A year of contributions, as a city</text>
<text x="${w - 32}" y="63" text-anchor="end" fill="${DIM}" font-size="13">One block per day. Taller means busier.</text>${boxes}</g>
${blocks}`);
}

function card(p) {
  const w = 412, h = 158;
  return svg(w, h, `${p.name}. ${p.text.join(' ')} ${p.tech}.`, `${frame(w, h)}
<g font-family="${SANS}"><text x="22" y="38" fill="${p.accent}" font-size="19" font-weight="700">${esc(p.name)}</text>
<text x="${w - 22}" y="37" text-anchor="end" fill="${DIM}" font-size="13">${esc(p.tag)}</text>
${p.text.map((t, i) => `<text x="22" y="${70 + i * 22}" fill="${TEXT}" font-size="15.5">${esc(t)}</text>`).join('')}
<text x="22" y="134" fill="${DIM}" font-size="13" font-family="${MONO}">${esc(p.tech)}</text></g>`);
}

// Fetch first: if GitHub is down or its markup changes, nothing is overwritten.
const html = await get(`https://github.com/users/${USER}/contributions`);
const days = parseDays(html), stats = summarise(days, parseTotal(html));
await mkdir(OUT, { recursive: true });
await Promise.all([
  writeFile(new URL('banner.svg', OUT), banner()),
  writeFile(new URL('city.svg', OUT), city(days, stats)),
  ...PROJECTS.map((p) => writeFile(new URL(`${p.file}.svg`, OUT), card(p))),
]);
console.log(stats);
