import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

// Run from the repository root. Capture source is the P1 probe used by DR-P3-CODE-ART-STUDY.
const captures = process.argv[2] ?? '.tmp/p3-code-art';
const chrome = process.argv[3] ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const evidence = 'docs/dungeon-redesign/evidence/DR-P3-ART-01';
const bindings = 'docs/dungeon-redesign/art/DR-P3-ART-01/bindings-v1.json';
const readJson = path => JSON.parse(readFileSync(path, 'utf8'));
const png = path => 'data:image/png;base64,' + readFileSync(path).toString('base64');
const frames = readJson(captures + '/frames.json');
const art = {
  q7c: { image: png('public/assets/actors/occult-actors.png'), frames: readJson('public/assets/actors/occult-actors.json').frames },
  supplement: { image: png('public/assets/dungeon/p3/skills-v1.png'), frames: readJson('public/assets/dungeon/p3/skills-v1.json').frames },
};
const approved = png('docs/dungeon-redesign/planning/references/DR-P3-CONCEPT-01/keyframes-v1.png');
const mapping = readJson(bindings);
const data = JSON.stringify({ art, approved, poses: mapping.poses, actor: mapping.actor, cases: frames.cases.map(scene => ({ ...scene, image: png(captures + '/' + scene.name + '.png') })) });
const cueSource = ts.transpileModule(readFileSync('src/game/dungeon/skillCueArt.ts', 'utf8'), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 },
}).outputText;
const { skillCueStrokes, turretArtFrame } = await import('data:text/javascript;base64,' + Buffer.from(cueSource).toString('base64'));
const origin = { x: 0, y: 0 };
const halfAngle = Math.PI * 75 / 180;
const sweep = skillCueStrokes({ kind:'sweep', center:origin, radius:102.4, angle:0, halfAngle })[0].points;
assert.deepEqual(sweep[0], origin);
assert.ok(Math.abs(Math.atan2(sweep.at(-1).y,sweep.at(-1).x)-halfAngle)<1e-9);
const doorEnd = { x:0, y:-121.99 };
const beam = skillCueStrokes({ kind:'beam', from:origin, to:doorEnd, width:22.4, hit:true });
assert.equal(Math.min(...beam[0].points.map(p=>p.y)),doorEnd.y);
assert.equal(Math.max(...beam[0].points.map(p=>p.x)),11.2);
assert.deepEqual(beam[1].points.at(-1),doorEnd);
assert.deepEqual(skillCueStrokes({ kind:'beam', from:origin, to:origin, width:22.4, hit:false }),[]);
const pulse = skillCueStrokes({ kind:'pulse', center:{ x:128, y:64 }, radius:102.4 });
assert.equal(pulse[0].points[0].x,230.4);
assert.equal(skillCueStrokes({ kind:'ward',center:origin }).length,6);
assert.equal(turretArtFrame(-Math.PI/2),'turret/12');
assert.equal(turretArtFrame(Math.PI*2),'turret/0');

