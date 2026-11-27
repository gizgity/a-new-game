// DR-P4-CONCEPT-03 rev2 — Abyss Regent, vẽ tay SVG (Claude Code). Mẫu độ hoàn thiện: pose Đứng.
// Giữ tạo hình rev1 user đã chấp nhận; nâng khối, ánh sáng (từ trên-trái), chất liệu và tỷ lệ.
// Chạy: node regent2.mjs → regent-p1-idle.svg. Không RNG; grain dùng feTurbulence seed cố định.
import {writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const C = {
  ink: '#07080D',
  o0: '#111522', o1: '#1A2030', o2: '#252D40', o3: '#334059', o4: '#4A5878', o5: '#7685A6',
  b0: '#5A3F1E', b1: '#8F6833', b2: '#C2904A', b3: '#E8B66C', b4: '#FFE0A8',
  i0: '#8C826F', i1: '#BDB39C', i2: '#E2D9C3', i3: '#F7F0E0',
  v0: '#1E1238', v1: '#4B3283', v2: '#7D58C8', v3: '#B48CF5', v4: '#E8DAFF',
  r0: '#7A1C12', r1: '#C8392A', r2: '#FF6E4E', r3: '#FFC2A8',
  eye: '#FFC266',
};
const W = 512, H = 600, DY = 60;
const f = n => +n.toFixed(1);
const P = a => a.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');
const poly = (a, fill, ex = '') => `<polygon points="${P(a)}" fill="${fill}" ${ex}/>`;
const pl = (a, s, w, ex = '') => `<polyline points="${P(a)}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${ex}/>`;
const OL = `stroke="${C.ink}" stroke-width="2.2" stroke-linejoin="round"`;
const M = a => a.map(([x, y]) => [512 - x, y]);
const lg = (id, a, b, stops) => `<linearGradient id="${id}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}">${stops.map(([o, c, op = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${op}"/>`).join('')}</linearGradient>`;

const defs = `<defs>
${lg('oL', [0, 0], [.7, 1], [[0, C.o4], [.35, C.o3], [1, C.o1]])}
${lg('oM', [0, 0], [0, 1], [[0, C.o3], [.5, C.o2], [1, C.o0]])}
${lg('oR', [1, 0], [.2, 1], [[0, C.o2], [.6, C.o1], [1, C.o0]])}
${lg('oTop', [0, 0], [0, 1], [[0, C.o5], [.25, C.o4], [1, C.o1]])}
${lg('bz', [0, 0], [1, 1], [[0, C.b4], [.22, C.b3], [.5, C.b2], [.8, C.b1], [1, C.b0]])}
${lg('bzD', [0, 0], [1, 1], [[0, C.b2], [.5, C.b1], [1, C.b0]])}
${lg('iv', [0, 0], [1, 1], [[0, C.i3], [.45, C.i2], [.8, C.i1], [1, C.i0]])}
${lg('ivR', [0, 0], [1, 1], [[0, C.i1], [1, C.i0]])}
${lg('vc', [0, 0], [1, 1], [[0, C.v4], [.3, C.v3], [.7, C.v2], [1, C.v1]])}
${lg('vcD', [0, 0], [1, 1], [[0, C.v2], [1, C.v0]])}
${lg('rs', [0, 0], [1, 1], [[0, C.r3], [.3, C.r2], [.7, C.r1], [1, C.r0]])}
<radialGradient id="voidG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${C.v3}" stop-opacity=".9"/><stop offset=".5" stop-color="${C.v1}" stop-opacity=".45"/><stop offset="1" stop-color="${C.v0}" stop-opacity="0"/></radialGradient>
<radialGradient id="eyeG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF1CC"/><stop offset=".4" stop-color="${C.eye}"/><stop offset="1" stop-color="${C.eye}" stop-opacity="0"/></radialGradient>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 .62"/><feComposite in2="SourceGraphic" operator="in" result="n"/><feBlend in="n" in2="SourceGraphic" mode="multiply"/></filter>
<filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="soft2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.5"/></filter>
</defs>`;

// tấm giáp: nền gradient + mép sáng trên + mép tối dưới + viền đồng trên + rim violet bên phải
function plate(a, {fill = 'url(#oL)', trim = null, rim = false, hi = null, sh = null} = {}) {
  let s = poly(a, fill, OL);
  if (hi) s += pl(hi, C.o5, 1.6, 'opacity=".85"');
  if (sh) s += pl(sh, C.o0, 2.5, 'opacity=".9"');
  if (trim) s += pl(trim, 'url(#bz)', 3.2) + pl(trim, C.b4, 1, 'opacity=".6" transform="translate(-.6,-.8)"');
  if (rim) s += pl(rim, C.v3, 1.6, 'opacity=".55"');
  return s;
}
const rivet = (x, y, r = 2.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#bz)" stroke="${C.ink}" stroke-width="1"/><circle cx="${x - .7}" cy="${y - .7}" r="${r * .35}" fill="${C.b4}"/>`;
const diamond = (x, y, r, fill, ex = '') => poly([[x, y - r], [x + r * .8, y], [x, y + r], [x - r * .8, y]], fill, ex);

