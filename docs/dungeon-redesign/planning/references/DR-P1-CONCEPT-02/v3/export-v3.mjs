import fs from 'node:fs/promises';
import path from 'node:path';
import {capture} from './chrome-file.mjs';
const dir='docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v3';
const data=JSON.parse(await fs.readFile(dir+'/../v2/worksheet-v2.json','utf8'));
const jobs=[];
for(const row of data.rows)for(const wall of ['uncut','cut'])jobs.push({id:row.id,case:'C00',pose:'foreground',count:0,wall});
for(const id of ['M320','M390','L844','T768','D1440','D1920','M390-safe','L844-safe'])for(const gray of [false,true])jobs.push({id,case:'C07',pose:'center',count:150,wall:'cut',...(gray?{gray:true}:{})});
for(const id of ['M390','D1440']){
 for(const count of [30,60,80,120])jobs.push({id,case:'C07',pose:'center',count,wall:'cut'});
 for(const pose of ['entry','turn','wall','gate','NW','NE','SW','SE'])jobs.push({id,case:'C00',pose,count:0,wall:'cut'});
 jobs.push({id,case:'C00',pose:'foreground',count:0,wall:'cut',gray:true});
}
if(process.argv.includes('--one'))jobs.splice(1);
const outputs=[];for(const job of jobs){const row=data.rows.find(r=>r.id===job.id),name=Object.entries(job).map(([k,v])=>k+'-'+v).join('_')+'.png',file=dir+'/mockups/'+name;
 const query=new URLSearchParams(job),url='file:///'+path.resolve(dir+'/scene.html').replaceAll('\\','/')+'?'+query;
 const result=await capture(url,row.W,row.H);if(result.error)throw Error(result.error);
 if(!result.canvasPng)throw Error('Missing complete canvas export');
 const png=Buffer.from(result.canvasPng.split(',')[1],'base64');delete result.canvasPng;
 if(png.readUInt32BE(16)!==row.W||png.readUInt32BE(20)!==row.H)throw Error('PNG size mismatch');
 await fs.writeFile(file,png);outputs.push({file,job,exportKind:'FULL_SIZE_STATIC_CANVAS_NOT_BROWSER_VIEWPORT_SCREENSHOT',...result});console.log(name);
}
await fs.writeFile(dir+'/exports-v3.json',JSON.stringify(outputs,null,2)+'\n');
