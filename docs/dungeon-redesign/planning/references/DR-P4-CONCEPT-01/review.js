const {models, options, frames} = window.archerScenes;
const crops = window.archerCrops;
const canvas = document.querySelector('#view');
const ctx = canvas.getContext('2d');
const ui = Object.fromEntries(['scene','pattern','crowd','gray','extra','play','tick','report','back','forward']
  .map(id => [id, document.getElementById(id)]));
const cache = new Map();
const facingSlot = {south:0,east:1,north:2,west:3};
const animationSlot = {fan:4,lanes:5,burst:4};
const footX = [232, 672, 1083, 1569, 240, 682, 1109, 1552];
let running = false;
let lastFrame = 0;
let fractionalTick = 0;
let request = 0;

function imageAt(path) {
  if (!cache.has(path)) {
    const image = new Image();
    const loaded = new Promise((resolve,reject) => {
      image.onload = () => resolve(image);
      image.onerror = () => reject(Error('Thiếu ảnh ' + path));
      image.src = path;
    });
    cache.set(path,loaded);
  }
  return cache.get(path);
}

const shifted = (p,dir,amount) => ({x:p.x + amount*dir.x, y:p.y + amount*dir.y});

function projector(model) {
  const {center,zoom,playRect} = model.state;
  return p => ({x:playRect.width/2+(p.x-center.x)*zoom, y:playRect.height/2+(p.y-center.y)*zoom*.75});
}

