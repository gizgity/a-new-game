import fs from 'node:fs/promises';
import path from 'node:path';
import {capture} from '../v3/chrome-file.mjs';
const dir='docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v5';
const reg=JSON.parse(await fs.readFile(dir+'/registration-v5.json','utf8'));
const html=`<!doctype html><canvas width="832" height="608"></canvas><script>(async()=>{
const reg=${JSON.stringify(reg)},c=document.querySelector('canvas'),ctx=c.getContext('2d'),i=new Image;
i.style.display='none';document.body.appendChild(i);await new Promise((resolve,reject)=>{i.onload=resolve;i.onerror=reject;i.src='./source/entry-wall-v5.png'});const scale=Math.max(832/i.width,608/i.height),crop=[(832-i.width*scale)/2,(608-i.height*scale)/2];ctx.drawImage(i,...crop,i.width*scale,i.height*scale);
const p=([x,y],e)=>[32+(x-1312)*4,336+((y-48)*.75-e)*4];
for(const [e,color]of [[0,'#9dffe2'],[64,'#ff6f87'],[76,'#ffe599']]){ctx.strokeStyle=color;ctx.lineWidth=1;ctx.beginPath();for(const [index,pt]of reg.worldGroundPolyline.entries()){const a=p(pt,e);if(!index)ctx.moveTo(...a);else ctx.lineTo(...a)}ctx.stroke()}
const el=document.createElement('pre');el.id='result';el.textContent=JSON.stringify({canvasPng:c.toDataURL()});document.body.appendChild(el);
})().catch(error=>{const el=document.createElement('pre');el.id='result';el.textContent=JSON.stringify({error:String(error)});document.body.appendChild(el)})</script>`;
await fs.writeFile(dir+'/planes.html',html);
const result=await capture('file:///'+path.resolve(dir+'/planes.html').replaceAll('\\','/'),832,608);
if(result.error)throw Error(result.error);
await fs.writeFile(dir+'/planes-overlay-v5.png',Buffer.from(result.canvasPng.split(',')[1],'base64'));
