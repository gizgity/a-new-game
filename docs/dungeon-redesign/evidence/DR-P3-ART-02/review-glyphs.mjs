import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Run from repository root after npm run build. The review opens a local fixture.
const evidence = 'docs/dungeon-redesign/evidence/DR-P3-ART-02';
const reference = 'docs/dungeon-redesign/planning/references/DR-P3-CONCEPT-02';
const chrome = process.argv[2] ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const { glyphs, sources, target } = JSON.parse(readFileSync(evidence + '/bindings-v1.json', 'utf8'));
const { layouts } = JSON.parse(readFileSync(reference + '/capture-v1.json', 'utf8'));
const byId = Object.fromEntries(glyphs.map(glyph => [glyph.id, glyph]));
const targetManifest = JSON.parse(readFileSync(target.manifest, 'utf8'));
assert.deepEqual(glyphs.map(({id}) => id), targetManifest.glyphs.map(({id}) => id));
assert.equal(createHash('sha256').update(readFileSync(target.path)).digest('hex'), target.sha256);
assert.equal(target.sha256, targetManifest.approval.targetSha256);
const files = new Map();
for (const [name, asset] of Object.entries(sources)) {
  const bytes = readFileSync(asset.path);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.sha256, name);
  assert.deepEqual(readFileSync(asset.path.replace('public/', 'dist/')), bytes);
  files.set(name + '.svg', bytes);
}
for (const name of ['inventory', 'sockets', 'corners', ...layouts.map(l => l.key + '-compare')]) {
  const path = `${reference}/${name}-v1.png`;
  const bytes = readFileSync(path);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), targetManifest.outputs.find(file => file.path === path).sha256);
  files.set(name + '.png', bytes);
}
for (const name of ['control-ring', 'control-power']) {
  files.set(name + '.svg', readFileSync(`public/assets/ui/${name}.svg`));
}

const icon = (id, size, mono = false) => {
  const { source, symbol, color } = byId[id];
  return `<svg class="glyph" width="${size}" height="${size}" data-size="${size}" data-id="${id}"
    viewBox="0 0 24 24" style="color:${color};${mono ? 'filter:grayscale(1)' : ''}" aria-hidden="true">
    <use href="${source}.svg#${symbol}"></use></svg>`;
};
const position = (x, y) => `left:${x}px;top:${y}px`;
const box = (body, x, y, style = '') => `<div class="positioned" style="${position(x, y)};${style}">${body}</div>`;
const frame = (path, x, y, width, height, cutX = 0, cutY = 0) =>
  box('', x, y, `width:${width}px;height:${height}px;background:url(${path}.png) -${cutX}px -${cutY}px`);
const control = (id, x, y, ready = false) => {
  const status = ready ? null : { A5: '2.4 s', Flask: '1', Auto: 'Bật' }[id];
  const cooldown = id === 'A5' && !ready ? ' cooldown' : '';
  const shape = ['A4', 'A5', 'A7'].includes(id) ? 'power' : 'ring';
  return box(`<div class="control ${shape}${cooldown}" style="--tint:${byId[id].color}">${icon(id, 24)}${status ? `<span>${status}</span>` : ''}</div>`, x-22, y-22);
};
const style = `
  *{box-sizing:border-box}body{margin:0;position:relative;display:flow-root;color:#edf7f5;background:#0b1018;font:13px Arial,sans-serif}
  .positioned{position:absolute} .glyph{display:block;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:square;stroke-linejoin:miter}
  h1{font-size:20px;margin:10px 14px} small{display:block;color:#b8d5d8;margin:0 14px}
  .row{display:grid;grid-template-columns:38px 61px 61px 61px 61px;align-items:center;border-bottom:1px solid #203743;padding:2px 4px;min-height:29px}
  .row>div{position:relative;background-color:#101c27} .group{position:absolute;top:69px} .heading{color:#b8d5d8;font-size:11px}
  .control{display:grid;place-items:center;position:relative;width:44px;height:44px;isolation:isolate;
    background:#101b24;border:1px solid color-mix(in srgb,var(--tint) 64%,#182b37);border-radius:9px}
  .control::before{content:'';position:absolute;inset:0;background:center/cover no-repeat url(control-ring.svg);z-index:-1}
  .control.power::before{background-image:url(control-power.svg)}
  .control .glyph{transform:translateY(-1px)}.control.cooldown{border-color:#355063}
  .control.cooldown .glyph{opacity:.47;transform:translateY(-3px)}
  .control.cooldown::after{content:'';inset:2px;position:absolute;border-radius:50%;border:2px solid transparent;border-top-color:#d7e7eb;border-right-color:#d7e7eb;transform:rotate(32deg)}
  .control span{font-size:9px;font-weight:bold;position:absolute;bottom:2px;left:5px;background:#101b24;color:#edf7f5;z-index:1}
`;
const pages = new Map();
function page(name, width, height, body, filter = '') {
  const html = `<!doctype html><html lang="vi"><meta charset="utf-8"><title>${name}</title><style>${style}</style>
    <body style="width:${width}px;height:${height}px;overflow:hidden;${filter}">${body}</body></html>`;
  files.set(name + '.html', html);
  pages.set(name, { width, height });
}

