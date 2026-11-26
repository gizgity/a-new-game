// Design probe for Seal Binder rev2 "Ấn Truy" dodge slack on the real Warden room (seed 808, engaged mask).
// Not a proof of K-B §4.2: measures geodesic walking time from sampled Player positions to the nearest cell
// clear of each hazard by the K-B margin, then slack = window - reaction - walk ticks.
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import ts from 'typescript';
const sourceRoot=new URL('../../../../../src/',import.meta.url).href;
registerHooks({resolve(spec,ctx,next){
  if(spec.startsWith('.')&&spec.endsWith('.js')&&ctx.parentURL?.startsWith(sourceRoot)){
    const candidate=new URL(spec.replace(/\.js$/,'.ts'),ctx.parentURL);
    if(existsSync(candidate))return {url:candidate.href,shortCircuit:true};
  }
  return next(spec,ctx);
},load(url,ctx,next){
  if(!url.startsWith(sourceRoot)||!url.endsWith('.ts'))return next(url,ctx);
  return {format:'module',shortCircuit:true,source:ts.transpileModule(readFileSync(new URL(url),'utf8'),{
    compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022,verbatimModuleSyntax:true}
  }).outputText};
}});
const [{WorldQueries},{generateWorld},{PLAYER_SPEED}]=await Promise.all([
  import(sourceRoot+'game/dungeon/queries.ts'),import(sourceRoot+'game/dungeon/world.ts'),import(sourceRoot+'game/movement.ts')]);
const world=await generateWorld({mapSeed:808,worldSpecVersion:1,generatorVersion:3,
  nodeId:'dr-world-808-g3',depth:1,ascension:0,modifierSnapshotId:'geometry-isolation-c00'},[]);
const prior=JSON.parse(readFileSync(new URL('../../references/DR-P4-CONCEPT-01/scenes.js',import.meta.url),'utf8')
  .slice('window.archerScenes='.length).trimEnd().slice(0,-1));
const model=prior.models.M390;
if(!world.ok||world.digest!==model.state.digest)throw Error('World digest does not match the baseline capture');
const q=new WorldQueries(world.definition.grid,world.definition.layout);
q.setGate('engaged');

const D=32, R_PLAYER=16, MARGIN=0.25*D, REACT=12, STRIDE=PLAYER_SPEED/60, CELL=4;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const pass=new Map();
const free=p=>{const k=p.x+','+p.y;if(!pass.has(k))pass.set(k,q.canOccupy(p,R_PLAYER,'boss'));return pass.get(k);};
const snap=p=>({x:Math.round(p.x/CELL)*CELL,y:Math.round(p.y/CELL)*CELL});
// Geodesic walking distance (px) from start to the first cell satisfying goal, within maxPx.
function walkPx(start,goal,maxPx){
  const s=snap(start);if(!free(s))return null;
  const best=new Map([[s.x+','+s.y,0]]), open=[[0,s]];
  while(open.length){
    let i=0;for(let j=1;j<open.length;j++)if(open[j][0]<open[i][0])i=j;
    const [d,p]=open.splice(i,1)[0];
    if(d>(best.get(p.x+','+p.y)??Infinity))continue;
    if(goal(p))return d;
    for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
      if(!dx&&!dy)continue;
      const n={x:p.x+dx*CELL,y:p.y+dy*CELL}, nd=d+Math.hypot(dx,dy)*CELL, k=n.x+','+n.y;
      if(nd>maxPx||nd>=(best.get(k)??Infinity)||!free(n))continue;
      best.set(k,nd);open.push([nd,n]);
    }
  }
  return null;
}
const ticks=px=>px===null?Infinity:Math.ceil(px/STRIDE);
const outsideDisk=(c,r)=>p=>dist(p,c)>=r+MARGIN;
const laneGap=(o,f,len,w)=>p=>{const dx=p.x-o.x,dy=p.y-o.y,u=dx*f.x+dy*f.y,v=Math.abs(dx*f.y-dy*f.x);
  return Math.hypot(Math.max(0,-u,u-len),Math.max(0,v-w/2));};
const clipLen=(o,f,n)=>{const h=q.firstWallHit(o,{x:o.x+f.x*n,y:o.y+f.y*n},0,'boss');return h.ok?n*(h.hit?.fraction??1):0;};
const dirs=Array.from({length:8},(_,i)=>({x:Math.cos(i*Math.PI/4),y:Math.sin(i*Math.PI/4)}));

// Player samples: every 0.5D inside the engaged boss zone within 10D of the baseline Player point.
const samples=[];
for(let y=-10*D;y<=10*D;y+=D/2)for(let x=-10*D;x<=10*D;x+=D/2){
  const p=snap({x:model.p.x+x,y:model.p.y+y});if(free(p)&&q.lineOfSight(model.p,p,'boss'))samples.push(p);}

const stat=a=>{const v=a.filter(Number.isFinite).sort((x,y)=>x-y);const n=v.length;
  return {n,unreachable:a.length-n,min:v[0],p5:v[Math.floor(n*.05)],median:v[Math.floor(n/2)],belowTwo:v.filter(x=>x<2).length};};
