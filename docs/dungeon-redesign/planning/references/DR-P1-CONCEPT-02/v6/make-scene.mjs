import fs from 'node:fs/promises';
const dir='docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v6';
let html=await fs.readFile(dir+'/../v5/scene.html','utf8');
const old=await fs.readFile(dir+'/../v5/registration-v5.json','utf8'),registration=await fs.readFile(dir+'/registration-v6.json','utf8');
function replace(before,after){if(!html.includes(before))throw Error('Missing V5 binding '+before.slice(0,70));html=html.replace(before,after)}
replace(`const registration=${old.trim()},wall=await load('./source/entry-wall-v5.png');`,`const contexts=${registration.trim()};const registration=contexts.entries.find(e=>e.poses.includes(pose));if(!registration||model.id!=='C00')throw Error('Only declared C00 camera context poses supported');const wall=await load('./source/'+registration.sourceFile);`);
replace("const mode=params.get('wall')||'cut',wallOffset=[model.points.center[0]-1408,model.points.center[1]-640];","const mode=params.get('wall')||'cut';");
const start=html.indexOf('const ground=registration.worldGroundPolyline'),end=html.indexOf('wc.save();wc.clip(polygon);',start);
if(start<0||end<0)throw Error('Missing local clip boundary');
html=html.slice(0,start)+`const grounds=registration.worldGroundPolylines.map(line=>line.map(screen));
const polygon=new Path2D;for(const ground of grounds){polygon.moveTo(...ground[0]);for(const pt of ground.slice(1))polygon.lineTo(...pt);for(const pt of ground.slice().reverse())polygon.lineTo(pt[0],pt[1]-76*z);polygon.closePath();}`+html.slice(end);
replace('Math.max(832/wall.width,608/wall.height),origin=screen([1312+wallOffset[0],48+wallOffset[1]]),artScale=scale*z/4','Math.max(registration.imageSize[0]/wall.width,registration.imageSize[1]/wall.height),origin=screen(registration.worldOrigin),artScale=scale*z/registration.pixelScale');
replace('[(832-wall.width*scale)/2,(608-wall.height*scale)/2]','[(registration.imageSize[0]-wall.width*scale)/2,(registration.imageSize[1]-wall.height*scale)/2]');
replace('const wx=origin[0]+(frameCrop[0]-32)*z/4,wy=origin[1]+(frameCrop[1]-336)*z/4;','const wx=origin[0]+(frameCrop[0]-registration.imageOrigin[0])*z/registration.pixelScale,wy=origin[1]+(frameCrop[1]-registration.imageOrigin[1])*z/registration.pixelScale;');
replace('worldAnchor:[1312,48],guideOrigin:[32,336],guideSize:[832,608],sameSourceForBothPoses:true','contextId:registration.id,worldAnchor:registration.worldOrigin,guideOrigin:registration.imageOrigin,guideSize:registration.imageSize,sharedPoses:registration.poses');
replace('worldGroundPolyline:registration.worldGroundPolyline.map(([x,y])=>[x+wallOffset[0],y+wallOffset[1]])','worldGroundPolylines:registration.worldGroundPolylines');
html=html.replaceAll('CONCEPT CAMERA V5','CONCEPT CAMERA V6').replaceAll('CAMERA CONCEPT V5','CAMERA CONCEPT V6').replace('ONE_SHARED_NORTH_BOUNDARY_RASTER_WITH_G2_GUIDE_CLIP','FIXED_CONTEXT_RASTER_WITH_EXACT_G2_GUIDE_CLIP');
await fs.writeFile(dir+'/scene.html',html);
