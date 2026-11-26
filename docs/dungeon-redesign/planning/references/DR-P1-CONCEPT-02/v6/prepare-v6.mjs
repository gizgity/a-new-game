import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {capture} from '../v3/chrome-file.mjs';
const dir='docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v6';
await fs.mkdir(dir+'/source',{recursive:true});await fs.mkdir(dir+'/mockups',{recursive:true});
const data=JSON.parse(await fs.readFile(dir+'/../v2/worksheet-v2.json','utf8')),cells=data.models[0].cells,mask=new Set(cells.map(p=>p.join(',')));
const definitions=[{id:'turn',poses:['turn'],y0:1984,y1:2176,side:16},{id:'northwest',poses:['NW'],y0:384,y1:560,side:-16},{id:'gate',poses:['gate'],y0:4928,y1:5056,side:-16},{id:'boss-south',poses:['SW','SE'],y0:5328,y1:5568,side:16}];
const entries=[];
for(const def of definitions){
 const edges=cells.filter(([x,y])=>y>=def.y0&&y<=def.y1&&!mask.has(x+','+(y+def.side))).sort((a,b)=>a[0]-b[0]);
 const lines=[];let prevX;
 for(const [x,y]of edges){if(prevX===undefined||x!==prevX+16)lines.push([]);const line=lines.at(-1),rootY=y+(def.side===16?16:0);if(!line.length||line.at(-1)[1]!==rootY)line.push([x,rootY]);line.push([x+16,rootY]);prevX=x;}
 const all=lines.flat(),minX=Math.min(...all.map(p=>p[0])),minY=Math.min(...all.map(p=>p[1])),maxX=Math.max(...all.map(p=>p[0])),maxY=Math.max(...all.map(p=>p[1]));
 const pixelScale=2,worldOrigin=[minX,minY],imageOrigin=[32,184],imageSize=[(maxX-minX)*2+64,((maxY-minY)*.75+76)*2+64];
 const point=([x,y],e=0)=>[32+(x-minX)*2,184+((y-minY)*.75-e)*2];
 const poly=(line,a,b)=>[...line.map(p=>point(p,a)),...line.slice().reverse().map(p=>point(p,b))].map(p=>p.join(',')).join(' ');
 const shapes=lines.map(line=>`<polygon points="${poly(line,0,64)}" fill="#111925" stroke="#35474d" stroke-width="1"/><polygon points="${poly(line,64,76)}" fill="#202d3a" stroke="#35474d" stroke-width="1"/>`).join('');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${imageSize[0]}" height="${imageSize[1]}"><rect width="100%" height="100%" fill="#050810"/>${shapes}</svg>`;
 await fs.writeFile(dir+'/source/'+def.id+'-guide.svg',svg);
 const html=`<!doctype html><canvas width="${imageSize[0]}" height="${imageSize[1]}"></canvas><script>(async()=>{const i=new Image;document.body.appendChild(i);i.style.display='none';await new Promise((resolve,reject)=>{i.onload=resolve;i.onerror=reject;i.src='./${def.id}-guide.svg'});const c=document.querySelector('canvas');c.getContext('2d').drawImage(i,0,0);const p=document.createElement('pre');p.id='result';p.textContent=JSON.stringify({canvasPng:c.toDataURL()});document.body.appendChild(p)})()</script>`;
 await fs.writeFile(dir+'/source/'+def.id+'-guide.html',html);
 const result=await capture('file:///'+path.resolve(dir+'/source/'+def.id+'-guide.html').replaceAll('\\','/'),...imageSize);
 await fs.writeFile(dir+'/source/'+def.id+'-guide.png',Buffer.from(result.canvasPng.split(',')[1],'base64'));
 entries.push({...def,worldGroundPolylines:lines,worldOrigin,imageOrigin,imageSize,pixelScale,q:.75,face:64,bevel:12,edgeCount:edges.length,sourceFile:def.id+'-wall-v6.png'});
}
await fs.writeFile(dir+'/registration-v6.json',JSON.stringify({kind:'FIXED_CAMERA_CONTEXT_GUIDES_NOT_ART_OR_WALL_KIT',caseId:'C00',entries,binding:'Unchanged G2 exposed cell edges. Gaps between disconnected lines must remain gaps. Heights64+12 are historical stress choices, not approved environment dimensions.'},null,2)+'\n');
const proofs=JSON.parse(await fs.readFile(dir+'/../v5/protected-v5.json','utf8'));
async function walk(p){for(const n of await fs.readdir(p)){const file=p+'/'+n;if((await fs.stat(file)).isDirectory())await walk(file);else proofs.push({path:file,sha256:crypto.createHash('sha256').update(await fs.readFile(file)).digest('hex')})}}
await walk(dir+'/../v5');
await fs.writeFile(dir+'/protected-v6.json',JSON.stringify(proofs,null,2)+'\n');
console.log(JSON.stringify({guides:entries.map(e=>({id:e.id,poses:e.poses,size:e.imageSize,fragments:e.worldGroundPolylines.length})),protectedFiles:proofs.length}));
