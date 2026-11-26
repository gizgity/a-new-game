// Offline concept composites, with the live fixture shell captured in VERIFY-02.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { boundaryRuns, CELL } from '../../../../.test-build/dungeon/geometry.js';
import { fixtureLanes, WorldCamera } from '../../../../.test-build/dungeon/camera.js';
import { gridCase, plan } from './run-layout.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
const root = resolve(here, '../../../..');
const scratch = resolve(root, '.tmp/p1-visual-binding');
const assets = resolve(root, 'public/assets/dungeon');
const json = file => JSON.parse(readFileSync(file, 'utf8'));
const png = file => 'data:image/png;base64,' + readFileSync(file).toString('base64');
const kit = json(resolve(assets, 'metadata.json'));
const frames = json(resolve(root, 'public/assets/actors/occult-actors.json')).frames;
const fixture = json(resolve(here, '../../planning/evidence/DR-P1_FEASIBILITY_LEDGER.json')).cases;
const samples = json(resolve(here, 'minimap-samples.json'));
const chrome = process.argv[2] ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const noInsets = { top: 0, right: 0, bottom: 0, left: 0 };
mkdirSync(scratch, { recursive: true });

function minimap(sample, name) {
  const frame = sample.frames.find(f => f.name === name);
  const { scale, ox, oy } = sample.mapProjection, { gridWidth } = sample;
  let terrain = '';
  for (let i = 0; i < frame.known.length;) {
    const first = frame.known[i++], row = Math.floor(first / gridWidth);
    let last = first;
    while (frame.known[i] === last + 1 && Math.floor(frame.known[i] / gridWidth) === row) last = frame.known[i++];
    const w = (last - first + 1) * CELL;
    terrain += 'M' + (first % gridWidth * CELL) + ' ' + (row * CELL) + 'h' + w + 'v16h-' + w + 'z';
  }
  const glyph = (id, p, angle = 0) => {
    const image = readFileSync(resolve(assets, 'minimap', id + '.svg')).toString('base64');
    return `<image href="data:image/svg+xml;base64,${image}" x="-8" y="-8" width="16" height="16" transform="translate(${ox + p.x * scale} ${oy + p.y * scale}) rotate(${angle})"/>`;
  };
  const entryId = Math.floor(sample.entry.y / CELL) * gridWidth + Math.floor(sample.entry.x / CELL);
  const angle = { E: 0, N: 90, W: 180, S: 270 }[sample.orientation];
  return `<svg width="112" height="112" viewBox="0 0 112 112" xmlns="http://www.w3.org/2000/svg">
    <path d="M9 1H103L111 9V103L103 111H9L1 103V9Z" fill="#0b1420" stroke="#38535e"/>
    <path d="M12 4H100L108 12V100L100 108H12L4 100V12Z" fill="none" stroke="#263d48"/>
    <path d="${terrain}" fill="#8fa7b2" shape-rendering="crispEdges" transform="translate(${ox} ${oy}) scale(${scale})"/>
    ${frame.known.includes(entryId) ? glyph('entry', sample.entry) : ''}
    ${frame.discovered ? glyph(frame.gate, sample.gate) : ''}
    ${glyph('player', frame.player, angle)}
  </svg>`;
}

function screenshot(name, width, height, content, script = '') {
  const html = resolve(scratch, name + '.html');
  const target = resolve(here, name + '.png');
  writeFileSync(html, `<!doctype html><meta charset="utf-8"><style>
    * { box-sizing: border-box } body { margin: 0; background: #0c121c; color: #e2edf1; font: 14px system-ui; }
    canvas { display: block } svg { display: block }
  </style>${content}<script>${script}</script>`);
  const run = spawnSync(chrome, ['--headless=new', '--disable-gpu', '--no-sandbox', '--no-first-run', '--hide-scrollbars',
    '--user-data-dir=' + resolve(scratch, 'chrome-profile'), '--disable-background-networking',
    '--force-device-scale-factor=1', '--window-size=' + width + ',' + height, '--virtual-time-budget=3000',
    '--screenshot=' + target, pathToFileURL(html).href], { encoding: 'utf8', windowsHide: true, timeout: 30000 });
  assert.equal(run.status, 0, run.error?.message ?? run.stderr);
  assert.ok(statSync(target).size > 500);
}

