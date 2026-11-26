import fs from 'node:fs/promises';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {pathToFileURL} from 'node:url';
const dir='docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-01/v1';
const data=JSON.parse(await fs.readFile('docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v2/worksheet-v2.json','utf8'));
const profile=path.resolve('.tmp-env-concept-01-v1');
async function capture(job,row){return new Promise((resolve,reject)=>{
 const url=pathToFileURL(path.resolve(dir+'/scene.html')).href+'?'+new URLSearchParams(job);
 const child=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--no-sandbox','--no-first-run','--disable-extensions','--disable-background-networking','--allow-file-access-from-files','--force-device-scale-factor=1','--user-data-dir='+profile,'--window-size='+row.W+','+row.H,'--hide-scrollbars','--virtual-time-budget=2000','--dump-dom',url],{windowsHide:true,stdio:['ignore','pipe','pipe']});
 let out='',err='';child.stdout.on('data',d=>out+=d);child.stderr.on('data',d=>err+=d);child.on('error',reject);child.on('exit',code=>{if(code)return reject(Error('Chrome '+code+': '+err.slice(-500)));const m=out.match(/<pre id="result"[^>]*>(\{[\s\S]*?)<\/pre>/);if(!m)return reject(Error('Missing canvas result: '+out.slice(-300)));resolve(JSON.parse(m[1].replaceAll('&quot;','"').replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>')))});
})}
const jobs=[];
const rows=data.rows.filter(r=>!r.id.includes('safe'));
for(const variant of [1,2,3]){
 for(const row of rows){jobs.push({variant,id:row.id,case:'C00',pose:'center',count:0,wall:'cut',cues:'top'});jobs.push({variant,id:row.id,case:'C07',pose:'center',count:150,wall:'cut',cues:'top'})}
 for(const id of ['M320','M390','D1440'])jobs.push({variant,id,case:'C07',pose:'center',count:150,wall:'cut',cues:'top',gray:true});
 for(const id of ['M390','D1440']){
  for(const pose of ['NW','NE','SW','SE'])jobs.push({variant,id,case:'C00',pose,count:0,wall:'cut',cues:'top'});
  for(const wall of ['uncut','cut'])jobs.push({variant,id,case:'C00',pose:'foreground',count:0,wall,cues:'top'});
 }
}
for(const id of ['M390-safe','L844-safe'])jobs.push({variant:3,id,case:'C00',pose:'center',count:0,wall:'cut',cues:'top'});
const selected=process.argv.includes('--one')?jobs.slice(0,1):jobs;
const outputs=[];
for(const job of selected){
 const row=data.rows.find(r=>r.id===job.id),name=Object.entries(job).map(([k,v])=>k+'-'+v).join('_')+'.png';
 const result=await capture(job,row);if(result.error||!result.canvasPng)throw Error(result.error||'No canvas');
 const png=Buffer.from(result.canvasPng.split(',')[1],'base64');delete result.canvasPng;
 if(png.readUInt32BE(16)!==row.W||png.readUInt32BE(20)!==row.H)throw Error('Export dimensions differ');
 await fs.writeFile(dir+'/mockups/'+name,png);
 // Store actual geometry/alpha checks, not a second copy of the large worksheet.
 const {wallAudit,...rest}=result;
 outputs.push({file:dir+'/mockups/'+name,job,...rest,wallAudit:{mode:wallAudit.mode,cuePolicy:wallAudit.cuePolicy,layerCount:wallAudit.layerCount,playerPriorityMismatch:wallAudit.playerPriorityMismatch,cuePriorityMismatch:wallAudit.cuePriorityMismatch,layers:wallAudit.layers.map(l=>({id:l.id,worldAnchor:l.worldAnchor,imageRect:l.imageRect,alpha:l.alpha,holes:l.holes,leak:l.leak,edgeAlphaMismatch:l.edgeAlphaMismatch}))}});
 if(outputs.length%10===0)console.log(JSON.stringify({exports:outputs.length,total:selected.length}));
}
await fs.writeFile(dir+'/exports.json',JSON.stringify(outputs,null,2)+'\n');
console.log(JSON.stringify({exports:outputs.length,scope:'STATIC_FLOOR_CONCEPT_IN_APPROVED_CAMERA_NOT_FULL_ENV_TARGET'}));
