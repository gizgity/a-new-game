'use strict';

const stage = document.querySelector('#stage');
const surface = stage.querySelector('canvas');
const background = stage.querySelector('img');
const context = surface.getContext('2d');
const controls = [...document.querySelectorAll('[data-skill]')];
const info = document.querySelector('#description');
const byId = id => document.getElementById(id);
const turretAtlas = new Image();
turretAtlas.src = 'skills-v1.png';

const tau = Math.PI * 2;
const mint = '#77f4c4';
const ivory = '#e8fff3';
const cyan = '#76dcff';
const blue = '#4378f3';
const amber = '#ffb04c';
const red = '#f4562f';
const model = {
  A1: { windup: .10, duration: .32, paint: sweep, text: 'Lưỡi liềm xé qua trước mặt, mép kiếm và mảnh sáng tách theo hướng vung.' },
  A2: { windup: .05, duration: .59, paint: needle, text: 'Giật nòng, đầu đạn sáng và vệt bay thẳng. Tia lửa bật tại điểm xuyên.' },
  A3: { windup: .08, duration: .43, paint: nova, text: 'Xung đập từ chân nhân vật, mảng áp lực lan ra rồi tan.' },
  A4: { windup: .12, duration: 1.08, paint: beam, text: 'Tia sét từ nòng súng giật trên một trục. Nhánh điện khép trong dải tia.' },
  A5: { windup: .25, duration: .62, paint: blast, ground: true, text: 'Tâm lửa bùng lên, lưỡi lửa và than hồng văng ra rồi tắt.' },
  A6: { windup: .20, duration: 4.16, paint: cyclone, ground: true, text: 'Gió cuộn lên thành phễu tại điểm đặt. Luồng gió siết theo từng nhịp của vùng.' },
  A7: { windup: 0, duration: 3, paint: ward, text: 'Các mảnh giáp trượt vào thành khiên, hạ sáng khi giữ rồi bung ra khi hết.' },
  A8: { windup: .25, duration: 5.15, paint: totem, ground: true, text: 'Trụ đập xuống đất, giật nòng theo từng nhịp và nhả đạn có vệt bay riêng.' }
};
const edges = ['NW', 'NE', 'SE', 'SW'];
let current = 'A5';
let scene;
let corner = -1;
let before = false;
let speed = 1;
let startedAt = 0;
let animating = false;
let showThreat = false;
let loading = false;

function clamp(value) { return Math.max(0, Math.min(1, value)); }
function ease(value) { return 1 - (1 - clamp(value)) ** 3; }
function noise(index, salt = 0) {
  const value = Math.sin(index * 127.1 + salt * 53.79 + 8.9) * 43758.5453;
  return value - Math.floor(value);
}
function polar(radius, angle) { return [Math.cos(angle) * radius, Math.sin(angle) * radius]; }
function polygon(points, color, opacity = 1) {
  context.beginPath();
  points.forEach(([x, y], i) => i ? context.lineTo(x, y) : context.moveTo(x, y));
  context.closePath();
  context.fillStyle = color;
  context.globalAlpha = clamp(opacity);
  context.fill();
}
function line(points, color, width, opacity = 1) {
  context.beginPath();
  points.forEach(([x, y], i) => i ? context.lineTo(x, y) : context.moveTo(x, y));
  context.lineJoin = 'round';
  context.lineCap = 'round';
  context.strokeStyle = color;
  context.lineWidth = width;
  context.globalAlpha = clamp(opacity);
  context.stroke();
}
function arc(radius, from, span, count = 24) {
  return Array.from({length: count + 1}, (_, i) => polar(radius, from + span * i / count));
}
function glow(x, y, radius, start, middle, opacity, flatten = 1) {
  context.save();
  context.translate(x, y);
  context.scale(1, flatten);
  const shading = context.createRadialGradient(0, 0, 0, 0, 0, radius);
  shading.addColorStop(0, start);
  shading.addColorStop(.34, middle);
  shading.addColorStop(1, '#0000');
  context.globalAlpha = clamp(opacity);
  context.fillStyle = shading;
  context.fillRect(-radius, -radius, 2 * radius, 2 * radius);
  context.restore();
}
function sliver(x, y, angle, length, width, color, opacity) {
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  polygon([[-length, 0], [-length * .24, -width], [0, 0], [-length * .30, width * .65]], color, opacity);
  context.restore();
}
function ribbon(radius, tip, span, thickness, color, opacity) {
  const sample = Array.from({length: 29}, (_, i) => i / 28);
  const point = (f, inner) => polar(radius - (inner ? thickness * Math.sin(Math.PI * f) ** .74 : 0), tip - span * f);
  polygon([...sample.map(f => point(f, false)), ...sample.reverse().map(f => point(f, true))], color, opacity);
}
function sparks(count, radius, elapsed, color, salt, life = .32) {
  const fade = 1 - clamp(elapsed / life);
  for (let i = 0; i < count; i++) {
    const heading = noise(i, salt) * tau;
    const speed = .44 + .56 * noise(i, salt + 1);
    const range = radius * ease(elapsed / life) * speed;
    const [x, y] = polar(range, heading);
    sliver(x, y, heading, 4 + 10 * speed * fade, 1 + speed, color, fade * (.44 + speed * .56));
  }
}
function marker(radius, color, opacity, cross) {
  const s = radius || 9;
  const points = [[-s, 0], [0, -s], [s, 0], [0, s], [-s, 0]];
  line(points, color, 1.6, opacity);
  if (cross) {
    line([[-s * 1.35, 0], [s * 1.35, 0]], color, 1, opacity);
    line([[0, -s * 1.35], [0, s * 1.35]], color, 1, opacity);
  }
}
function dashed(radius, color, opacity) {
  for (let i = 0; i < 28; i++) line(arc(radius, i * tau / 28, .135, 3), color, 1.2, opacity);
}

