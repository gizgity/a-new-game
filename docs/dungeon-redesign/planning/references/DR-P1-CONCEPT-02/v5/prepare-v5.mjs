import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {capture} from '../v3/chrome-file.mjs';
const dir='docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v5';
await fs.mkdir(dir+'/source',{recursive:true});
await fs.mkdir(dir+'/mockups',{recursive:true});
const worksheet=JSON.parse(await fs.readFile(dir+'/../v2/worksheet-v2.json','utf8'));
const cells=worksheet.models.find(m=>m.id==='C00').cells,mask=new Set(cells.map(p=>p.join(',')));
const edges=cells.filter(([x,y])=>y<160&&!mask.has(x+','+(y-16))).sort((a,b)=>a[0]-b[0]);
const line=[];
for(const [x,y] of edges){if(!line.length||line.at(-1)[1]!==y)line.push([x,y]);line.push([x+16,y]);}
const point=([x,y],e=0)=>[32+(x-1312)*4,336+((y-48)*.75-e)*4];
const polygon=(a,b)=>[...line.map(p=>point(p,a)),...line.slice().reverse().map(p=>point(p,b))].map(p=>p.join(',')).join(' ');
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="832" height="608"><rect width="832" height="608" fill="#050810"/><polygon points="${polygon(0,64)}" fill="#111925" stroke="#35474d" stroke-width="1"/><polygon points="${polygon(64,76)}" fill="#202d3a" stroke="#35474d" stroke-width="1"/></svg>`;
await fs.writeFile(dir+'/source/entry-guide.svg',svg);
const html=`<!doctype html><canvas width="832" height="608"></canvas><script>(async()=>{const i=new Image;i.src='./entry-guide.svg';await i.decode();const c=document.querySelector('canvas');c.getContext('2d').drawImage(i,0,0);const p=document.createElement('pre');p.id='result';p.textContent=JSON.stringify({canvasPng:c.toDataURL()});document.body.appendChild(p)})()</script>`;
await fs.writeFile(dir+'/source/guide-export.html',html);
const result=await capture('file:///'+path.resolve(dir+'/source/guide-export.html').replaceAll('\\','/'),832,608);
await fs.writeFile(dir+'/source/entry-guide.png',Buffer.from(result.canvasPng.split(',')[1],'base64'));
await fs.writeFile(dir+'/registration-v5.json',JSON.stringify({kind:'TECHNICAL_GUIDE_NOT_ART_OR_WALL_KIT',caseId:'C00',worldGroundPolyline:line,worldOrigin:[1312,48],imageOrigin:[32,336],imageSize:[832,608],pixelScale:4,q:.75,face:64,bevel:12,scope:'One north boundary camera context fragment shared by entry and NE. Height64+12 retained as stress choices, not approved wall dimensions.'},null,2)+'\n');
const protectedPaths=['src','public','docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v2','docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v3','docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v4'];
const files=[];
async function walk(p){const st=await fs.stat(p);if(st.isDirectory()){for(const n of await fs.readdir(p))await walk(p+'/'+n)}else files.push(p)}
for(const p of protectedPaths)await walk(p);
files.push('ART_BIBLE.md','DESIGN_DECISIONS.md','GAME_BRIEF.md','package-lock.json','docs/dungeon-redesign/planning/specs/DR-P1_CAMERA_PROPOSAL.md','docs/dungeon-redesign/planning/specs/DR-P1_WORLD.md','docs/dungeon-redesign/planning/specs/DR-P1_GENERATION_FEASIBILITY.md');
const proofs=[];for(const p of files)proofs.push({path:p,sha256:crypto.createHash('sha256').update(await fs.readFile(p)).digest('hex')});
await fs.writeFile(dir+'/protected-v5.json',JSON.stringify(proofs,null,2)+'\n');
console.log(JSON.stringify({guide:[832,608],boundarySegments:edges.length,protectedFiles:proofs.length}));
