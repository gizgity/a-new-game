import fs from 'node:fs/promises';
import path from 'node:path';
import {capture} from '../v3/chrome-file.mjs';
const dir='docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v6',data=JSON.parse(await fs.readFile(dir+'/../v2/worksheet-v2.json','utf8'));
const poses=['turn','gate','NW','SW','SE'];
let jobs=data.rows.flatMap(r=>poses.flatMap(pose=>['uncut','cut'].map(wall=>({id:r.id,case:'C00',pose,count:0,wall}))));
for(const id of ['M390','D1440'])for(const pose of poses)jobs.push({id,case:'C00',pose,count:0,wall:'cut',gray:true});
if(process.argv.includes('--one'))jobs.splice(1);
const subset=process.argv.find(arg=>arg.startsWith('--poses='))?.slice(8).split(',');
if(subset)jobs=jobs.filter(job=>subset.includes(job.pose));
const outputs=subset?JSON.parse(await fs.readFile(dir+'/exports-v6.json','utf8')).filter(s=>!subset.includes(s.pose)):[];
for(const job of jobs){const row=data.rows.find(r=>r.id===job.id),name=Object.entries(job).map(([k,v])=>k+'-'+v).join('_')+'.png',file=dir+'/mockups/'+name;
 const result=await capture('file:///'+path.resolve(dir+'/scene.html').replaceAll('\\','/')+'?'+new URLSearchParams(job),row.W,row.H);
 if(result.error||!result.canvasPng)throw Error(result.error||'Missing canvas');const png=Buffer.from(result.canvasPng.split(',')[1],'base64');delete result.canvasPng;
 if(png.readUInt32BE(16)!==row.W||png.readUInt32BE(20)!==row.H)throw Error('Wrong full-size export');await fs.writeFile(file,png);outputs.push({file,job,exportKind:'STATIC_CANVAS_COMPOSITE_NOT_RUNTIME',...result});
}
outputs.sort((a,b)=>a.file.localeCompare(b.file));
await fs.writeFile(dir+'/exports-v6.json',JSON.stringify(outputs,null,2)+'\n');console.log(JSON.stringify({newExports:jobs.length,totalExports:outputs.length}));