function stroke(from,to,color,width,dash = []) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(from.x,from.y);
  ctx.lineTo(to.x,to.y);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawRails(shape,screen,zoom,hot,active) {
  const side = {x:-shape.dir.y,y:shape.dir.x};
  const end = shifted(shape.start,shape.dir,shape.length);
  const polygon = [
    shifted(shape.start,side,-shape.width/2), shifted(end,side,-shape.width/2),
    shifted(end,side,shape.width/2), shifted(shape.start,side,shape.width/2)
  ].map(screen);
  const hue = active ? '#FFEDCE' : hot ? '#FFE599' : '#FF6F87';
  ctx.fillStyle = active ? '#ffb58449' : hot ? '#ffbd6429' : '#ff6f871c';
  ctx.beginPath();
  ctx.moveTo(polygon[0].x,polygon[0].y);
  for (const p of polygon.slice(1)) ctx.lineTo(p.x,p.y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = hue;
  ctx.lineWidth = Math.max(1.25,zoom*1.3);
  ctx.setLineDash(hot || active ? [] : [5*zoom,3*zoom]);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawBolt(shape,screen,zoom,age) {
  const travel = age*224/60;
  if (age < 0 || travel > shape.length + 1e-8) return;
  const start = screen(shifted(shape.start,shape.dir,Math.max(0,travel-13)));
  const head = screen(shifted(shape.start,shape.dir,travel));
  stroke(start,head,'#C399FFb5',Math.max(2,zoom*4));
  const side = {x:-shape.dir.y,y:shape.dir.x};
  const tip = screen(shifted(shape.start,shape.dir,travel));
  const back = shifted(shape.start,shape.dir,Math.max(0,travel-8));
  const left = screen(shifted(back,side,4));
  const right = screen(shifted(back,side,-4));
  ctx.fillStyle = '#f8e7ff';
  ctx.beginPath();
  ctx.moveTo(tip.x,tip.y);
  ctx.lineTo(left.x,left.y);
  ctx.lineTo(right.x,right.y);
  ctx.closePath();
  ctx.fill();
}

function drawCue(pattern,shapes,tick, screen,zoom){
  const config = options[pattern];
  const pending = config.releases.find(t => t > tick);
  const hot = pending !== undefined && pending-tick<=8;
  if (pattern === 'lanes') {
    if (tick < 68) for (const shape of shapes) drawRails(shape,screen,zoom,hot,tick>=60);
    return;
  }
  if (pending !== undefined) {
    for (const shape of shapes) {
      const start = screen(shape.start), end = screen(shifted(shape.start,shape.dir,shape.length));
      stroke(start,end,hot?'#FFE599':'#FF6F87ad',Math.max(1.25,zoom*1.25),
        hot?[]:[5*zoom,5*zoom]);
      if (hot) {
        const before = screen(shifted(shape.start,shape.dir,Math.max(0,shape.length-7)));
        stroke(before,end,'#FFEDCE',Math.max(2,zoom*2.6));
      }
    }
  }
  for (const release of config.releases.filter(t=>t <= tick)) {
    for (const shape of shapes) drawBolt(shape,screen,zoom,tick-release);
  }
}

function drawRole(image,frame,p,height) {
  const w = frame.w/frame.h*height;
  ctx.drawImage(image,frame.x,frame.y,frame.w,frame.h,Math.round(p.x-w/2),Math.round(p.y-height*.80),Math.round(w),Math.round(height));
}

function drawArcher(image,model,pattern,tick,screen,zoom,end) {
  const {cue,releases,recovery} = options[pattern];
  const west = model.facing === 'west';
  const release = releases.some(t=>tick>=t&&tick<t+4);
  let slot = facingSlot[model.facing];
  if (west && tick<end) slot = animationSlot[pattern];
  if (west && (release || pattern!=='burst'&&tick>=cue&&tick<end)) slot = 6;
  if (west && tick>=end && tick<end+recovery && !release) slot = 7;
  const [x,y,w,h] = crops[slot];
  const scale = 80*zoom/312;
  const p = screen(model.boss);
  ctx.drawImage(image,x,y,w,h,Math.round(p.x-(footX[slot]-x)*scale),Math.round(p.y+8*zoom-h*scale),
    Math.round(w*scale),Math.round(h*scale));
  if (pattern === 'burst' && tick < releases.at(-1)) {
    const outstanding = releases.filter(t=>t>tick).length;
    for (let i=0;i<outstanding;i++){
      const dx = (i-1)*6*zoom, sy = p.y-83*zoom;
      const radius = Math.max(2,2.6*zoom);
      ctx.fillStyle = tick>cue-8 ? '#FFE599' : '#ff6f87';
      ctx.beginPath();
      ctx.moveTo(p.x+dx,sy-radius);
      ctx.lineTo(p.x+dx+radius,sy);
      ctx.lineTo(p.x+dx,sy+radius);
      ctx.lineTo(p.x+dx-radius,sy);
      ctx.closePath();ctx.fill();
    }
  }
}

function getScene() {
  const model=models[ui.scene.value], pattern=ui.pattern.value;
  const data=model.geometry[pattern];
  const mod=ui.extra.checked && pattern!=='lanes';
  const shapes=mod?data.mod:data.shape, walk=mod?data.modWalk:data.walk;
  const config=options[pattern];
  const endFlight=Math.ceil(Math.max(...shapes.map(s=>s.length))*60/224-1e-9);
  const end=pattern==='lanes'?68:pattern==='burst'?84:config.cue+endFlight;
  const limit=end+config.recovery+24;
  return {model,pattern,shapes,walk,end,limit,config};
}

async function draw(){
  const activeRequest=++request;
  const scene=getScene();
  ui.tick.max=scene.limit;
  const tick=Number(ui.tick.value);
  const {model,pattern,shapes,walk, end,limit,config} = scene;
  const [floor,hud,atlas,archer]=await Promise.all([
    imageAt('layers/'+ui.scene.value+'-floor.png'),
    imageAt('layers/'+ui.scene.value+'-hud.png'),
    imageAt('layers/approved-actors.png'),
    imageAt('void-archer-v1.png')
  ]);
  if (activeRequest !== request) return;
  const zoom=model.state.zoom, screen=projector(model);
  canvas.width=floor.width;
  canvas.height=floor.height;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(floor,0,0);
  drawCue(pattern,shapes,tick,screen,zoom);
  drawArcher(archer,model,pattern,tick,screen,zoom,end);
  if(ui.crowd.checked) for(const add of model.adds) drawRole(atlas,frames.grunt,screen(add),40*zoom);
  const travelled = Math.min(walk.steps, Math.max(0,tick-12))/walk.steps;
  const player = {x:model.p.x+(walk.end.x-model.p.x)*travelled, y:model.p.y+(walk.end.y-model.p.y)*travelled};
  drawRole(atlas,frames.player,screen(player),40*zoom);
  ctx.drawImage(hud,0,0);
  if (ui.gray.checked) {
    ctx.filter='grayscale(1)';
    ctx.drawImage(canvas,0,0);
    ctx.filter='none';
  }
  const phase=tick<config.cue?'Báo đòn':tick<end?'Ra đòn':tick<end+config.recovery?'Hồi đòn':'Khoảng nghỉ';
  const area=pattern==='lanes'?'3 làn có khe 1,4D':shapes.length+' hướng mỗi loạt';
  const count=ui.crowd.checked?' · '+model.adds.length+' tiếp viện': '';
  ui.report.textContent=canvas.width+' × '+canvas.height+' · Tick '+tick+' / '+limit+' · '+phase+' · '+area+count;
  if (ui.crowd.checked&&!model.adds.length) ui.report.textContent += ' (cảnh này dùng kiểm bố cục)';
  window.archerFrame={id:ui.scene.value, pattern,tick,limit,work:witnessInfo(scene)};
}

function witnessInfo(scene) {
  return {clip:scene.shapes.map(s=>s.length/32),walk:scene.walk.steps,pose:scene.model.facing,adds:scene.model.adds.length};
}

function refresh() {
  draw().catch(error => {ui.report.textContent=error.message; window.archerError=error.message;});
}

function stop() {
  running=false;
  ui.play.textContent='Chạy từ đầu';
}

function animate(now) {
  if(!running) return;
  if(lastFrame) fractionalTick+=Math.min(0.1,(now-lastFrame)/1000)*60;
  lastFrame=now;
  ui.tick.value=Math.floor(fractionalTick);
  refresh();
  if(fractionalTick>=Number(ui.tick.max)) stop();
  else requestAnimationFrame(animate);
}

ui.play.addEventListener('click',()=>{
  if(running){stop();return;}
  running=true;
  fractionalTick=0;
  lastFrame=0;
  ui.play.textContent='Dừng';
  requestAnimationFrame(animate);
});
for(const control of [ui.scene,ui.pattern,ui.extra,ui.gray,ui.crowd,ui.tick]){
  control.addEventListener('input',()=>{stop();refresh();});
}
ui.back.addEventListener('click',()=>{stop();ui.tick.value=Number(ui.tick.value)-1;refresh();});
ui.forward.addEventListener('click',()=>{stop();ui.tick.value=Number(ui.tick.value)+1;refresh();});
window.renderArcher = async ({scene='M390',pattern='lanes',tick=26,gray=false,crowd=false,extra=false})=>{
  stop();
  ui.scene.value=scene;
  ui.pattern.value=pattern;
  ui.tick.max=getScene().limit;
  ui.tick.value=tick;
  ui.gray.checked=gray;
  ui.crowd.checked=crowd;
  ui.extra.checked=extra;
  await draw();
  return window.archerFrame;
};
refresh();