const rows = glyphs.map(({ id, targetCells: [[x24,y24], [x18,y18]] }) => `<div class="row"><b>${id}</b>
  <div style="width:24px;height:24px;background-image:url(inventory.png);background-position:-${x24}px -${y24}px"></div><div>${icon(id,24)}</div>
  <div style="width:18px;height:18px;background-image:url(inventory.png);background-position:-${x18}px -${y18}px"></div><div>${icon(id,18,true)}</div></div>`);
const headings = '<div class="row heading"><b>ID</b><b>Đích 24</b><b>SVG 24</b><b>Đích 18</b><b>SVG 18</b></div>';
page('glyphs', 654, 465, `<h1>DR-P3-GLYPH-T01 rev1 và SVG production</h1><small>1:1 CSS px · màu ở 24 px · grayscale ở 18 px</small>` +
  [0,10].map((start, group) => `<section class="group" style="left:${14+group*320}px">${headings}${rows.slice(start,start+10).join('')}</section>`).join('') +
  control('A5',37,427,true) + box('A5 sẵn sàng',67,420) + control('A5',186,427) + box('A5 đang hồi · thời gian mẫu',216,420));

for (const { key, width, height, controls, playRect } of layouts) {
  const background = frame(key + '-compare', 0, 34, width, height, 16, 84);
  const [left, top, playWidth, playHeight] = playRect;
  for (const { x, y, hitArea } of controls) {
    const half = hitArea / 2;
    assert.ok(x+half < left || x-half > left+playWidth || y+half < top || y-half > top+playHeight,key);
  }
  const blankLane = { M320:[166,569,144,140], M390:[201,695,180,140], L844:[707,195,128,176] }[key];
  const lane = blankLane ? box('',blankLane[0],blankLane[1]+34,`width:${blankLane[2]}px;height:${blankLane[3]}px;background:#0d1924`) : '';
  const preview = controls.map(({ id, x, y }) => control(id, x, y+34)).join('');
  const caption = `<h1 style="font-size:14px">${width} × ${height} · P1 rev2 seed 808 + SVG</h1>`;
  page(key, width, height + 34, background + lane + preview + caption);
  if (key === 'M390' || key === 'D1440') page(key + '-grayscale', width, height + 34, background + lane + preview + caption, 'filter:grayscale(1)');
}

page('corners', 940, 399, frame('corners', 0, 0, 940, 399) +
  box('P1 rev2 seed 808 · Bốn góc và glyph SVG production cùng tỷ lệ', 15, 9, 'font-weight:bold;font-size:20px;background:#0b1018;padding-right:100px') +
  Array.from({length:4}, (_, i) => ['A4','A5','A7','Dash','Flask','Auto'].map((id, n) =>
    control(id, 60+i*232+(n%3)*48, 292+Math.floor(n/3)*52)).join('')).join(''));

const socket = (id, x, y) => box(icon(id,18), x,y,'background:#192a35');
page('sockets', 320, 754, frame('sockets', 0, 34, 320, 720, 348, 84) +
  '<h1 style="font-size:15px">P1 rev2 · SVG 18 px trong socket</h1>' +
  socket('P1',30,132) + socket('P1',30,166) + socket('P2',94,166));

