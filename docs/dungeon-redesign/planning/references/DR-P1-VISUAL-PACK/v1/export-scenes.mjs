import fs from 'node:fs/promises';
import {capture,dir} from './capture.mjs';
import {mapStates} from './minimap.mjs';
const worksheet=JSON.parse(await fs.readFile(dir+'/worksheet.json','utf8'));
const jobs=[],add=(job)=>{const j={variant:3,id:'M390',case:'C00',pose:'center',count:0,wall:'cut',gate:'open',lang:'vi',...job};if(!jobs.some(x=>JSON.stringify(x)===JSON.stringify(j)))jobs.push(j)};
for(const variant of [1,2,3]){
 for(const row of worksheet.rows)add({variant,id:row.id});
 for(const id of ['M320','M390','L844','T768','D1440','D1920'])add({variant,id,case:'C07',count:150});
 for(const id of ['M320','M390','L844','D1440'])add({variant,id,case:'C07',count:150,gray:true});
 for(const id of ['M390','D1440']){
  for(const pose of ['NW','NE','SW','SE','entry','turn'])add({variant,id,pose});
  add({variant,id,pose:'gate',boss:true});
  for(const wall of ['uncut','cut'])add({variant,id,pose:'foreground',wall});
 }
}
for(const id of ['M390','D1440'])for(const gate of ['locked','open','engaged','cleared'])add({id,pose:'gate',gate,map:gate});
for(const lang of ['vi','en']){
 for(const row of worksheet.rows)add({id:row.id,pose:'entry',lang,map:'locked',gate:'locked'});
 for(const map of mapStates)add({id:lang==='vi'?'M320':'D1440',pose:'entry',lang,map,gate:['open','engaged','cleared'].includes(map)?map:(map==='eligible-unknown'?'open':'locked')});
}
const repair=process.argv.includes('--repair');
const variantsOnly=process.argv.includes('--variants');
if(variantsOnly){jobs.length=0;for(const [caseId,variant]of [['C01',1],['C08',2]]){for(const id of ['M320','M390','L844','D1440'])add({variant,id,case:caseId});for(const id of ['M390','D1440']){add({variant,id,case:caseId,pose:'entry'});add({variant,id,case:caseId,pose:'gate',boss:true});for(const gate of ['locked','open','engaged','cleared'])add({variant,id,case:caseId,pose:'gate',gate,map:gate})}}}
const primaryCrowd=process.argv.includes('--primary-crowd');
if(primaryCrowd){jobs.length=0;for(const [caseId,variant]of [['C01',1],['C08',2],['C00',3]]){const count=worksheet.models.find(m=>m.id===caseId).members.filter(m=>m.region==='M01').length;for(const id of ['M320','M390','D1440'])add({variant,id,case:caseId,count});for(const id of ['M390','D1440'])add({variant,id,case:caseId,count,gray:true})}}
const selected=process.argv.includes('--one')?jobs.slice(0,1):repair?jobs.filter(j=>j.id.startsWith('L')||['gate','SW','SE'].includes(j.pose)):jobs;
const outputs=repair||variantsOnly||primaryCrowd?JSON.parse(await fs.readFile(dir+'/exports.json','utf8')):[];
for(const job of selected){
 const row=worksheet.rows.find(r=>r.id===job.id),name=Object.entries(job).map(([k,v])=>k+'-'+v).join('_')+'.png';
 const result=await capture(dir+'/scene.html',row.W,row.H,job);if(!result.canvasPng)throw Error('No canvas result');
 const png=Buffer.from(result.canvasPng.split(',')[1],'base64');delete result.canvasPng;
 if(png.readUInt32BE(16)!==row.W||png.readUInt32BE(20)!==row.H)throw Error('Wrong export dimensions');
 await fs.writeFile(dir+'/mockups/'+name,png);const record={file:dir+'/mockups/'+name,job,...result},old=outputs.findIndex(x=>x.file===record.file);if(old>=0)outputs[old]=record;else outputs.push(record);
 if((selected.indexOf(job)+1)%12===0)console.log(JSON.stringify({processed:selected.indexOf(job)+1,selected:selected.length,total:outputs.length}));
}
await fs.writeFile(dir+'/exports.json',JSON.stringify(outputs,null,2)+'\n');
console.log(JSON.stringify({exports:outputs.length,source:'NEW_ENV_KIT_ARCHITECTURE_AND_MINIMAP_STATIC_COMPOSITES_NOT_RUNTIME'}));
