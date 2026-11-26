'use strict';

const skills = {
  A1: { name:'Liềm quét', wind:6/60, end:.30, paint:slash, prep:'windup', pose:'attack' },
  A2: { name:'Đạn xuyên', wind:3/60, end:.63, paint:needle, prep:'shoot', pose:'shoot' },
  A3: { name:'Sóng xung', wind:5/60, end:.40, paint:nova, prep:'deploy', pose:'pulse' },
  A4: { name:'Tia hội tụ', wind:8/60, end:1, paint:beam, prep:'shoot', pose:'channel' },
  A5: { name:'Chấn nổ', wind:15/60, end:.64, paint:blast, ground:true, prep:'deploy', pose:'cast' },
  A6: { name:'Vùng trì hãm', wind:12/60, end:4.16, paint:cyclone, ground:true, prep:'idle', pose:'deploy' },
  A7: { name:'Giáp hộ thân', wind:0, end:3, paint:ward, prep:'idle', pose:'recovery' },
  A8: { name:'Trụ xuyên kích', wind:15/60, end:5.46, paint:turret, ground:true, prep:'idle', pose:'deploy' }
};
const byId=id=>document.getElementById(id);
const canvas=byId('stage'), ctx=canvas.getContext('2d'), viewport=byId('viewport');
const slider=byId('time'), cornerNames=['','NW','NE','SE','SW'];
const cornerLabels=['Mép sân','Góc trên trái','Góc trên phải','Góc dưới phải','Góc dưới trái'];
const elements=new Image(), poses=new Image(), patches=new Image(), backgrounds=new Map();
elements.src='elements-study.png';poses.src='cast-poses.png';patches.src='floor-patches.png';
let selected='mix', corner=0, elapsed=0, playing=true, speed=1, threat=true;
let scene, background, ready=false, requestedKey='', lastFrame=0;
const startLead=.26;
function duration(){
  return selected==='mix'?4.92:startLead+skills[selected].wind+skills[selected].end+.43;
}
function drawPose(c,key,x,y,alpha=1) {
  const [sx,sy,w,h,dx,dy]=castFrames[key];
  c.save(); c.globalAlpha*=saturate(alpha);c.translate(x,y);c.scale(1,1/scene.q);c.imageSmoothingEnabled=false;
  c.drawImage(poses,sx,sy,w,h,dx,dy,w,h);c.restore();
}
function at(point,draw) {
  ctx.save();ctx.translate(point.x,point.y);ctx.scale(scene.zoom,scene.zoom*scene.q);draw();ctx.restore();
}
function groundPreview(id,age) {
  if(id==='A8'){diamond(ctx,0,0,9,'#a4e3cc',.8);return;}
  const r=id==='A5'?96:112;
  boundary(ctx,r,19,'#8ce1ca',.42+.20*age,.44);
  diamond(ctx,0,0,7+2*age,'#b7f8df',.85);
}
function renderSkill(id,t,point=scene.pointScreen) {
  const skill=skills[id];
  if(t < -skill.wind || t >= skill.end)return;
  if(t<0){
    if(skill.ground)at(point,()=>groundPreview(id,1+t/skill.wind));
    return;
  }
  const p=scene.playerScreen;
  // Project aim through q before rotating into world coordinates.
  const dx=(scene.beamEnd.x-p.x)/scene.zoom;
  const dy=(scene.beamEnd.y-p.y)/(scene.zoom*scene.q);
  at(skill.ground?point:p,()=>{
    if(['A1','A2','A4'].includes(id))ctx.rotate(Math.atan2(dy,dx));
    if(id==='A8' && dx<0)ctx.scale(-1,1);
    skill.paint(ctx,t,Math.min(208,Math.hypot(dx,dy)));
  });
}
function player(id,t){
  // H05 corner photographs include the faded HUD over the actor. Preserve that exact composition.
  if(!floorPatches[scene.key])return;
  const s=skills[id];
  let pose='idle';
  if(t<0 && t>=-s.wind)pose=s.prep;
  if(t>=0 && t<(id==='A4'?1:.13))pose=s.pose;
  else if(t>=.13 && t<.23)pose='recovery';
  const facing=scene.beamEnd.x<scene.playerScreen.x?'west':'east';
  at(scene.playerScreen,()=>drawPose(ctx,'player/'+facing+'/'+pose,0,-4));
}
function enemyFan(point,angle,state) {
  if(!threat || state==='off')return;
  at(point,()=>{
    ctx.rotate(angle);
    const imminent=state==='imminent',r=70, half=.80;
    const pts=[[0,0]];
    for(let i=0;i<=24;i++)pts.push(polar(r,-half+i*2*half/24));
    pts.push([0,0]);
    ctx.save();
    if(!imminent)ctx.setLineDash([6,4]);
    path(ctx,pts,null,'#21131b',4.8,.96);
    path(ctx,pts,null,imminent?'#ffe599':'#ff8295',2.1,.97);
    ctx.restore();
    if(imminent)for(let i=1;i<4;i++)path(ctx,[[i*14-4,-4],[i*14+2,0],[i*14-4,4]],null,'#ffe599',1.8);
  });
}
function photo() {
  ctx.drawImage(background,0,0);
  const patch=floorPatches[scene.key];
  if(patch){const [sx,sy,w,h,x,y]=patch;ctx.drawImage(patches,sx,sy,w,h,x,y,w,h);}
}
function combined(t) {
  const z=scene.zoom, q=scene.q, field=scene.pointScreen;
  const side=field.x>scene.playerScreen.x?1:-1;
  const hit={x:field.x-27*z*side,y:field.y+25*z*q};
  const approach=out(t/1.36),withdraw=out((t-2.34)/1.48);
  const enemy={x:hit.x+side*z*(64-51*approach+37*withdraw),y:hit.y+q*z*(17-21*approach+16*withdraw)};
  const angle=Math.atan2((scene.playerScreen.y-enemy.y)/q,scene.playerScreen.x-enemy.x);
  const attackPhase=t<1.06?'move':t<1.85?'windup':t<2.11?'attack':t<2.35?'recovery':'move';
  const facing=side===1?'west':'east';
  renderSkill('A6',t-.46,field);
  renderSkill('A5',t-1.66,hit);
  at(enemy,()=>drawPose(ctx,'grunt/'+facing+'/'+attackPhase,0,attackPhase==='move'?Math.sin(t*15)*1.5:0));
  enemyFan(enemy,angle,t>=1.06&&t<1.51?'prepare':t>=1.51&&t<1.86?'imminent':'off');
  if(t>=1.39 && t<2.04)player('A5',t-1.66);else player('A6',t-.46);
}
function draw(){
  if(!ready)return;
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.imageSmoothingEnabled=true;
  photo();
  if(selected==='mix')combined(elapsed);
  else {
    const s=skills[selected],t=elapsed-startLead-s.wind;
    renderSkill(selected,t);
    if(t>=0 && t<Math.min(s.end,.72))enemyFan(scene.pointScreen,-2.86+(scene.pointScreen.x<scene.playerScreen.x?Math.PI:0),'imminent');
    player(selected,t);
  }
  slider.value=String(Math.round(elapsed*1000));
  byId('clock').textContent=elapsed.toFixed(2).replace('.',',')+' s';
}
function positionScene(){
  if(!scene)return;
  viewport.style.setProperty('--scene-ratio',scene.width+' / '+scene.height);
  const width=viewport.clientWidth,height=viewport.clientHeight;
  const scale=Math.min(1,width/scene.width), w=scene.width*scale, h=scene.height*scale;
  const targetY=(scene.playerScreen.y+scene.pointScreen.y)*.5*scale;
  canvas.style.width=w+'px';canvas.style.height=h+'px';
  canvas.style.left=(width-w)/2+'px';canvas.style.top=(viewport.classList.contains('full')?0:Math.min(0,Math.max(height-h,height*.50-targetY)))+'px';
}
async function loadScene(){
  const w=innerWidth;
  const base=w<355?'M320':w<1024?(w>innerHeight?'L844':'M390'):'D1440';
  const key=corner?(w<1024?'M390':'D1440')+'-'+cornerNames[corner]:base;
  if(requestedKey===key){positionScene();return;}
  requestedKey=key;ready=false;
  const target=reviewScenes.find(s=>s.key===key);
  if(!backgrounds.has(key)){
    const img=new Image(); img.src='../'+target.file;backgrounds.set(key,img);
  }
  try{
    const bg=backgrounds.get(key);
    await Promise.all([bg,elements,poses,patches].map(img=>img.decode()));
    if(requestedKey!==key)return;
    scene=target;background=bg;canvas.width=scene.width;canvas.height=scene.height;
    positionScene();ready=true;lastFrame=0;describe();draw();
  }catch{if(requestedKey===key)byId('caption').textContent='Không tải được ảnh của mẫu. Mở lại trang để thử lại.';}
}
function describe(){
  byId('caption').textContent=selected==='mix'
    ? 'Rev2 · Mẫu ghép trên ảnh P3. Một Grunt tiến vào lốc, lấy đà và báo đòn đúng lúc Chấn nổ bùng lên.'
    : 'Rev2 · '+skills[selected].name+' trên ảnh P3. Kéo thanh thời gian để xem lúc ra đòn và khi hiệu ứng tắt.';
}
function setPlaying(value){
  playing=value;byId('play').textContent=playing?'Dừng':'Phát';lastFrame=0;
}
function choose(id){
  selected=id;elapsed=0;setPlaying(true);slider.max=String(Math.round(duration()*1000));
  byId('combo').setAttribute('aria-pressed',String(id==='mix'));
  document.querySelectorAll('[data-skill]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.skill===id)));
  describe();draw();
}
for(const [id,s] of Object.entries(skills)){
  const button=document.createElement('button'),label=document.createElement('small');
  label.textContent=id;button.append(label,s.name);button.dataset.skill=id;
  button.addEventListener('click',()=>choose(id));document.querySelector('.skills').append(button);
}
byId('combo').onclick=()=>choose('mix');
byId('play').onclick=()=>setPlaying(!playing);
slider.oninput=()=>{setPlaying(false);elapsed=Number(slider.value)/1000;draw();};
byId('speed').onclick=()=>{speed=speed===1?.25:1;byId('speed').setAttribute('aria-pressed',String(speed<1));};
byId('gray').onclick=()=>byId('gray').setAttribute('aria-pressed',String(viewport.classList.toggle('gray')));
byId('full').onclick=()=>{byId('full').setAttribute('aria-pressed',String(viewport.classList.toggle('full')));positionScene();};
byId('threat').onclick=()=>{threat=!threat;byId('threat').setAttribute('aria-pressed',String(threat));draw();};
byId('corner').onclick=()=>{corner=(corner+1)%cornerNames.length;byId('corner').textContent=cornerLabels[corner];loadScene();};
function frame(now){
  if(playing && ready && !document.hidden){
    if(lastFrame)elapsed=(elapsed+Math.max(0,now-lastFrame)*.001*speed)%duration();
    draw();
  }
  lastFrame=now;requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange',()=>{lastFrame=0;});
window.addEventListener('resize',loadScene);
choose('mix');loadScene();requestAnimationFrame(frame);

