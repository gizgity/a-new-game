import fs from 'node:fs/promises';
import {capture,dir} from './capture.mjs';
const worksheet=JSON.parse(await fs.readFile('docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v2/worksheet-v2.json','utf8'));
const model=worksheet.models.find(m=>m.id==='C00'),q=.75,scale=1.5,W=1152,H=1248;
const origin=[1024,128],root=[1408,640],project=([x,y],lift=0)=>[(x-origin[0])*scale,96+(y-origin[1])*q*scale-lift*scale];
const keys=new Set(model.cells.map(([x,y])=>x+','+y));
const floor=[],caps=[],faces=[];const poly=(P,color)=>`<polygon points="${P.map(p=>p.join(',')).join(' ')}" fill="${color}"/>`;
for(const [x,y]of model.cells){
 if(x<origin[0]-32||x>origin[0]+768+32||y<origin[1]-96||y>origin[1]+1024+96)continue;
 floor.push(poly([[x,y],[x+16,y],[x+16,y+16],[x,y+16]].map(p=>project(p)),'#203447'));
 for(const [dx,dy]of [[0,-16],[16,0],[0,16],[-16,0]])if(!keys.has((x+dx)+','+(y+dy))){
  const X=x+dx,Y=y+dy;
  caps.push(poly([[X,Y],[X+16,Y],[X+16,Y+16],[X,Y+16]].map(p=>project(p,64)),'#496c83'));
  if(dy!==0)faces.push(poly([[X,Y+16],[X+16,Y+16],[X+16,Y+16],[X,Y+16]].map((p,i)=>project(p,i<2?0:64)),'#2a4056'));
 }
}
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#070c15"/>${floor.join('')}${faces.join('')}${caps.join('')}</svg>`;
await fs.writeFile(dir+'/guides/architecture-guide.svg',svg);
const html=`<!doctype html><canvas width="${W}" height="${H}"></canvas><script>(async()=>{const c=document.querySelector('canvas'),i=new Image;i.src='data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}';await i.decode();c.getContext('2d').drawImage(i,0,0);const p=document.createElement('pre');p.id='result';p.textContent=JSON.stringify({png:c.toDataURL()});document.body.appendChild(p)})()</script>`;
await fs.writeFile(dir+'/guides/architecture-guide.html',html);const r=await capture(dir+'/guides/architecture-guide.html',W,H);await fs.writeFile(dir+'/guides/architecture-guide.png',Buffer.from(r.png.split(',')[1],'base64'));
await fs.writeFile(dir+'/architecture-registration.json',JSON.stringify({case:'C00',scope:'ENTRY_M01_CORRIDOR_REGIONAL_ASSEMBLY',q,scale,sourceSize:[W,H],worldOrigin:origin,worldExtent:[768,1024],worldRoot:root,imageRoot:project(root),planeHeight:64,geometry:'Exact C00 G2 16pxcell mask; illustrations do not define collision. Regional art applied at fixed root; same source registration for all3variants.'},null,2)+'\n');
console.log(JSON.stringify({guide:[W,H],root,sourceRoot:project(root)}));
