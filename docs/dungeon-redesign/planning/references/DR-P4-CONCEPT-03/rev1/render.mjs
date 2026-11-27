// Render regent-*.svg → PNG nền trong suốt + concept-sheet.png (màu và thang xám) bằng headless Chrome.
// Chạy từ repo root: node docs/dungeon-redesign/planning/references/DR-P4-CONCEPT-03/rev1/render.mjs
import {spawnSync} from 'node:child_process';
import {readdirSync, writeFileSync, mkdirSync, rmSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const profile = resolve('.tmp/regent-chrome');
mkdirSync(profile, {recursive: true});
function shot(url, w, h, out) {
  const r = spawnSync(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', '--disable-extensions', '--hide-scrollbars',
    '--allow-file-access-from-files', '--force-device-scale-factor=1', '--default-background-color=00000000',
    `--user-data-dir=${profile}`, `--window-size=${w},${h}`, `--screenshot=${out}`, url], {encoding: 'utf8'});
  if (r.status) throw Error(r.stderr.slice(-600));
}
const LABELS = {
  'p1-idle': 'Pha 1 · Đứng', 'p1-lance': 'Pha 1 · Xuyên tuyến', 'p1-fan': 'Pha 1 · Quạt',
  'p1-seals': 'Pha 1 · Hai ấn', 'transform': 'Chuyển pha 1,4s', 'p2-slam': 'Pha 2 · Nện', 'death': 'Chết · dọn',
};
const names = Object.keys(LABELS);
for (const n of names) shot(pathToFileURL(join(here, `regent-${n}.svg`)).href, 512, 512, join(here, `regent-${n}.png`));
for (const gray of [false, true]) {
  const cells = names.map(n => `<figure><img src="regent-${n}.png"><figcaption>${LABELS[n]}</figcaption></figure>`).join('');
  const html = `<!doctype html><meta charset="utf-8"><style>
  body{margin:0;background:#22232A;font:700 22px "Segoe UI",sans-serif;color:#F2F2F4;${gray ? 'filter:grayscale(1);' : ''}}
  main{display:grid;grid-template-columns:repeat(4,420px);gap:0;padding:12px}
  figure{margin:0;text-align:center}img{width:400px;height:400px}figcaption{height:40px}</style><main>${cells}</main>`;
  const page = join(here, '.sheet.html');
  writeFileSync(page, html);
  shot(pathToFileURL(page).href, 1704, 920, join(here, gray ? 'concept-sheet-gray.png' : 'concept-sheet.png'));
  rmSync(page);
}
console.log(readdirSync(here).filter(f => f.endsWith('.png')).join(' '));
