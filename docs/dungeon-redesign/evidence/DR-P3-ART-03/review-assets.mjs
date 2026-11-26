import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Run from the repository root. --export rebuilds the two WebP files before review.
const evidence = 'docs/dungeon-redesign/evidence/DR-P3-ART-03';
const reference = 'docs/dungeon-redesign/planning/references/DR-P3-CONCEPT-03';
const source = 'docs/dungeon-redesign/art/DR-P3-ART-03/header-source-v1.png';
const runtime = 'public/assets/dungeon/p3';
const fixture = resolve('.tmp/dr-p3-art03-review');
const chrome = process.argv.slice(2).find(arg => arg !== '--export')
  ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const url = path => pathToFileURL(resolve(path)).href;
mkdirSync(fixture, { recursive: true });
writeFileSync(fixture + '/export.html', '<!doctype html><meta charset="utf-8"><title>ART-03 export</title>');
cpSync(source, fixture + '/header-source.png');

const child = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-background-networking', '--no-first-run',
  '--allow-file-access-from-files', '--remote-debugging-pipe', '--user-data-dir=' + fixture + '/profile'],
{ windowsHide: true, stdio: ['ignore', 'ignore', 'pipe', 'pipe', 'pipe'] });
const [input, output] = child.stdio.slice(3);
const pending = new Map();
let sequence = 0;
let buffer = '';
let sessionId;
let browserErrors = '';
child.stderr.on('data', chunk => { browserErrors = (browserErrors + chunk).slice(-2400); });
output.setEncoding('utf8');
output.on('data', chunk => {
  buffer += chunk;
  for (let end; (end = buffer.indexOf('\0')) >= 0;) {
    const message = JSON.parse(buffer.slice(0, end));
    buffer = buffer.slice(end + 1);
    pending.get(message.id)?.(message);
  }
});
function send(method, params = {}) {
  return new Promise((done, fail) => {
    const id = ++sequence;
    const timeout = setTimeout(() => {
      pending.delete(id);
      fail(Error(method + ' timed out\n' + browserErrors));
    }, 12000);
    pending.set(id, ({ error, result }) => {
      clearTimeout(timeout);
      pending.delete(id);
      if (error) fail(Error(JSON.stringify(error)));
      else done(result);
    });
    input.write(JSON.stringify({ id, method, params, sessionId }) + '\0');
  });
}
async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  assert.equal(result.exceptionDetails, undefined, result.exceptionDetails?.exception?.description);
  return result.result.value;
}
async function navigate(href, selector) {
  const result = await send('Page.navigate', { url: href });
  assert.equal(result.errorText, undefined);
  await evaluate(`new Promise((done, fail) => {
    const timeout = setTimeout(() => fail(Error('Scene did not load: ' + location.href)), 5000);
    function ready() {
      if (location.href === ${JSON.stringify(href)} && document.readyState === 'complete' &&
          (!${JSON.stringify(selector)} || document.querySelector(${JSON.stringify(selector)}))) {
        clearTimeout(timeout);
        requestAnimationFrame(() => requestAnimationFrame(done));
      } else requestAnimationFrame(ready);
    }
    ready();
  })`);
}

const views = { M320: [320, 720], M390: [390, 844], L844safe: [844, 390], D1440: [1440, 1000] };
const cases = [
  ['M320', 'low', 'vi', 'crowd'], ['M320', 'draft', 'vi', 'normal'],
  ['M390', 'combat', 'vi', 'crowd'], ['M390', 'pause', 'en', 'normal'],
  ['L844safe', 'combat', 'vi', 'crowd'], ['L844safe', 'draft', 'en', 'normal'],
  ['D1440', 'combat', 'vi', 'normal'], ['D1440', 'reject', 'en', 'normal'],
  ['M390', 'combat', 'vi', 'crowd', true],
  ...['NW', 'NE', 'SW', 'SE'].map(corner => ['M390', 'combat', 'vi', corner]),
];
const assets = { header: 'panel-header-v1.webp', portrait: 'hp-portrait-v1.webp', seal: 'fractured-seal-v1.svg' };