function sweep(t) {
  const arcEnd = -1.30 + 2.60 * ease(t / .17);
  const fade = (1 - clamp(t / .32)) ** 1.35;
  const span = Math.min(arcEnd + 1.31, .62 + 1.43 * ease(t / .12));
  ribbon(102.4, arcEnd, span, 34, '#215f5b', fade * .74);
  ribbon(100, arcEnd, span * .91, 25, mint, fade * .9);
  ribbon(101.4, arcEnd - .035, span * .8, 8, ivory, fade);
  ribbon(81, arcEnd - .08, Math.min(span, 1), 10, '#a7ffd8', fade * .64);
  for (let i = 0; i < 10; i++) {
    const heading = -1.28 + noise(i, 8) * 2.55;
    if (heading > arcEnd) continue;
    const [x, y] = polar(70 + noise(i, 4) * 30, heading);
    sliver(x, y, heading + 1.1, 6 + noise(i, 7) * 12, 2, ivory, fade * noise(i, 5));
  }
}

function muzzle(x, y, fade, color = mint) {
  glow(x, y, 23, '#fffbe6', color, fade * .72, .68);
  polygon([[x - 3,y - 5],[x + 19,y],[x + 4,y + 3],[x - 4,y + 8],[x - 1,y]], ivory, fade);
  sliver(x + 21, y + 1, .08, 15, 3.3, color, fade);
}
function bullet(x, y, color, length, origin = 0) {
  const left = Math.max(origin, x - length);
  const streak = context.createLinearGradient(left, y, Math.max(x, left + .1), y + .1);
  streak.addColorStop(0, '#09182400');
  streak.addColorStop(.77, color);
  streak.addColorStop(1, ivory);
  polygon([[left,y],[x - 5,y - 4.9],[x + 1,y],[x - 5,y + 3.4]], streak, .91);
  sliver(x, y, 0, Math.min(length * .53, 25), 1.9, ivory, .98);
}
function contact(x, t, color) {
  if (t < 0 || t > .16) return;
  context.save();
  context.translate(x, 0);
  glow(0, 0, 17, ivory, color, 1 - t / .16);
  sparks(7, 23, t, color, 7, .16);
  context.restore();
}
function needle(t) {
  const x = Math.min(224, t * 384);
  if (t < .09) muzzle(12, -4, 1 - t / .09);
  if (t <= 224 / 384) bullet(x, -2, mint, 43);
  contact(76, t - 76 / 384, mint);
  contact(178, t - 178 / 384, mint);
}

