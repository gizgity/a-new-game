// Offline asset registration/export only. Never imported by the game.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {capture} from '../../planning/references/DR-P1-VISUAL-PACK/v1/capture.mjs';

const dir='docs/dungeon-redesign/art/DR-P1-ART-01';
const target='docs/dungeon-redesign/planning/references/DR-P1-VISUAL-PACK/v1';
const fileURL=p=>pathToFileURL(path.resolve(p)).href;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const lock=JSON.parse(await fs.readFile('docs/dungeon-redesign/planning/locks/DR-P1_LOCK.json','utf8'));
if(lock.status!=='LOCKED'||!lock.approval)throw Error('P1 lock missing');
for(const a of lock.artifacts){let b=await fs.readFile(a.path);if(a.normalization==='lf')b=Buffer.from(b.toString('utf8').replaceAll('\r\n','\n'));if(hash(b)!==a.sha256)throw Error('Lock changed: '+a.path)}
await fs.mkdir(dir+'/exports',{recursive:true});await fs.mkdir(dir+'/evidence',{recursive:true});
const reg=JSON.parse(await fs.readFile(target+'/registration.json','utf8'));
const bindings=JSON.parse(await fs.readFile(target+'/variant-bindings.json','utf8'));
const html=`<!doctype html><canvas></canvas><script>(async()=>{
const reg=${JSON.stringify(reg)},base=${JSON.stringify(fileURL(dir)+'/')},target=${JSON.stringify(fileURL(target)+'/')};
const load=src=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>no(Error(src));i.src=src});
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const normalize=(image,w,h)=>{const c=canvas(w,h),ctx=c.getContext('2d'),scale=Math.max(w/image.width,h/image.height),offset=[(w-image.width*scale)/2,(h-image.height*scale)/2];ctx.drawImage(image,...offset,image.width*scale,image.height*scale);return {c,normalization:{sourceSize:[image.width,image.height],uniformScale:scale,offset,outputSize:[w,h],nonUniformStretch:false}}};
const outputs=[],inspections=[],floors=[];
const stats=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let opaque=0,partial=0,transparentRGB=0,minX=c.width,minY=c.height,maxX=-1,maxY=-1,sum=0,max=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const k=(y*c.width+x)*4,a=d[k+3];if(a){opaque++;if(a!==255)partial++;minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);const l=.2126*d[k]+.7152*d[k+1]+.0722*d[k+2];sum+=l;max=Math.max(max,l)}else if(d[k]||d[k+1]||d[k+2])transparentRGB++}return {opaquePixels:opaque,partialAlphaPixels:partial,transparentRGBPixels:transparentRGB,alphaBounds:[minX,minY,maxX+1,maxY+1],meanLuma255:sum/opaque,maxLuma255:max}};
for(const sheet of ['wall','gate','ground']){
 const [image,guide]=await Promise.all([load(base+'source/'+sheet+'-sheet.png'),load(target+'guides/'+sheet+'-guide.png')]);
 const full=normalize(image,1280,1280),gc=canvas(1280,1280).getContext('2d');gc.drawImage(guide,0,0);
 const overlay=canvas(1280,1280),oc=overlay.getContext('2d');oc.drawImage(full.c,0,0);oc.globalAlpha=.25;oc.drawImage(guide,0,0);inspections.push({file:sheet+'-guide-overlay.png',png:overlay.toDataURL()});
 for(const item of reg[sheet]){
  const c=canvas(320,320),ctx=c.getContext('2d'),[x,y]=item.cell;ctx.drawImage(full.c,x,y,320,320,0,0,320,320);
  const art=ctx.getImageData(0,0,320,320),mask=gc.getImageData(x,y,320,320).data;
  for(let Y=0;Y<320;Y++)for(let X=0;X<320;X++){const k=(Y*320+X)*4;
   const ink=item.id.startsWith('ENV-09-')?(mask[k]>80&&mask[k+1]>100):(mask[k]>15||mask[k+1]>23||mask[k+2]>33);
   art.data[k+3]=Y<286&&ink?255:0;if(!art.data[k+3]){art.data[k]=0;art.data[k+1]=0;art.data[k+2]=0}
  }
  ctx.putImageData(art,0,0);outputs.push({file:item.id+'.png',id:item.id,source:'source/'+sheet+'-sheet.png',sourceCell:item.cell,sourceRoot:[item.guideRoot[0]-x,item.guideRoot[1]-y],size:[320,320],sampleScale:1,projection:'PREPROJECTED_Q075_RENDER_UNIFORM_Z',registration:item,normalization:full.normalization,stats:stats(c),png:c.toDataURL()});
 }
}
for(const variant of [1,2,3]){
 const [image,guide]=await Promise.all([load(base+'source/architecture-'+variant+'.png'),load(target+'guides/'+(variant===1?'architecture-c01-guide':'architecture-guide')+'.png')]);
 const full=normalize(image,1152,1248),gc=canvas(1152,1248).getContext('2d');gc.drawImage(guide,0,0);const pixels=gc.getImageData(0,0,1152,1248).data;
 const overlay=canvas(1152,1248),oc=overlay.getContext('2d');oc.drawImage(full.c,0,0);oc.globalAlpha=.25;oc.drawImage(guide,0,0);inspections.push({file:'architecture-'+variant+'-guide-overlay.png',png:overlay.toDataURL()});
 for(const part of ['floor','wall']){
  const c=canvas(1152,1248),ctx=c.getContext('2d');ctx.drawImage(full.c,0,0);const art=ctx.getImageData(0,0,1152,1248);
  for(let k=0;k<pixels.length;k+=4){const r=pixels[k],g=pixels[k+1],b=pixels[k+2],floor=Math.abs(r-32)+Math.abs(g-52)+Math.abs(b-71)<8,wall=Math.abs(r-42)+Math.abs(g-64)+Math.abs(b-86)<8||Math.abs(r-73)+Math.abs(g-108)+Math.abs(b-131)<8;art.data[k+3]=(part==='floor'?floor:wall)?255:0;if(!art.data[k+3]){art.data[k]=0;art.data[k+1]=0;art.data[k+2]=0}}
  ctx.putImageData(art,0,0);outputs.push({file:'architecture-'+variant+'-'+part+'.png',id:'ARCHITECTURE-'+variant+'-'+part.toUpperCase(),variant,source:'source/architecture-'+variant+'.png',sourceRoot:[576,672],size:[1152,1248],sampleScale:1.5,projection:'PREPROJECTED_Q075_RENDER_UNIFORM_Z',normalization:full.normalization,stats:stats(c),png:c.toDataURL()});
 }
 const floor=normalize(await load(base+'source/floor-'+variant+'.png'),512,512),ctx=floor.c.getContext('2d'),raw=ctx.getImageData(0,0,512,512);
 const edgeStats=data=>{let max=0,sum=0,n=0;for(let j=0;j<512;j++)for(let ch=0;ch<3;ch++)for(const [a,b]of [[(j*512)*4+ch,(j*512+511)*4+ch],[j*4+ch,((511*512)+j)*4+ch]]){const d=Math.abs(data[a]-data[b]);max=Math.max(max,d);sum+=d;n++}return {maxChannelDelta:max,meanChannelDelta:sum/n}};
 const before=edgeStats(raw.data);
 // Standard periodic texture boundary export; only the quiet outer16/512px collar.
 // Average opposing samples with smooth blend, no generated geometry/ornament.
 for(const axis of [0,1]){const src=new Uint8ClampedArray(raw.data);for(let y=0;y<512;y++)for(let x=0;x<512;x++){const coordinate=axis===0?x:y,d=Math.min(coordinate,511-coordinate);if(d>=16)continue;const opposite=axis===0?(y*512+511-x)*4:((511-y)*512+x)*4,k=(y*512+x)*4,t=1-d/16,w=t*t*(3-2*t);for(let ch=0;ch<3;ch++)raw.data[k+ch]=Math.round(src[k+ch]*(1-w)+(src[k+ch]+src[opposite+ch])*.5*w)}}
 ctx.putImageData(raw,0,0);const after=edgeStats(raw.data);floors.push({variant,before,after,method:'Periodic opposing-sample collar average; smooth16px per edge; center480x480 unchanged; no art synthesis'});
 outputs.push({file:'floor-'+variant+'.png',id:'ENV-01-V'+variant,variant,source:'source/floor-'+variant+'.png',sourceRoot:[0,0],size:[512,512],sampleScale:1,worldSize:[512,512],projection:'WORLD_PLANE_APPLY_Q075_ONCE',normalization:floor.normalization,periodicBoundary:floors.at(-1),stats:stats(floor.c),png:floor.c.toDataURL()});
 const tiled=canvas(1024,768),tc=tiled.getContext('2d');for(let y=0;y<2;y++)for(let x=0;x<2;x++)tc.drawImage(floor.c,x*512,y*384,512,384);inspections.push({file:'floor-'+variant+'-seam-2x2.png',png:tiled.toDataURL()});
}
const p=document.createElement('pre');p.id='result';p.textContent=JSON.stringify({outputs,inspections,floors});document.body.appendChild(p)
})().catch(e=>{const p=document.createElement('pre');p.id='result';p.textContent=JSON.stringify({error:String(e)});document.body.appendChild(p)})</script>`;
await fs.writeFile(dir+'/evidence/export.html',html);
const result=await capture(dir+'/evidence/export.html',1280,1280);
for(const out of result.outputs){const b=Buffer.from(out.png.split(',')[1],'base64');delete out.png;await fs.writeFile(dir+'/exports/'+out.file,b);out.sha256=hash(b);out.bytes=b.length;if(!out.stats.opaquePixels||out.stats.partialAlphaPixels||out.stats.transparentRGBPixels)throw Error('Alpha fail '+out.id)}
for(const out of result.inspections){await fs.writeFile(dir+'/evidence/'+out.file,Buffer.from(out.png.split(',')[1],'base64'));delete out.png}
const metadata={task:'DR-P1-ART-01',revision:1,kind:'NEW_PRODUCTION_SOURCE_REGISTERED_EXPORT_NOT_CONCEPT_CROP',lock:'DR-P1_LOCK rev1',approvedTarget:'DR-ENV-T01 PACK-V1',q:.75,wallExtrusionWorld:64,groundThicknessWorld:16,gateOpeningWorld:192,alpha:'straight RGBA, zero RGB under zero alpha; guide-registered contours; raw plane fidelity requires separate visual review',physics:'Artwork never defines collision/walkable mask. Use locked G2.',renderOrder:'background/floor/flat art → bodies footY/ID → relevant wall occluders → instant cues → Player',occlusion:'relevant declared geometry group .18 on overlap,1 on first clear frame; no global fade, no pixel readback',sharedInventory:'ENV02/03/04/05/06/07/08/09/10 common authored kit; variant-specific regional floor/wall carry architectural organization at exact primary bindings; other geometry uses shared kit. No projected wall rotation/mirror.',variantBindings:bindings.primary.map(b=>({...b,source:'source/architecture-'+b.variant+'.png',layers:['architecture-'+b.variant+'-floor.png','architecture-'+b.variant+'-wall.png']})),joinOrientations:'Ground-only joints may inverse-q → rotate in world plane → project-q; not projected wall rotation.',outputs:result.outputs};
await fs.writeFile(dir+'/exports/metadata.json',JSON.stringify(metadata,null,2)+'\n');
await fs.writeFile(dir+'/evidence/export-audit.json',JSON.stringify({revision:1,lockArtifactsVerified:lock.artifacts.length,outputs:result.outputs.length,empty:result.outputs.filter(o=>!o.stats.opaquePixels).map(o=>o.id),partialAlpha:result.outputs.reduce((s,o)=>s+o.stats.partialAlphaPixels,0),transparentRGB:result.outputs.reduce((s,o)=>s+o.stats.transparentRGBPixels,0),floors:result.floors,inspections:result.inspections,rawPlaneReview:'REQUIRED; alpha clipping does not prove plane fidelity',runtime:'NOT CHECKED'},null,2)+'\n');
console.log(JSON.stringify({outputs:result.outputs.length,inspections:result.inspections.length,floorEdges:result.floors.map(f=>f.after),rawPlaneReview:'REQUIRED'}));
