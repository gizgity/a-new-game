// Asset metadata/proofs and targeted QA comparison boards; no runtime integration.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {capture} from '../../planning/references/DR-P1-VISUAL-PACK/v1/capture.mjs';
const dir='docs/dungeon-redesign/art/DR-P1-ART-01',target='docs/dungeon-redesign/planning/references/DR-P1-VISUAL-PACK/v1';
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const proof=async p=>({path:p,sha256:hash(await fs.readFile(p))});
const url=p=>pathToFileURL(path.resolve(p)).href;
const metadata=JSON.parse(await fs.readFile(dir+'/exports/metadata.json','utf8'));
const generation=JSON.parse(await fs.readFile(dir+'/generation-inputs.json','utf8'));
const sources=[];
for(const call of generation.calls){const source=dir+'/source/'+call.id+'.png';sources.push({...call,inputs:await Promise.all(call.inputs.map(async p=>proof(path.relative(process.cwd(),p).replaceAll('\\','/')))),output:await proof(source),promptProof:await proof(dir+'/'+call.prompt),selected:!call.rejection})}
for(const o of metadata.outputs){
 o.version=1;o.sourceSha256=hash(await fs.readFile(dir+'/'+o.source));o.orientation=o.registration?.orientation??(o.id.match(/-(N|E|S|W)$/)?.[1]??'N/A_WORLD_FIELD_OR_AUTHORED_ASSEMBLY');o.state=o.registration?.state??'N/A_STATIC';
 o.rights=generation.rights;
 const b=o.variant?metadata.variantBindings.find(v=>v.variant===o.variant):null;
 const isFloor=o.id.startsWith('ENV-01-'),regional=o.id.startsWith('ARCHITECTURE-');
 o.worldRectangle=isFloor?[0,0,512,512]:regional?[-384,-512,768,1024]:[-o.sourceRoot[0],-o.sourceRoot[1]/.75,o.size[0],o.size[1]/.75];
 o.worldRectangleMeaning=isFloor?'World-plane texture field, NW anchor':regional?'World-plane sampled field relative root; wall extrusion separate':'Conservative full source field inverse-q; not physics footprint';
 o.anchor={pixel:o.sourceRoot,normalized:o.sourceRoot.map((n,i)=>n/o.size[i]),meaning:isFloor?'NW_WORLD_PLANE':'GROUND_ROOT_RENDER_UNIFORM_Z'};
 o.occlusionFootprint=isFloor||o.registration?.plane?{kind:'NONE_GROUND_OR_BACKDROP',physics:false}:regional?{kind:o.id.endsWith('-WALL')?'DECLARED_G2_REGION_BOUNDARY':'NONE_GROUND',caseId:b.caseId,worldRoot:b.worldRoot,field:o.worldRectangle,guide:target+'/guides/'+(o.variant===1?'architecture-c01-guide':'architecture-guide')+'.png',grouping:'static <=256sourcepx pieces, restrict to declared G2 boundary, not per-frame pixels',physics:false}:{kind:'DECLARED_REGISTRATION_GEOMETRY',footprint:o.registration.footprint??o.registration.parts,topPolygon:o.registration.topPolygon??null,faceHeightWorld:64,physics:false};
 if(regional)o.worldBinding={caseId:b.caseId,worldRoot:b.worldRoot,sourceRoot:b.imageRoot,sampleScale:b.pixelScale,translationOnly:true};
 if(hash(await fs.readFile(dir+'/exports/'+o.file))!==o.sha256)throw Error('Export changed: '+o.file);
}
await fs.writeFile(dir+'/exports/metadata.json',JSON.stringify(metadata,null,2)+'\n');
const protectedList=JSON.parse(await fs.readFile(target+'/protected.json','utf8')),changed=[];
for(const p of protectedList){if(hash(await fs.readFile(p.path))!==p.sha256)changed.push(p.path)}
if(changed.length)throw Error('Protected files changed: '+changed.join(','));
const scenes=JSON.parse(await fs.readFile(dir+'/evidence/scenes.json','utf8')),runtime=JSON.parse(await fs.readFile(dir+'/evidence/runtime-composites.json','utf8'));
const jobs=[];
for(const variant of [1,2,3]){
 const actual=scenes.find(s=>s.job.variant===variant&&s.job.id==='M390'&&s.job.pose==='center'&&!s.job.gray),name=actual.file.split('/').at(-1),before=target+'/mockups/'+name;
 await fs.access(before);jobs.push({name:'comparison-v'+variant+'.png',before,actual:dir+'/'+actual.file,viewport:[390,844]});
}
const html=`<!doctype html><script>(async()=>{const jobs=${JSON.stringify(jobs.map(j=>({...j,before:url(j.before),actual:url(j.actual)})))},outputs=[];const load=src=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=src});for(const j of jobs){const [a,b]=await Promise.all([load(j.before),load(j.actual)]),c=document.createElement('canvas');c.width=780;c.height=880;const ctx=c.getContext('2d');ctx.fillStyle='#0b101a';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#d7ede8';ctx.font='14px Segoe UI';ctx.fillText('TARGET APPROVED / static composite',8,22);ctx.fillText('PRODUCTION ASSET / static composite',398,22);ctx.drawImage(a,0,36);ctx.drawImage(b,390,36);outputs.push({file:j.name,png:c.toDataURL()})}const p=document.createElement('pre');p.id='result';p.textContent=JSON.stringify({outputs});document.body.appendChild(p)})().catch(e=>{const p=document.createElement('pre');p.id='result';p.textContent=JSON.stringify({error:String(e)});document.body.appendChild(p)})</script>`;
await fs.writeFile(dir+'/evidence/comparison.html',html);const boards=await capture(dir+'/evidence/comparison.html',780,880);
for(const b of boards.outputs)await fs.writeFile(dir+'/evidence/'+b.file,Buffer.from(b.png.split(',')[1],'base64'));
const priorityMismatches=scenes.reduce((sum,s)=>sum+s.environmentResult.playerPriorityMismatch+s.environmentResult.cuePriorityMismatch,0);
const preservationMismatches=runtime.reduce((sum,s)=>sum+s.protectedMismatch+s.HUDOutsidePlayRectMismatch,0);
const manifest={task:'DR-P1-ART-01',revision:1,date:'2026-11-17',tool:'BUILT_IN_IMAGEGEN',model:'NOT_PROVIDED',seed:'NOT_PROVIDED',scope:'New production source/export only; not integrated',approvedTarget:'DR-ENV-T01 PACK-V1 / ENVcontractrev1',lock:'DR-P1_LOCKrev1',rights:generation.rights,generation:sources,exportMetadata:await proof(dir+'/exports/metadata.json'),outputs:metadata.outputs.map(o=>({path:dir+'/exports/'+o.file,sha256:o.sha256})),comparisonBoards:await Promise.all(jobs.map(j=>proof(dir+'/evidence/'+j.name))),technical:{protectedFilesVerified:protectedList.length,protectedChanged:changed,scenes:scenes.length,actualScreenshotComposites:runtime.length,priorityMismatches,preservationMismatches},visualApproval:'ENV PACK-V1 target approved 2026-11-17; no new production acceptance inferred',runtime:'NOT CHECKED'};
await fs.writeFile(dir+'/manifest.json',JSON.stringify(manifest,null,2)+'\n');
if(priorityMismatches||preservationMismatches)throw Error('Priority/preservation mismatch');
console.log(JSON.stringify({selectedSources:sources.filter(s=>s.selected).length,rejected:sources.filter(s=>!s.selected).length,exports:metadata.outputs.length,protected:protectedList.length,priorityMismatches,preservationMismatches,comparisonBoards:jobs.length}));