try {
  const browser = await send('Browser.getVersion');
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  ({ sessionId } = await send('Target.attachToTarget', { targetId, flatten: true }));
  await send('Page.enable');
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await navigate(url(fixture + '/export.html'), '');

  if (process.argv.includes('--export')) {
    const exports = await evaluate(`(async () => {
      const source = new Image();
      source.src = 'header-source.png';
      await source.decode();
      if (source.naturalWidth !== 2172 || source.naturalHeight !== 724) throw Error('Unexpected production frame');
      const canvas = document.createElement('canvas');
      canvas.width = 1086; canvas.height = 362;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(source, 0, 0, 1086, 362);
      const header = canvas.toDataURL('image/webp', .83);
      canvas.width = 80; canvas.height = 100;
      ctx.imageSmoothingQuality = 'high';
      ctx.beginPath();
      [[6,5],[70,1],[79,67],[37,99],[1,77]].forEach(([x,y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(source, 1450, 62, 480, 600, 0, 0, 80, 100);
      return { header, portrait: canvas.toDataURL('image/webp', .88) };
    })()`);
    for (const [role, data] of Object.entries(exports)) {
      assert.ok(data.startsWith('data:image/webp;base64,'));
      writeFileSync(runtime + '/' + assets[role], Buffer.from(data.split(',')[1], 'base64'));
    }
  }

  for (const rev of [2, 3, 4]) {
    const name = 'rev' + rev;
    const origin = reference + '/' + name;
    const dest = fixture + '/' + name;
    mkdirSync(dest, { recursive: true });
    for (const file of ['mockup.css', ...(rev === 2 ? [] : ['mockup.html', 'mockup.js',
      rev === 3 ? 'glyphs.js' : 'floating-stick.js'])]) cpSync(origin + '/' + file, dest + '/' + file);
  }
  cpSync(reference + '/rev3/scene', fixture + '/rev3/scene', { recursive: true });
  cpSync(reference + '/rev3/art', fixture + '/rev3/art', { recursive: true });
  for (const file of Object.values(assets)) cpSync(runtime + '/' + file, fixture + '/rev3/art/' + file);

  for (const rev of [3, 4]) {
    const folder = fixture + '/rev' + rev;
    const prefix = rev === 3 ? 'art/' : '../rev3/art/';
    const css = readFileSync(folder + '/mockup.css', 'utf8');
    const js = readFileSync(folder + '/mockup.js', 'utf8');
    writeFileSync(folder + '/production.css', css.replace('"../rev3/mockup.css"', '"../rev3/production.css"')
      .replaceAll('art/descent.png', 'art/' + assets.header).replaceAll('art/seal.png', 'art/' + assets.seal)
      + `\n#screen .portrait-seal{background:transparent url('${prefix}${assets.portrait}') center/100% 100% no-repeat border-box;}\n`);
    writeFileSync(folder + '/production.js', js.replaceAll('art/descent.png', 'art/' + assets.header)
      .replaceAll('art/seal.png', 'art/' + assets.seal));
    writeFileSync(folder + '/production.html', readFileSync(folder + '/mockup.html', 'utf8')
      .replace('mockup.css', 'production.css').replace('mockup.js', 'production.js'));
  }

  await navigate(url(fixture + '/export.html'), '');
  const geometry = await evaluate(`(async () => Promise.all(${JSON.stringify(Object.entries(assets))}.map(async ([role,file]) => {
    const image = new Image(); image.src='rev3/art/'+file; await image.decode();
    const canvas = document.createElement('canvas');
    const width = canvas.width = role==='seal'?100:image.naturalWidth;
    const height = canvas.height = role==='seal'?100:image.naturalHeight;
    const ctx = canvas.getContext('2d'); ctx.drawImage(image,0,0,width,height);
    const pixel = (x,y) => [...ctx.getImageData(x,y,1,1).data];
    return { role,width,height,center:pixel(width/2,height/2),
      corners:[[0,0],[width-1,0],[0,height-1],[width-1,height-1]].map(([x,y])=>pixel(x,y)[3]) };
  })))()`);
  assert.deepEqual(geometry.map(({ width, height }) => [width, height]), [[1086,362],[80,100],[100,100]]);
  for (const asset of geometry) {
    assert.ok(asset.corners.every(a => a === (asset.role === 'header' ? 255 : 0)), asset.role);
    assert.equal(asset.center[3], 255);
  }
  assert.ok(Math.max(...geometry[2].center.slice(0, 3)) <= 40, 'seal center must stay dark');

  const frames = JSON.parse(readFileSync(reference + '/rev3/scene/frames.json', 'utf8'));
  const captures = [];
  for (const [view, state, lang, scene, gray = false] of cases) {
    const [width, height] = views[view];
    const rev = view === 'D1440' ? 3 : 4;
    const params = new URLSearchParams({ view, state, lang, scene });
    const file = [view, state, scene, ...(gray ? ['gray'] : [])].join('-') + '.png';
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    await navigate(url(fixture + '/rev' + rev + '/production.html') + '?' + params, '.portrait-seal');
    const metrics = await evaluate(String.raw`(async () => {
      const bounds = e => { const b=e.getBoundingClientRect(); return [b.x,b.y,b.width,b.height]; };
      const portrait=document.querySelector('.portrait-seal'), hp=document.querySelector('.hp-value b');
      const header=document.querySelector('.sheet-header'), title=header?.querySelector('h1');
      const control=document.querySelector('.combat.main');
      const assetLoaded = target => !!target?.includes('-v1.');
      const imageUrls = [
        getComputedStyle(portrait).backgroundImage,
        getComputedStyle(document.querySelector('.tools button')).backgroundImage,
        ...(header?[getComputedStyle(header).backgroundImage]:[])
      ];
      for (const style of imageUrls) {
        const source = /url\("([^"]+)"\)/.exec(style)?.[1];
        if (!assetLoaded(source)) throw Error('Production export absent: '+style);
        const image = new Image(); image.src=source; await image.decode();
      }
      if (${gray}) document.querySelector('#screen').style.filter='grayscale(1)';
      return { world: bounds(document.querySelector('.world')), portrait:bounds(portrait),
        hp:{value:hp.textContent,bounds:bounds(hp)},
        main:{bounds:bounds(control),glyph:bounds(control.querySelector('img'))},
        hud:[...document.querySelectorAll('.vitals,.chapter,.tools,.reward,.combat,.stick,.desktop-keys')]
          .map(element => ({ name:element.className, bounds:bounds(element) })),
        header:header?{bounds:bounds(header),title:bounds(title),text:title.textContent,
          overflow:title.scrollWidth>title.clientWidth}:null };
    })()`);
    assert.deepEqual(metrics.world, [0, 0, width, height]);
    assert.deepEqual(metrics.portrait.slice(2), [40, 50]);
    assert.ok(metrics.hp.bounds[0] >= metrics.portrait[0] + metrics.portrait[2]);
    assert.equal(metrics.hp.value, state === 'low' ? '18' : '41');
    assert.ok(metrics.main.bounds[2] >= 44 && metrics.main.glyph[2] <= metrics.main.bounds[2] * .72);
    if (metrics.header) {
      const [x, y, w, h] = metrics.header.bounds;
      const [tx, ty, tw, th] = metrics.header.title;
      assert.ok(!metrics.header.overflow && tx >= x && ty >= y && tx+tw <= x+w && ty+th <= y+h, file);
    }
    const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    writeFileSync(evidence + '/' + file, Buffer.from(shot.data, 'base64'));
    const playerBounds = frames.find(frame => frame.id === view && frame.corner === scene)?.playerBounds;
    const overlap = playerBounds && metrics.hud.filter(({ bounds: [x,y,w,h] }) => {
      const [px,py,pw,ph] = playerBounds;
      return px < x+w && x < px+pw && py < y+h && y < py+ph;
    }).map(({ name }) => name);
    captures.push({ file, view, width, height, state, scene, gray, lang, referenceLayout: 'rev' + rev,
      ...metrics, playerBounds, overlap });
  }
  writeFileSync(evidence + '/browser-v1.json', JSON.stringify({ browser: browser.product, geometry, captures }, null, 2) + '\n');
  console.log(`${captures.length} capture P1 rev2 với export production, ${browser.product}`);
} finally {
  child.kill();
}