// ---------------- bộ phận ----------------
const HALO = {cx: 256, cy: 80, rx: 76, ry: 22, t: 10};
function ring(a0, a1, rx, ry, t, n = 16) {
  const o = [], i = [];
  for (let k = 0; k <= n; k++) {
    const a = (a0 + (a1 - a0) * k / n) * Math.PI / 180;
    o.push([HALO.cx + rx * Math.cos(a), HALO.cy + ry * Math.sin(a)]);
    i.push([HALO.cx + (rx - t) * Math.cos(a), HALO.cy + (ry - t * .42) * Math.sin(a)]);
  }
  return {poly: [...o, ...i.reverse()], outer: o};
}
function haloLayer(back) {
  // khe vỡ trước-trái 104–132°
  const segs = back ? [[180, 360]] : [[132, 180], [-4, 104]];
  let s = '';
  for (const [a0, a1] of segs) {
    const r = ring(a0, a1, HALO.rx, HALO.ry, HALO.t);
    s += poly(r.poly, back ? 'url(#bzD)' : 'url(#bz)', OL);
    s += pl(ring(a0 + 2, a1 - 2, HALO.rx - 2, HALO.ry - 1, 0).outer, back ? C.b2 : C.b4, 1.2, 'opacity=".7"');
    s += pl(ring(a0 + 2, a1 - 2, HALO.rx - HALO.t + 2, HALO.ry - 4, 0).outer, C.b0, 1.4, 'opacity=".8"');
  }
  if (back) {
    // gai mão: cao dần về giữa, xen gai phụ
    const spikes = [[198, 12], [214, 18], [232, 26], [250, 34], [270, 44], [290, 34], [308, 26], [326, 18], [342, 12]];
    for (const [a, h] of spikes) {
      const r = a * Math.PI / 180, x = HALO.cx + (HALO.rx - 5) * Math.cos(r), y = HALO.cy + (HALO.ry - 2) * Math.sin(r);
      const w = h > 30 ? 6.5 : 5;
      s += poly([[x - w, y + 2], [x - w * .35, y - h * .55], [x, y - h], [x + w * .35, y - h * .55], [x + w, y + 2]], 'url(#bz)', OL);
      s += pl([[x - w * .35, y - h * .5], [x, y - h + 2]], C.b4, 1.1, 'opacity=".8"');
      if (h >= 34) s += diamond(x, y - h * .35, 4, 'url(#rs)', `stroke="${C.ink}" stroke-width="1"`);
    }
    // mảnh vỡ trôi cạnh khe
    s += poly([[170, 104], [180, 100], [184, 106], [174, 111]], 'url(#bz)', OL) + poly([[156, 96], [162, 92], [165, 98], [159, 101]], 'url(#bz)', OL);
  }
  return s;
}

function shard(x, y, deg, sc = 1) {
  const L = 34 * sc, w = 11 * sc;
  let s = `<ellipse cx="0" cy="${-L * .2}" rx="${w * 1.8}" ry="${L * .9}" fill="url(#voidG)" opacity=".5" filter="url(#soft2)"/>`;
  s += poly([[0, -L], [w, -L * .15], [w * .4, L * .45], [0, L * .6], [-w * .5, L * .35], [-w, -L * .15]], C.v1, OL);
  s += poly([[0, -L], [-w, -L * .15], [-w * .5, L * .35], [0, L * .6], [0, -L * .05]], 'url(#vc)');
  s += poly([[0, -L], [0, -L * .05], [w, -L * .15]], C.v2);
  s += poly([[0, -L * .05], [w, -L * .15], [w * .4, L * .45], [0, L * .6]], C.v1);
  s += pl([[-w * .55, -L * .3], [0, -L * .9]], C.v4, 1.6);
  s += pl([[0, -L * .05], [0, L * .55]], C.v4, .8, 'opacity=".5"');
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(deg)})">${s}</g>`;
}
const outward = (x, y, ox = 256, oy = 230) => Math.atan2(y - oy, x - ox) * 180 / Math.PI + 90;

