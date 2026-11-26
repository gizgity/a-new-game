import fs from 'node:fs/promises';
import path from 'node:path';
import {capture} from '../v3/chrome-file.mjs';
const dir='docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v5';
const data=JSON.parse(await fs.readFile(dir+'/../v2/worksheet-v2.json','utf8'));
const jobs=data.rows.flatMap(r=>['entry','NE'].flatMap(pose=>['uncut','cut'].map(wall=>({id:r.id,case:'C00',pose,count:0,wall}))));
for(const id of ['M390','D1440'])for(const pose of ['entry','NE']){
 jobs.push({id,case:'C00',pose,count:0,wall:'uncut',gray:true});
}
if(process.argv.includes('--one'))jobs.splice(1);
const outputs=[];
for(const job of jobs){
 const row=data.rows.find(r=>r.id===job.id),name=Object.entries(job).map(([k,v])=>k+'-'+v).join('_')+'.png',file=dir+'/mockups/'+name;
 const url='file:///'+path.resolve(dir+'/scene.html').replaceAll('\\','/')+'?'+new URLSearchParams(job),result=await capture(url,row.W,row.H);
 if(result.error||!result.canvasPng)throw Error(result.error||'Missing canvas');
 const png=Buffer.from(result.canvasPng.split(',')[1],'base64');delete result.canvasPng;
 if(png.readUInt32BE(16)!==row.W||png.readUInt32BE(20)!==row.H)throw Error('Wrong full-size export');
 await fs.writeFile(file,png);outputs.push({file,job,exportKind:'STATIC_CANVAS_COMPOSITE_NOT_RUNTIME',...result});
}
await fs.writeFile(dir+'/exports-v5.json',JSON.stringify(outputs,null,2)+'\n');
console.log(JSON.stringify({exports:outputs.length}));
