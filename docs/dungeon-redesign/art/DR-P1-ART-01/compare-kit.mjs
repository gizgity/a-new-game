// Offline QA composites using approved worksheet/capture code, never game runtime.
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {capture} from '../../planning/references/DR-P1-VISUAL-PACK/v1/capture.mjs';
const dir='docs/dungeon-redesign/art/DR-P1-ART-01',target='docs/dungeon-redesign/planning/references/DR-P1-VISUAL-PACK/v1';
const url=p=>pathToFileURL(path.resolve(p)).href;
const base=url(target)+'/';
const worksheet=JSON.parse(await fs.readFile(target+'/worksheet.json','utf8'));
await fs.mkdir(dir+'/evidence/scenes',{recursive:true});await fs.mkdir(dir+'/evidence/runtime-composites',{recursive:true});
let html=await fs.readFile(target+'/scene.html','utf8');
html=html.replace('<html lang="vi">','<html lang="vi"><base href="'+base+'">');
html=html.replaceAll("load('./registered/'",'load('+JSON.stringify(url(dir+'/exports')+'/'));
html=html.replaceAll("load('./source/floor-'",'load('+JSON.stringify(url(dir+'/exports')+'/floor-'));
html=html.replace("model.id==='C01'?'architecture-1-c01'","model.id==='C01'?'architecture-1'");
html=html.replace("runtime:false","runtime:false,artTask:'DR-P1-ART-01',sourceKind:'NEW_PRODUCTION_ASSET_STATIC_COMPOSITE_NOT_RUNTIME'");
await fs.writeFile(dir+'/evidence/scene.html',html);
const jobs=[],add=job=>jobs.push({variant:3,id:'M390',case:'C00',pose:'center',count:0,wall:'cut',gate:'open',lang:'vi',...job});
for(const [caseId,variant]of [['C01',1],['C08',2],['C00',3]]){
 const count=worksheet.models.find(m=>m.id===caseId).members.filter(m=>m.region==='M01').length;
 for(const id of ['M320','M390','L844','D1440'])add({case:caseId,variant,id,count});
 for(const id of ['M390','D1440'])add({case:caseId,variant,id,count,gray:true});
}
for(const id of ['M320','D1440'])add({id,case:'C07',count:150});
for(const id of ['M390','D1440']){
 for(const pose of ['NW','NE','SW','SE'])add({id,pose});
 for(const gate of ['locked','open','engaged','cleared'])add({id,pose:'gate',gate});
 for(const wall of ['uncut','cut'])add({id,pose:'foreground',wall,count:39});
}
const scenes=[];
for(const job of jobs){const row=worksheet.rows.find(r=>r.id===job.id),result=await capture(dir+'/evidence/scene.html',row.W,row.H,job),name=Object.entries(job).map(([k,v])=>k+'-'+v).join('_')+'.png';
 await fs.writeFile(dir+'/evidence/scenes/'+name,Buffer.from(result.canvasPng.split(',')[1],'base64'));delete result.canvasPng;
 scenes.push({file:'evidence/scenes/'+name,job,...result});
 if(scenes.length%10===0)console.log(JSON.stringify({scenes:scenes.length,total:jobs.length}));
}
await fs.writeFile(dir+'/evidence/scenes.json',JSON.stringify(scenes,null,2)+'\n');
let runtime=await fs.readFile(target+'/runtime-composites.html','utf8');
runtime=runtime.replace('<canvas>','<base href="'+base+'"><canvas>');
runtime=runtime.replaceAll("load('./registered/architecture-'",'load('+JSON.stringify(url(dir+'/exports')+'/architecture-'));
await fs.writeFile(dir+'/evidence/runtime-composite.html',runtime);
const actualJobs=[];for(const variant of [1,2,3])for(const id of ['M390','D1440'])actualJobs.push({variant,id});
for(const id of ['M390','D1440']){actualJobs.push({variant:3,id,gray:true});for(const corner of ['nw','ne','sw','se'])actualJobs.push({variant:3,id,corner})}
const actual=[];for(const job of actualJobs){const result=await capture(dir+'/evidence/runtime-composite.html',job.id==='M390'?390:1440,job.id==='M390'?844:900,job),name=Object.entries(job).map(([k,v])=>k+'-'+v).join('_')+'.png';
 await fs.writeFile(dir+'/evidence/runtime-composites/'+name,Buffer.from(result.png.split(',')[1],'base64'));delete result.png;actual.push({file:'evidence/runtime-composites/'+name,job,...result});}
await fs.writeFile(dir+'/evidence/runtime-composites.json',JSON.stringify(actual,null,2)+'\n');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const relative=p=>path.relative(dir,p).replaceAll('\\','/');
const fig=(src,label)=>'<figure><a href="'+src+'"><img loading="lazy" src="'+src+'"></a><figcaption>'+esc(label)+'</figcaption></figure>';
const gallery=`<!doctype html><html lang="vi"><meta charset="utf-8"><title>DR-P1-ART-01 — kiểm source/export</title><style>body{background:#0b101a;color:#d3dedb;font:16px system-ui;margin:24px;max-width:1500px}a{color:#9dffe2}.grid{display:flex;flex-wrap:wrap;gap:18px;align-items:start}figure{margin:0;width:320px}img{width:100%;height:auto;background:#18202c}figcaption{font-size:13px;margin:8px 0 22px}.wide{width:100%;max-width:650px}</style><h1>DR-P1-ART-01 — source/export production riêng</h1><p>Target ENV PACK-V1 đã duyệt. Đây là QA asset và ảnh ghép tĩnh, chưa renderer/world runtime hoặc user acceptance mới. <a href="README.md">Phạm vi</a> · <a href="QA.md">Kết luận/giới hạn</a> · <a href="${relative(target+'/index.html')}">Target đã duyệt</a></p><h2>Source mới / guide overlay</h2><div class="grid">${['wall','gate','ground'].map(k=>fig('source/'+k+'-sheet.png',k+' — source production mới, không chữ/crop concept')).join('')}${[1,2,3].map(v=>fig('source/architecture-'+v+'.png','Kiến trúc V'+v+' — source mới')).join('')}${['wall','gate','ground',...['architecture-1','architecture-2','architecture-3']].map(k=>fig('evidence/'+k+'-guide-overlay.png',k+' — guide alpha25%, không renderer')).join('')}</div><h2>Seam floor — lát2×2, q=.75 một lần</h2><div class="grid">${[1,2,3].map(v=>fig('evidence/floor-'+v+'-seam-2x2.png','V'+v+' — kiểm seam, không gameplay')).join('')}</div><h2>G2/C2 — asset mới trên worksheet tĩnh</h2><p>Đúng atlas/roster/scale camera của target; injected states/analytic cues, không combat/input/fade motion. Mỗi ảnh mở ở native size bằng click.</p><div class="grid">${scenes.map(s=>fig(s.file,JSON.stringify(s.job))).join('')}</div><h2>Ảnh runtime Q7C thật + lớp tường mới</h2><p>Giữ floor/HUD/combat baseline; guard bảo toàn foreground, không synchronized A/B hoặc full G2 runtime. Target và baseline nguyên bytes qua link.</p><div class="grid">${actual.map(s=>fig(s.file,JSON.stringify(s.job)+' / new walls only')).join('')}</div></html>`;
await fs.writeFile(dir+'/index.html',gallery);
console.log(JSON.stringify({scenes:scenes.length,actualScreenshotComposites:actual.length,protectedMismatch:actual.reduce((s,a)=>s+a.protectedMismatch+a.HUDOutsidePlayRectMismatch,0),runtime:false}));