function skirt() {
  let s = '';
  // lõi void lộ qua khe giữa các tấm
  s += `<ellipse cx="256" cy="380" rx="62" ry="100" fill="url(#voidG)" opacity=".75" filter="url(#soft)"/>`;
  const S = [
    {a: [[214, 300], [230, 304], [212, 432], [196, 452], [170, 410]], fill: 'url(#oL)', hi: [[214, 301], [170, 409]], trim: [[170, 410], [196, 452]]},
    {a: [[230, 304], [244, 306], [238, 456], [222, 478], [208, 434]], fill: 'url(#oL)', hi: [[230, 305], [210, 432]], trim: [[208, 434], [222, 478], [238, 456]]},
    {a: [[268, 306], [282, 304], [304, 434], [290, 478], [274, 456]], fill: 'url(#oR)', rim: [[282, 305], [304, 433]], trim: [[274, 456], [290, 478], [304, 434]]},
    {a: [[282, 304], [298, 300], [342, 410], [316, 452], [300, 432]], fill: 'url(#oR)', rim: [[298, 301], [342, 409]], trim: [[342, 410], [316, 452]]},
  ];
  for (const p of S) s += plate(p.a, p);
  // tabard giữa: tấm dài nhất, ấn son xếp dọc
  const tab = [[244, 304], [268, 304], [276, 456], [256, 500], [236, 456]];
  s += plate(tab, {fill: 'url(#oM)', hi: [[245, 306], [237, 454]]});
  s += pl([[244, 306], [236, 456], [256, 500], [276, 456], [268, 306]], 'url(#bz)', 2.6);
  s += pl([[256, 316], [256, 488]], C.b1, 1.4, 'opacity=".9"');
  for (const [y, r] of [[340, 6], [380, 5], [416, 4.5], [450, 4]]) s += diamond(256, y, r, 'url(#rs)', `stroke="${C.ink}" stroke-width="1"`);
  s += pl([[248, 360], [256, 352], [264, 360]], C.b2, 1.4) + pl([[249, 400], [256, 394], [263, 400]], C.b2, 1.3);
  // nếp tối giữa tấm (khối)
  s += pl([[196, 330], [186, 410]], C.o0, 2, 'opacity=".6"') + pl([[318, 330], [328, 410]], C.o0, 2.4, 'opacity=".75"');
  return s;
}

function torso() {
  let s = '';
  // thân trên thu eo
  s += plate([[218, 202], [294, 202], [304, 262], [290, 302], [222, 302], [208, 262]], {fill: 'url(#oM)', hi: [[219, 204], [209, 262]], sh: [[292, 300], [222, 300]]});
  // giáp ngực hai tấm chéo
  s += plate([[222, 214], [256, 226], [256, 280], [230, 270], [216, 244]], {fill: 'url(#oL)', trim: [[222, 214], [256, 226]], hi: [[217, 244], [222, 216]]});
  s += plate([[290, 214], [256, 226], [256, 280], [282, 270], [296, 244]], {fill: 'url(#oR)', trim: [[290, 214], [256, 226]], rim: [[296, 246], [283, 270]]});
  // ấn ngực
  s += `<circle cx="256" cy="246" r="16" fill="${C.r1}" opacity=".35" filter="url(#soft2)"/>`;
  s += diamond(256, 246, 17, C.o0, OL) + diamond(256, 246, 13, 'url(#bz)', `stroke="${C.ink}" stroke-width="1"`);
  s += diamond(256, 246, 9, 'url(#rs)', 'filter="url(#glow)"') + diamond(255, 244, 3.2, C.r3);
  // đai lưng
  s += plate([[220, 290], [292, 290], [296, 306], [216, 306]], {fill: C.o1, trim: [[220, 290], [292, 290]]});
  s += pl([[216, 306], [296, 306]], C.b0, 2.4);
  s += diamond(256, 298, 7, 'url(#bz)', OL) + diamond(256, 298, 3, C.r1);
  for (const x of [230, 242, 270, 282]) s += rivet(x, 298, 1.8);
  return s;
}

