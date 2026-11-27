// DR-P4-CONCEPT-03 rev1 — Abyss Regent concept, vẽ tay bằng SVG (Claude Code).
// Mỗi bộ phận là polygon viết tay; pose chỉ đổi vị trí/góc của bộ phận. Không có RNG.
// Chạy: node regent.mjs  → ghi regent-*.svg cạnh file này.
import {writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const C = {
  ink: '#0A0C12',
  obs0: '#11141D', obs1: '#1A1F2C', obs2: '#262D3E', obs3: '#36405A', obsHi: '#56627E',
  brz0: '#6E5028', brz1: '#A87C40', brz2: '#D9A960', brz3: '#FFCC80',
  ivo0: '#9C927E', ivo1: '#C9BFA8', ivo2: '#EDE4D0',
  vio0: '#2A1A4A', vio1: '#5A3E96', vio2: '#8A63D2', vio3: '#C399FF', vio4: '#E6D6FF',
  ver0: '#8E2216', ver1: '#D8432C', ver2: '#FF7A5C',
  eye: '#FFB34D',
};
const W = 512, H = 512;
const f = n => +n.toFixed(1);
const pts = a => a.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');
const poly = (a, fill, extra = '') => `<polygon points="${pts(a)}" fill="${fill}" ${extra}/>`;
const line = (a, stroke, w, extra = '') => `<polyline points="${pts(a)}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const OUT = `stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"`;
const g = (inner, t = '', extra = '') => `<g${t ? ` transform="${t}"` : ''} ${extra}>${inner}</g>`;
const mirror = a => a.map(([x, y]) => [512 - x, y]);
const rot = ([x, y], deg) => { const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [x * c - y * s, x * s + y * c]; };
const tr = (a, dx, dy, deg = 0) => a.map(p => { const [x, y] = rot(p, deg); return [x + dx, y + dy]; });

const defs = `<defs>
<linearGradient id="robeC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.obs2}"/><stop offset="1" stop-color="${C.obs0}"/></linearGradient>
<linearGradient id="robeL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.obs3}"/><stop offset="1" stop-color="${C.obs1}"/></linearGradient>
<linearGradient id="robeR" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.obs2}"/><stop offset="1" stop-color="${C.obs0}"/></linearGradient>
<linearGradient id="brz" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.brz3}"/><stop offset=".45" stop-color="${C.brz2}"/><stop offset="1" stop-color="${C.brz0}"/></linearGradient>
<linearGradient id="ivo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.ivo2}"/><stop offset=".6" stop-color="${C.ivo1}"/><stop offset="1" stop-color="${C.ivo0}"/></linearGradient>
<radialGradient id="void" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${C.vio4}"/><stop offset=".35" stop-color="${C.vio3}"/><stop offset="1" stop-color="${C.vio0}" stop-opacity="0"/></radialGradient>
</defs>`;

// ---------- bộ phận ----------
// Áo choàng: ba mặt facet (trái sáng, giữa, phải tối), viền đồng; hem răng cưa lơ lửng.
function robe({torn = false, split = 0, crack = false} = {}) {
  const hem = torn
    ? [[340, 432], [328, 404], [314, 440], [298, 412], [282, 446], [266, 418], [256, 456], [244, 416], [228, 444], [214, 408], [198, 440], [184, 404], [170, 432]]
    : [[340, 440], [322, 424], [300, 446], [276, 428], [256, 452], [236, 428], [212, 446], [190, 424], [172, 440]];
  const outline = [[200, 188], [226, 176], [286, 176], [312, 188], [334, 262], [352, 340], [362, 420], ...hem, [150, 420], [160, 340], [178, 262]];
  const left = [[200, 188], [236, 198], [222, 430], ...hem.filter(([x]) => x < 222), [150, 420], [160, 340], [178, 262]];
  const right = [[312, 188], [334, 262], [352, 340], [362, 420], ...hem.filter(([x]) => x > 290), [290, 430], [276, 198]];
  const mid = [[236, 198], [276, 198], [290, 430], ...hem.filter(([x]) => x >= 222 && x <= 290), [222, 430]];
  let s = '';
  if (split) s += poly([[230, 200], [282, 200], [300, 440], [256, 470], [212, 440]], 'url(#void)', 'opacity=".9"');
  s += poly(outline, C.obs0, OUT);
  s += g(poly(left, 'url(#robeL)') + line([[200, 188], [178, 262], [160, 340], [150, 420]], C.obsHi, 2, 'opacity=".7"'), split ? `translate(${-split},${split * .3})` : '');
  s += g(poly(right, 'url(#robeR)'), split ? `translate(${split},${split * .3})` : '');
  s += split ? '' : poly(mid, 'url(#robeC)');
  // nếp gấp facet
  s += line([[206, 270], [196, 350], [188, 420]], C.obs1, 3, 'opacity=".8"');
  s += line([[318, 270], [330, 350], [336, 418]], C.ink, 3, 'opacity=".6"');
  // viền đồng hai mép tấm giữa + hem
  if (!split) {
    s += line([[236, 198], [222, 430]], C.brz1, 4) + line([[276, 198], [290, 430]], C.brz0, 4);
    s += line([[237, 200], [224, 420]], C.brz3, 1.5, 'opacity=".8"');
  }
  s += line(hem, C.brz1, 3, split ? `transform="translate(0,${split * .3})"` : '');
  // đai lưng
  const belt = [[176, 270], [336, 270], [339, 290], [173, 290]];
  s += g(poly(belt, C.obs1, OUT) + line([[176, 271], [336, 271]], C.brz2, 3) + line([[173, 289], [339, 289]], C.brz0, 3)
    + [196, 226, 286, 316].map(x => poly([[x - 5, 280], [x, 275], [x + 5, 280], [x, 285]], C.brz2)).join(''));
  if (crack) s += line([[256, 300], [250, 330], [262, 352], [254, 390], [262, 430]], C.vio3, 3) + line([[256, 300], [250, 330], [262, 352], [254, 390], [262, 430]], C.vio4, 1);
  return s;
}

// Ấn ngực: kim cương son như lõi Binder; pha 2 chuyển violet.
function chestSeal(voidCore = false) {
  const a = voidCore ? C.vio3 : C.ver1, b = voidCore ? C.vio1 : C.ver0, c = voidCore ? C.vio4 : C.ver2;
  return poly([[256, 210], [276, 232], [256, 254], [236, 232]], C.obs0, OUT)
    + poly([[256, 216], [270, 232], [256, 248], [242, 232]], b)
    + poly([[256, 216], [270, 232], [256, 232]], a)
    + poly([[256, 225], [263, 232], [256, 239], [249, 232]], c);
}

// Giáp vai nhiều lớp: tấm obsidian viền đồng, chóp nhọn hướng ra ngoài.
function pauldron(side, {lift = 0, tilt = 0} = {}) {
  let p1 = [[160, 196], [168, 172], [214, 160], [238, 184], [224, 214], [178, 214]];
  let p2 = [[150, 182], [158, 160], [196, 150], [206, 166], [170, 184]];
  let spike = [[156, 168], [134, 150], [162, 160]];
  const deco = [[188, 182], [210, 176], [220, 192], [200, 200]];
  let parts = [[p2, 'url(#robeL)'], [p1, 'url(#robeL)']];
  let s = '';
  for (const [p, fill] of parts) s += poly(side > 0 ? mirror(p) : p, side > 0 ? 'url(#robeR)' : fill, OUT);
  s += poly(side > 0 ? mirror(spike) : spike, 'url(#brz)', OUT);
  s += line(side > 0 ? mirror([[168, 172], [214, 160], [238, 184]]) : [[168, 172], [214, 160], [238, 184]], C.brz2, 3);
  s += line(side > 0 ? mirror([[158, 160], [196, 150]]) : [[158, 160], [196, 150]], C.brz1, 2.5);
  s += poly(side > 0 ? mirror(deco) : deco, C.ver0, 'opacity=".9"');
  const cx = side > 0 ? 312 : 200;
  return g(s, lift || tilt ? `translate(${side * lift},${-lift * .4}) rotate(${side * tilt},${cx},190)` : '');
}

// Mũ trùm + mặt nạ ngà; broken=true: nửa phải vỡ, lộ void.
function head({broken = false, crack = false, dy = 0, tilt = 0} = {}) {
  let s = '';
  s += poly([[220, 172], [226, 118], [256, 96], [286, 118], [292, 172], [256, 184]], C.obs1, OUT);
  s += poly([[226, 118], [256, 96], [256, 130], [232, 140]], C.obs3);
  s += line([[226, 118], [256, 96], [286, 118]], C.brz1, 2.5);
  const maskL = [[236, 126], [256, 113], [256, 168], [238, 154]];
  const maskR = [[256, 113], [276, 126], [274, 154], [256, 168]];
  s += poly(maskL, 'url(#ivo)', OUT);
  if (broken) {
    s += poly([[256, 113], [276, 126], [274, 154], [256, 168]], C.vio0, OUT);
    s += poly([[258, 120], [272, 130], [270, 152], [258, 160]], 'url(#void)');
    s += poly([[256, 113], [266, 119], [262, 132], [266, 146], [256, 168]], C.ivo1, OUT);
    s += poly([[262, 136], [272, 136], [268, 142]], C.vio4);
  } else {
    s += poly(maskR, C.ivo1, OUT);
    s += poly([[260, 136], [271, 132], [269, 139]], C.eye);
  }
  s += line([[256, 116], [256, 164]], C.ivo0, 1.5);
  s += poly([[241, 132], [252, 136], [243, 139]], C.eye);
  s += poly([[250, 148], [256, 156], [262, 148], [256, 152]], C.ver0);
  if (crack) s += line([[256, 113], [261, 126], [253, 136], [262, 148], [256, 166]], C.vio3, 2.5) + line([[256, 113], [261, 126], [253, 136], [262, 148], [256, 166]], C.vio4, 1);
  return g(s, dy || tilt ? `translate(0,${dy}) rotate(${tilt},256,170)` : '');
}

// Vầng hào quang đồng (mão) — vành elip nhìn từ trên ¾, có gai ở nửa sau, một khe vỡ.
function ringSeg(cx, cy, rx, ry, t, a0, a1, n = 10) {
  const o = [], i = [];
  for (let k = 0; k <= n; k++) {
    const a = (a0 + (a1 - a0) * k / n) * Math.PI / 180;
    o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    i.push([cx + (rx - t) * Math.cos(a), cy + (ry - t * .45) * Math.sin(a)]);
  }
  return [...o, ...i.reverse()];
}
const HALO = {cx: 256, cy: 92, rx: 66, ry: 24, t: 9};
function haloSegs({phase = 1} = {}) {
  // [a0,a1] độ; 0° = phải, 90° = trước (dưới). Khe vỡ ở trước-trái (100–128°).
  return phase === 1
    ? [[128, 210], [210, 330], [330, 460]]
    : [[140, 175], [190, 228], [244, 284], [300, 338], [352, 388], [404, 440]];
}
function haloPiece(a0, a1, {dx = 0, dy = 0, r = 0, back} = {}) {
  const {cx, cy, rx, ry, t} = HALO;
  const seg = ringSeg(cx, cy, rx, ry, t, a0, a1);
  const m = ((a0 + a1) / 2) * Math.PI / 180;
  const mx = cx + rx * Math.cos(m), my = cy + ry * Math.sin(m);
  let s = poly(seg, back ? C.brz1 : 'url(#brz)', OUT);
  s += line(ringSeg(cx, cy, rx - 2, ry - 1, 0, a0 + 3, a1 - 3).slice(0, 11), C.brz3, 1.5, 'opacity=".8"');
  // gai mão trên nửa sau
  for (let a = a0 + 12; a < a1 - 6; a += 26) {
    const aa = ((a % 360) + 360) % 360;
    if (aa > 180 && aa < 360) {
      const r1 = a * Math.PI / 180, x = cx + rx * Math.cos(r1), y = cy + ry * Math.sin(r1);
      const h = 16 + 10 * Math.sin(-r1);
      s += poly([[x - 5, y + 1], [x, y - h], [x + 5, y + 1]], 'url(#brz)', OUT);
    }
  }
  return g(s, dx || dy || r ? `translate(${dx},${dy}) rotate(${r},${f(mx)},${f(my)})` : '');
}
function halo({phase = 1, burst = 0, layer}) {
  return haloSegs({phase}).map(([a0, a1]) => {
    const mid = ((a0 + a1) / 2 % 360 + 360) % 360;
    const isBack = mid > 180 && mid < 360;
    if ((layer === 'back') !== isBack) return '';
    const m = mid * Math.PI / 180;
    return haloPiece(a0, a1, {dx: burst * Math.cos(m), dy: burst * .5 * Math.sin(m) - burst * .3, r: burst * .25, back: isBack});
  }).join('');
}

// Tay: ống tay obsidian từ vai tới cổ tay + găng đồng.
function arm([sx, sy], [hx, hy], {glyph = false} = {}) {
  const dx = hx - sx, dy = hy - sy, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  const w0 = 15, w1 = 10;
  const cuffX = sx + dx * .78, cuffY = sy + dy * .78;
  let s = poly([[sx + nx * w0, sy + ny * w0], [cuffX + nx * (w1 + 3), cuffY + ny * (w1 + 3)], [cuffX - nx * (w1 + 3), cuffY - ny * (w1 + 3)], [sx - nx * w0, sy - ny * w0]], 'url(#robeL)', OUT);
  s += line([[sx + nx * w0, sy + ny * w0], [cuffX + nx * (w1 + 3), cuffY + ny * (w1 + 3)]], C.brz1, 3);
  s += line([[sx + nx * w0 * .3, sy + ny * w0 * .3], [cuffX + nx * 2, cuffY + ny * 2]], C.obsHi, 2.5, 'opacity=".8"');
  s += poly([[cuffX + nx * (w1 + 4), cuffY + ny * (w1 + 4)], [cuffX + dx / L * 9 + nx * w1, cuffY + dy / L * 9 + ny * w1], [cuffX + dx / L * 9 - nx * w1, cuffY + dy / L * 9 - ny * w1], [cuffX - nx * (w1 + 4), cuffY - ny * (w1 + 4)]], 'url(#brz)', OUT);
  s += poly([[hx + nx * 11, hy + ny * 11], [hx + dx / L * 13, hy + dy / L * 13], [hx - nx * 11, hy - ny * 11], [hx - dx / L * 7, hy - dy / L * 7]], 'url(#brz)', OUT);
  s += poly([[hx + nx * 5, hy + ny * 5], [hx + dx / L * 7, hy + dy / L * 7], [hx - dx / L * 3, hy - dy / L * 3]], C.brz3, 'opacity=".8"');
  if (glyph) s += sealGlyph(hx + dx / L * 22, hy + dy / L * 22, 13);
  return s;
}
// Ấn nhỏ trên lòng bàn tay (motif Binder: khung + kim cương), cục bộ.
function sealGlyph(x, y, r) {
  return g(poly([[0, -r], [r, 0], [0, r], [-r, 0]], 'none', `stroke="${C.ver1}" stroke-width="3"`)
    + poly([[0, -r * .45], [r * .45, 0], [0, r * .45], [-r * .45, 0]], C.ver1)
    + [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => line([[a * r * 1.25, b * r * .6], [a * r * 1.25, b * r * 1.25], [a * r * .6, b * r * 1.25]], C.ver2, 2.5)).join(''),
  `translate(${f(x)},${f(y)})`, 'opacity=".95"');
}

// Giáo-trượng (pha 1) / chùy (pha 2). Hệ local: trục dọc, y âm = đầu. grip ở y=0.
function lance({x, y, deg = 0, maul = false, top = -160, bottom = 170, broken = false}) {
  let s = '';
  const shaft = broken ? [[-5, top + 40], [5, top + 46], [6, 10], [-4, 4]] : [[-5, top], [5, top], [5, bottom], [-5, bottom]];
  s += poly(shaft, C.obs2, OUT) + line([[-2, top + 6], [-2, broken ? 4 : bottom - 6]], C.obsHi, 1.5);
  for (const ry of [top + 14, -30, 40, bottom - 40]) if (!broken || ry < 0) s += poly([[-8, ry - 5], [8, ry - 5], [8, ry + 5], [-8, ry + 5]], 'url(#brz)', OUT);
  if (!broken) s += poly([[-6, bottom], [6, bottom], [0, bottom + 26]], 'url(#brz)', OUT);
  if (maul) {
    // khối chùy obsidian bọc đồng
    s += poly([[-44, top - 2], [-36, top - 56], [36, top - 56], [44, top - 2], [30, top + 10], [-30, top + 10]], 'url(#robeL)', OUT);
    s += poly([[-36, top - 56], [36, top - 56], [26, top - 40], [-26, top - 40]], C.obs3);
    s += line([[-44, top - 22], [44, top - 22]], C.brz2, 5) + line([[-40, top - 4], [40, top - 4]], C.brz0, 4);
    s += poly([[-10, top - 56], [0, top - 84], [10, top - 56]], 'url(#brz)', OUT);
    s += poly([[-44, top - 30], [-62, top - 22], [-44, top - 14]], 'url(#brz)', OUT) + poly([[44, top - 30], [62, top - 22], [44, top - 14]], 'url(#brz)', OUT);
    s += poly([[-8, top - 30], [0, top - 38], [8, top - 30], [0, top - 22]], C.vio3);
  } else {
    // mũi giáo: kim cương dài đồng, gân obsidian, hai móc phụ
    s += poly([[-18, top + 6], [-26, top - 14], [-12, top - 6]], 'url(#brz)', OUT) + poly([[18, top + 6], [26, top - 14], [12, top - 6]], 'url(#brz)', OUT);
    s += poly([[0, top - 78], [17, top - 22], [0, top + 8], [-17, top - 22]], 'url(#brz)', OUT);
    s += poly([[0, top - 70], [6, top - 22], [0, top - 2], [-6, top - 22]], C.obs1);
    s += poly([[0, top - 32], [4, top - 24], [0, top - 16], [-4, top - 24]], C.ver1);
  }
  return g(s, `translate(${x},${y}) rotate(${deg})`);
}

// Mảnh void violet: tinh thể kim cương hai mặt, chỉ hướng ra ngoài.
function shard(x, y, deg, {sc = 1, dim = false} = {}) {
  const L = 30 * sc, w = 10 * sc;
  let s = poly([[0, -L], [w, -L * .1], [0, L * .55], [-w, -L * .1]], C.vio1, OUT);
  s += poly([[0, -L], [0, L * .55], [-w, -L * .1]], C.vio3);
  s += poly([[0, -L], [w, -L * .1], [0, L * .55]], C.vio2);
  s += line([[-w * .45, -L * .45], [0, -L * .85]], C.vio4, 2);
  return g(s, `translate(${f(x)},${f(y)}) rotate(${f(deg)})`, dim ? 'opacity=".45"' : '');
}
const outward = (x, y, ox = 256, oy = 200) => Math.atan2(y - oy, x - ox) * 180 / Math.PI + 90;
function shards(list, opt) { return list.map(([x, y, d]) => shard(x, y, d ?? outward(x, y), opt)).join(''); }

const IDLE_SHARDS = [[128, 168], [146, 116], [256, 34], [366, 116], [384, 168]];

// ---------- pose ----------
const poses = {
  'p1-idle': () => [
    shards(IDLE_SHARDS), halo({layer: 'back'}),
    robe(), chestSeal(),
    arm([310, 204], [334, 262]),
    arm([202, 204], [184, 262]), lance({x: 184, y: 262}),
    poly([[176, 254], [192, 254], [194, 270], [174, 270]], C.brz1, OUT),
    pauldron(-1), pauldron(1), head(), halo({layer: 'front'}),
  ],
  'p1-lance': () => [
    shards(IDLE_SHARDS.map(([x, y]) => [x - 8, y + 4])), halo({layer: 'back'}),
    g(robe() + chestSeal(), 'rotate(-4,256,300)'),
    arm([204, 204], [214, 246]), arm([308, 204], [298, 252]),
    lance({x: 206, y: 248, deg: 84}),
    poly([[292, 244], [306, 246], [304, 262], [290, 260]], C.brz1, OUT),
    pauldron(-1, {tilt: -6}), pauldron(1, {tilt: 4}), head({tilt: 4}), halo({layer: 'front'}),
  ],
  'p1-fan': () => [
    halo({layer: 'back'}),
    robe(), chestSeal(),
    arm([202, 204], [184, 262]), lance({x: 184, y: 262}),
    poly([[176, 254], [192, 254], [194, 270], [174, 270]], C.brz1, OUT),
    arm([306, 206], [376, 282]),
    pauldron(-1), pauldron(1), head({tilt: 3}), halo({layer: 'front'}),
    shards([32, 46, 60, 74, 88].map(a => { const r = a * Math.PI / 180; return [290 + 168 * Math.cos(r), 236 + 168 * Math.sin(r), a + 90]; })),
  ],
  'p1-seals': () => [
    shards(IDLE_SHARDS.map(([x, y]) => [x, y - 6])), halo({layer: 'back'}),
    lance({x: 150, y: 250, deg: -6, top: -150, bottom: 190}),
    robe(), chestSeal(),
    arm([204, 204], [178, 156], {glyph: true}), arm([308, 204], [334, 156], {glyph: true}),
    pauldron(-1, {lift: 3}), pauldron(1, {lift: 3}), head({dy: 2}), halo({layer: 'front'}),
  ],
  'transform': () => [
    `<ellipse cx="256" cy="240" rx="120" ry="160" fill="url(#void)" opacity=".35"/>`,
    halo({layer: 'back', burst: 22}),
    robe({split: 10, crack: true}), chestSeal(true),
    arm([202, 204], [184, 262]), lance({x: 184, y: 262}),
    poly([[176, 254], [192, 254], [194, 270], [174, 270]], C.brz1, OUT),
    arm([310, 204], [338, 244]),
    pauldron(-1, {lift: 12, tilt: -10}), pauldron(1, {lift: 12, tilt: 10}), head({crack: true}), halo({layer: 'front', burst: 22}),
    shards([[150, 236], [168, 150], [256, 60], [344, 150], [362, 236]].map(([x, y]) => [x, y, outward(x, y) + 180]), {sc: .95}),
  ],
  'p2-slam': () => [
    `<ellipse cx="256" cy="230" rx="110" ry="150" fill="url(#void)" opacity=".22"/>`,
    halo({layer: 'back', phase: 2, burst: 14}),
    shards([200, 235, 270, 305, 340].map(a => { const r = a * Math.PI / 180; const x = 256 + 96 * Math.cos(r), y = 96 + 52 * Math.sin(r); return [x, y, outward(x, y, 256, 96)]; }), {sc: 1.05}),
    robe({torn: true, crack: true}), chestSeal(true),
    lance({x: 236, y: 112, deg: 90, maul: true, top: -170, bottom: 120}),
    arm([204, 200], [200, 118]), arm([308, 200], [290, 112]),
    pauldron(-1, {lift: 4, tilt: -8}), pauldron(1, {lift: 4, tilt: 8}), head({broken: true, dy: 6}), halo({layer: 'front', phase: 2, burst: 14}),
  ],
  'death': () => [
    g([
      robe({torn: true, crack: true}), chestSeal(true),
      arm([204, 204], [170, 286]), arm([308, 204], [344, 292]),
      pauldron(-1, {lift: 18, tilt: -24}), pauldron(1, {lift: 22, tilt: 30}), head({broken: true, dy: 22, tilt: 10}),
    ].join(''), 'translate(0,120) scale(1,.72) rotate(6,256,300)'),
    lance({x: 150, y: 420, deg: -64, maul: false, top: -120, bottom: 60, broken: true}),
    g(lance({x: 0, y: 0, maul: true, top: 40, bottom: 40, broken: true}), 'translate(372,430) rotate(104) scale(.8)'),
    // mảnh mão rơi, rải dưới
    haloPiece(150, 182, {dx: -50, dy: 260, r: -30}), haloPiece(250, 282, {dx: 40, dy: 300, r: 40}), haloPiece(330, 360, {dx: 70, dy: 250, r: 70}),
    shards([[120, 360, 200], [196, 470, 150], [306, 440, 220], [400, 380, 160], [430, 290, 120]], {sc: .8, dim: true}),
  ],
};

for (const [name, build] of Object.entries(poses)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs}${build().join('')}</svg>\n`;
  writeFileSync(join(here, `regent-${name}.svg`), svg);
}
console.log(Object.keys(poses).join(' '));
