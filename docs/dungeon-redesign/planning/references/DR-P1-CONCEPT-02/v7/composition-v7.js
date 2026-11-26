// Static design composite only. Fixed illustrations, original atlas, injected cue annotations.
const mode=params.get('wall')||'cut',cuePolicy=params.get('cues')||'under';
const makeCanvas=()=>{const canvas=document.createElement('canvas');canvas.width=c.width;canvas.height=c.height;return canvas};
const actorMask=makeCanvas(),ac=actorMask.getContext('2d'),af=frames.frames[playerBody.frame].frame,pb=playerBody.screenRect;
ac.imageSmoothingEnabled=false;ac.drawImage(atlas,af.x,af.y,af.w,af.h,pb.x,pb.y,pb.width,pb.height);
const ap=ac.getImageData(0,0,c.width,c.height).data;
const legacyCanvas=makeCanvas(),lc=legacyCanvas.getContext('2d');
lc.save();lc.beginPath();lc.rect(p.x,p.y,p.width,p.height);lc.clip();lc.translate(...center);lc.scale(z,z*q);lc.translate(-state.cam[0],-state.cam[1]);
for(let i=0;i<cueActors.length;i++){const m=cueActors[i],a=Math.atan2(state.player[1]-m.y,state.player[0]-m.x);lc.strokeStyle=i?'#ffe599':'#ff6f87';lc.lineWidth=(i?2:1.5)/z;lc.setLineDash(i?[]:[6/z,5/z]);lc.beginPath();lc.moveTo(m.x,m.y);lc.arc(m.x,m.y,70,a-.85,a+.85);lc.closePath();lc.stroke()}
lc.restore();
const cueCanvas=makeCanvas(),cc=cueCanvas.getContext('2d'),cueCenter=screen([state.player[0]-12,state.player[1]-4]);
cc.save();cc.beginPath();cc.rect(p.x,p.y,p.width,p.height);cc.clip();cc.translate(...cueCenter);cc.scale(z,z*q);cc.strokeStyle='#ffe599';cc.lineWidth=2/z;cc.beginPath();cc.moveTo(0,0);cc.arc(0,0,70,-.85,.85);cc.closePath();cc.stroke();cc.restore();
ctx.drawImage(cueCanvas,0,0);
const cuePixels=cc.getImageData(0,0,c.width,c.height).data,legacyPixels=lc.getImageData(0,0,c.width,c.height).data;
const allCue=makeCanvas(),allContext=allCue.getContext('2d');allContext.drawImage(legacyCanvas,0,0);allContext.drawImage(cueCanvas,0,0);
const allPixels=allContext.getImageData(0,0,c.width,c.height).data;
const selectedLayers=model.id==='C00'?registration.layers:registration.layers.filter(layer=>layer.id==='M01-south');
const offset=model.id==='C07'?[model.points.center[0]-1408,model.points.center[1]-640]:[0,0];
const layerAudits=[];
for(const layer of selectedLayers){
 const wall=await load(layer.source),wallCanvas=makeCanvas(),wc=wallCanvas.getContext('2d');wc.imageSmoothingEnabled=true;
 const polygon=new Path2D,worldLines=layer.worldGroundPolylines.map(line=>line.map(([x,y])=>[x+offset[0],y+offset[1]]));
 for(const line of worldLines){const ground=line.map(screen);polygon.moveTo(...ground[0]);for(const pt of ground.slice(1))polygon.lineTo(...pt);for(const pt of ground.slice().reverse())polygon.lineTo(pt[0],pt[1]-76*z);polygon.closePath()}
 const scale=Math.max(layer.imageSize[0]/wall.width,layer.imageSize[1]/wall.height),frameCrop=[(layer.imageSize[0]-wall.width*scale)/2,(layer.imageSize[1]-wall.height*scale)/2],worldAnchor=[layer.worldOrigin[0]+offset[0],layer.worldOrigin[1]+offset[1]],origin=screen(worldAnchor),artScale=scale*z/layer.pixelScale;
 const imageRect=[origin[0]+(frameCrop[0]-layer.imageOrigin[0])*z/layer.pixelScale,origin[1]+(frameCrop[1]-layer.imageOrigin[1])*z/layer.pixelScale,wall.width*artScale,wall.height*artScale];
 wc.save();wc.clip(polygon);wc.drawImage(wall,...imageRect);wc.restore();
 const wallPixels=wc.getImageData(0,0,c.width,c.height).data,maskCanvas=makeCanvas(),mc=maskCanvas.getContext('2d');mc.save();mc.clip(polygon);mc.fillStyle='#fff';mc.fillRect(0,0,c.width,c.height);mc.restore();
 const maskPixels=mc.getImageData(0,0,c.width,c.height).data;
 let holes=0,leak=0,edgeAlphaMismatch=0,playerWouldOverlap=0,cueWouldOverlap=0,maskOpaque=0;
 for(let i=3;i<wallPixels.length;i+=4){if(maskPixels[i]===255){maskOpaque++;if(wallPixels[i]<128)holes++}if(maskPixels[i]===0&&wallPixels[i]!==0)leak++;if(maskPixels[i]!==wallPixels[i])edgeAlphaMismatch++;if(wallPixels[i]>128&&ap[i]>128)playerWouldOverlap++;if(wallPixels[i]>128&&allPixels[i]>128)cueWouldOverlap++}
 // Static occlusion proposal: fade only fixed illustrations overlapping Player/cue, not every wall.
 const alpha=mode==='none'?0:((mode==='cut'&&(playerWouldOverlap||cueWouldOverlap))?0.18:1);
 ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(wallCanvas,0,0);ctx.restore();
 layerAudits.push({id:layer.id,source:layer.source,worldAnchor,worldGroundPolylines:worldLines,guideSize:layer.imageSize,imageOrigin:layer.imageOrigin,sourceSize:[wall.width,wall.height],uniformScale:scale,frameCrop,imageRect,maskOpaque,holes,leak,edgeAlphaMismatch,playerWouldOverlap,cueWouldOverlap,alpha});
}
if(mode==='cut')ctx.drawImage(cueCanvas,0,0);
if(cuePolicy==='top')ctx.drawImage(allCue,0,0);
if(mode==='cut'||cuePolicy==='top')ctx.drawImage(actorMask,0,0);
const after=ctx.getImageData(0,0,c.width,c.height).data;
let playerPriorityMismatch=0,cuePriorityMismatch=0,legacySamples=0,legacyRetained=0;
for(let i=0;i<ap.length;i+=4){
 if(ap[i+3]===255&&(mode==='cut'||cuePolicy==='top')&&(after[i]!==ap[i]||after[i+1]!==ap[i+1]||after[i+2]!==ap[i+2]))playerPriorityMismatch++;
 if(cuePixels[i+3]===255&&ap[i+3]===0&&mode==='cut'&&(after[i]!==cuePixels[i]||after[i+1]!==cuePixels[i+1]||after[i+2]!==cuePixels[i+2]))cuePriorityMismatch++;
 if(legacyPixels[i+3]===255&&cuePixels[i+3]===0&&ap[i+3]===0){legacySamples++;if(after[i]===allPixels[i]&&after[i+1]===allPixels[i+1]&&after[i+2]===allPixels[i+2])legacyRetained++}
}
// Pixel ownership diagnostic of body/body overlap only; excludes wall/cue contrast and animation.
const owner=new Int16Array(c.width*c.height);owner.fill(-1);const bodyTotals=[],bodyVisible=[];
const tile=document.createElement('canvas'),tc=tile.getContext('2d',{willReadFrequently:true});
for(const [index,body]of bodies.entries()){
 const rect=body.screenRect,x0=Math.floor(rect.x),y0=Math.floor(rect.y),W=Math.ceil(rect.x+rect.width)-x0,H=Math.ceil(rect.y+rect.height)-y0;
 tile.width=Math.max(1,W);tile.height=Math.max(1,H);tc.imageSmoothingEnabled=false;const f=frames.frames[body.frame].frame;
 tc.drawImage(atlas,f.x,f.y,f.w,f.h,rect.x-x0,rect.y-y0,rect.width,rect.height);const pixels=tc.getImageData(0,0,W,H).data;let total=0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const sx=x0+x,sy=y0+y;if(sx<p.x||sy<p.y||sx>=p.x+p.width||sy>=p.y+p.height||sx<0||sy<0||sx>=c.width||sy>=c.height)continue;if(pixels[(y*W+x)*4+3]>128){total++;owner[sy*c.width+sx]=index}}
 bodyTotals[index]=total;bodyVisible[index]=0;
}
for(const index of owner)if(index>=0)bodyVisible[index]++;
const bodyExposure=bodies.map((body,index)=>({id:body.id,kind:body.kind,opaquePixelsInPlayRect:bodyTotals[index],uncoveredByLaterBodies:bodyVisible[index],exposedFraction:bodyTotals[index]?bodyVisible[index]/bodyTotals[index]:null}));
const wallAudit={mode,cuePolicy,layerCount:layerAudits.length,layers:layerAudits,playerPriorityMismatch,cuePriorityMismatch,legacySamples,legacyRetained,bodyExposure,bodyDiagnostic:'ALPHA_GT128_BODY_OWNERSHIP_ONLY_NOT_READABILITY_ACCEPTANCE',runtime:false};
