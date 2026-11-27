// Ghép 7 PNG rev3 thành concept-sheet.png (màu) và concept-sheet-gray.png bằng headless Chrome. Chỉ xếp và gắn nhãn, không sửa ảnh.
// Chạy từ repo root: node docs/dungeon-redesign/planning/references/DR-P4-CONCEPT-03/rev3/sheet.mjs
import {spawnSync} from 'node:child_process';
import {writeFileSync, mkdirSync, rmSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const profile = resolve('.tmp/regent-chrome');
mkdirSync(profile, {recursive: true});
const LABELS = {
  'p1-idle': 'Pha 1 · Đứng', 'p1-lance': 'Pha 1 · Xuyên tuyến', 'p1-fan': 'Pha 1 · Quạt', 'p1-seals': 'Pha 1 · Hai ấn',
  'transform': 'Chuyển pha 1,4s', 'p2-slam': 'Pha 2 · Nện', 'death': 'Chết · dọn',
};
for (const gray of [false, true]) {
  const cells = Object.entries(LABELS).map(([n, l]) => `<figure><img src="regent-${n}.png"><figcaption>${l}</figcaption></figure>`).join('');
  const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#22232A;color:#F2F2F4;font:700 22px "Segoe UI",sans-serif;${gray ? 'filter:grayscale(1)' : ''}}
  main{display:grid;grid-template-columns:repeat(4,420px);padding:12px}figure{margin:0;text-align:center}
  img{width:400px;height:400px;object-fit:contain}figcaption{height:40px}</style><main>${cells}</main>`;
  const page = join(here, '.sheet.html');
  writeFileSync(page, html);
  const out = join(here, gray ? 'concept-sheet-gray.png' : 'concept-sheet.png');
  const r = spawnSync(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', '--disable-extensions', '--hide-scrollbars',
    '--allow-file-access-from-files', '--force-device-scale-factor=1', `--user-data-dir=${profile}`, '--window-size=1704,920',
    `--screenshot=${out}`, pathToFileURL(page).href], {encoding: 'utf8'});
  rmSync(page);
  if (r.status) throw Error(r.stderr.slice(-600));
}
console.log('ok');
