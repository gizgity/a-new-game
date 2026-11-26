import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
const dir='docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v6',read=p=>fs.readFile(p,'utf8').then(JSON.parse),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
async function proof(file){file=path.posix.normalize(file);const b=await fs.readFile(file),text=/\.(md|json|mjs|html|svg|txt)$/.test(file);return {path:file,sha256:sha(text?Buffer.from(b.toString('utf8').replaceAll('\r\n','\n')):b),...(text?{normalization:'lf'}:{})}}
const shots=await read(dir+'/exports-v6.json'),registration=await read(dir+'/registration-v6.json');
let gallery=`<!doctype html><html lang="vi"><meta charset="utf-8"><title>V6 — camera storyboard contexts</title><style>body{font:14px/1.5 Segoe UI;background:#080c15;color:#d9e9e8;margin:24px}a{color:#9dffe2}section{display:flex;flex-wrap:wrap;gap:20px}figure{margin:0}img{display:block;max-width:min(620px,90vw);max-height:720px;object-fit:contain;object-position:top left}.native img{max-width:none;max-height:none}figcaption{color:#ffe599;padding:8px 0}p{max-width:1000px}</style><h1>V6 — turn/gate/NW/SW/SE · PROPOSED / full PARTIAL</h1><p><a href="README.md">Report / selected sources / exact prompts</a> · <a href="audit-v6.json">Audit</a> · <a href="manifest-v6.json">Manifest</a> · <a href="../v5/index.html">V5 entry/NE</a>. STATIC COMPOSITE CONCEPT, không runtime hoặc approved target. Context cố định theo G2; SW/SE dùng chung source/anchor. Chưa south V4 painted-plane/crowd150 closure hoặc continuous motion proof.</p><button onclick="document.body.classList.toggle('native')">PNG 1:1 / thu nhỏ</button><p>`;
for(const pose of ['turn','gate','NW','SW','SE'])gallery+=`<a href="#${pose}">${pose}</a> · `;
gallery+='</p><h2>Baseline renderer thật</h2><section>';
for(const id of ['M320','D1440'])gallery+=`<figure><a href="../baseline/${id}.png"><img src="../baseline/${id}.png" loading="lazy"></a><figcaption>BASELINE RUNTIME ${id}, khác world/tick, không A/B đồng bộ</figcaption></figure>`;
gallery+='</section><h2>Source / guide / plane annotations</h2><section>';
for(const c of registration.entries){
 const selected='source/'+c.sourceFile;
 for(const [file,label]of [['source/'+c.id+'-guide.png','TECHNICAL GUIDE, không artwork'],[selected,'SELECTED SOURCE CONCEPT '+(c.initialRejectedSourceFile?'B':'A')],['planes-'+c.id+'.png','PLANE OVERLAY · mint ground / rose face64 / gold upper76']])gallery+=`<figure><a href="${file}"><img src="${file}" loading="lazy"></a><figcaption>${c.id}: ${label}</figcaption></figure>`;
 if(c.initialRejectedSourceFile)gallery+=`<figure><a href="source/${c.initialRejectedSourceFile}"><img src="source/${c.initialRejectedSourceFile}" loading="lazy"></a><figcaption>${c.id}: REJECTED A, cap/contour drift; không current target</figcaption></figure>`;
}
gallery+='</section>';
for(const pose of ['turn','gate','NW','SW','SE']){
 gallery+=`<h2 id="${pose}">${pose} — before và full matrix after</h2><section>`;
 for(const id of ['M390','D1440']){const file=`id-${id}_case-C00_pose-${pose}_count-0_wall-cut.png`;gallery+=`<figure><a href="../v3/mockups/${file}"><img src="../v3/mockups/${file}" loading="lazy"></a><figcaption>BEFORE V3 ${id} ${pose}, south fragment cục bộ ở vị trí khác</figcaption></figure>`}
 for(const s of shots.filter(s=>s.pose===pose)){const name=s.file.split('/').at(-1);gallery+=`<figure><a href="mockups/${name}"><img src="mockups/${name}" loading="lazy"></a><figcaption>AFTER V6 ${s.id} ${s.pose} ${s.wallAudit.mode}${s.job.gray?' GRAY':''}<br>Player overlap ${s.wallAudit.playerWouldOverlap}; cut priority mismatch ${s.wallAudit.playerPriorityMismatch}</figcaption></figure>`}
 gallery+='</section>';
}
await fs.writeFile(dir+'/index.html',gallery);
const attempts=[];
for(const c of registration.entries){
 for(const variant of c.initialRejectedSourceFile?['A','B']:['A']){
 const selected=variant==='B'||!c.initialRejectedSourceFile,prompt=dir+'/source/PROMPT_'+c.id+(variant==='B'?'_B':'')+'.txt',file=dir+'/source/'+(variant==='A'&&c.initialRejectedSourceFile?c.initialRejectedSourceFile:c.sourceFile);
 const inputs=[dir+'/source/'+c.id+'-guide.png','docs/q7c/runtime/after-crowd-390.png',...(variant==='A'?['docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v5/source/entry-wall-v5.png']:[])];
 attempts.push({context:c.id,variant,status:selected?'SELECTED_PROPOSED':'REJECTED',reason:selected?'Local plane/guide consistency inspected; no target approval':c.rejectionReason,source:await proof(file),prompt:await proof(prompt),imageInputs:await Promise.all(inputs.map(proof))});
 }
}
const files=[];async function walk(p){for(const n of await fs.readdir(p)){const file=p+'/'+n;if((await fs.stat(file)).isDirectory())await walk(file);else if(n!=='manifest-v6.json')files.push(file)}}await walk(dir);
const manifest={task_id:'DR-P1-CONCEPT-02',revision:6,date:'2026-11-16',type:'CONCEPT',status:'PROPOSED',approval:null,target_ref:null,tool:'BUILT_IN_IMAGEGEN',model:'NOT_PROVIDED',seed:'NOT_PROVIDED',source:'Four fixed camera-context illustrations from actual G2 guides; selected turn/boss-south A and northwest/gate B. SW/SE share one source/anchor. Not module kit, procedural environment or production.',rights:'Project Q7C references per original provenance; generated output subject to service terms. No third-party, CC0 or exclusivity claim.',attempts,refs:registration.entries.map(c=>({ref_id:'DR-CAMERA-C-'+c.id.toUpperCase()+'-V6',task_id:'DR-P1-CONCEPT-02',type:'CONCEPT',status:'PROPOSED',path:dir+'/source/'+c.sourceFile,revision:6,view_context:'C2/G2 static camera poses '+c.poses.join('/')+',8layouts,count0; gray M390/D1440',binding:'Fixed guide/anchor; uniform source fit. Local context only, not collider/cast/input/motion/target truth.',source:'Built-in ImageGen, selected attempt in attempts[]',approval:null})),spec:await proof('docs/dungeon-redesign/planning/specs/DR-P1_CAMERA_PROPOSAL.md'),historicalCardV5:await proof('docs/combat-v2/tasks/DR-P1-CONCEPT-02_R5_HISTORY.md'),files:await Promise.all(files.map(proof)),fullReviewReady:false,remaining:['South V4 painted planes PARTIAL','Crowd150/grayscale hierarchy V3PARTIAL','Continuity between local contexts not demonstrated','Runtime/input/device after lock']};
await fs.writeFile(dir+'/manifest-v6.json',JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify({manifestProofs:manifest.files.length,attempts:attempts.length,selected:attempts.filter(a=>a.status==='SELECTED_PROPOSED').length}));