function paint(data) {
  const canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d');
  const load = src => new Promise((done, reject) => {
    const image = new Image();
    image.onload = () => done(image);
    image.onerror = reject;
    image.src = src;
  });
  return Promise.all(Object.entries(data.images).map(async ([id, url]) => [id, await load(url)])).then(entries => {
    const im = Object.fromEntries(entries);
    const { play, q, zoom, origin, floor, runs, gate, gateArt, actor, cameraCenter } = data;
    const px = x => origin.x + x * zoom, py = y => origin.y + y * q * zoom;
    const overlaps = (x, y, w, h) => x < play.x + play.width && y < play.y + play.height && x + w > play.x && y + h > play.y;
    ctx.drawImage(im.shell, 0, 0);
    const { x: legendX, y: legendY, width: legendWidth, text } = data.legend;
    ctx.fillStyle = '#101a24';
    ctx.fillRect(legendX, legendY, legendWidth, 22);
    ctx.fillStyle = '#a6bebf';
    ctx.font = data.landscape ? '10px system-ui' : '12px system-ui';
    ctx.fillText(text, legendX, legendY + 11);
    ctx.save();
    ctx.beginPath();
    ctx.rect(play.x, play.y, play.width, play.height);
    ctx.clip();
    ctx.fillStyle = '#080e19';
    ctx.fillRect(play.x, play.y, play.width, play.height);
    ctx.save();
    ctx.translate(origin.x, origin.y);
    ctx.scale(zoom, q * zoom);
    const cell = 16, clip = new Path2D();
    for (let y = 0; y < data.rows.length; y++) {
      const row = data.rows[y];
      for (const span of row.matchAll(/1+/g)) {
        const x = span.index * cell;
        if (overlaps(px(x), py(y * cell), span[0].length * cell * zoom, cell * q * zoom)) {
          clip.rect(x, y * cell, span[0].length * cell, cell);
        }
      }
    }
    ctx.clip(clip);
    ctx.fillStyle = ctx.createPattern(im[floor], 'repeat');
    ctx.fillRect(0, 0, data.rows[0].length * cell, data.rows.length * cell);
    ctx.fillStyle = '#080e1955';
    ctx.fillRect(0, 0, data.rows[0].length * cell, data.rows.length * cell);
    ctx.restore();
    // Use the same stamped, authored wall pixels and projected strip dimensions as rev1.
    const { x, y, w, h } = actor.frame;
    const offset = actor.spriteSourceSize;
    const protect = { x: cameraCenter.x + offset.x - 48, y: cameraCenter.y * q + offset.y - 51, w, h };
    const strips = [];
    const cut = new Set();
    const hit = (x, y, w, h) => x < protect.x + protect.w && x + w > protect.x && y < protect.y + protect.h && y + h > protect.y;
    for (const run of runs) {
      const horizontal = run.side === 'N' || run.side === 'S';
      for (let i = 0; i < run.length; i += cell) {
        const x = run.x + (horizontal ? i : 0) - (run.side === 'W' ? cell : 0);
        const y = run.y + (horizontal ? 0 : i) - (run.side === 'N' ? cell : 0);
        const z = horizontal ? 76 : 12, key = Math.floor(x / 256) + ',' + Math.floor(y / 256);
        if (hit(x, y * q - 64, cell, z)) cut.add(key);
        if (overlaps(px(x), py(y) - 64 * zoom, cell * zoom, z * zoom)) strips.push({ x, y, z, key, side: run.side, horizontal });
      }
    }
    for (const s of strips) {
      const wall = im['ENV-02-' + s.side + '.png'];
      const sx = s.horizontal ? 32 + ((s.x % 256 + 256) % 256) : 152;
      const sy = s.horizontal ? 120 : 30 + ((s.y % 256 + 256) % 256) * q;
      ctx.globalAlpha = cut.has(s.key) ? .18 : 1;
      ctx.drawImage(wall, sx, sy, cell, s.z, px(s.x), py(s.y) - 64 * zoom, cell * zoom, s.z * zoom);
    }
    // The shutter conveys collision. Keep it readable and draw the privileged cue/body in front.
    ctx.globalAlpha = 1;
    ctx.drawImage(im.gate, px(gate.x) - gateArt.root[0] * zoom, py(gate.y) - gateArt.root[1] * zoom,
      im.gate.width * zoom, im.gate.height * zoom);
    const angle = Math.atan2(gate.y - cameraCenter.y, gate.x - cameraCenter.x);
    ctx.beginPath();
    ctx.moveTo(px(cameraCenter.x), py(cameraCenter.y));
    for (let i = 0; i <= 32; i++) {
      const a = angle - .85 + 1.7 * i / 32;
      ctx.lineTo(px(cameraCenter.x + 70 * Math.cos(a)), py(cameraCenter.y + 70 * Math.sin(a)));
    }
    ctx.closePath();
    ctx.strokeStyle = '#ffe599';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(im.actor, x, y, w, h, px(cameraCenter.x) + (offset.x - 48) * zoom,
      py(cameraCenter.y) + (offset.y - 51) * zoom, w * zoom, h * zoom);
    ctx.restore();
    ctx.fillStyle = '#080e19';
    ctx.fillRect(play.x + 8, play.y + 8, 176, 24);
    ctx.fillStyle = '#e2edf1';
    ctx.font = '12px system-ui';
    ctx.fillText('MẪU GHÉP THIẾT KẾ REV2', play.x + 15, play.y + 24);
  });
}

