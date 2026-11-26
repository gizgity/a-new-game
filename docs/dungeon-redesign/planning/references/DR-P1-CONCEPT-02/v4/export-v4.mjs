import fs from 'node:fs/promises';
import path from 'node:path';
import {capture} from '../v3/chrome-file.mjs';
const dir='docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v4',data=JSON.parse(await fs.readFile(dir+'/../v2/worksheet-v2.json','utf8'));
const jobs=data.rows.flatMap(r=>['uncut','cut'].map(wall=>({id:r.id,case:'C00',pose:'foreground',count:0,wall})));
for(const id of ['M390','D1440'])jobs.push({id,case:'C00',pose:'foreground',count:0,wall:'cut',gray:true});
if(process.argv.includes('--one'))jobs.splice(1);
const outputs=[];
for(const job of jobs){const row=data.rows.find(r=>r.id===job.id),name=Object.entries(job).map(([k,v])=>k+'-'+v).join('_')+'.png',file=dir+'/mockups/'+name;
 const url='file:///'+path.resolve(dir+'/scene.html').replaceAll('\\','/')+'?'+new URLSearchParams(job),r=await capture(url,row.W,row.H);
 if(r.error||!r.canvasPng)throw Error(r.error||'Missing canvas export');const png=Buffer.from(r.canvasPng.split(',')[1],'base64');delete r.canvasPng;
 if(png.readUInt32BE(16)!==row.W||png.readUInt32BE(20)!==row.H)throw Error('Wrong PNG dimensions');await fs.writeFile(file,png);outputs.push({file,job,exportKind:'FULL_SIZE_STATIC_CANVAS_NOT_RUNTIME',...r});console.log(name);
}
await fs.writeFile(dir+'/exports-v4.json',JSON.stringify(outputs,null,2)+'\n');
