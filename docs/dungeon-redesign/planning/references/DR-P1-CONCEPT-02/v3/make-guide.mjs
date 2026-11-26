import fs from 'node:fs/promises';
const dir='docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v3';
const data=JSON.parse(await fs.readFile(dir+'/../v2/worksheet-v2.json','utf8'));
const m=data.models[0], mask=new Set(m.cells.map(p=>p.join(',')));
const edges=m.cells.filter(([x,y])=>x>=1504&&x<1680&&y>=640&&y<896&&!mask.has(x+','+(y+16))).sort((a,b)=>a[0]-b[0]);
const line=[];for(const [x,y]of edges){if(!line.length)line.push([x,y+16]);else if(line.at(-1)[1]!==y+16)line.push([x,y+16]);line.push([x+16,y+16]);}
const point=([x,y],e=0)=>[32+(x-1504)*4,864+((y-896)*.75-e)*4];
const poly=(a,b)=>[...line.map(p=>point(p,a)),...line.slice().reverse().map(p=>point(p,b))].map(p=>p.join(',')).join(' ');
const body=poly(0,64),cap=poly(64,76);
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="768" height="896" viewBox="0 0 768 896"><polygon points="${body}" fill="#111925" stroke="#35474d" stroke-width="2"/><polygon points="${cap}" fill="#202d3a" stroke="#35474d" stroke-width="2"/></svg>`;
await fs.writeFile(dir+'/source/registration-guide.svg',svg);
await fs.writeFile(dir+'/registration-v3.json',JSON.stringify({kind:'TECHNICAL_REGISTRATION_GUIDE_NOT_ENV_ART',worldGroundPolyline:line,worldFaceHeight:64,worldBevelHeight:12,q:.75,pixelScale:4,imageSize:[768,896],worldOrigin:[1504,896],imageOrigin:[32,864],pose:[1560,816],source:'Unmodified V2 C00 whole-cell G2 mask. Face64/bevel12 are local occlusion stress choices, not wall kit specs.'},null,2)+'\n');
