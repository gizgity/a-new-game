const {cases,timeline,frames}=window.binderScenes;
const byId=id=>document.getElementById(id);
const canvas=byId('view'), ctx=canvas.getContext('2d');
const scene=byId('scene'), pattern=byId('pattern'), clock=byId('tick'), jump=byId('jump');
const layers='../DR-P4-CONCEPT-01/layers/';
const crops=[[165,24,366,665],[710,0,496,716],[1290,26,850,626]];
const names={M320:'320 dọc',M390:'390 dọc',L844:'844 ngang',D1440:'1440 desktop',gate:'Cửa đóng'};
const hints={
  seals:'Ấn sắp nổ sáng và liền nét. Ba tâm giữ nguyên. Số vạch cho biết thứ tự đóng.',
  ring:'Chỉ dải ở giữa hai biên hổ phách gây nguy hiểm. Có thể chạy vào lõi tối hoặc ra ngoài vòng.',
  cross:'Hai dải dùng chung một lần hit. Bước vào một trong bốn khe chéo. Nhánh bị cắt dừng ở cửa hoặc tường.',
};
const images=new Map();
for(const id of Object.keys(cases))scene.add(new Option(names[id]??id,id));
scene.value='M390';
let rev=0, animation=null, started=0, firstTick=0;

function imageAt(path) {
  if(!images.has(path))images.set(path,new Promise((accept,reject)=>{
    const image=new Image();
    image.onload=()=>accept(image); image.onerror=()=>reject(Error(path)); image.src=path;
  }));
  return images.get(path);
}
const shift=(a,d,n)=>({x:a.x+d.x*n,y:a.y+d.y*n});
const interpolate=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
function polygon(points) {
  ctx.beginPath();
  for(const [i,p] of points.entries()) i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);
  ctx.closePath();
}
function ellipse(p,r,z,backwards=false) {
  ctx.moveTo(p.x+r*z,p.y);
  ctx.ellipse(p.x,p.y,r*z,r*z*.75,0,0,2*Math.PI,backwards);
}
function color(state) {
  if(state==='impact')return ['#ffe4a44d','#fff2cb'];
  if(state==='near')return ['#f0a56f32','#ffd69c'];
  if(state==='after')return ['#c4826a16','#b67f6db0'];
  return ['#e9817a24','#eaa29ee0'];
}
function ink(state,z) {
  [ctx.fillStyle,ctx.strokeStyle]=color(state);
  ctx.setLineDash(state==='anticipate'?[Math.max(3,5*z),Math.max(2,3*z)]:[]);
  ctx.lineWidth=Math.max(1.25,(state==='impact'?2.1:1.4)*z);
  ctx.fill('evenodd');
  ctx.stroke();
  ctx.setLineDash([]);
}
function radial(shape,state,project,z,ordinal) {
  const p=project(shape.o);
  ctx.save();polygon(shape.clip.map(project));ctx.clip();
  ctx.beginPath();ellipse(p,shape.outer,z);
  if(shape.inner)ellipse(p,shape.inner,z,true);
  ink(state,z);
  if(ordinal){
    ctx.fillStyle=color(state)[1];
    const width=Math.max(2,3*z);
    for(let i=0;i<ordinal;i++)ctx.fillRect(p.x+(i-(ordinal-1)/2)*width*2-width/2,p.y-3,width,6*z);
  }
  ctx.restore();
}
function cross(shapes,state,project,z) {
  const [front,back,south,north]=shapes;
  const {o,f,width}=front,w=width/2,n=south.f;
  // Walk the outline of the two joined bands so the shared center has one fill.
  const outline=[[front.length,-w],[front.length,w],[w,w],[w,south.length],[-w,south.length],[-w,w],
    [-back.length,w],[-back.length,-w],[-w,-w],[-w,-north.length],[w,-north.length],[w,-w]];
  ctx.save();polygon(shapes[0].clip.map(project));ctx.clip();
  polygon(outline.map(([u,v])=>project(shift(shift(o,f,u),n,v))));
  ink(state,z);
  ctx.restore();
}
function actor(atlas,frame,p,height){
  const w=frame.w/frame.h*height;
  ctx.drawImage(atlas,frame.x,frame.y,frame.w,frame.h,p.x-w/2,p.y-.8*height,w,height);
}
function binder(sheet,p,z,pose) {
  const [sx,sy,w,h]=crops[pose], scale=82*z/665, nib=[.50,.47,.51][pose];
  ctx.beginPath();
  ctx.ellipse(p.x,p.y,17*z,6*z,0,0,Math.PI*2);
  ctx.fillStyle='#09080e95';ctx.fill();
  ctx.drawImage(sheet,sx,sy,w,h,p.x-w*scale*nib,p.y-h*scale-5*z,w*scale,h*scale);
}
function setTimeline(tick=0) {
  const p=pattern.value,c=timeline[p];
  const entries=p==='seals'?
    [['Sắp đóng ấn 1',44],['Nổ ấn 1',51],['Nổ ấn 2',69],['Nổ ấn 3',87],['Hồi đòn',102]]:
    [['Cuối báo',c.cue-7],['Đang trúng',c.cue+2],['Hồi đòn',c.activeEnd+14]];
  jump.replaceChildren(new Option('Chọn mốc',''),...entries.map(([label,value])=>new Option(label,value)));
  clock.max=c.limit;
  clock.value=tick;
}
function phaseFor(kind,tick,c) {
  if(kind==='seals'){
    const explosion=c.releases.indexOf(tick);
    if(explosion>=0)return 'Nổ ấn '+(explosion+1);
    const next=c.releases.findIndex(t=>t>tick);
    if(next>=0)return 'Báo ấn '+(next+1);
  } else {
    if(tick<c.cue)return 'Báo đòn';
    if(tick<c.activeEnd)return 'Đang gây nguy hiểm';
  }
  return tick<c.recoveryEnd?'Hồi đòn':'Khoảng nghỉ';
}
async function render(){
  const stamp=++rev,id=scene.value,kind=pattern.value,tick=Number(clock.value);
  const here=cases[id],sceneData=here.patterns[kind],c=timeline[kind];
  const {zoom:z,box,center}=here.view;
  const [floor,hud,atlas,sheet]=await Promise.all([
    imageAt(layers+id+'-floor.png'),imageAt(layers+id+'-hud.png'),imageAt(layers+'approved-actors.png'),imageAt('seal-binder-v1.png')
  ]);
  if(stamp!==rev)return;
  const project=p=>({x:box.width/2+(p.x-center.x)*z,y:box.height/2+(p.y-center.y)*z*.75});
  canvas.width=floor.width;canvas.height=floor.height;ctx.imageSmoothingEnabled=false;
  ctx.drawImage(floor,0,0);
  const {shapes,walk,o,p}=sceneData;
  if(kind==='seals'){
    const pending=c.releases.findIndex(t=>t>=tick);
    const order=[0,1,2].sort((a,b)=>Number(a===pending)-Number(b===pending));
    for(const i of order){
      const delta=c.releases[i]-tick;
      if(delta< -5)continue;
      const state=delta===0?'impact':delta<0?'after':i===pending?'near':'anticipate';
      radial(shapes[i],state,project,z,i+1);
    }
  } else if(tick<c.activeEnd) {
    const state=tick>=c.cue?'impact':tick>=c.cue-10?'near':'anticipate';
    if(kind==='ring')radial(shapes[0],state,project,z,0);
    else cross(shapes,state,project,z);
  }
  const pose=tick>=c.activeEnd&&!(kind==='seals'&&tick===c.activeEnd)?0:kind==='seals'?1:2;
  binder(sheet,project(o),z,pose);
  if(byId('crowd').checked)for(const add of here.adds)actor(atlas,frames.grunt,project(add),40*z);
  const travel=Math.max(0,Math.min(1,(tick-12)/walk.steps));
  actor(atlas,frames.player,project(interpolate(p,walk.to,travel)),40*z);
  ctx.drawImage(hud,0,0);
  if(byId('gray').checked){ctx.filter='grayscale(1)';ctx.drawImage(canvas,0,0);ctx.filter='none';}
  const phase=phaseFor(kind,tick,c);
  byId('status').textContent=phase+' · Tick '+tick+'/'+c.limit;
  byId('hint').textContent=hints[kind];
  window.binderFrame={id,kind,tick,phase,size:[canvas.width,canvas.height],
    adds:byId('crowd').checked?here.adds.length:0,journey:walk.steps,
    clipped:kind==='cross'?shapes.map(s=>s.length):null};
}
function refresh(){return render().catch(error=>{byId('status').textContent='Lỗi tải khung hình';window.binderError=error.message;});}
function pause(){
  if(animation!==null) cancelAnimationFrame(animation);
  animation=null;byId('play').textContent='Chạy';
}
function play(now){
  if(!started)started=now;
  clock.value=Math.min(Number(clock.max),firstTick+Math.floor((now-started)*.06));
  refresh();
  if(Number(clock.value)<Number(clock.max))animation=requestAnimationFrame(play);
  else pause();
}
byId('play').onclick=()=>{
  if(animation!==null){pause();return;}
  started=0;firstTick=Number(clock.value)>=Number(clock.max)?0:Number(clock.value);
  byId('play').textContent='Dừng';animation=requestAnimationFrame(play);
};
pattern.onchange=()=>{pause();setTimeline();refresh();};
scene.onchange=refresh;
for(const id of ['gray','crowd'])byId(id).onchange=refresh;
clock.oninput=()=>{pause();refresh();};
jump.onchange=()=>{if(jump.value){pause();clock.value=jump.value;refresh();}};
for(const [id,by] of [['back',-1],['forward',1]])byId(id).onclick=()=>{
  pause();clock.value=Number(clock.value)+by;refresh();
};
window.renderBinder=async ({id,kind,tick,gray=false,crowd=true})=>{
  pause();scene.value=id;pattern.value=kind;setTimeline(tick);
  byId('gray').checked=gray;byId('crowd').checked=crowd;
  await render();return window.binderFrame;
};
setTimeline(44);refresh();
