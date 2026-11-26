import fs from 'node:fs/promises';
const dir='docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v3';
let html=await fs.readFile(dir+'/../v2/scene.html','utf8');
const data=await fs.readFile(dir+'/../v2/worksheet-v2.json','utf8'),frames=await fs.readFile('public/assets/actors/occult-actors.json','utf8'),reg=await fs.readFile(dir+'/registration-v3.json','utf8');
html=html.replace('<script type="module">','<script>(async()=>{').replace('</script>','})().catch(e=>{const p=document.createElement("pre");p.id="result";p.textContent=JSON.stringify({error:String(e)});document.body.appendChild(p)});</script>');
html=html.replace("await(await fetch('./worksheet-v2.json')).json()",data.trim());
html=html.replace("state=r.scenarios.find(s=>s.caseId===model.id&&s.pose===pose&&s.aim.every((v,i)=>v===aim[i]))", "state=pose==='foreground'?{player:[model.points.center[0]+152,model.points.center[1]+176],cam:[model.points.center[0]+152,model.points.center[1]+176]}:r.scenarios.find(s=>s.caseId===model.id&&s.pose===pose&&s.aim.every((v,i)=>v===aim[i]))");
html=html.replace("const asset='/a-new-game/assets/';", "const asset='file:///E:/XYZ/a-new-game/public/assets/';");
html=html.replace("fetch(asset+'actors/occult-actors.json').then(r=>r.json())",frames.trim());
html=html.replace("i.onerror=reject;i.src=src", "i.onerror=reject;i.style.cssText='position:fixed;left:0;top:0;visibility:hidden;pointer-events:none';document.body.appendChild(i);i.src=src");
html=html.replace("COMPOSITE KỸ THUẬT V2","CONCEPT CAMERA V3 · KHÔNG RUNTIME").replace("TECHNICAL COMPOSITE V2","CAMERA CONCEPT V3 · NOT RUNTIME");
// A single fixed raster illustration, not a generated wall/floor system. G2 geometry is independent.
const wallCode=`
const registration=${reg.trim()},wall=await load('./source/wall-study-v3b.png');
const mode=params.get('wall')||'cut',wallOffset=[model.points.center[0]-1408,model.points.center[1]-640];
const wallCanvas=document.createElement('canvas');wallCanvas.width=c.width;wallCanvas.height=c.height;const wc=wallCanvas.getContext('2d');wc.imageSmoothingEnabled=true;
const ground=registration.worldGroundPolyline.map(([x,y])=>screen([x+wallOffset[0],y+wallOffset[1]]));
const polygon=new Path2D;polygon.moveTo(ground[0][0],ground[0][1]);for(const pt of ground.slice(1))polygon.lineTo(...pt);for(const pt of ground.slice().reverse())polygon.lineTo(pt[0],pt[1]-76*z);polygon.closePath();wc.save();wc.clip(polygon);
// Uniform scale only. Generated alpha bounds drift from guide; retain and measure that failure.
const scale=704/1075,origin=screen([1504+wallOffset[0],896+wallOffset[1]]),artScale=scale*z/4;
const wx=origin[0]-43*artScale,wy=origin[1]-1259*artScale;
wc.drawImage(wall,wx,wy,wall.width*artScale,wall.height*artScale);wc.restore();
const wallPixels=wc.getImageData(0,0,c.width,c.height).data;
const beforeWall=ctx.getImageData(0,0,c.width,c.height).data;
// Injected imminent cue at the near-wall root: an annotation of a legacy 70worldpx fan, not G2 combat.
const priorityCue=new Path2D;const cueCenter=screen([state.player[0]-12,state.player[1]-4]);
const cueCanvas=document.createElement('canvas');cueCanvas.width=c.width;cueCanvas.height=c.height;const cc=cueCanvas.getContext('2d');cc.save();cc.beginPath();cc.rect(p.x,p.y,p.width,p.height);cc.clip();cc.translate(...cueCenter);cc.scale(z,z*q);cc.strokeStyle='#ffe599';cc.lineWidth=2/z;cc.beginPath();cc.moveTo(0,0);cc.arc(0,0,70,-.85,.85);cc.closePath();cc.stroke();cc.restore();
ctx.drawImage(cueCanvas,0,0);
const preCut=ctx.getImageData(0,0,c.width,c.height).data;
if(mode!=='none'){ctx.save();ctx.globalAlpha=mode==='uncut'?1:.18;ctx.drawImage(wallCanvas,0,0);ctx.restore();}
const cuePixels=cc.getImageData(0,0,c.width,c.height).data;let cueOpaque=0,cueWouldOverlap=0,playerOpaque=0,playerWouldOverlap=0;
const actorMask=document.createElement('canvas');actorMask.width=c.width;actorMask.height=c.height;const ac=actorMask.getContext('2d');const af=frames.frames[playerBody.frame].frame,pb=playerBody.screenRect;ac.imageSmoothingEnabled=false;ac.drawImage(atlas,af.x,af.y,af.w,af.h,pb.x,pb.y,pb.width,pb.height);const ap=ac.getImageData(0,0,c.width,c.height).data;
for(let j=0;j<wallPixels.length;j+=4){if(cuePixels[j+3]>128){cueOpaque++;if(wallPixels[j+3]>128)cueWouldOverlap++}if(ap[j+3]>128){playerOpaque++;if(wallPixels[j+3]>128)playerWouldOverlap++}}
// Proposed whole-fragment fade plus priority re-composite. Source sprite and ground cue stay byte-identical.
if(mode==='cut'){ctx.drawImage(cueCanvas,0,0);ctx.drawImage(actorMask,0,0)}
const afterCut=ctx.getImageData(0,0,c.width,c.height).data;let playerPriorityMismatch=0,cuePriorityMismatch=0;
for(let j=0;j<ap.length;j+=4){if(ap[j+3]===255&&mode==='cut'&&(afterCut[j]!==ap[j]||afterCut[j+1]!==ap[j+1]||afterCut[j+2]!==ap[j+2]))playerPriorityMismatch++;if(cuePixels[j+3]===255&&ap[j+3]===0&&mode==='cut'&&(afterCut[j]!==cuePixels[j]||afterCut[j+1]!==cuePixels[j+1]||afterCut[j+2]!==cuePixels[j+2]))cuePriorityMismatch++}
const wallAudit={mode,sourceBounds:[43,41,1117,1258],uniformSourceToGuideScale:scale,sourceHeightAfterUniformScale:1218*scale,guideHeight:832,heightShortfallWorld:(832-1218*scale)/4,playerOpaque,playerWouldOverlap,cueOpaque,cueWouldOverlap,playerPriorityMismatch,cuePriorityMismatch,worldGroundPolyline:registration.worldGroundPolyline.map(([x,y])=>[x+wallOffset[0],y+wallOffset[1]]),localStudyOnly:true};
`;
html=html.replace("const playerBody=bodies.at(-1);", "const playerBody=bodies.at(-1);"+wallCode);
html=html.replace('window.reviewResult={id:', 'window.reviewResult={wallAudit,playerWorld:state.player,cameraWorld:state.cam,windowInfo:{scrollY,innerWidth,innerHeight},id:');
html=html.replace('window.reviewReady=true;',`window.reviewReady=true;const result=document.createElement('pre');result.id='result';result.style.display='none';result.textContent=JSON.stringify({...window.reviewResult,canvasPng:c.toDataURL("image/png")});document.body.appendChild(result);`);
await fs.writeFile(dir+'/scene.html',html);
