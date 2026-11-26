import fs from 'node:fs/promises';
const dir='docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v4';
let html=await fs.readFile(dir+'/../v3/scene.html','utf8');
html=html.replace("./source/wall-study-v3b.png","./source/wall-material-v4.png").replaceAll('CONCEPT CAMERA V3','CONCEPT CAMERA V4').replaceAll('CAMERA CONCEPT V3','CAMERA CONCEPT V4');
html=html.replace('// Uniform scale only. Generated alpha bounds drift from guide; retain and measure that failure.','// Uniform source scale; exact pre-existing clip defines the local contour, not the painted silhouette.');
const old=`const scale=704/1075,origin=screen([1504+wallOffset[0],896+wallOffset[1]]),artScale=scale*z/4;
const wx=origin[0]-43*artScale,wy=origin[1]-1259*artScale;`;
const replacement=`// New opaque ImageGen plate supplies material. The unchanged single authored G2 clip supplies contour.
const scale=Math.max(768/wall.width,896/wall.height),origin=screen([1504+wallOffset[0],896+wallOffset[1]]),artScale=scale*z/4;
const frameCrop=[(768-wall.width*scale)/2,(896-wall.height*scale)/2];
const wx=origin[0]+(frameCrop[0]-32)*z/4,wy=origin[1]+(frameCrop[1]-864)*z/4;`;
if(!html.includes(old))throw Error('V3 registration source changed');html=html.replace(old,replacement);
html=html.replace('const beforeWall=ctx.getImageData',`const maskCanvas=document.createElement('canvas');maskCanvas.width=c.width;maskCanvas.height=c.height;const mc=maskCanvas.getContext('2d');mc.save();mc.clip(polygon);mc.fillStyle='#fff';mc.fillRect(0,0,c.width,c.height);mc.restore();const maskPixels=mc.getImageData(0,0,c.width,c.height).data;
let maskOpaque=0,holes=0,leak=0,edgeAlphaMismatch=0;for(let i=3;i<maskPixels.length;i+=4){if(maskPixels[i]===255){maskOpaque++;if(wallPixels[i]<128)holes++}if(maskPixels[i]===0&&wallPixels[i]!==0)leak++;if(maskPixels[i]!==wallPixels[i])edgeAlphaMismatch++}
const beforeWall=ctx.getImageData`);
const auditOld='sourceBounds:[43,41,1117,1258],uniformSourceToGuideScale:scale,sourceHeightAfterUniformScale:1218*scale,guideHeight:832,heightShortfallWorld:(832-1218*scale)/4,';
html=html.replace('const beforeWall=ctx.getImageData',`const oldArt=await load('../v3/source/wall-study-v3b.png'),oldCanvas=document.createElement('canvas');oldCanvas.width=c.width;oldCanvas.height=c.height;const oc=oldCanvas.getContext('2d');oc.save();oc.clip(polygon);const os=704/1075*z/4;oc.drawImage(oldArt,origin[0]-43*os,origin[1]-1259*os,oldArt.width*os,oldArt.height*os);oc.restore();const oldPixels=oc.getImageData(0,0,c.width,c.height).data;let oldHoles=0,oldEdgeAlphaMismatch=0;for(let i=3;i<maskPixels.length;i+=4){if(maskPixels[i]===255&&oldPixels[i]<128)oldHoles++;if(Math.abs(maskPixels[i]-oldPixels[i])>1)oldEdgeAlphaMismatch++}
const beforeWall=ctx.getImageData`);
const auditNew="sourceSize:[wall.width,wall.height],uniformSourceToGuideScale:scale,frameCrop,maskOpaque,holes,leak,edgeAlphaMismatch,oldHoles,oldEdgeAlphaMismatch,registrationMethod:'OPAQUE_MATERIAL_PLATE_WITH_EXACT_EXISTING_G2_CLIP',paintedBevelGeometry:'NOT_CERTIFIED_BY_ALPHA',";
if(!html.includes(auditOld))throw Error('V3 audit binding changed');html=html.replace(auditOld,auditNew);
await fs.writeFile(dir+'/scene.html',html);