// giáp vai 3 tầng + cổ áo loe
function shoulder(side) {
  const m = side > 0 ? M : a => a;
  const fill = side > 0 ? 'url(#oR)' : 'url(#oL)';
  const tiers = [
    [[198, 236], [150, 254], [126, 290], [140, 300], [172, 280], [204, 262]],
    [[202, 214], [152, 228], [124, 262], [138, 272], [172, 254], [210, 240]],
    [[212, 190], [166, 200], [136, 230], [150, 240], [182, 226], [220, 216]],
  ];
  let s = '';
  for (const t of tiers) {
    const top = [t[0], t[1], t[2]], bot = [t[3], t[4], t[5]];
    s += plate(m(t), {fill, trim: m(top), sh: m(bot), rim: side > 0 ? m([t[2], t[3]]) : null});
  }
  // gai ngoài
  s += poly(m([[138, 230], [108, 208], [128, 222], [118, 202], [146, 222]]), 'url(#bz)', OL);
  s += rivet(...m([[184, 210]])[0]) + rivet(...m([[176, 236]])[0]) + rivet(...m([[168, 262]])[0]);
  // khắc son nhỏ trên tầng trên
  s += poly(m([[176, 212], [188, 206], [196, 212], [184, 218]]), C.r1, 'opacity=".85"');
  return s;
}
function collar() {
  let s = '';
  s += plate([[256, 196], [214, 186], [190, 166], [214, 172], [236, 160], [256, 170]], {fill: 'url(#oL)', trim: [[190, 166], [214, 172], [236, 160]]});
  s += plate(M([[256, 196], [214, 186], [190, 166], [214, 172], [236, 160], [256, 170]]), {fill: 'url(#oR)', trim: M([[190, 166], [214, 172], [236, 160]])});
  return s;
}

// tay áo loe + găng đồng
function sleeve(side, hand) {
  const m = side > 0 ? M : a => a;
  const fill = side > 0 ? 'url(#oR)' : 'url(#oL)';
  let s = plate(m([[170, 262], [204, 262], [210, 332], [190, 352], [160, 346], [150, 316]]), {fill, hi: m([[170, 263], [150, 316]]), trim: m([[160, 346], [190, 352], [210, 332]]), rim: side > 0 ? m([[150, 316], [160, 346]]) : null});
  s += pl(m([[184, 276], [182, 340]]), C.o0, 2, 'opacity=".7"');
  // lót tay tối
  s += poly(m([[166, 344], [192, 350], [186, 358], [170, 356]]), C.o0);
  if (hand === 'grip') {
    s += poly(m([[166, 352], [188, 354], [190, 372], [168, 372]]), 'url(#bz)', OL);
    for (const y of [358, 364, 370]) s += pl(m([[168, y], [190, y]]), C.b0, 1.2);
  } else {
    s += poly(m([[170, 352], [188, 354], [190, 370], [184, 386], [178, 374], [172, 388], [168, 370]]), 'url(#bz)', OL);
    s += pl(m([[172, 358], [186, 360]]), C.b4, 1, 'opacity=".7"');
  }
  return s;
}

function lance(x) {
  let s = '';
  // cán
  s += poly([[x - 4.5, 92], [x + 4.5, 92], [x + 4.5, 470], [x - 4.5, 470]], 'url(#oL)', OL);
  s += pl([[x - 1.8, 96], [x - 1.8, 466]], C.o5, 1.2, 'opacity=".7"');
  for (const y of [104, 170, 290, 420]) s += poly([[x - 7, y - 5], [x + 7, y - 5], [x + 8, y], [x + 7, y + 5], [x - 7, y + 5], [x - 8, y]], 'url(#bz)', OL);
  s += poly([[x - 6, 470], [x + 6, 470], [x, 500]], 'url(#bz)', OL);
  // đầu giáo: lưỡi chính + 2 móc + cổ đồng
  s += poly([[x - 12, 96], [x - 26, 80], [x - 30, 60], [x - 18, 72], [x - 8, 84]], 'url(#bz)', OL);
  s += poly([[x + 12, 96], [x + 26, 80], [x + 30, 60], [x + 18, 72], [x + 8, 84]], 'url(#bzD)', OL);
  s += poly([[x, -6], [x + 15, 46], [x + 9, 80], [x, 94], [x - 9, 80], [x - 15, 46]], 'url(#bz)', OL);
  s += poly([[x, -6], [x, 94], [x - 9, 80], [x - 15, 46]], C.b3, 'opacity=".55"');
  s += poly([[x, 6], [x + 5, 46], [x, 80], [x - 5, 46]], C.o1);
  s += diamond(x, 52, 5.5, 'url(#rs)', 'filter="url(#glow)"');
  s += poly([[x - 9, 92], [x + 9, 92], [x + 7, 104], [x - 7, 104]], 'url(#bzD)', OL);
  return s;
}