function nova(t) {
  const radius = Math.min(102.4, 14 + 88.4 * ease(t / .33));
  const fade = (1 - clamp(t / .43)) ** 1.4;
  glow(0, 0, 102, '#dafff1', '#4aa1a3', fade * .35);
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * tau + noise(i, 5) * .18;
    const span = .22 + noise(i, 3) * .36;
    ribbon(radius, a, span, 17, '#377b91', fade);
    ribbon(radius - 1.4, a - .02, span * .94, 8, mint, fade * .82);
    ribbon(radius + .1, a - .07, span * .68, 3.2, ivory, fade * .69);
    const [x, y] = polar(radius * .74, a - .13);
    sliver(x, y, a, 15 + noise(i, 2) * 18, 2.7, cyan, fade * .7);
  }
  sparks(17, 99, t, mint, 2, .38);
}

function lightningPath(length, salt, amplitude, count = 17, offset = 0) {
  return Array.from({length: count + 1}, (_, i) => {
    const f = i / count;
    return [f * length + offset, i === 0 || i === count ? 0 : (noise(i, salt) * 2 - 1) * amplitude];
  });
}
function beam(t, length) {
  const fizz = Math.floor(t * 25);
  const hitAge = t < .10 ? +Infinity : (t - .10) % .10;
  const hit = hitAge < .055 ? 1 - hitAge / .055 : 0;
  const fade = 1 - clamp((t - 1.0) / .08);
  const spine = lightningPath(length, fizz, 5 + hit * 3);
  line([[0, 0],[length, 0]], blue, 18, fade * (.16 + .18 * hit));
  line(spine, '#285dcb', 10, fade * (.5 + .33 * hit));
  line(spine, cyan, 3.5 + 1.65 * hit, fade * .92);
  line(spine, '#f0fcff', 1.55, fade);
  for (let i = 0; i < 6; i++) {
    const s = 1 + i * 2;
    const p = spine[s];
    const end = spine[s + 2];
    const side = noise(i, fizz) < .5 ? -1 : 1;
    line([p, [p[0] + length * .033, side * 9], [p[0] + length * .064, side * 10.3], end],
      i % 2 ? '#a3f0ff' : '#a8c5ff', 1.45, fade * (.47 + .4 * hit));
  }
  for (let i = 0; i < 8 && hit > .05; i++) {
    const x = 19 + (length - 33) * noise(i, fizz + 7);
    const y = (noise(i, fizz + 3) * 2 - 1) * 9;
    sliver(x, y, y < 0 ? -.22 : .22, 6 + 7 * noise(i, fizz), .8, '#e0faff', hit * fade);
  }
  glow(8, 0, 26, '#e4ffff', '#569bff', fade * (.53 + .26 * hit), .68);
  glow(length - 9, 0, 15, '#eafffd', blue, fade * (.32 + .36 * hit), .75);
}

function blast(t) {
  const fade = (1 - clamp(t / .62)) ** 1.4;
  const heat = 1 - clamp(t / .27);
  const r = 96 * ease(t / .33);
  glow(0, 0, Math.max(18,r), '#ffeca5', '#ed4d2c', fade * .74, .9);
  for (let i = 0; i < 13; i++) {
    const direction = i * tau / 13 + noise(i, 6) * .37;
    const reach = (.47 + .31 * noise(i, 9)) * Math.max(18, r);
    const [x0, y0] = polar(reach * .25, direction);
    const [x, y] = polar(reach, direction);
    context.save();
    context.translate(x0, y0);
    context.rotate(direction);
    const fire = context.createLinearGradient(0, 0, reach, 0);
    fire.addColorStop(0, '#fff5b3');
    fire.addColorStop(.36, '#ffc153');
    fire.addColorStop(.76, '#fb672f');
    fire.addColorStop(1, '#d1352800');
    polygon([[-5,0],[reach*.23,-13],[reach*.46,-7],[reach*.72,-17],[reach*.65,-3],[reach,1],
      [reach*.69,8],[reach*.57,4],[reach*.43,14],[reach*.28,6]], fire, fade * (.65 + noise(i, 3) * .35));
    context.restore();
    glow(x * .6, y * .6 - 9 * heat, 19 + noise(i, 4) * 9, amber, red, fade * .51, .83);
  }
  for (let i = 0; i < 5; i++) {
    const phase = Math.max(0, t - .012 * i);
    const height = (49 + noise(i, 8) * 24) * ease(phase / .14) * (1 - .3 * clamp(phase / .36));
    const x = (i - 2) * 11;
    const lean = (i - 2) * (6 + 15 * phase);
    flame(x, height, lean, heat * .96);
    if (i === 2) flame(x, height * .67, lean - 5, heat);
  }
  glow(0, -7, 34, '#fffbd7', '#ffad3c', heat * .93, .73);
  sparks(31, 97, t, amber, 11, .59);
  sparks(14, 92, t, '#ffc783', 22, .35);
  for (let i = 0; i < 7; i++) {
    const a = i * tau / 7 + noise(i, 4);
    const [x,y] = polar(r * .77, a);
    glow(x, y - 14 - 18 * t, 22 + t * 30, '#392027', '#291d22', (1 - clamp(t / .62)) * .35, .81);
  }
}

