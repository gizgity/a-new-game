import fs from 'node:fs/promises';
import {capture,dir} from './capture.mjs';
await fs.mkdir(dir+'/registered',{recursive:true});
const reg=JSON.parse(await fs.readFile(dir+'/registration.json','utf8'));
const html=`<!doctype html><canvas></canvas><script>(async()=>{
const reg=${JSON.stringify(reg)},load=src=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=src}),canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const outputs=[];const fit=(ctx,i,w,h)=>{const s=Math.max(w/i.width,h/i.height),dx=(w-i.width*s)/2,dy=(h-i.height*s)/2;ctx.drawImage(i,dx,dy,i.width*s,i.height*s);return {sourceSize:[i.width,i.height],uniformFit:s,offset:[dx,dy]}};
for(const sheet of ['wall','gate','ground']){
 const [image,guide]=await Promise.all([load('./source/'+sheet+'-sheet.png'),load('./guides/'+sheet+'-guide.png')]);
 const full=canvas(1280,1280),fc=full.getContext('2d'),normalization=fit(fc,image,1280,1280),gc=canvas(1280,1280).getContext('2d');gc.drawImage(guide,0,0);
 for(const item of reg[sheet]){
  const c=canvas(320,320),ctx=c.getContext('2d'),[x,y]=item.cell;ctx.drawImage(full,x,y,320,320,0,0,320,320);
  const art=ctx.getImageData(0,0,320,320),mask=gc.getImageData(x,y,320,320).data;let opaque=0;
  for(let Y=0;Y<320;Y++)for(let X=0;X<320;X++){const k=(Y*320+X)*4;const ink=item.id.startsWith('ENV-09-')?(mask[k]>80&&mask[k+1]>100):(mask[k]>15||mask[k+1]>23||mask[k+2]>33);const alpha=Y<286&&ink?255:0;art.data[k+3]=alpha;if(alpha)opaque++}
  ctx.putImageData(art,0,0);outputs.push({file:item.id+'.png',sheet,id:item.id,root:[item.guideRoot[0]-x,item.guideRoot[1]-y],size:[320,320],pixelScale:1,normalization,opaque,kind:'ISOLATED_DOC_CONCEPT_NOT_RUNTIME_PRODUCTION',png:c.toDataURL()});
 }
}
for(const key of ['architecture-1','architecture-2','architecture-3','architecture-1-c01']){
 const guide=await load('./guides/'+(key.endsWith('c01')?'architecture-c01-guide':'architecture-guide')+'.png'),gc=canvas(1152,1248).getContext('2d');gc.drawImage(guide,0,0);const pixels=gc.getImageData(0,0,1152,1248).data;
 const image=await load('./source/'+key+'.png'),full=canvas(1152,1248),normalization=fit(full.getContext('2d'),image,1152,1248);
 for(const part of ['floor','wall']){
  const c=canvas(1152,1248),ctx=c.getContext('2d');ctx.drawImage(full,0,0);const art=ctx.getImageData(0,0,1152,1248);let opaque=0;
  for(let k=0;k<pixels.length;k+=4){const r=pixels[k],g=pixels[k+1],b=pixels[k+2];const floor=Math.abs(r-32)+Math.abs(g-52)+Math.abs(b-71)<8,wall=Math.abs(r-42)+Math.abs(g-64)+Math.abs(b-86)<8||Math.abs(r-73)+Math.abs(g-108)+Math.abs(b-131)<8;const alpha=(part==='floor'?floor:wall)?255:0;art.data[k+3]=alpha;if(alpha)opaque++}
  ctx.putImageData(art,0,0);outputs.push({file:key+'-'+part+'.png',id:key.toUpperCase()+'-'+part,root:[576,672],size:[1152,1248],pixelScale:1.5,worldRoot:key.endsWith('c01')?[640,5088]:[1408,640],normalization,opaque,kind:'ISOLATED_DOC_CONCEPT_NOT_RUNTIME_PRODUCTION',png:c.toDataURL()});
 }
}
const p=document.createElement('pre');p.id='result';p.textContent=JSON.stringify({outputs});document.body.appendChild(p)
})().catch(e=>{const p=document.createElement('pre');p.id='result';p.textContent=JSON.stringify({error:String(e)});document.body.appendChild(p)})</script>`;
await fs.writeFile(dir+'/isolate.html',html);const result=await capture(dir+'/isolate.html',1280,1280);
for(const out of result.outputs){await fs.writeFile(dir+'/registered/'+out.file,Buffer.from(out.png.split(',')[1],'base64'));delete out.png}
await fs.writeFile(dir+'/registered/metadata.json',JSON.stringify({kind:'GUIDE_CLIPPED_CONCEPT_FRAGMENTS_ONLY_NOT_PRODUCTION_CROPS',registration:'../registration.json',planeValidation:'Separate guide overlay/native inspection is required. Alpha exactness after clipping is not proof the raw painted planes match.',outputs:result.outputs},null,2)+'\n');
console.log(JSON.stringify({registered:result.outputs.length,empty:result.outputs.filter(o=>!o.opaque).map(o=>o.id)}));
