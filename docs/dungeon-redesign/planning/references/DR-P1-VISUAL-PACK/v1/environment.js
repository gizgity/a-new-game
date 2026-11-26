// Offline static bitmap composition. No gameplay, input, persistence or production renderer.
const variant=Number(params.get('variant')||3),gateState=params.get('gate')||'open',wallMode=params.get('wall')||'cut';
if(![1,2,3].includes(variant)||!['locked','open','engaged','cleared'].includes(gateState))throw Error('Invalid visual concept selection');
const mainCenter=model.discs[1].slice(0,2),entryDirection=mainCenter.map((v,i)=>v-model.layout.entry[i]),gateDirection=model.layout.boss.map((v,i)=>v-model.layout.gate[i]);
const direction=([x,y])=>Math.abs(x)>Math.abs(y)?(x>0?'E':'W'):(y>0?'N':'S');
const thresholdKey='ENV-07-'+direction(entryDirection),gateKey='ENV-08-'+gateState+'-'+direction(gateDirection);
const imageKeys=['ENV-02-N','ENV-02-E',thresholdKey,'ENV-05-T','ENV-09-V'+variant,gateKey];
const images=Object.fromEntries(await Promise.all(imageKeys.map(async key=>[key,await load('./registered/'+key+'.png')])));
const archKey=model.id==='C01'?'architecture-1-c01':'architecture-'+variant;
const archFloor=await load('./registered/'+archKey+'-floor.png'),archWall=await load('./registered/'+archKey+'-wall.png');
const worldRoot=mainCenter,archRoot=[576,672],archScale=1.5,hasRegionalArt=['C00','C01','C08'].includes(model.id);
const makeCanvas=()=>{const canvas=document.createElement('canvas');canvas.width=c.width;canvas.height=c.height;return canvas};
const groups=new Map(),artPlacements=[];
function clipWorld(context){context.beginPath();context.rect(p.x,p.y,p.width,p.height);context.clip()}
function group(id){if(!groups.has(id)){const canvas=makeCanvas(),context=canvas.getContext('2d');context.imageSmoothingEnabled=true;groups.set(id,{canvas,context,id})}return groups.get(id)}
function groundImage(key,root){const [sx,sy]=screen(root);ctx.drawImage(images[key],sx-160*z,sy-190*z,320*z,320*z);artPlacements.push({key,root,kind:'REGISTERED_FLAT_OVERLAY'})}
// Every flat overlay is clipped to the actual conservative G2 walkable mask.
ctx.save();clipWorld(ctx);const floorMask=new Path2D;for(const [x,y]of model.cells){const pt=screen([x,y]);floorMask.rect(pt[0],pt[1],16*z,16*z*q)}ctx.clip(floorMask);
if(hasRegionalArt){
 const root=screen(worldRoot);ctx.drawImage(archFloor,root[0]-archRoot[0]*z/archScale,root[1]-archRoot[1]*z/archScale,archFloor.width*z/archScale,archFloor.height*z/archScale);
 const entryLength=Math.hypot(...entryDirection);groundImage(thresholdKey,model.layout.entry.map((v,i)=>v+entryDirection[i]/entryLength*128));
 groundImage('ENV-05-T',model.discs[Math.min(5,model.discs.length-1)].slice(0,2));
 groundImage('ENV-09-V'+variant,model.layout.boss);
}
ctx.restore();
const maskKeys=new Set(model.cells.map(([x,y])=>x+','+y));
const positiveMod=(n,d)=>(n%d+d)%d;
let boundarySegments=0;
for(const [x,y]of model.cells){
 const pt=screen([x,y]);if(pt[0]<p.x-100*z||pt[0]>p.x+p.width+100*z||pt[1]<p.y-100*z||pt[1]>p.y+p.height+100*z)continue;
 for(const [dx,dy]of [[0,-16],[16,0],[0,16],[-16,0]]){
  if(maskKeys.has((x+dx)+','+(y+dy)))continue;boundarySegments++;
  const context=group('grid-'+Math.floor((x+dx)/256)+','+Math.floor((y+dy)/256)).context;
  if(dy!==0){
   const root=screen([x+8,y+dy+8]),sourceX=32+positiveMod(x,256);
   context.drawImage(images['ENV-02-N'],sourceX,0,16,320,root[0]-8*z,root[1]-190*z,16*z,320*z);
  }else{
   const top=screen([x+dx,y]);
   const sourceY=30+positiveMod(y,256)*q;
   context.drawImage(images['ENV-02-E'],152,sourceY,16,12,top[0],top[1]-64*z,16*z,12*z);
  }
 }
}
// The registered regional illustration is split into static <=256-sourcepx occlusion
// pieces, so near-wall cut does not fade all unrelated world artwork.
if(hasRegionalArt){
 const root=screen(worldRoot),s=z/archScale;
 for(let y=0;y<archWall.height;y+=256)for(let x=0;x<archWall.width;x+=256){
  const w=Math.min(256,archWall.width-x),h=Math.min(256,archWall.height-y),left=root[0]+(x-archRoot[0])*s,top=root[1]+(y-archRoot[1])*s;
  if(left>p.x+p.width||left+w*s<p.x||top>p.y+p.height||top+h*s<p.y)continue;
  group('arch-'+x+','+y).context.drawImage(archWall,x,y,w,h,left,top,w*s,h*s);
 }
 const gateRoot=screen(model.layout.gate),gate=images[gateKey];
 group('gate').context.drawImage(gate,gateRoot[0]-160*z,gateRoot[1]-190*z,320*z,320*z);
 artPlacements.push({key:gateKey,root:model.layout.gate,kind:'INJECTED_STATE_ART_NOT_GATE_REDUCER'});
}