for (const [id, width, height, touch, sampleIdx, gateState] of [
  ['M320', 320, 720, true, 4, 'discovered-locked'],
  ['M390', 390, 844, true, 0, 'open'],
  ['L844', 844, 390, true, 1, 'open'],
  ['D1440', 1440, 1000, false, 2, 'open']
]) {
  const sample = samples[sampleIdx], input = fixture.find(f => f.caseId === sample.caseId).input;
  const { grid } = gridCase(plan(input.seed, input.M), sample.direction);
  const shot = sample.frames.find(f => f.name === gateState), { player } = shot;
  const { play, map, hud, landscape } = fixtureLanes(width, height, touch, noInsets);
  const camera = new WorldCamera(play, player);
  const floor = 'floor-' + sample.variant + '.png';
  const gateFile = 'ENV-08-' + shot.gate + '-' + sample.orientation + '.png';
  const gateAsset = kit.outputs.find(o => o.file === gateFile);
  const facing = { N: 'south', S: 'north', E: 'east', W: 'west' }[sample.orientation];
  const images = Object.fromEntries([floor, ...['N', 'E', 'S', 'W'].map(side => 'ENV-02-' + side + '.png')]
    .map(name => [name, png(resolve(assets, name))]));
  images.gate = png(resolve(assets, gateFile));
  images.actor = png(resolve(root, 'public/assets/actors/occult-actors.png'));
  images.shell = png(resolve(here, '../DR-P1-VERIFY-02', id + '-entry.png'));
  const origin = camera.worldToScreen({ x: 0, y: 0 });
  const legend = { x: hud.x + (landscape ? 9 : 16), y: hud.y + (landscape ? 46 : 98), width: landscape ? 109 : 170,
    text: id === 'D1440' ? 'Boss gate open' : shot.gate === 'locked' ? 'Cửa Boss khóa' : 'Cửa Boss mở' };
  const data = { play, origin, q: camera.q, zoom: camera.zoom, cameraCenter: player, landscape, legend,
    rows: grid.rows, runs: boundaryRuns(grid), gate: sample.gate, floor, images,
    gateArt: { root: gateAsset.sourceRoot },
    actor: frames['player/' + facing + '/idle'] };
  screenshot(id + '-gate-binding', width, height, `<canvas width="${width}" height="${height}"></canvas>
    <div style="position:absolute;left:${map.x}px;top:${map.y}px;background:#0b1420">${minimap(sample, gateState)}</div>`,
    '(' + paint.toString() + ')(' + JSON.stringify(data) + ')');
}

const labels = [
  ['unknown', 'Chưa khám phá'], ['partial', 'Gần lối vào'], ['eligible-undiscovered', 'Đủ điều kiện, chưa thấy cửa'],
  ['discovered-locked', 'Đã thấy cửa khóa'], ['open', 'Cửa mở'], ['engaged', 'Đang giao chiến'],
  ['cleared', 'Đã hoàn thành'], ['paused', 'Tạm dừng'], ['reload', 'Vào lại cùng seed'], ['branch', 'Rẽ vào hầm mộ']
];
const longest = samples.at(-1);
const tiles = labels.map(([key, label]) =>
  `<div style="min-height:158px;text-align:center;padding:7px;background:#111c2a;border:1px solid #28394c;border-radius:8px">
    <div style="margin:0 auto 8px;width:112px">${minimap(longest, key)}</div>${label}</div>`).join('');
screenshot('minimap-states-binding', 520, 740, `<main style="padding:12px">
  <h1 style="font-size:19px;margin:0 0 4px">Sương khám phá · Dungeon rev2</h1>
  <p style="margin:0 0 10px;color:#abc1cf">Mẫu toàn tuyến C07 · Seed ${longest.seed} · Ô bản đồ 112 px</p>
  <div style="display:grid;gap:6px;grid-template-columns:repeat(3,1fr)">${tiles}</div>
</main>`);
