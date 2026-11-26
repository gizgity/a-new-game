const playerBody=bodies.at(-1),playerMask=makeCanvas(),pc=playerMask.getContext('2d'),framePlayer=frames.frames[playerBody.frame].frame;
pc.imageSmoothingEnabled=false;pc.drawImage(atlas,framePlayer.x,framePlayer.y,framePlayer.w,framePlayer.h,playerBody.screenRect.x,playerBody.screenRect.y,playerBody.screenRect.width,playerBody.screenRect.height);
const playerPixels=pc.getImageData(0,0,c.width,c.height).data;
const allCue=makeCanvas(),cueContext=allCue.getContext('2d');
cueContext.save();clipWorld(cueContext);cueContext.translate(...center);cueContext.scale(z,z*q);cueContext.translate(-state.cam[0],-state.cam[1]);
for(let i=0;i<cueActors.length;i++){const m=cueActors[i],a=Math.atan2(state.player[1]-m.y,state.player[0]-m.x);cueContext.strokeStyle=i?'#ffe599':'#ff6f87';cueContext.lineWidth=(i?2:1.5)/z;cueContext.setLineDash(i?[]:[6/z,5/z]);cueContext.beginPath();cueContext.moveTo(m.x,m.y);cueContext.arc(m.x,m.y,70,a-.85,a+.85);cueContext.closePath();cueContext.stroke()}
cueContext.setLineDash([]);cueContext.strokeStyle='#ffe599';cueContext.lineWidth=2/z;cueContext.beginPath();cueContext.moveTo(state.player[0]-12,state.player[1]-4);cueContext.arc(state.player[0]-12,state.player[1]-4,70,-.85,.85);cueContext.closePath();cueContext.stroke();cueContext.restore();
const cuePixels=cueContext.getImageData(0,0,c.width,c.height).data,occluders=[];
ctx.save();clipWorld(ctx);
for(const layer of groups.values()){
 const pixels=layer.context.getImageData(0,0,c.width,c.height).data;let playerOverlap=0,cueOverlap=0,opaque=0;
 for(let i=3;i<pixels.length;i+=4)if(pixels[i]>128){opaque++;if(playerPixels[i]>128)playerOverlap++;if(cuePixels[i]>128)cueOverlap++}
 if(!opaque)continue;
 const alpha=wallMode==='none'?0:((wallMode==='cut'&&(playerOverlap||cueOverlap))?0.18:1);
 ctx.globalAlpha=alpha;ctx.drawImage(layer.canvas,0,0);occluders.push({id:layer.id,playerOverlap,cueOverlap,opaque,alpha});
}
ctx.globalAlpha=1;ctx.drawImage(allCue,0,0);ctx.drawImage(playerMask,0,0);ctx.restore();
const pixelsFinal=ctx.getImageData(0,0,c.width,c.height).data;let playerPriorityMismatch=0,cuePriorityMismatch=0;
for(let i=0;i<pixelsFinal.length;i+=4){if(playerPixels[i+3]===255&&(pixelsFinal[i]!==playerPixels[i]||pixelsFinal[i+1]!==playerPixels[i+1]||pixelsFinal[i+2]!==playerPixels[i+2]))playerPriorityMismatch++;if(cuePixels[i+3]===255&&playerPixels[i+3]===0&&(pixelsFinal[i]!==cuePixels[i]||pixelsFinal[i+1]!==cuePixels[i+1]||pixelsFinal[i+2]!==cuePixels[i+2]))cuePriorityMismatch++}
const environmentResult={variant,gateState,wallMode,boundarySegments,occluders,artPlacements,playerPriorityMismatch,cuePriorityMismatch,sourceKind:'NEW_REGISTERED_BITMAPS_NOT_INHERITED_V7_WALL_ART',runtime:false};
