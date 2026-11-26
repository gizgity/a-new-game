import fs from 'node:fs/promises';
import crypto from 'node:crypto';
const dir='docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v7',read=p=>fs.readFile(p,'utf8').then(JSON.parse),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const shots=await read(dir+'/exports-v7.json'),data=await read(dir+'/../v2/worksheet-v2.json'),previous=await read(dir+'/../v3/exports-v3.json'),reg=await read(dir+'/registration-v7.json'),proofs=await read(dir+'/protected-v7.json');
const eq=(a,b,msg)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(msg)};
for(const p of proofs)if(hash(await fs.readFile(p.path))!==p.sha256)throw Error('Protected file changed '+p.path);
if(shots.length!==126)throw Error('Expected126exports');let previousComparisons=0;
for(const row of data.rows)for(const pose of ['entry','center','turn','wall','gate','NW','NE','SW','SE'])if(!shots.some(s=>s.id===row.id&&s.caseId==='C00'&&s.pose===pose&&s.job.sweep===undefined))throw Error('Missing full storyboard matrix '+row.id+'/'+pose);
for(const s of shots){
 const row=data.rows.find(row=>row.id===s.id),model=data.models.find(model=>model.id===s.caseId),state=s.pose==='foreground'?{player:[model.points.center[0]+152,model.points.center[1]+176],cam:[model.points.center[0]+152,model.points.center[1]+176]}:row.scenarios.find(p=>p.caseId===s.caseId&&p.pose===s.pose&&p.aim[0]===0&&p.aim[1]===0);
 const expectedCam=s.job.sweep===undefined?state.cam:[state.player[0]+24*s.job.sweep,state.player[1]];
 eq(s.playerWorld,state.player,'Player root drift');eq(s.cameraWorld,expectedCam,'Camera root drift');
 for(const [a,b,key]of [[s.rect,row.rect,'rect'],[s.slot,row.slot,'slot'],[s.q,row.q,'q'],[s.z,row.z,'z']])eq(a,b,key+' drift');
 if(!s.playerBody.full||s.count!==s.job.count||s.bodies.length!==s.count+1)throw Error('Roster/crop drift');
 const expectedLayers=s.caseId==='C00'?reg.layers:reg.layers.filter(layer=>layer.id==='M01-south'),offset=s.caseId==='C00'?[0,0]:[model.points.center[0]-1408,model.points.center[1]-640];
 eq(s.wallAudit.layers.map(layer=>layer.id),expectedLayers.map(layer=>layer.id),'Pose-dependent layer switching');
 for(const [index,layer]of s.wallAudit.layers.entries()){
  const expected=expectedLayers[index];eq(layer.worldAnchor,expected.worldOrigin.map((v,i)=>v+offset[i]),'Wall root drift');eq(layer.worldGroundPolylines,expected.worldGroundPolylines.map(line=>line.map(p=>p.map((v,i)=>v+offset[i]))),'Wall geometry drift');eq(layer.source,expected.source,'Source switching');
  if(layer.holes||layer.leak||layer.edgeAlphaMismatch)throw Error('Alpha coverage failed');
 }
 if(s.wallAudit.mode==='cut'&&(s.wallAudit.playerPriorityMismatch||s.wallAudit.cuePriorityMismatch))throw Error('Priority mismatch');
 const old=previous.find(p=>p.id===s.id&&p.caseId===s.caseId&&p.pose===s.pose&&p.count===s.count&&!p.job.gray);
 if(old&&s.job.sweep===undefined){for(const key of ['playerWorld','cameraWorld','rect','slot','q','z','playerBody','bodies'])eq(s[key],old[key],'V3 '+key+' drift');previousComparisons++}
 const png=await fs.readFile(s.file);eq([png.readUInt32BE(16),png.readUInt32BE(20)],[row.W,row.H],'PNG size');
}
const crowd=[];
for(const row of data.rows){const under=shots.find(s=>s.id===row.id&&s.caseId==='C07'&&s.job.cues==='under'&&!s.job.gray),top=shots.find(s=>s.id===row.id&&s.caseId==='C07'&&s.job.cues==='top'&&!s.job.gray);
 for(const key of ['bodies','playerBody','playerWorld','cameraWorld','q','z','rect'])eq(under[key],top[key],'Cue proposal changed '+key);
 eq(under.wallAudit.bodyExposure,top.wallAudit.bodyExposure,'Cue proposal altered body ownership');
 if(top.wallAudit.legacyRetained!==top.wallAudit.legacySamples)throw Error('Top cue samples not preserved');
 const roles={};for(const kind of ['grunt','archer','volatile','bulwark']){const actors=top.wallAudit.bodyExposure.filter(body=>body.kind===kind&&body.exposedFraction!==null),fractions=actors.map(body=>body.exposedFraction).sort((a,b)=>a-b);roles[kind]={count:actors.length,min:fractions[0],median:fractions[Math.floor(fractions.length/2)],fullyHidden:fractions.filter(f=>f===0).length,lessThanHalf:fractions.filter(f=>f<.5).length}}
 crowd.push({id:row.id,count:top.count,fullyVisible:top.fullyVisible,partial:top.partial,cueSamples:top.wallAudit.legacySamples,retainedUnder:under.wallAudit.legacyRetained,retainedTop:top.wallAudit.legacyRetained,roles});
}
const sweeps=[];
for(const id of ['M390','D1440']){const neutral=shots.find(s=>s.id===id&&s.caseId==='C00'&&s.pose==='center'&&s.job.sweep===undefined);for(const s of shots.filter(s=>s.id===id&&s.job.sweep!==undefined))for(const layer of s.wallAudit.layers){const base=neutral.wallAudit.layers.find(l=>l.id===layer.id),dx=s.cameraWorld[0]-neutral.cameraWorld[0];if(Math.abs(layer.imageRect[0]-(base.imageRect[0]-dx*s.z))>1e-8||Math.abs(layer.imageRect[1]-base.imageRect[1])>1e-8)throw Error('Artwork jumps during analytic camera sweep')}sweeps.push({id,samples:3,layerAnchors:6,maxAllowedResidualCss:1e-8,result:'PASS_ANALYTIC_OFFSETS_ONLY_NOT_MOTION'})}
const audit={task_id:'DR-P1-CONCEPT-02',revision:7,technical:'PASS_STATIC_CAMERA_REVIEW_PACKAGE',fullTarget:'READY_FOR_USER_DESIGN_REVIEW_NOT_APPROVED',exports:126,layouts:8,previousComparisons,rootCameraDiffs:0,protectedFiles:proofs.length,fixedC00Layers:6,alphaHoles:0,alphaLeak:0,alphaContourMismatch:0,crowd,sweeps,semantic:{southPaintedPlanes:'LOCALLY_CONSISTENT_QUALITATIVE in source/guide overlay; no exact pixel equality or approval claim. V4 drift retained as history.',cueProposal:'PROPOSED_ONLY: two legacy annotation fans above enemy bodies, below Player; same geometry and width. No C2 spec supersede or runtime change. Pixel measurements before debug ring/labels/grayscale.',bodyExposure:'Alpha>128 body/body ownership in playRect, not an approved readability threshold; excludes walls/cues/animation/real combat. Distant actors can still be occluded by walls.',readiness:'All design artifacts now concrete: corrected south planes, six fixed world illustrations, full storyboard matrix and under/top crowd comparison. Visual judgment/density risk remains explicitly for user review; runtime follow, full ENV production and input/device checks are later gates.',runtime:'NOT_CHECKED',visualApproval:null,playtest:null}};
await fs.writeFile(dir+'/audit-v7.json',JSON.stringify(audit,null,2)+'\n');console.log(JSON.stringify({exports:126,previousComparisons,protectedFiles:proofs.length,crowd: crowd.map(c=>({id:c.id,samples:c.cueSamples,under:c.retainedUnder,top:c.retainedTop})),fullTarget:audit.fullTarget}));
