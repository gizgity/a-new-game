// Render rev2 SVG → PNG nền trong suốt, và ảnh so sánh rev1/rev2 trên nền tối. Chạy từ repo root.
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
const svgs = readdirSync(here).filter(f => f.endsWith('.svg'));
for (const s of svgs) shot(pathToFileURL(join(here, s)).href, 512, 600, join(here, s.replace('.svg', '.png')));
for (const gray of [false, true]) {
  const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#22232A;color:#F2F2F4;font:700 20px "Segoe UI",sans-serif;${gray ? 'filter:grayscale(1)' : ''}}
  main{display:flex;gap:24px;padding:16px;align-items:flex-end}figure{margin:0;text-align:center}</style><main>
  <figure><img src="../rev1/regent-p1-idle.png" width="512"><figcaption>rev1</figcaption></figure>
  <figure><img src="regent-p1-idle.png" width="512"><figcaption>rev2</figcaption></figure></main>`;
  const page = join(here, '.cmp.html');
  writeFileSync(page, html);
  shot(pathToFileURL(page).href, 1090, 690, join(here, gray ? 'compare-idle-gray.png' : 'compare-idle.png'));
  rmSync(page);
}
console.log('ok');