function flame(x, height, lean, opacity) {
  const fire = context.createLinearGradient(0, 10, 0, -Math.max(1,height));
  fire.addColorStop(0, '#fff4a5');
  fire.addColorStop(.38, '#ffc74f');
  fire.addColorStop(.74, '#ff7b37');
  fire.addColorStop(1, '#ff59272c');
  context.beginPath();
  context.moveTo(x - 15, 5);
  context.bezierCurveTo(x - 20, -height*.34, x-10, -height*.61, x-13, -height*.76);
  context.quadraticCurveTo(x-4, -height*.61, x-2, -height*.49);
  context.bezierCurveTo(x + 14, -height*.69, x + lean - 14, -height*.89, x + lean, -height);
  context.bezierCurveTo(x + lean - 4, -height*.71, x + lean + 13, -height*.62, x+10, -height*.43);
  context.quadraticCurveTo(x+18, -height*.48, x+19, -height*.60);
  context.bezierCurveTo(x+26, -height*.23, x+11, 11, x-15, 5);
  context.fillStyle = fire;
  context.globalAlpha = clamp(opacity);
  context.fill();
}

function cyclone(t) {
  const life = 1 - clamp((t - 4) / .16);
  const formed = ease(t / .29) * life;
  const beat = t < .5 ? 0 : 1 - clamp(((t - .5) % .5) / .17);
  glow(0, 0, 108, '#1b3944', '#547083', formed * .40);
  for (let i = 0; i < 32; i++) {
    const angle = i * tau / 32 + t * (3.7 + noise(i, 2) * .8);
    const r = (45 + 64 * noise(i, 11)) * formed;
    const [x,y] = polar(r, angle);
    sliver(x, y - noise(i, 8) * 24, angle + Math.PI / 2, 8 + 15 * noise(i, 3), 1.2,
      i % 5 ? '#adced8' : '#f2fdff', (.29 + noise(i, 22) * .48) * formed);
  }
  for (let filament = 0; filament < 7; filament++) {
    const z = filament / 6;
    const angle = t * (4.1 + z) + z * 6.2;
    const r = (20 + z ** 1.7 * 60) * formed;
    const points = Array.from({length:26}, (_, i) => {
      const f = i / 25;
      const a = angle - f * 2.15;
      return [Math.cos(a) * r + z * z * 19, Math.sin(a) * r * .66 - (z + f * .12) * formed * 83];
    });
    const edge = points.map(([x,y], i) => [x - 3 * Math.sin(i / 25 * Math.PI), y + 12 * Math.sin(i / 25 * Math.PI)]);
    polygon([...points, ...edge.reverse()], filament % 2 ? '#b7e8ee' : '#71adc0', formed * (.36 + .13 * beat));
    line(points.slice(0, 20), '#e8fbff', 2.2 + z, formed * (.64 - .24 * z + .16 * beat));
  }
  if (beat > 0) sparks(12, 105, (1 - beat) * .17, '#cdebf0', 19, .17);
}

