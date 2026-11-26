import fs from 'node:fs/promises';
import crypto from 'node:crypto';
const dir='docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v6',read=p=>fs.readFile(p,'utf8').then(JSON.parse),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const shots=await read(dir+'/exports-v6.json'),data=await read(dir+'/../v2/worksheet-v2.json'),previous=await read(dir+'/../v3/exports-v3.json'),reg=await read(dir+'/registration-v6.json'),proofs=await read(dir+'/protected-v6.json');
const eq=(a,b,msg)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(msg)};
for(const p of proofs)if(hash(await fs.readFile(p.path))!==p.sha256)throw Error('Protected file changed '+p.path);
if(shots.length!==90)throw Error('Expected90exports');
let previousComparisons=0;const rows=[];
for(const s of shots){
 const row=data.rows.find(r=>r.id===s.id),state=row.scenarios.find(p=>p.caseId==='C00'&&p.pose===s.pose&&p.aim[0]===0&&p.aim[1]===0),context=reg.entries.find(e=>e.poses.includes(s.pose)),w=s.wallAudit;
 eq(s.playerWorld,state.player,'Player root drift');eq(s.cameraWorld,state.cam,'Camera root drift');
 for(const [a,b,key]of [[s.rect,row.rect,'rect'],[s.slot,row.slot,'slot'],[s.q,row.q,'q'],[s.z,row.z,'z']])eq(a,b,key+' drift');
 eq(w.worldAnchor,context.worldOrigin,'Anchor drift');eq(w.guideOrigin,context.imageOrigin,'Image anchor drift');eq(w.worldGroundPolylines,context.worldGroundPolylines,'G2 lines drift');
 if(s.count!==0||s.bodies.length!==1||!s.playerBody.full)throw Error('Roster/crop drift');
 if(w.holes||w.leak||w.edgeAlphaMismatch)throw Error('Clip/coverage failed');
 if(w.mode==='cut'&&(w.playerPriorityMismatch||w.cuePriorityMismatch))throw Error('Priority mismatch');
 const old=previous.find(p=>p.id===s.id&&p.caseId===s.caseId&&p.pose===s.pose&&p.count===0&&!p.job.gray);
 if(old){for(const key of ['playerWorld','cameraWorld','rect','slot','q','z','playerBody'])eq(s[key],old[key],'V3 '+key+' drift');previousComparisons++}
 const png=await fs.readFile(s.file);eq([png.readUInt32BE(16),png.readUInt32BE(20)],[row.W,row.H],'PNG dimensions');
 if(w.mode==='cut'&&!s.job.gray)rows.push({id:s.id,pose:s.pose,context:context.id,playerOverlap:w.playerWouldOverlap,cueOverlap:w.cueWouldOverlap,playerPriorityMismatch:w.playerPriorityMismatch,cuePriorityMismatch:w.cuePriorityMismatch});
}
const model=data.models[0],mask=new Set(model.cells.map(p=>p.join(',')));
let checkedEdges=0;
for(const c of reg.entries)for(const line of c.worldGroundPolylines)for(let i=1;i<line.length;i++){
 const [a,b]=[line[i-1],line[i]];if(a[1]!==b[1])continue;
 for(let x=a[0];x<b[0];x+=16){const y=a[1]-(c.side===16?16:0);if(!mask.has(x+','+y)||mask.has(x+','+(y+c.side)))throw Error('Guide not an exposed G2 edge');checkedEdges++}
}
const sources=reg.entries.map(c=>{const s=shots.find(s=>s.wallAudit.contextId===c.id);return {id:c.id,poses:c.poses,fragments:c.worldGroundPolylines.length,worldAnchor:c.worldOrigin,sourceSize:s.wallAudit.sourceSize,guideSize:c.imageSize,uniformScale:s.wallAudit.uniformSourceToGuideScale,frameCrop:s.wallAudit.frameCrop}});
const audit={task_id:'DR-P1-CONCEPT-02',revision:6,technical:'PASS_FIXED_STORYBOARD_CONTEXT_REGISTRATION',fullTarget:'PARTIAL_NOT_REVIEW_READY',exports:90,layouts:8,poses:['turn','gate','NW','SW','SE'],worksheetComparisons:90,previousComparisons,rootCameraDiffs:0,protectedFiles:proofs.length,checkedG2Edges:checkedEdges,holes:0,leak:0,alphaContourMismatch:0,sources,rows,semantic:{contextCoverage:'All five missing storyboard poses now have fixed artwork context. SW/SE share one source and anchor. Not a complete illustrated world or continuous traversal/follow proof.',paintedPlanes:'LOCALLY_CONSISTENT_QUALITATIVE for turn/boss-south A and northwest/gate B. Initial northwest/gate A rejected for visible cap drift; selected B preserves fixed guide shape more closely. Thin seam residuals remain, no exact pixel equality or user approval. V4 south fragment not repaired.',crowd:'V3_PARTIAL_UNCHANGED_NOT_RERUN',runtime:'NOT_CHECKED',visualApproval:null,playtest:null}};
await fs.writeFile(dir+'/audit-v6.json',JSON.stringify(audit,null,2)+'\n');console.log(JSON.stringify({exports:90,layouts:8,previousComparisons,rootCameraDiffs:0,checkedG2Edges:checkedEdges,protectedFiles:proofs.length,fullTarget:audit.fullTarget}));
