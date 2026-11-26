import fs from 'node:fs/promises';
import crypto from 'node:crypto';
const dir='docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v5';
const read=p=>fs.readFile(p,'utf8').then(JSON.parse),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const shots=await read(dir+'/exports-v5.json'),data=await read(dir+'/../v2/worksheet-v2.json'),previous=await read(dir+'/../v3/exports-v3.json'),proofs=await read(dir+'/protected-v5.json');
const fail=message=>{throw Error(message)},eq=(a,b,message)=>{if(JSON.stringify(a)!==JSON.stringify(b))fail(message)};
for(const p of proofs)if(sha(await fs.readFile(p.path))!==p.sha256)fail('Protected file changed: '+p.path);
if(shots.length!==36)fail('Expected36exports');
let previousComparisons=0;
const rows=[];
for(const s of shots){
 const row=data.rows.find(r=>r.id===s.id),state=row.scenarios.find(p=>p.caseId==='C00'&&p.pose===s.pose&&p.aim[0]===0&&p.aim[1]===0),w=s.wallAudit;
 eq(s.playerWorld,state.player,'Player root drift');eq(s.cameraWorld,state.cam,'Camera root drift');
 for(const [a,b,key]of [[s.rect,row.rect,'rect'],[s.slot,row.slot,'slot'],[s.q,row.q,'q'],[s.z,row.z,'z']])eq(a,b,key+' drift');
 eq(w.worldAnchor,[1312,48],'World anchor drift');eq(w.guideOrigin,[32,336],'Image anchor drift');
 if(s.count!==0||s.bodies.length!==1||!s.playerBody.full)fail('Roster/crop drift');
 if(w.holes||w.leak||w.edgeAlphaMismatch)fail('Clip/coverage failure');
 if(s.pose==='NE'&&w.playerWouldOverlap<=0)fail('NE is not an occlusion case');
 if(s.pose==='entry'&&w.playerWouldOverlap!==0)fail('Entry overlap changed');
 if(w.mode==='cut'&&(w.playerPriorityMismatch||w.cuePriorityMismatch))fail('Priority mismatch');
 const old=previous.find(p=>p.id===s.id&&p.caseId===s.caseId&&p.pose===s.pose&&p.count===0&&!p.job.gray);
 if(old){for(const key of ['playerWorld','cameraWorld','rect','slot','q','z','playerBody'])eq(s[key],old[key],'V3 '+key+' drift');previousComparisons++}
 const png=await fs.readFile(s.file);eq([png.readUInt32BE(16),png.readUInt32BE(20)],[row.W,row.H],'PNG dimensions');
 if(w.mode==='cut')rows.push({id:s.id,pose:s.pose,playerOverlap:w.playerWouldOverlap,cueOverlap:w.cueWouldOverlap,playerPriorityMismatch:w.playerPriorityMismatch,cuePriorityMismatch:w.cuePriorityMismatch});
}
const audit={task_id:'DR-P1-CONCEPT-02',revision:5,technical:'PASS_SHARED_ENTRY_NE_STATIC_REGISTRATION',fullTarget:'PARTIAL_NOT_REVIEW_READY',exports:36,layouts:8,poses:['entry','NE'],worksheetComparisons:36,previousComparisons,rootCameraDiffs:0,protectedFiles:proofs.length,sourceSize:shots[0].wallAudit.sourceSize,uniformSourceToGuideScale:shots[0].wallAudit.uniformSourceToGuideScale,frameCrop:shots[0].wallAudit.frameCrop,holes:0,leak:0,alphaContourMismatch:0,rows,semantic:{artworkContinuity:'SHARED_SOURCE_AND_WORLD_ANCHOR_FOR_ENTRY_NE_ONLY; no interpolated motion or other boundaries',paintedPlanes:'LOCALLY_CONSISTENT_QUALITATIVE: cap and face follow the north guide without extra ledges or growing columns. Thin painted seam residuals visible in overlay; not exact pixel equality, approved target or proof for the V4 south fragment.',crowd:'V3_PARTIAL_UNCHANGED_NOT_RERUN',wholeFragmentFade:'STATIC_PROPOSAL_18_PERCENT_NOT_RUNTIME_STATE_MACHINE',runtime:'NOT_CHECKED',visualApproval:null,playtest:null}};
await fs.writeFile(dir+'/audit-v5.json',JSON.stringify(audit,null,2)+'\n');
console.log(JSON.stringify({exports:36,layouts:8,rootCameraDiffs:0,previousComparisons,protectedFiles:proofs.length,technical:audit.technical,fullTarget:audit.fullTarget}));
