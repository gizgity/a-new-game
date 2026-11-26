/* Phân cảnh concept dùng tọa độ world px. */
const {models, frames} = window.archerScenes;
const el = id => document.getElementById(id);
const canvas = el('view');
const ctx = canvas.getContext('2d');
const images = new Map();
const crops = [[0,0,510,724],[509,142,905,576],[1430,232,742,490]];
const shots = {
  mark: ['Đóng đinh', 'Sếu nhấc một chân. Vòng răng cưa chốt vị trí bạn vừa đứng. Bước khỏi vòng để nó bắn trượt và để lại một đinh trên sàn.'],
  set: ['Đinh đã cắm', 'Đinh đứng yên và có thể bước qua. Muốn gài bẫy, đặt đinh giữa bạn và mỏ sếu.'],
  lock: ['Sải mỏ · hướng đã khóa', 'Sếu hạ cổ và căng hai cánh. Dải hẹp đi qua đinh. Bạn có thể bước lệch ngay khi thấy dải.'],
  jam: ['Mỏ mắc đinh', 'Sếu gập xuống, lồng ngực bật mở. Trong hai giây bạn có thể áp sát đánh thân hoặc bắn từ vị trí đang đứng.'],
  off: ['Né lệch khỏi đinh', 'Nếu đứng chéo từ trước khi sếu hạ cổ, hướng lao sẽ đi bên cạnh đinh.'],
  whiff: ['Mỏ trượt', 'Sếu dừng ở cuối đường lao, ngẩng dậy sớm. Đinh còn lại cho lượt sau.'],
  wing: ['Quét cánh', 'Áp sát sườn khi sếu đang rình khiến nó nhấc cánh bên bạn. Miếng quạt chỉ sang bên đó. Bước vòng qua đuôi hoặc lùi khỏi mép cánh.'],
  tail: ['Sau gót sếu', 'Cánh hạ xuống phía đã báo. Bạn có một nhịp đánh sườn trong lúc sếu thu cánh.'],
  cord: ['Thu dây', 'Giữ xa và lệch trục khiến sếu thu đinh về. Dây võng hiện trước giữa chân đinh và sếu. Cắt ngang trước lúc nó căng hoặc đi vòng đầu đinh.'],
  clear: ['Đinh bật khỏi sàn', 'Dây chỉ gây nguy hiểm trên đoạn nối hai đầu. Khi đinh rút hết, bạn có thể chọn vị trí cho lần đóng kế tiếp.'],
  step: ['Gãy nhịp · sếu bước ngang', 'Sau nửa máu, sếu có thể nhấc chân và bước sang một bên trước khi lấy đà. Theo vị trí mới để xếp lại đường sếu – đinh – bạn.'],
  relock: ['Khóa từ góc mới', 'Chỉ lúc hạ cổ sếu mới khóa đường lao. Dấu trên sàn hiện đủ một giây. Đinh nằm trên đường này sẽ bắt mỏ như đầu trận.']
};
const paths = {
  trap:['mark','set','lock','jam'], miss:['mark','off','whiff'],
  close:['set','wing','tail'], far:['set','cord','clear'], flank:['set','step','relock','jam']
};
const centers = ['M320','M390','L844','D1440'];
const corners = ['M390','D1440'].flatMap(name=>['NW','NE','SW','SE'].map(side=>name+'-'+side));
for (const id of [...centers,...corners]) el('scene').add(new Option(id,id));
el('scene').value='M390';
let index=0, revision=0;
function load(path) {
  if (!images.has(path)) images.set(path,new Promise((done,fail)=>{
    const img=new Image();img.onload=()=>done(img);img.onerror=()=>fail(Error(path));img.src=path;
  }));
  return images.get(path);
}
function line(points,color,weight,dash=[]) {
  ctx.beginPath(); ctx.strokeStyle=color; ctx.lineWidth=weight;ctx.setLineDash(dash);
  for(const [i,p] of points.entries()) i ? ctx.lineTo(...p) : ctx.moveTo(...p);
  ctx.stroke();ctx.setLineDash([]);
}
function area(points) {
  ctx.beginPath();for(const [i,p] of points.entries()) i ? ctx.lineTo(...p) : ctx.moveTo(...p);
  ctx.closePath();ctx.fillStyle='#f5768025';ctx.fill();ctx.strokeStyle='#ff9b98';ctx.lineWidth=1.6;ctx.stroke();
}
function role(atlas,frame,[x,y],height) {
  const w=frame.w/frame.h*height;
  ctx.drawImage(atlas,frame.x,frame.y,frame.w,frame.h,x-w/2,y-.8*height,w,height);
}
async function render() {
  const version=++revision, scene=el('scene').value, path=paths[el('branch').value], shot=path[index];
  const m=models[scene], z=m.state.zoom, rect=m.state.playRect;
  const [floor,hud,atlas,heron]=await Promise.all([load('../layers/'+scene+'-floor.png'),load('../layers/'+scene+'-hud.png'),load('../layers/approved-actors.png'),load('heron.png')]);
  if(version!==revision)return;
  canvas.width=floor.width;canvas.height=floor.height;ctx.imageSmoothingEnabled=false;
  const screen=p=>[rect.width/2+(p.x-m.state.center.x)*z,rect.height/2+(p.y-m.state.center.y)*.75*z];
  const pin=screen(m.p), sign=scene.endsWith('NE')||scene.endsWith('SE')?-1:1;
  if(corners.includes(scene)) pin[0]+=39*z*sign;
  if(scene==='D1440-NW'||scene==='D1440-NE')pin[1]+=64*.75*z;
  const point=(x,y)=>[pin[0]+x*z*sign,pin[1]+y*z*.75];
  const b=[102,shot==='step'||shot==='relock' ? -45 : 0];
  const players={mark:[0,0],set:[-39,0],lock:[-39,33],jam:[-33,25],off:[-32,-65],whiff:[-48,-29],wing:[83,45],tail:[149,-13],cord:[-52,76],clear:[-52,76],step:[-40,0],relock:[-34,15]};
  ctx.drawImage(floor,0,0);
  if(el('crowd').checked) for(const add of m.adds)role(atlas,frames.grunt,screen(add),40*z);
  if(shot==='mark'){
    const ring=Array.from({length:25},(_,i)=>point(Math.cos(i*Math.PI/12)*(i%2?22:26),Math.sin(i*Math.PI/12)*(i%2?22:26)));
    area(ring);
  }
  if(!['mark','jam','clear'].includes(shot)){
    line([point(-9,4),point(9,4)],'#161421',5*z);
    line([point(0,4),point(0,-27)],'#ffe9ae',3*z);
    line([point(-8,-19),point(0,-12),point(8,-19)],'#e1b280',3*z);
  }
  if(['lock','off','relock'].includes(shot)){
    const target=shot==='off'?[-32,-65]:shot==='relock'?[-34,15]:[-39,0];
    const dx=target[0]-b[0],dy=target[1]-b[1],d=Math.hypot(dx,dy);
    const nx=-dy/d*13,ny=dx/d*13;
    const ex=b[0]+dx/d*160,ey=b[1]+dy/d*160;
    area([point(b[0]+nx,b[1]+ny),point(ex+nx,ey+ny),point(ex-nx,ey-ny),point(b[0]-nx,b[1]-ny)]);
  }
  if(shot==='wing'||shot==='tail'){
    const arc=Array.from({length:27},(_,i)=>{const a=(15+i*150/26)*Math.PI/180;return point(b[0]+72*Math.cos(a),b[1]+72*Math.sin(a));});
    area([point(...b),...arc]);
  }
  if(shot==='cord')line([point(0,0),point(52,8),point(...b)],'#f2acaa',Math.max(2,3*z),[5*z,4*z]);
  if(shot==='step')line([point(102,0),point(...b)],'#e6cba2',2*z,[3*z,5*z]);
  const pose=shot==='jam'?2:['lock','relock','off','whiff','wing','tail'].includes(shot)?1:0;
  const [sx,sy,sw,sh]=crops[pose], scale=z*97/710;
  const anchor=shot==='jam'?[0,0]:shot==='whiff'?[-33,-72]:b;
  const [fx,fy]=point(...anchor);
  ctx.save();ctx.translate(fx,fy);ctx.scale(sign,1);
  // Mỏ là điểm neo khi mắc đinh. Các dáng còn lại neo trên chân chịu lực.
  const foot=[.49,.58,.27][pose];
  ctx.drawImage(heron,sx,sy,sw,sh,-foot*sw*scale,-sh*scale+5*z,sw*scale,sh*scale);ctx.restore();
  if(shot==='jam'){
    // Hai nét rung bám hai bên chuông, giúp đọc khoảnh khắc phản công khi tắt âm.
    const bellX=(.54-foot)*sw*scale, bellY=-.46*sh*scale;
    for(const side of [-1,1]){
      const x=fx+bellX*sign+side*7*z,y=fy+bellY;
      line([[x,y-4*z],[x+side*2*z,y],[x,y+4*z]],'#ffe2a9',Math.max(1.3,1.7*z));
    }
  }
  role(atlas,frames.player,point(...players[shot]),40*z);
  ctx.drawImage(hud,0,0);
  if(el('gray').checked){ctx.filter='grayscale(1)';ctx.drawImage(canvas,0,0);ctx.filter='none';}
  el('phase').textContent=shots[shot][0];el('description').textContent=shots[shot][1];
  el('counter').textContent=(index+1)+' / '+path.length;
  el('prev').disabled=index===0;el('next').disabled=index===path.length-1;
  return {shot,scene,index,adds:el('crowd').checked?m.adds.length:0,size:[canvas.width,canvas.height]};
}
el('branch').onchange=()=>{index=0;render();};
for(const id of ['scene','gray','crowd'])el(id).onchange=render;
el('prev').onclick=()=>{index--;render();};el('next').onclick=()=>{index++;render();};
window.reviewShot=async function(scene,branch,step,gray=false){
  el('scene').value=scene;el('branch').value=branch;el('gray').checked=gray;index=step;return render();
};
render();