const slackOf=(window,px)=>window-REACT-ticks(px);
const results={};

// Tracking disk: centred on the Player at lock, hit after `window` ticks.
for(const [name,r,windows] of [['anTruy',1.5*D,[30,26]],['giangAn',1.6*D,[26]]])
  for(const w of windows)results[`${name}_r${r/D}D_w${w}`]=stat(samples.map(p=>slackOf(w,walkPx(p,outsideDisk(p,r),w*STRIDE))));

// Vành kép: O at 3.5–4.5D with LOS. Layer 1 band [3,5]D at C (cue 48): reach core <3D or outside >5D.
// Layer 2 core [0,coreR) at C+delay: from the best core cell, exit past coreR after the band ends (6 active ticks).
function ringCase(p,coreR,delay){
  let o=null;for(const n of [3.5*D,4*D,4.5*D]){for(const f of dirs){const c={x:p.x+f.x*n,y:p.y+f.y*n};
    if(q.canOccupy(c,32,'boss')&&q.lineOfSight(c,p,'boss')){o=c;break;}}if(o)break;}
  if(!o)return null;
  const inCore=c=>dist(c,o)<=3*D-MARGIN, outside=c=>dist(c,o)>=5*D+MARGIN;
  const l1=slackOf(48,walkPx(p,c=>inCore(c)||outside(c),48*STRIDE));
  const l1Out=slackOf(48,walkPx(p,outside,48*STRIDE));
  // Best core cell: one on the ring edge with a free path outward; take min over 16 directions on 3D-margin.
  let l2=-Infinity;
  for(let i=0;i<16;i++){const a=i*Math.PI/8, c=snap({x:o.x+Math.cos(a)*(3*D-MARGIN),y:o.y+Math.sin(a)*(3*D-MARGIN)});
    if(!free(c)||!q.lineOfSight(o,c,'boss'))continue;
    l2=Math.max(l2,slackOf(delay-6,walkPx(c,x=>dist(x,o)>=coreR+MARGIN,(delay-6)*STRIDE)));}
  return {l1,l1Out,l2,best:Math.max(l1Out,Math.min(l1,l2))};
}
for(const [coreR,delay] of [[3.5*D,24],[3.5*D,30],[3.25*D,24],[3.25*D,28]]){
  const rows=samples.map(p=>ringCase(p,coreR,delay)).filter(Boolean);
  results[`vanhKep_core${coreR/D}D_delay${delay}`]={admitted:rows.length,rejected:samples.length-rows.length,
    layer1:stat(rows.map(r=>r.l1)),layer2:stat(rows.map(r=>r.l2)),stayOutside:stat(rows.map(r=>r.l1Out)),bestPlan:stat(rows.map(r=>r.best))};
}

// Mark layouts relative to an anchor A with axis F: line (Player ran straight), triangle (rev1 seals), square cluster.
const layouts={
  line:a=>[a,{x:a.x+1.6*D,y:a.y},{x:a.x+3.2*D,y:a.y}],
  triangle:a=>[a,{x:a.x,y:a.y+2.5*D},{x:a.x,y:a.y-2.5*D}],
  square:a=>[a,{x:a.x+2*D,y:a.y},{x:a.x,y:a.y+2*D},{x:a.x+2*D,y:a.y+2*D}]};
const validMarks=m=>m.every(c=>q.canOccupy(snap(c),0,'boss'));
for(const [lname,make] of Object.entries(layouts)){
  const cross=[], blast=[];
  for(const a of samples.filter((_,i)=>i%3===0)){
    const marks=make(a);if(!validMarks(marks))continue;
    const lanes=marks.flatMap(m=>[{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}].map(f=>({o:m,f,len:clipLen(m,f,3*D)})));
    const crossSafe=c=>lanes.every(l=>laneGap(l.o,l.f,l.len,.8*D)(c)>=MARGIN);
    const blastSafe=c=>marks.every(m=>dist(c,m)>=1.5*D+MARGIN);
    for(const p of samples)if(dist(p,a)<=3*D){
      cross.push(slackOf(42,walkPx(p,crossSafe,42*STRIDE)));
      blast.push(slackOf(48,walkPx(p,blastSafe,48*STRIDE)));
    }
  }
  results[`thapTuAn_${lname}`]=stat(cross);
  results[`kichAn_${lname}`]=stat(blast);
}

const out={probe:'DR-P4-CONCEPT-02 rev2 Ấn Truy dodge slack',date:'2026-11-26',world:{seed:808,digest:world.digest,gate:'engaged'},
  assumptions:{D,playerRadius:R_PLAYER,clearance:MARGIN,reactionTicks:REACT,stridePxPerTick:STRIDE,gridPx:CELL,
    samples:samples.length,note:'Union hazards are treated as simultaneous (conservative for sequenced crosses/blasts); tracking disks evaluated per lock without overlap from the previous disk.'},
  results};
writeFileSync(new URL('results.json',import.meta.url),JSON.stringify(out,(k,v)=>v===Infinity?'Infinity':v,1)+'\n');
for(const [k,v] of Object.entries(results))console.log(k,JSON.stringify(v));
