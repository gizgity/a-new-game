import fs from 'node:fs/promises';
import {capture,dir} from './capture.mjs';
const size=320,q=.75,face=64;
const rotate=([x,y],n)=>n===0?[x,y]:n===1?[-y,x]:n===2?[-x,-y]:[y,-x];
const straight=[[-128,-8],[128,-8],[128,8],[-128,8]];
const outer=[[-64,-64],[64,-64],[64,-48],[-48,-48],[-48,64],[-64,64]];
const inner=[[-64,-64],[64,-64],[64,64],[48,64],[48,-48],[-64,-48]];
const rim=[[-64,48],[-48,48],[-48,16],[-32,16],[-32,-16],[-16,-16],[-16,-32],[16,-32],[16,-48],[48,-48],[48,-64],[64,-64],[64,-32],[32,-32],[32,-16],[0,-16],[0,0],[-16,0],[-16,32],[-32,32],[-32,64],[-64,64]];
const registration={q,face,cellSize:size,guideSize:[1280,1280],kind:'FLAT_REGISTRATION_ANNOTATION_NOT_ARTWORK',wall:[],gate:[],ground:[]};
const sheets={wall:[],gate:[],ground:[]};
const poly=(points,fill,stroke='none',width=1)=>`<polygon points="${points.map(p=>p.join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
function prism(P,n,cx,cy,h=face){const F=P.map(p=>rotate(p,n)),project=([x,y],z=0)=>[cx+x,cy+q*y-z];let markup='';for(let i=0;i<F.length;i++){const a=F[i],b=F[(i+1)%F.length];if(b[0]<a[0])markup+=poly([project(a),project(b),project(b,h),project(a,h)],'#283c52','#3c5268',.5)}markup+=poly(F.map(p=>project(p,h)),'#47667d','#7993a5',.5);return {markup,footprint:F,top:F.map(p=>project(p,h)),root:[cx,cy]}}
for(let row=0;row<4;row++)for(let col=0;col<4;col++){
 const cx=col*size+160,cy=row*size+190;
 const P=[straight,outer,inner,rim][col],a=prism(P,row,cx,cy);
 const id=['ENV-02','ENV-03','ENV-04','ENV-06'][col]+'-'+['N','E','S','W'][row];
 sheets.wall.push(a.markup+`<text x="${col*size+12}" y="${row*size+302}" fill="#94a7b9" font-size="12">${id}</text>`);
 registration.wall.push({id,row,col,orientation:row*90,footprint:a.footprint,guideRoot:a.root,topPolygon:a.top,faceHeight:64,cell:[col*size,row*size,size,size]});
 const state=['locked','open','engaged','cleared'][col];let art='';const gatePolys=[];
 for(const x of [-104,104]){const p=[[x-8,-8],[x+8,-8],[x+8,8],[x-8,8]];const a=prism(p,row,cx,cy);art+=a.markup;gatePolys.push({kind:'pier',footprint:a.footprint,height:64})}
 if(state==='locked'||state==='engaged'){
  const p=[[-96,-8],[96,-8],[96,8],[-96,8]],a=prism(p,row,cx,cy);art+=a.markup;gatePolys.push({kind:'blockingShutter',footprint:a.footprint,height:64});
  // Pattern guide: physical plate/clamp designs, not state-by-color.
  const points=state==='locked'?[[-64,-32],[-32,-56],[0,-32],[-32,-8],[0,-32],[32,-56],[64,-32],[32,-8]]:[[-64,-48],[64,-48],[64,-38],[-64,-38],[-64,-22],[64,-22],[64,-12],[-64,-12]];
  const flat=points.map(([x,y])=>{const p=rotate([x,0],row);return[cx+p[0],cy+q*p[1]+y]});art+=poly(flat,'none','#b0c4d0',2);
 }
 if(state==='cleared'){const A=[[-24,-8],[-4,-8],[-14,0],[-4,8],[-24,8],[-34,0]],B=A.map(([x,y])=>[-x,y]);for(const p of [A,B])art+=poly(p.map(p=>rotate(p,row)).map(([x,y])=>[cx+x,cy+q*y]),'#38536a','#7993a5',.5)}
 sheets.gate.push(art+`<text x="${col*size+10}" y="${row*size+302}" fill="#94a7b9" font-size="12">${state.toUpperCase()} ${['N','E','S','W'][row]}</text>`);
 registration.gate.push({id:'ENV-08-'+state+'-'+['N','E','S','W'][row],state,row,col,orientation:row*90,guideRoot:[cx,cy],opening:[rotate([-96,0],row),rotate([96,0],row)],openingWidth:192,blocking:state==='locked'||state==='engaged',parts:gatePolys,cell:[col*size,row*size,size,size]});
 const x0=col*size,y0=row*size;let ground='';const project=P=>P.map(([x,y])=>[cx+x,cy+q*y]);
 let idGround='';
 if(row===0){idGround='ENV-05-'+['T','L','X','I'][col];const polygons=[[[[-128,-96],[128,-96],[128,0],[48,0],[48,128],[-48,128],[-48,0],[-128,0]]],[[[-128,-96],[48,-96],[48,128],[-48,128],[-48,0],[-128,0]]],[[[-128,-48],[-48,-48],[-48,-128],[48,-128],[48,-48],[128,-48],[128,48],[48,48],[48,128],[-48,128],[-48,48],[-128,48]]],[[[-96,-128],[96,-128],[96,128],[-96,128]]]][col];for(const p of polygons)ground+=poly(project(p),'#283c52','#7993a5',1)}
 if(row===1){idGround='ENV-07-'+['N','E','S','W'][col];ground+=poly(project([[-96,-32],[96,-32],[96,32],[-96,32]].map(p=>rotate(p,col))),'#283c52','#7993a5',1);for(const sign of [-1,1])ground+=poly(project([[0,0],[32*sign,-12],[64*sign,0],[32*sign,12]].map(p=>rotate(p,col))),'#47667d','#7993a5',1)}
 if(row===2){idGround='ENV-09-V'+(col+1);ground+=poly(project([[-128,-128],[128,-128],[128,128],[-128,128]]),'#182738');if(col===0||col===3)ground+=`<path d="M ${cx-96} ${cy-40} H ${cx+96} M ${cx-96} ${cy+40} H ${cx+96}" fill="none" stroke="#7993a5" stroke-width="3"/>`;if(col===1||col===3)for(const rad of [70,108])ground+=`<ellipse cx="${cx}" cy="${cy}" rx="${rad}" ry="${rad*q}" fill="none" stroke="#7993a5" stroke-width="3" stroke-dasharray="100 30"/>`;if(col===2)ground+=poly(project([[-110,80],[-80,100],[110,-80],[80,-100]]),'none','#7993a5',3)}
 if(row===3){idGround='ENV-10-'+['N','E','S','W'][col];ground+=poly(project([[-128,-64],[128,-64],[128,64],[-128,64]].map(p=>rotate(p,col))),'#182738','#7993a5',1);ground+=poly(project([[-128,0],[128,0],[128,64],[-128,64]].map(p=>rotate(p,col))),'#050810')}
 sheets.ground.push(ground+`<text x="${x0+10}" y="${y0+302}" fill="#94a7b9" font-size="12">${idGround}</text>`);
 registration.ground.push({id:idGround,row,col,guideRoot:[cx,cy],cell:[x0,y0,size,size],plane:'GROUND_ONLY_NOT_EXTRUDED'});
}
for(const [name,parts]of Object.entries(sheets)){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="1280"><rect width="1280" height="1280" fill="#080e18"/>${parts.join('')}</svg>`;
 await fs.writeFile(dir+'/guides/'+name+'-guide.svg',svg);
 const html=`<!doctype html><canvas width="1280" height="1280"></canvas><script>(async()=>{const c=document.querySelector('canvas'),i=new Image;i.src='data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}';await i.decode();c.getContext('2d').drawImage(i,0,0);const p=document.createElement('pre');p.id='result';p.textContent=JSON.stringify({png:c.toDataURL()});document.body.appendChild(p)})()</script>`;
 await fs.writeFile(dir+'/guides/'+name+'-guide.html',html);const r=await capture(dir+'/guides/'+name+'-guide.html',1280,1280);await fs.writeFile(dir+'/guides/'+name+'-guide.png',Buffer.from(r.png.split(',')[1],'base64'));
}
await fs.writeFile(dir+'/registration.json',JSON.stringify(registration,null,2)+'\n');
console.log(JSON.stringify({wall:16,gate:16,ground:16,guides:3}));
