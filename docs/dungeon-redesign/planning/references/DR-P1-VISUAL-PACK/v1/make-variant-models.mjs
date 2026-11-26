import fs from 'node:fs/promises';
import {capture,dir} from './capture.mjs';
const cameraHTML=await fs.readFile('docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v7/scene.html','utf8'),dataStart=cameraHTML.indexOf(',data=')+6,dataEnd=cameraHTML.indexOf(';\nconst r=',dataStart);
if(dataStart<6||dataEnd<0)throw Error('Missing approved V7 worksheet');
const data=JSON.parse(cameraHTML.slice(dataStart,dataEnd));
const ledger=JSON.parse(await fs.readFile('docs/dungeon-redesign/planning/evidence/DR-P1_FEASIBILITY_LEDGER.json','utf8'));
const csv=(await fs.readFile('docs/dungeon-redesign/planning/evidence/DR-P1_MEMBER_COORDINATES.csv','utf8')).trim().split(/\r?\n/),columns=csv.shift().split(',');
const records=csv.map(line=>Object.fromEntries(line.split(',').map((s,i)=>[columns[i],s])));
for(const id of ['C01','C08']){
 const c=ledger.cases.find(c=>c.caseId===id),L=c.layout,K=c.input.mainRegionCount,cw=L.bounds.width,ch=L.bounds.height;
 const transform=([x,y])=>{const t=L.transform%4;let p=t===0?[x,y]:t===1?[ch-y,x]:t===2?[cw-x,ch-y]:[y,cw-x];if(L.transform>=4)p=[L.worldBounds.width-p[0],p[1]];return p};
 const centers=Array.from({length:K},(_,i)=>[640+640*i,640+(i===L.bump?(L.profile===1?128:L.profile===2?-128:0):0)]);
 const optional=[centers[L.attach],centers[L.attach+1]].map(([x,y])=>[x,y+640]);
 const discs=[[...L.entry,96],...centers.map(p=>[...transform(p),288]),...optional.map(p=>[...transform(p),288]),[...L.boss,352]];
 const edges=[[L.entry,transform(centers[0])],...centers.slice(1).map((p,i)=>[transform(centers[i]),transform(p)]),[transform(centers[L.attach]),transform(optional[0])],[transform(optional[0]),transform(optional[1])],[transform(centers.at(-1)),L.boss]];
 if(L.mode==='loop')edges.push([transform(optional[1]),transform(centers[L.attach+1])]);
 const cells=[];for(let y=0;y<L.worldBounds.height;y+=16)for(let x=0;x<L.worldBounds.width;x+=16){const corners=[[x,y],[x+16,y],[x,y+16],[x+16,y+16]];if(discs.some(([cx,cy,r])=>corners.every(([px,py])=>Math.hypot(px-cx,py-cy)<=r))||edges.some(([a,b])=>{const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);return corners.every(([px,py])=>{const t=((px-a[0])*dx+(py-a[1])*dy)/len;return t>=0&&t<=len&&Math.abs((px-a[0])*dy-(py-a[1])*dx)/len<=96})}))cells.push([x,y])}
 const normal=L.boss.map((v,i)=>(v-L.gate[i])/352),points={entry:L.entry,center:transform(centers[0]),turn:transform(centers[L.bump]),gate:L.gate.map((v,i)=>v-normal[i]*32)};
 const members=records.filter(m=>m.caseId===id).map(m=>({id:m.memberId,region:m.homeRegionId,cluster:m.clusterId,role:m.role,rarity:m.rarity,leader:m.leader==='true',x:Number(m.x),y:Number(m.y),r:Number(m.r)}));
 const model={id,identity:c.input,layout:L,discs,edges,cells,points,members,validPlayerPoses:true,source:'SPEC03 worked synthetic stress fixture, not natural gameplay or production generator'};data.models.push(model);
 for(const row of data.rows)for(const [pose,player]of Object.entries(points))for(const aim of [[0,0],[24,0],[-24,0],[0,24],[0,-24]]){
  const cam=player.map((p,i)=>p+Math.max(-row.maxOffset[i],Math.min(row.maxOffset[i],aim[i]))),screen=player.map((p,i)=>(i?row.rect.y+row.rect.height/2:row.rect.x+row.rect.width/2)+(p-cam[i])*row.z*(i?.75:1));
  row.scenarios.push({caseId:id,pose,player,cam,aim,screen,kind:'STATIC_CAMERA_FOR_EXISTING_SPEC03_FIXTURE'});
 }
}
await fs.writeFile(dir+'/worksheet.json',JSON.stringify(data)+'\n');
const model=data.models.find(m=>m.id==='C01'),root=model.points.center,origin=[root[0]-384,root[1]-512],scale=1.5,q=.75,W=1152,H=1248,project=([x,y],lift=0)=>[(x-origin[0])*scale,96+(y-origin[1])*q*scale-lift*scale];
const keys=new Set(model.cells.map(p=>p.join(','))),floor=[],caps=[],faces=[],poly=(P,color)=>`<polygon points="${P.map(p=>p.join(',')).join(' ')}" fill="${color}"/>`;
for(const [x,y]of model.cells){if(x<origin[0]-32||x>origin[0]+800||y<origin[1]-96||y>origin[1]+1120)continue;floor.push(poly([[x,y],[x+16,y],[x+16,y+16],[x,y+16]].map(p=>project(p)),'#203447'));for(const [dx,dy]of [[0,-16],[16,0],[0,16],[-16,0]])if(!keys.has((x+dx)+','+(y+dy))){const X=x+dx,Y=y+dy;caps.push(poly([[X,Y],[X+16,Y],[X+16,Y+16],[X,Y+16]].map(p=>project(p,64)),'#496c83'));if(dy!==0)faces.push(poly([[X,Y+16],[X+16,Y+16],[X+16,Y+16],[X,Y+16]].map((p,i)=>project(p,i<2?0:64)),'#2a4056'))}}
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#070c15"/>${floor.join('')}${faces.join('')}${caps.join('')}</svg>`;
await fs.writeFile(dir+'/guides/architecture-c01-guide.svg',svg);const html=`<!doctype html><canvas width="${W}" height="${H}"></canvas><script>(async()=>{const c=document.querySelector('canvas'),i=new Image;i.src='data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}';await i.decode();c.getContext('2d').drawImage(i,0,0);const p=document.createElement('pre');p.id='result';p.textContent=JSON.stringify({png:c.toDataURL()});document.body.appendChild(p)})()</script>`;
await fs.writeFile(dir+'/guides/architecture-c01-guide.html',html);const result=await capture(dir+'/guides/architecture-c01-guide.html',W,H);await fs.writeFile(dir+'/guides/architecture-c01-guide.png',Buffer.from(result.png.split(',')[1],'base64'));
await fs.writeFile(dir+'/variant-bindings.json',JSON.stringify({primary:[{variant:1,caseId:'C01',seed:200,mode:'branch',transform:3,source:'architecture-1-c01.png',worldRoot:root,imageRoot:[576,672],sourceSize:[1152,1248],pixelScale:1.5,worldOrigin:origin},{variant:2,caseId:'C08',seed:904,mode:'loop',transform:5,source:'architecture-2.png',worldRoot:data.models.find(m=>m.id==='C08').points.center,imageRoot:[576,672],sourceSize:[1152,1248],pixelScale:1.5,binding:'Rigid translation only: entry/M01/first connector geometry congruent; no bitmap rotation/mirror or camera change.'},{variant:3,caseId:'C00',seed:808,mode:'loop',transform:1,source:'architecture-3.png',worldRoot:[1408,640],imageRoot:[576,672],sourceSize:[1152,1248],pixelScale:1.5}],source:'Existing SPEC03 ledger and member coordinates; C01/C08 explicitly synthetic worked fixtures, not full RNG/natural-run acceptance. C00 exact encounters but geometry isolation. Artwork does not change graph/count/roster.'},null,2)+'\n');
console.log(JSON.stringify({models:data.models.map(m=>({id:m.id,variant:m.layout.variant,seed:m.identity.seed,members:m.members.length})),guideRoot:root,worldOrigin:origin}));