function head() {
  let s = '';
  // bóng đổ của mũ lên cổ áo
  s += `<ellipse cx="258" cy="192" rx="40" ry="12" fill="${C.ink}" opacity=".55" filter="url(#soft2)"/>`;
  // mũ trùm: đỉnh nhọn, mặt trên sáng (nhìn từ trên ¾)
  const hood = [[256, 74], [288, 98], [302, 134], [296, 172], [276, 192], [256, 196], [236, 192], [216, 172], [210, 134], [224, 98]];
  s += poly(hood, 'url(#oR)', OL);
  s += poly([[256, 74], [224, 98], [210, 134], [222, 132], [240, 104], [256, 96]], 'url(#oTop)');
  s += poly([[256, 74], [288, 98], [302, 134], [290, 130], [272, 104], [256, 96]], C.o3);
  s += pl([[224, 98], [256, 74], [288, 98]], 'url(#bz)', 2.6);
  s += pl([[212, 136], [218, 172], [236, 190]], C.o5, 1.4, 'opacity=".6"');
  s += pl([[300, 136], [294, 172], [276, 190]], C.v3, 1.4, 'opacity=".5"');
  // khoang mặt tối
  s += poly([[256, 104], [282, 124], [286, 160], [270, 184], [256, 188], [242, 184], [226, 160], [230, 124]], C.o0);
  s += `<ellipse cx="256" cy="150" rx="26" ry="34" fill="${C.v0}" opacity=".6" filter="url(#soft2)"/>`;
  // mặt nạ ngà: hai nửa, gờ mày, khe mắt sáng, vệt son dưới mắt
  const mL = [[256, 110], [256, 182], [248, 176], [238, 158], [236, 130], [244, 118]];
  const mR = [[256, 110], [268, 118], [276, 130], [274, 158], [264, 176], [256, 182]];
  s += poly(mL, 'url(#iv)', OL) + poly(mR, 'url(#ivR)', OL);
  s += pl([[238, 136], [250, 132], [256, 136], [262, 132], [274, 136]], C.i0, 1.6);
  s += pl([[256, 112], [256, 180]], C.i0, 1.2);
  s += pl([[240, 128], [246, 120]], C.i3, 1.2, 'opacity=".9"');
  s += `<ellipse cx="246" cy="144" rx="7" ry="4" fill="url(#eyeG)"/><ellipse cx="266" cy="144" rx="7" ry="4" fill="url(#eyeG)"/>`;
  s += poly([[240, 143], [252, 141], [250, 146], [242, 147]], C.eye, 'filter="url(#glow)"') + poly([[272, 143], [260, 141], [262, 146], [270, 147]], C.eye, 'filter="url(#glow)"');
  s += poly([[245, 150], [248, 150], [247, 166], [245, 160]], C.r1) + poly([[267, 150], [264, 150], [265, 166], [267, 160]], C.r0);
  s += diamond(256, 170, 3.5, C.r1);
  return s;
}

// ---------------- pose Đứng ----------------
function idle() {
  const shards = [[96, 262], [116, 180], [256, -36], [396, 180], [416, 262]];
  return [
    shards.map(([x, y]) => shard(x, y, outward(x, y), y < 0 ? 1.1 : 1)).join(''),
    haloLayer(true),
    `<g filter="url(#grain)">${skirt()}${sleeve(1, 'open')}${torso()}${shoulder(1)}${collar()}</g>`,
    `<g filter="url(#grain)">${sleeve(-1, 'grip')}</g>`,
    lance(178),
    `<g filter="url(#grain)">${shoulder(-1)}${poly([[166, 352], [188, 354], [190, 372], [168, 372]], 'url(#bz)', OL)}${[358, 364, 370].map(y => pl([[168, y], [190, y]], C.b0, 1.2)).join('')}</g>`,
    head(),
    haloLayer(false),
  ].join('');
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs}<g transform="translate(0,${DY})">${idle()}</g></svg>\n`;
writeFileSync(join(here, 'regent-p1-idle.svg'), svg);
console.log('regent-p1-idle.svg');
