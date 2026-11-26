import fs from 'node:fs/promises';
import path from 'node:path';
import {capture} from '../v3/chrome-file.mjs';
const dir='docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v6',registration=JSON.parse(await fs.readFile(dir+'/registration-v6.json','utf8'));
for(const reg of registration.entries){
 const [W,H]=reg.imageSize;
 const html=`<!doctype html><canvas width="${W}" height="${H}"></canvas><script>(async()=>{
 const reg=${JSON.stringify(reg)},c=document.querySelector('canvas'),ctx=c.getContext('2d'),i=new Image;i.style.display='none';document.body.appendChild(i);await new Promise((resolve,reject)=>{i.onload=resolve;i.onerror=reject;i.src='./source/'+reg.sourceFile});
 const scale=Math.max(c.width/i.width,c.height/i.height),crop=[(c.width-i.width*scale)/2,(c.height-i.height*scale)/2];ctx.drawImage(i,...crop,i.width*scale,i.height*scale);
 const point=([x,y],e)=>[reg.imageOrigin[0]+(x-reg.worldOrigin[0])*reg.pixelScale,reg.imageOrigin[1]+((y-reg.worldOrigin[1])*reg.q-e)*reg.pixelScale];
 for(const [e,color]of [[0,'#9dffe2'],[64,'#ff6f87'],[76,'#ffe599']])for(const line of reg.worldGroundPolylines){ctx.strokeStyle=color;ctx.lineWidth=1;ctx.beginPath();for(const [index,pt]of line.entries()){const p=point(pt,e);if(!index)ctx.moveTo(...p);else ctx.lineTo(...p)}ctx.stroke()}
 const el=document.createElement('pre');el.id='result';el.textContent=JSON.stringify({canvasPng:c.toDataURL()});document.body.appendChild(el);
 })().catch(error=>{const el=document.createElement('pre');el.id='result';el.textContent=JSON.stringify({error:String(error)});document.body.appendChild(el)})</script>`;
 const file=dir+'/planes-'+reg.id+'.html';await fs.writeFile(file,html);const result=await capture('file:///'+path.resolve(file).replaceAll('\\','/'),W,H);if(result.error)throw Error(result.error);
 await fs.writeFile(dir+'/planes-'+reg.id+'.png',Buffer.from(result.canvasPng.split(',')[1],'base64'));
}
console.log(JSON.stringify({planeOverlays:registration.entries.length}));
