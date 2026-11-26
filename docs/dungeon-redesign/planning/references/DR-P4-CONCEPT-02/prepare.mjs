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
const [{WorldQueries},{volleyDirection,rayCircleFraction},{generateWorld}]=await Promise.all([
  import(sourceRoot+'game/dungeon/queries.ts'),import(sourceRoot+'game/dungeon/hitGeometry.ts'),
  import(sourceRoot+'game/dungeon/world.ts')]);
const world=await generateWorld({mapSeed:808,worldSpecVersion:1,generatorVersion:3,
  nodeId:'dr-world-808-g3',depth:1,ascension:0,modifierSnapshotId:'geometry-isolation-c00'},[]);
const previousPath='../DR-P4-CONCEPT-01/scenes.js';
const prior=JSON.parse(readFileSync(new URL(previousPath, import.meta.url),'utf8').slice('window.archerScenes='.length).trimEnd().slice(0,-1));
const D=32, stride=260/60, minMargin=8;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const axis=(a,b)=>({x:(b.x-a.x)/distance(a,b),y:(b.y-a.y)/distance(a,b)});
const turn=v=>({x:-v.y,y:v.x});
const shift=(a,f,k)=>({x:a.x+f.x*k,y:a.y+f.y*k});
const directions=Array.from({length:8},(_,i)=>volleyDirection(i*Math.PI/4,0,1,0));
const clipped=(q,o,f,n)=>{const hit=q.firstWallHit(o,shift(o,f,n),0,'boss');return hit.ok?n*(hit.hit?.fraction??1):0;};
const visibility=(q,o,n)=>Array.from({length:180},(_,i)=>{
  const f=volleyDirection(i*Math.PI/90,0,1,0);
  return shift(o,f,clipped(q,o,f,n));
});
const wedgeGap=(s,p)=>{
  const d={x:p.x-s.o.x,y:p.y-s.o.y};
  const u=d.x*s.f.x+d.y*s.f.y,v=Math.abs(d.x*s.f.y-d.y*s.f.x);
  return Math.hypot(Math.max(0,-u,u-s.length),Math.max(0,v-s.width/2));
};
const timeline={
  seals:{name:'Tam ấn',cue:51,activeEnd:87,recoveryEnd:129,limit:153,releases:[51,69,87]},
  ring:{name:'Vành phong tỏa',cue:66,activeEnd:78,recoveryEnd:126,limit:150},
  cross:{name:'Thập tự',cue:60,activeEnd:69,recoveryEnd:117,limit:141}
};
const reverse=v=>({x:-v.x,y:-v.y});
const cases={};
for(const [id,model] of Object.entries(prior.models)){
  const {state}=model;
  if(!world.ok||world.digest!==state.digest)throw Error('World digest does not match the source capture');
  const q=new WorldQueries(world.definition.grid,world.definition.layout);
  q.setGate('engaged');
  const {zoom,playRect:box,center}=state;
  const project=p=>({x:box.width/2+(p.x-center.x)*zoom,y:box.height/2+(p.y-center.y)*zoom*.75});
  const unproject=(x,y)=>({x:center.x+(x-box.width/2)/zoom,y:center.y+(y-box.height/2)/(zoom*.75)});
  const safeFrame=(p,pad=15)=>{
    const s=project(p), low=id.startsWith('M')?box.height-132:box.height-50;
    return s.x>pad&&s.x<box.width-pad&&s.y>103&&s.y<low;
  };
  const patterns={};
  for(const [pattern,clock] of Object.entries(timeline)){
    const centerCandidate=project(model.p);
    const shifts=[{dx:0,dy:0}];
    for(let dy=-80;dy<=80;dy+=8)for(let dx=-64;dx<=64;dx+=8)if(dx||dy)shifts.push({dx,dy});
    shifts.sort((a,b)=>Math.hypot(a.dx,a.dy)-Math.hypot(b.dx,b.dy));
    for(const {dx,dy} of shifts) {
      if(id==='gate' && (dx||dy))break;
      const p=unproject(centerCandidate.x+dx,centerCandidate.y+dy);
      if(!safeFrame(p)||!q.canOccupy(p,16,'boss'))continue;
      const headings=[axis(model.p,model.boss), ...directions];
      const lengths=pattern==='ring'?[3.5*D,4*D,4.5*D]:[3.5*D,3*D,2.5*D,2*D];
      const centeredRing=pattern==='ring'&&!id.includes('-')&&id!=='gate';
      const ringDirection=id==='L844'?{x:0,y:-1}:{x:-.6,y:.8};
      const candidates=[...(centeredRing?[shift(p,ringDirection,3.5*D)]:[]),
        model.boss,...headings.flatMap(f=>lengths.map(n=>shift(p,f,n)))];
      for(const o of candidates){
        const dist=distance(o,p);
        const [min,max]=pattern==='ring'?[3.5*D,4.5*D]:[2*D,6*D];
        if(dist<min-1e-8||dist>max+1e-8||!safeFrame(o,Math.max(25,55*zoom))||project(o).y-90*zoom<60 ||
          !q.canOccupy(o,32,'boss')||!q.lineOfSight(o,p,'boss'))continue;
        const f=axis(o,p), n=turn(f);
        let shapes;
        if(pattern==='seals'){
          const origins=[p,shift(p,n,2.5*D),shift(p,n,-2.5*D)];
          if(!origins.every(mark=>q.canOccupy(mark,0,'boss')&&q.lineOfSight(o,mark,'boss')))continue;
          shapes=origins.map(o=>({o,inner:0,outer:1.7*D}));
        } else if(pattern==='ring'){
          shapes=[{o,inner:3*D,outer:5*D}];
        } else {
          shapes=[f,reverse(f),n,reverse(n)].map(dir=>({o:p,f:dir,length:clipped(q,p,dir,3.5*D),width:.8*D}));
          if(shapes.some(s=>s.length<1))continue;
        }
        const gap=s=>t=>s.f?wedgeGap(s,t):Math.max(s.inner-distance(s.o,t),distance(s.o,t)-s.outer,0);
        let walk=null;
        // In the ring case, demonstrate walking inward to the open core.
        const choices=pattern==='ring'?[reverse(f)]:directions;
        for(let steps=1;steps<=clock.cue-13&&!walk;steps++){
          for(const dir of choices){
            const to=shift(p,dir,steps*stride), sweep=q.sweepDisc(p,to,16,'boss');
            if(!sweep.ok||sweep.hit||rayCircleFraction(p,to,o,48)!==null||!safeFrame(to)||
               !shapes.every(shape=>gap(shape)(to)>=minMargin-1e-8))continue;
            walk={to,steps};break;
          }
        }
        if(!walk)continue;
        const decorated=shapes.map(s=>({...s,clip:visibility(q,s.o,s.f?3.8*D:s.outer+.1*D)}));
        patterns[pattern]={o,p,walk,shapes:decorated,maskVersion:q.maskVersion};
        break;
      }
      if(patterns[pattern])break;
    }
    if(!patterns[pattern]&&id!=='gate')throw Error(id+'/'+pattern+' has no witness');
  }
  cases[id]={view:{zoom,center,box},patterns,adds:model.adds};
}
const precision=(_,v)=>typeof v==='number'?Number(v.toFixed(5)):v;
const result='window.binderScenes='+JSON.stringify({cases,timeline,frames:prior.frames},precision)+';\n';
writeFileSync(new URL('scenes.js',import.meta.url),result);
for(const [id,s] of Object.entries(cases))console.log(id,
  Object.entries(s.patterns).map(([p,x])=>p+':'+x.walk.steps).join(' '),s.adds.length);
console.log('Gate cross clip D',cases.gate.patterns.cross?.shapes.map(s=>s.length/D));