function ward(t) {
  const opening = ease(t / .16);
  const ending = clamp((t - 2.72) / .28);
  const bloom = (1 - clamp(t / .36)) * opening;
  glow(0, -10, 47, '#98fcff', '#2764a5', bloom * .46);
  for (let i = 0; i < 6; i++) {
    const angle = (i + .5) * tau / 6;
    const radius = 31 + (1 - opening) * 19 + ending * 18;
    const [x,y] = polar(radius, angle);
    const brightness = (1 - ending) * (.58 + .35 * (1 - clamp(t / .42)));
    context.save();
    context.translate(x, y - 11);
    context.rotate(angle + Math.PI / 2);
    const pane = [[-14,6],[-10,-7],[0,-12],[11,-6],[14,5],[0,11]];
    polygon(pane, '#286f8a', brightness * .51);
    line(pane.slice(0,5), cyan, 2.3, brightness);
    line([[-10,-7],[0,-2],[11,-6]], ivory, 1.5, brightness * .84);
    polygon([[-10,-7],[0,-12],[0,-2]], '#b6fff7', brightness * .68);
    context.restore();
  }
  line(arc(31,-2.93,2.75), '#caffff', 2.8, bloom * .76);
  if (t < .22) sparks(10, 39, t, '#c8efff', 26, .22);
}

function totem(t, _, left) {
  const vanish = 1 - clamp((t - 5) / .15);
  if (t < .27) {
    glow(0, 0, 30, '#d4ffeb', '#54c69e', 1 - t / .27, .72);
    sparks(13, 41, t, mint, 8, .27);
  }
  if (turretAtlas.complete && turretAtlas.naturalWidth && vanish) {
    const shot = t >= .5 ? (t - .5) % .5 : .5;
    const kick = (1 - clamp(shot / .095)) * (left ? 3 : -3);
    glow(0, 1, 22, '#85dbcf', '#2d5f5b', vanish*.28, .54);
    context.globalAlpha = vanish;
    context.imageSmoothingEnabled = false;
    context.drawImage(turretAtlas,0,left ? 264 : 224,48,40,-24 + kick,-28 / scene.q,48,40 / scene.q);
  }
  if (t >= .5 && t <= 5.15) {
    const elapsed = (t - .5) % .5;
    context.save();
    if (left) context.scale(-1, 1);
    if (elapsed < .09) muzzle(17, -9, 1 - elapsed / .09, amber);
    if (elapsed < .43) bullet(18 + elapsed * 350, -8, amber, 27, 18);
    contact(117, elapsed - 99 / 350, amber);
    context.restore();
  }
}

function currentCue(id, t, length) {
  if (id === 'A1' && t <= .05) line([[0,0],...arc(102.4,-1.31,2.62),[0,0]], mint, 2, .82);
  if (id === 'A2') line([[t*384-6.4,-2],[t*384,-2]], ivory, 1.7);
  if (id === 'A3' && t <= .05) line(arc(102.4,0,tau), mint, 1.6, .74);
  if (id === 'A4' && t < 1) {
    polygon([[0,-11.2],[length,-11.2],[length,11.2],[0,11.2]], cyan, .09);
    line([[0,-11.2],[length,-11.2],[length,11.2],[0,11.2],[0,-11.2]], cyan, 1.2, .58);
    line([[0,0],[length,0]], ivory, 1.5, .68);
  }
  if (id === 'A5' && t <= .05) { line(arc(96,0,tau), mint, 1.6, .82); marker(8, mint, .86, true); }
  if (id === 'A6' && t < 4) {
    dashed(112, cyan, .50);
    marker(8, cyan, .76, false);
  }
  if (id === 'A7') {
    for (let i = 0; i < 6; i++) line([polar(21,i*tau/6+.10),polar(21,(i+1)*tau/6-.10)], cyan, 1.9, .74);
  }
  if (id === 'A8') {
    if (turretAtlas.complete && turretAtlas.naturalWidth && t < 5) {
      const left = scene.key.endsWith('E');
      context.globalAlpha = 1;
      context.drawImage(turretAtlas,0,left ? 264 : 224,48,40,-24,-28/scene.q,48,40/scene.q);
    }
    if (t >= .5 && (t-.5)% .5 < .43) {
      const x = 17 + ((t-.5)% .5) * 350;
      const sign = scene.key.endsWith('E') ? -1 : 1;
      line([[(x-5)*sign,-8],[x*sign,-8]], ivory, 1.7);
    }
  }
}