for (const [action, states] of Object.entries(mapping.poses)) {
  for (const [bank, pose] of Object.values(states).map(entry=>entry.split('/'))) {
    for (const direction of ['east','south','north','west']) {
      assert.ok(art[bank].frames['player/'+direction+'/'+pose],action+' missing '+direction+'/'+pose);
    }
  }
}
const browserScript = String.raw`
const load = async (source) => {
  const image = new Image();
  image.src = source;
  await image.decode();
  return image;
};
const at = (x, y) => ({ x, y });
const actors = ['east', 'south', 'north', 'west'];
const angles = [0, Math.PI/2, -Math.PI/2, Math.PI];
const origin = at(0, 0);
const ground = at(68, 0);
const samples = [
  [['prepare', null], ['commit', {kind:'sweep', center:origin, radius:102.4, angle:0, halfAngle:Math.PI*75/180}], ['recover', null], ['idle', null]],
  [['prepare', null], ['commit', {kind:'projectile',from:origin,to:at(19,0)}], ['recover',{kind:'projectile',from:at(50,0),to:at(73,0)}], ['idle',null]],
  [['prepare', null], ['commit', {kind:'pulse', center:origin, radius:102.4}], ['recover',null], ['idle',null]],
  [['prepare',null], ['channel',{kind:'beam',from:origin,to:at(208,0),width:22.4,hit:false}], ['channel',{kind:'beam',from:origin,to:at(208,0),width:22.4,hit:true}], ['idle',null]],
  [['prepare',{kind:'blast',center:ground,radius:96,preview:true}], ['commit',{kind:'blast',center:ground,radius:96,preview:false}], ['recover',null], ['idle',null]],
  [['prepare',{kind:'field',center:ground,radius:112,phase:'preview'}], ['commit',{kind:'field',center:ground,radius:112,phase:'active'}], ['idle',{kind:'field',center:ground,radius:112,phase:'pulse'}], ['idle',null]],
  [['idle',null], ['commit',{kind:'ward',center:origin}], ['idle',{kind:'ward',center:origin}], ['idle',null]],
  [['prepare',{kind:'placement',center:ground}], ['commit',null,0], ['idle',{kind:'projectile',from:at(86,0),to:at(109,0)},0], ['idle',null]],
];

const make = (w,h) => {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  return canvas;
};
const hex = (color) => '#' + color.toString(16).padStart(6,'0');
function drawShape(ctx, shape, project) {
  ctx.beginPath();
  for (const [i, point] of shape.points.entries()) {
    const p = project(point);
    if (i) ctx.lineTo(p.x,p.y); else ctx.moveTo(p.x,p.y);
  }
  if (shape.closed) ctx.closePath();
  if (shape.fillAlpha) {
    ctx.globalAlpha = shape.fillAlpha; ctx.fillStyle = hex(shape.color); ctx.fill();
  }
  if (shape.alpha) {
    ctx.globalAlpha = shape.alpha; ctx.strokeStyle = hex(shape.color); ctx.lineWidth = shape.width; ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
function drawFrame(ctx, bank, key, p, zoom, anchor) {
  const { image, frames } = data.art[bank];
  const meta = frames[key];
  const {frame:s, spriteSourceSize:trim} = meta;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(image,s.x,s.y,s.w,s.h,p.x+((trim?.x ?? 0)-anchor[0])*zoom,p.y+((trim?.y ?? 0)-anchor[1])*zoom,s.w*zoom,s.h*zoom);
}
function render(scene, family, stage, direction = 'east', mono = false, relative = ground) {
  const canvas = make(scene.w,scene.h);
  const ctx = canvas.getContext('2d');
  ctx.drawImage(scene.image,0,0);
  const angle = angles[actors.indexOf(direction)];
  const project = ({x,y}) => ({
    x: scene.projected.x+scene.zoom*(x*Math.cos(angle)-y*Math.sin(angle)),
    y: scene.projected.y+scene.zoom*0.75*(x*Math.sin(angle)+y*Math.cos(angle)),
  });
  const [pose, cue, turret] = samples[family-1][stage];
  if (cue) for (const stroke of skillCueStrokes(cue)) drawShape(ctx,stroke,project);
  if (cue?.kind === 'beam') {
    const [mx,my] = data.actor.channelMuzzleOffset[direction];
    const length = Math.min(cue.to.x, Math.max(8, mx*Math.cos(angle)+my*Math.sin(angle)/0.75));
    const tip = project(at(length,0));
    const muzzle = at(scene.projected.x+scene.zoom*mx,scene.projected.y+scene.zoom*my);
    drawShape(ctx,{points:[muzzle,tip],color:0x63d9f5,alpha:0.56,width:1},p=>p);
  }
  if (family === 2 && pose === 'commit') {
    const [mx,my] = data.actor.shotMuzzleOffset[direction];
    const muzzle = at(scene.projected.x+scene.zoom*mx,scene.projected.y+scene.zoom*my);
    const tip = at(muzzle.x+6*scene.zoom*Math.cos(angle),muzzle.y+4.5*scene.zoom*Math.sin(angle));
    drawShape(ctx,{points:[muzzle,tip],color:0x9dffe2,alpha:0.85,width:1.5},p=>p);
  }
  if (turret !== undefined) drawFrame(ctx,'supplement',turretArtFrame(angle),project(relative),scene.zoom,[24,28]);
  if (cue) {
    const threatOrigin = at(135, -25);
    const points = [threatOrigin, ...Array.from({length:25}, (_,i) => {
      const angle = Math.PI - 0.75 + i * 1.5 / 24;
      return at(threatOrigin.x + Math.cos(angle)*60, threatOrigin.y + Math.sin(angle)*60);
    })];
    drawShape(ctx,{points,color:0xffe599,alpha:1,width:2,closed:true},project);
  }
  const [bank, action] = (data.poses['A'+family][pose] ?? 'q7c/idle').split('/');
  drawFrame(ctx,bank,'player/'+direction+'/'+action,scene.projected,scene.zoom,[48,51]);
  if (mono) {
    const frame = ctx.getImageData(0,0,canvas.width,canvas.height);
    for (let i=0;i<frame.data.length;i+=4) {
      const gray=0.2126*frame.data[i]+0.7152*frame.data[i+1]+0.0722*frame.data[i+2];
      frame.data[i]=frame.data[i+1]=frame.data[i+2]=gray;
    }
    ctx.putImageData(frame,0,0);
  }
  return canvas;
}
function label(ctx, text, x, y) {
  ctx.fillStyle = '#ddf1f1'; ctx.font = '14px Arial'; ctx.fillText(text,x,y);
}
function board(w,h,title) {
  const canvas = make(w,h);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle='#0b1118'; ctx.fillRect(0,0,w,h);
  label(ctx,title,12,23);
  return canvas;
}
function crop(ctx, canvas, point, x, y, w, h, left = w/2, up = h/2) {
  const sx = Math.max(0,Math.min(canvas.width-w,Math.round(point.x-left)));
  const sy = Math.max(0,Math.min(canvas.height-h,Math.round(point.y-up)));
  ctx.drawImage(canvas,sx,sy,w,h,x,y,w,h);
}
for (const bank of Object.values(data.art)) bank.image=await load(bank.image);
const atlas = data.art.supplement;
const pixels = make(atlas.image.width,atlas.image.height).getContext('2d');
pixels.drawImage(atlas.image,0,0);
const frames = Object.entries(atlas.frames).map(([key,{frame}]) => {
  const values=pixels.getImageData(frame.x,frame.y,frame.w,frame.h).data;
  let visible=0, transparent=0, edges=0;
  for(let y=0;y<frame.h;y++) for(let x=0;x<frame.w;x++) {
    const alpha=values[(y*frame.w+x)*4+3];
    if(alpha===0) transparent++;
    if(alpha>=24) {
      visible++;
      if(!x || x===frame.w-1 || !y || y===frame.h-1) edges++;
    }
  }
  if(visible===0 || transparent===0) throw new Error(key+' has no alpha padding or artwork');
  if(key.startsWith('turret/') && edges) throw new Error(key+' touches its slot edge');
  return {key,visible,transparent,edges};
});
for (const scene of data.cases) scene.image=await load(scene.image);
const base=data.cases.find(c=>c.name==='M390');
const keyframes=board(1114,1336,'A1–A8 · composite production trên capture P1 · đông · 1:1 CSS px');
const kctx=keyframes.getContext('2d');
for (let f=1;f<=8;f++) for(let s=0;s<4;s++) {
  const x=9+s*276,y=37+(f-1)*161;
  label(kctx,'A'+f+' · '+samples[f-1][s][0]+(f===4&&s===2?' · tick hit':''),x,y+13);
  crop(kctx,render(base,f,s),base.projected,x,y+20,269,138,91,70);
}
const directions=board(724,1040,'Pose và cue ở bốn hướng · cùng zoom 390 dọc · 1:1 CSS px');
const dctx=directions.getContext('2d');
for (let f=1;f<=8;f++) for(const [i,direction] of actors.entries()) {
  const x=9+i*178,y=38+(f-1)*124;
  label(dctx,'A'+f+' · '+direction,x,y+13);
  crop(dctx,render(base,f,1,direction),base.projected,x,y+20,172,102);
}
const devices=board(1350,998,'Bối cảnh production tại 320 / 390 dọc, 844 ngang, 1440 desktop · các vùng cắt 1:1 CSS px');
const vctx=devices.getContext('2d');
for (const [i,[name,f,s]] of [['M320',6,2],['M390',5,1],['L844',8,2],['D1440',4,2]].entries()) {
  const scene=data.cases.find(c=>c.name===name);
  const w=Math.min(scene.w,660);
  for(const [j,mono] of [false,true].entries()) {
    const x=10+j*670, y=40+i*237;
    label(vctx,scene.w+' × '+scene.h+' · A'+f+(mono?' · grayscale':' · màu'),x,y+14);
    crop(vctx,render(scene,f,s,'east',mono),scene.projected,x,y+20,w,211, Math.min(w/2,205),105);
  }
}
const corners=board(936,388,'A7 ở bốn góc · 390 dọc / 1440 desktop · vùng cắt 1:1 CSS px');
const cctx=corners.getContext('2d');
for (const [i,scene] of data.cases.filter(c=>c.corner).entries()) {
  const x=8+(i%4)*231, y=37+Math.floor(i/4)*171;
  label(cctx,scene.name,x,y+14);
  crop(cctx,render(scene,7,1),scene.projected,x,y+20,224,143);
}
const target=await load(data.approved);
const comparison=board(1122,770,'DR-P3-SKILL-T01 rev1 và export production · pose tại commit/channel · 1:1 CSS px');
const actx=comparison.getContext('2d');
for (let f=1;f<=8;f++) {
  const x=10+((f-1)%2)*552,y=36+Math.floor((f-1)/2)*179;
  label(actx,'A'+f+' · target đã duyệt',x,y+15);
  label(actx,'A'+f+' · production composite',x+275,y+15);
  const targetY = 372 + (f-1)*260;
  actx.drawImage(target,395,targetY,268,138,x,y+20,268,138);
  crop(actx, render(base,f,1),base.projected,x+275,y+20,268,138,109,70);
}
const set = {'keyframes-east':keyframes, 'facings':directions, 'viewports':devices, 'corners':corners,'target-and-export':comparison};
window.artReview = {
  sheets: set,
  report: {cases:data.cases.map(({name,w,h,zoom,visible})=>({name,w,h,zoom,visible})),frames},
};
`;

