import fs from 'node:fs/promises';
import {capture,dir} from './capture.mjs';
await fs.mkdir(dir+'/runtime-composites',{recursive:true});
const html=`<!doctype html><canvas></canvas><script>(async()=>{
const params=new URLSearchParams(location.search),id=params.get('id')||'M390',variant=Number(params.get('variant')||3),corner=params.get('corner');
const config=id==='M390'?{W:390,H:844,rect:[9,194,372,356],zoom:.775,file:'after-crowd-390.png'}:{W:1440,H:900,rect:[33,197,1374,542],zoom:.85875,file:'after-crowd-1440.png'};
if(corner)config.file='corner-'+corner+'-'+(id==='M390'?'390':'1440')+'.png';
const load=src=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=src});
const [baseline,architecture]=await Promise.all([load('../../../../../q7c/runtime/'+config.file),load('./registered/architecture-'+variant+'-wall.png')]);
const c=document.querySelector('canvas');c.width=config.W;c.height=config.H;const ctx=c.getContext('2d');ctx.drawImage(baseline,0,0);
const original=ctx.getImageData(0,0,c.width,c.height),[rx,ry,rw,rh]=config.rect,guard=new Uint8Array(c.width*c.height),seeds=[];
// Conservative preservation mask: all vivid combat pixels plus a surrounding
// guard retain their exact original screenshot pixels, including nearby dark joints.
// This is NOT claimed to be a simulation-derived per-sprite alpha mask.
for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++){const k=(y*c.width+x)*4,r=original.data[k],g=original.data[k+1],b=original.data[k+2],hi=Math.max(r,g,b),lo=Math.min(r,g,b);if((hi>70&&hi-lo>32)||hi>145)seeds.push([x,y])}
for(const [x,y]of seeds)for(let dy=-12;dy<=12;dy++)for(let dx=-10;dx<=10;dx++){if(dx*dx/100+dy*dy/144>1)continue;const X=x+dx,Y=y+dy;if(X>=rx&&X<rx+rw&&Y>=ry&&Y<ry+rh)guard[Y*c.width+X]=1}
ctx.save();ctx.beginPath();ctx.rect(rx,ry,rw,rh);ctx.clip();
const fit=Math.max(1152/architecture.width,1248/architecture.height),s=config.zoom/1.5;
const anchor=[rx+rw/2,ry+rh/2];ctx.drawImage(architecture,anchor[0]-576*s+(1152-architecture.width*fit)*s/2,anchor[1]-672*s+(1248-architecture.height*fit)*s/2,architecture.width*fit*s,architecture.height*fit*s);ctx.restore();
const candidate=ctx.getImageData(0,0,c.width,c.height);let protectedPixels=0,changedBackground=0;
for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const k=(y*c.width+x)*4,outside=x<rx||x>=rx+rw||y<ry||y>=ry+rh;if(outside||guard[y*c.width+x]){for(let j=0;j<4;j++)candidate.data[k+j]=original.data[k+j];if(!outside)protectedPixels++}else if(candidate.data[k]!==original.data[k]||candidate.data[k+1]!==original.data[k+1]||candidate.data[k+2]!==original.data[k+2])changedBackground++}
ctx.putImageData(candidate,0,0);if(params.has('gray')){ctx.save();ctx.globalCompositeOperation='saturation';ctx.fillStyle='#808080';ctx.fillRect(rx,ry,rw,rh);ctx.restore()}
const expectedCanvas=document.createElement('canvas');expectedCanvas.width=c.width;expectedCanvas.height=c.height;const expectedContext=expectedCanvas.getContext('2d');expectedContext.drawImage(baseline,0,0);if(params.has('gray')){expectedContext.globalCompositeOperation='saturation';expectedContext.fillStyle='#808080';expectedContext.fillRect(rx,ry,rw,rh)}const expected=expectedContext.getImageData(0,0,c.width,c.height).data,finalPixels=ctx.getImageData(0,0,c.width,c.height).data;let protectedMismatch=0,HUDOutsidePlayRectMismatch=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const k=(y*c.width+x)*4,outside=x<rx||x>=rx+rw||y<ry||y>=ry+rh;if(outside||guard[y*c.width+x]){const changed=[0,1,2,3].some(j=>finalPixels[k+j]!==expected[k+j]);if(changed){if(outside)HUDOutsidePlayRectMismatch++;else protectedMismatch++}}}if(protectedMismatch||HUDOutsidePlayRectMismatch)throw Error('Screenshot preservation mismatch');
// The label is outside gameplay/HUD in the image's upper title lane; the PNG
// remains labelled in the gallery rather than overwriting accepted HUD pixels.
const p=document.createElement('pre');p.id='result';p.textContent=JSON.stringify({png:c.toDataURL(),id,variant,corner:corner||null,baselineFile:config.file,viewport:[c.width,c.height],arenaRect:config.rect,baselineZoom:config.zoom,architectureAnchor:anchor,worldUnitsPerSourcePixel:1/1.5,protectedPixels,changedBackground,protectedMismatch,HUDOutsidePlayRectMismatch,comparison:params.has('gray')?'SAME_GRAYSCALE_ON_BOTH_SIDES':'ORIGINAL_COLOR',kind:'WALL_COMPOSITE_OVER_ACTUAL_Q7C_SCREENSHOT_CONSERVATIVE_FOREGROUND_GUARD_NOT_RUNTIME',limitation:'Only new walls overlaid; original floor, combat pixels and nearby floor retained using a conservative guard, not simulation per-sprite alpha or synchronized G2 gameplay. Full new floor/C2-scale geometry evidence is supplied separately.'});document.body.appendChild(p)
})().catch(e=>{const p=document.createElement('pre');p.id='result';p.textContent=JSON.stringify({error:String(e)});document.body.appendChild(p)})</script>`;
await fs.writeFile(dir+'/runtime-composites.html',html);
const jobs=[];for(const variant of [1,2,3])for(const id of ['M390','D1440'])jobs.push({variant,id});
for(const id of ['M390','D1440']){for(const corner of ['nw','ne','sw','se'])jobs.push({variant:3,id,corner});jobs.push({variant:3,id,gray:true})}
const outputs=[];for(const job of jobs){const name=Object.entries(job).map(([k,v])=>k+'-'+v).join('_')+'.png',r=await capture(dir+'/runtime-composites.html',job.id==='M390'?390:1440,job.id==='M390'?844:900,job);await fs.writeFile(dir+'/runtime-composites/'+name,Buffer.from(r.png.split(',')[1],'base64'));delete r.png;outputs.push({file:dir+'/runtime-composites/'+name,job,...r})}
await fs.writeFile(dir+'/runtime-composites/metadata.json',JSON.stringify(outputs,null,2)+'\n');console.log(JSON.stringify({actualScreenshotComposites:outputs.length,changedBackground:outputs.map(o=>o.changedBackground),protectedMismatch:0}));