function paint(timestamp) {
  if (loading) return;
  const {width,height,zoom,q,playerScreen,pointScreen,beamEnd} = scene;
  const dx = (beamEnd.x-playerScreen.x)/zoom;
  const dy = (beamEnd.y-playerScreen.y)/(zoom*q);
  const length = Math.min(208,Math.hypot(dx,dy));
  const skill = model[current];
  const cycle = skill.windup + skill.duration + .67;
  const time = ((timestamp - startedAt) * .001 * speed) % cycle - skill.windup;
  context.setTransform(1,0,0,1,0,0);
  context.clearRect(0,0,width,height);
  context.save();
  const center = skill.ground ? pointScreen : playerScreen;
  context.translate(center.x, center.y);
  context.scale(zoom,zoom*q);
  if (!skill.ground && ['A1','A2','A4'].includes(current)) context.rotate(Math.atan2(dy,dx));
  if (time < 0 && skill.ground) {
    if (current !== 'A8') dashed(current==='A5'?96:112, current==='A5'&&!before?amber:cyan, .55);
    marker(8,current==='A5'&&!before?amber:cyan,.78,current!=='A6');
  } else if (time >= 0 && time < skill.duration) {
    if (before) currentCue(current,time,length);
    else skill.paint(time,length,dx < 0);
  }
  context.restore();
  context.save();
  context.globalCompositeOperation = 'destination-out';
  context.beginPath();
  context.ellipse(playerScreen.x,playerScreen.y-10*zoom,9*zoom,14*zoom,0,0,tau);
  context.fill();
  context.restore();
  if (showThreat) {
    context.save();
    context.translate(pointScreen.x,pointScreen.y);
    context.scale(zoom,zoom*q);
    context.rotate(-2.75);
    line([[0,0],...arc(69,-.80,1.60),[0,0]],'#2a1319',4.7);
    line([[0,0],...arc(69,-.80,1.60),[0,0]],'#ffe599',2.45);
    for (let i=1;i<=3;i++) line([[i*15-4,-5],[i*15+2,0],[i*15-4,5]],'#ffe599',2.2);
    context.restore();
  }
  stage.dataset.phase = time < 0 ? 'windup' : time < skill.duration ? 'active' : 'recovery';
}

function tick(timestamp) {
  paint(timestamp);
  requestAnimationFrame(tick);
}
function restart() { startedAt = performance.now(); }
function updateInfo() {
  info.textContent = before ? 'Cue cũ dựng lại trên cùng cảnh.' : 'Mẫu ghép trên ảnh P3. ' + model[current].text;
  stage.dataset.skill = current;
  stage.dataset.mode = before ? 'baseline' : 'candidate';
}
function loadScene() {
  const width = innerWidth;
  const landscape = width > innerHeight && width < 1024;
  const normal = landscape ? 'L844' : width < 355 ? 'M320' : width < 1024 ? 'M390' : 'D1440';
  const key = corner < 0 ? normal : (width < 1024 ? 'M390' : 'D1440') + '-' + edges[corner];
  if (scene?.key === key) return;
  scene = reviewScenes.find(item => item.key === key);
  loading = true;
  background.onload = () => {
    surface.width = scene.width;
    surface.height = scene.height;
    stage.style.width = scene.width + 'px';
    stage.dataset.scene = scene.key;
    loading = false;
    restart();
    if (!animating) { animating = true; requestAnimationFrame(tick); }
  };
  background.onerror = () => { info.textContent = 'Không tải được ảnh chụp P3.'; };
  background.src = scene.file;
}

for (const button of controls) {
  button.setAttribute('aria-pressed', String(button.dataset.skill === current));
  button.addEventListener('click', () => {
    current = button.dataset.skill;
    for (const sibling of controls) sibling.setAttribute('aria-pressed', String(sibling === button));
    updateInfo();
    restart();
  });
}
function toggle(id, apply) {
  const button = byId(id);
  button.addEventListener('click', () => {
    const enabled = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(enabled));
    apply(enabled);
  });
}
byId('replay').addEventListener('click', restart);
toggle('baseline', value => { before = value; updateInfo(); restart(); });
toggle('speed', value => { speed = value ? .25 : 1; restart(); });
toggle('gray', value => stage.toggleAttribute('data-gray', value));
toggle('threat', value => { showThreat = value; });
byId('flip').addEventListener('click', () => {
  corner = (corner+2)%(edges.length+1)-1;
  byId('flip').textContent = corner < 0 ? 'Mép sân' : 'Góc ' + edges[corner];
  byId('flip').setAttribute('aria-pressed', String(corner >= 0));
  loadScene();
});
addEventListener('resize', loadScene);
updateInfo();
loadScene();