const fixture = resolve('.tmp/dr-p3-art02-review');
mkdirSync(fixture,{recursive:true});
for (const [name, bytes] of files) writeFileSync(resolve(fixture,name),bytes);
const child = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-background-networking', '--no-first-run',
  '--allow-file-access-from-files',
  '--user-data-dir=' + resolve('.tmp/dr-p3-art02-profile'), '--remote-debugging-pipe'],
{ windowsHide:true, stdio:['ignore','ignore','pipe','pipe','pipe'] });
const [input, output] = child.stdio.slice(3);
let sequence = 0, buffer = '', sessionId;
let browserErrors = '';
child.stderr.on('data', chunk => { browserErrors = (browserErrors + chunk).slice(-3000); });
const pending = new Map();
output.on('data', chunk => {
  buffer += chunk.toString();
  for (let end; (end = buffer.indexOf('\0')) >= 0;) {
    const message = JSON.parse(buffer.slice(0,end));
    buffer = buffer.slice(end+1);
    pending.get(message.id)?.(message);
  }
});
function send(method, params = {}) {
  return new Promise((ok, fail) => {
    const id = ++sequence;
    const timeout = setTimeout(() => { pending.delete(id); fail(Error(method + ' timed out\n' + browserErrors)); },15000);
    pending.set(id, result => {
      clearTimeout(timeout);
      pending.delete(id);
      if (result.error) fail(Error(JSON.stringify(result.error)));
      else ok(result.result);
    });
    input.write(JSON.stringify({id,method,params,sessionId})+'\0');
  });
}
async function evaluate(expression) {
  const result = await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  assert.equal(result.exceptionDetails, undefined, result.exceptionDetails?.exception?.description);
  return result.result.value;
}
const dimensions = [];
const snapshots = [];
async function capture(name, viewport, deviceScaleFactor) {
  await send('Emulation.setDeviceMetricsOverride',{...viewport,deviceScaleFactor,mobile:false});
  const url = pathToFileURL(resolve(fixture,name+'.html')).href;
  const navigation = await send('Page.navigate',{url});
  assert.equal(navigation.errorText, undefined, name);
  await evaluate(`new Promise((resolve,reject) => {
    const timeout = setTimeout(() => reject(new Error('SVG load timeout: ' + location.href + ' ' + document.title + ' ' +
      [...document.querySelectorAll('use')].filter(icon => !icon.getBBox().width).map(icon => icon.getAttribute('href')).join(', '))),5000);
    const poll = () => {
      const symbols = [...document.querySelectorAll('use')];
      if (location.href === '${url}' && document.readyState === 'complete' && symbols.length && symbols.every(icon => icon.getBBox().width > 0)) {
        clearTimeout(timeout); requestAnimationFrame(() => requestAnimationFrame(resolve));
      } else requestAnimationFrame(poll);
    }; poll();
  })`);
  if (name === 'glyphs') {
    const parsed = await evaluate(`(async () => {
      const lists = await Promise.all(['q7b.svg','p3.svg'].map(async url => [url, new DOMParser().parseFromString(await (await fetch(url)).text(),'image/svg+xml')]));
      const rows = [];
      for (const svg of document.querySelectorAll('.group svg.glyph')) {
        const use = svg.querySelector('use');
        const [url,id] = use.getAttribute('href').split('#');
        const doc = lists.find(([path])=>url===path)[1];
        const symbol = doc.getElementById(id);
        const size = Number(svg.dataset.size);
        const px = size * devicePixelRatio;
        const style = getComputedStyle(use);
        if (style.fill !== 'none' || style.stroke !== style.color || style.strokeWidth !== '1.6px') throw Error('Glyph style missing: '+id);
        const xml = '<svg xmlns="http://www.w3.org/2000/svg" width="'+px+'" height="'+px+'" viewBox="'+symbol.getAttribute('viewBox')+'" color="white" fill="'+style.fill+'" stroke="currentColor" stroke-width="'+style.strokeWidth+'" stroke-linecap="'+style.strokeLinecap+'" stroke-linejoin="'+style.strokeLinejoin+'">'+symbol.innerHTML+'</svg>';
        const image = new Image(); image.src = 'data:image/svg+xml,'+encodeURIComponent(xml); await image.decode();
        const canvas = document.createElement('canvas'); canvas.width=canvas.height=px;
        const ctx = canvas.getContext('2d'); ctx.drawImage(image,0,0);
        const alpha=ctx.getImageData(0,0,px,px).data;
        let ink=0, edge=0;
        for(let y=0;y<px;y++) for(let x=0;x<px;x++) {
          const a=alpha[(y*px+x)*4+3];
          if(a>=64) ink++;
          if ((x===0||y===0||x===px-1||y===px-1)&&a>=128) edge++;
        }
        const box=use.getBBox(), rect=svg.getBoundingClientRect();
        rows.push({id:svg.dataset.id,viewBox:symbol.getAttribute('viewBox'),size,css:[rect.width,rect.height],raster:px,ink,edge,dpr:devicePixelRatio,box:[box.x,box.y,box.width,box.height]});
      }
      return rows;
    })()`);
    assert.equal(parsed.length,glyphs.length*2);
    for (const {id,viewBox,size,css,dpr,raster,ink,edge,box} of parsed) {
      assert.equal(viewBox,'0 0 24 24',id);
      assert.deepEqual(css,[size,size],id);
      assert.equal(dpr,deviceScaleFactor,id);
      assert.equal(raster,size*dpr,id);
      assert.ok(ink >= 12*dpr*dpr && ink < raster*raster/2,id + ' alpha occupancy');
      if (id === 'A2') assert.ok(edge <= 8*dpr,id + ' original reticle ticks');
      else assert.equal(edge,0,id + ' opaque border');
      assert.ok(box[0] >= 0 && box[1] >= 0 && box[0]+box[2] <= 24 && box[1]+box[3] <= 24,id + ' viewBox geometry');
    }
    dimensions.push(...parsed);
  }
  const { data } = await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
  const file = name + (deviceScaleFactor === 2 ? '-dpr2' : '') + '.png';
  writeFileSync(evidence+'/'+file,Buffer.from(data,'base64'));
  snapshots.push({file,...viewport,deviceScaleFactor});
}
try {
  const browser = await send('Browser.getVersion');
  const {targetId} = await send('Target.createTarget',{url:'about:blank'});
  ({sessionId} = await send('Target.attachToTarget',{targetId,flatten:true}));
  await send('Page.enable');
  for (const [name,viewport] of pages) await capture(name,viewport,1);
  await capture('glyphs',pages.get('glyphs'),2);
  writeFileSync(evidence+'/browser-v1.json',JSON.stringify({browser:browser.product,dimensions,snapshots},null,2)+'\n');
  console.log(`${glyphs.length} glyphs × 2 sizes × 2 densities; ${snapshots.length} PNGs`);
} finally {
  child.kill();
}