mkdirSync('.tmp/dr-p3-art01', { recursive: true });
const page = resolve('.tmp/dr-p3-art01/review.html');
const errorHandler = '<script>window.onerror = message => { document.body.dataset.error = String(message) };' +
  'window.onunhandledrejection = event => { document.body.dataset.error = String(event.reason) };</script>';
writeFileSync(page, '<!doctype html><meta charset="utf-8"><body>' + errorHandler +
  '<script type="module">\nconst data=' + data + ';\n' + cueSource + browserScript + '</script>');
const child = spawn(chrome, ['--headless=new','--no-sandbox','--disable-gpu','--disable-background-networking',
  '--no-first-run','--user-data-dir=' + resolve('.tmp/dr-p3-art01/profile'),
  '--remote-debugging-pipe'], { windowsHide:true, stdio:['ignore','ignore','ignore','pipe','pipe'] });
const [input, output] = child.stdio.slice(3);
const requests = new Map();
let sequence = 0, buffer = '', sessionId;
output.on('data', chunk => {
  buffer += chunk.toString();
  for (let end; (end=buffer.indexOf('\0')) >= 0;) {
    const response = JSON.parse(buffer.slice(0,end));
    buffer = buffer.slice(end+1);
    requests.get(response.id)?.(response);
  }
});
function send(method,params={}) {
  return new Promise((resolve,reject) => {
    const id=++sequence;
    const timeout=setTimeout(() => {requests.delete(id); reject(Error('Timeout: '+method));},12000);
    requests.set(id,response => {
      requests.delete(id);
      clearTimeout(timeout);
      if(response.error) reject(Error(JSON.stringify(response.error)));
      else resolve(response.result);
    });
    input.write(JSON.stringify({id,method,params,sessionId})+'\0');
  });
}
async function evaluate(expression) {
  const reply=await send('Runtime.evaluate',{expression,returnByValue:true});
  if(reply.exceptionDetails) throw Error(reply.exceptionDetails.exception?.description ?? reply.exceptionDetails.text);
  return reply.result.value;
}
try {
  const browser=await send('Browser.getVersion');
  const {targetId}=await send('Target.createTarget',{url:'about:blank'});
  ({sessionId}=await send('Target.attachToTarget',{targetId,flatten:true}));
  const nav=await send('Page.navigate',{url:pathToFileURL(page).href});
  assert.equal(nav.errorText,undefined);
  let report;
  for(let retry=0;retry<80 && !report;retry++) {
    const state=await evaluate('({report: window.artReview?.report, error: document.body?.dataset.error})');
    if(state.error) throw Error(state.error);
    report=state.report;
    if(!report) await new Promise(resolve=>setTimeout(resolve,100));
  }
  assert.ok(report,'Missing alpha and camera report');
  for (const name of ['keyframes-east','facings','viewports','corners','target-and-export']) {
    const png=await evaluate('artReview.sheets['+JSON.stringify(name)+'].toDataURL().split(",")[1]');
    writeFileSync(evidence+'/'+name+'.png',Buffer.from(png,'base64'));
  }
  assert.equal(report.frames.length,32);
  assert.equal(report.cases.length,12);
  writeFileSync(evidence+'/browser-v1.json',JSON.stringify({
    browser:browser.product,seed:frames.seed,...report,
    geometry:['sweep ±75°','beam ends at supplied 121.99 px wall point, width 22.4','zero-length beam is empty','pulse uses supplied center','ward has 6 segments','turret angle wraps'],
  },null,2)+'\n');
  console.log('4 viewports, 8 corners, 32 atlas frames, pose bindings and focused geometry checked');
} finally {
  child.kill();
}
