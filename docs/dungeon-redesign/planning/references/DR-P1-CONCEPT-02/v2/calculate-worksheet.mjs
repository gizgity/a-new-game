import fs from 'node:fs/promises';
const dest='docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v2';
const csv=(await fs.readFile('docs/dungeon-redesign/planning/evidence/DR-P1_MEMBER_COORDINATES.csv','utf8')).trim().split(/\r?\n/),cols=csv.shift().split(',');
const records=csv.map(s=>Object.fromEntries(s.split(',').map((v,i)=>[cols[i],v]))),ledger=JSON.parse(await fs.readFile('docs/dungeon-redesign/planning/evidence/DR-P1_FEASIBILITY_LEDGER.json','utf8'));
const models=[];
for(const id of ['C00','C07']){
 const c=ledger.cases.find(c=>c.caseId===id),K=c.input.mainRegionCount,L=c.layout,cw=L.bounds.width,ch=L.bounds.height;
 const transform=([x,y])=>L.transform===1?[ch-y,x]:[y,cw-x];
 const centers=Array.from({length:K},(_,i)=>[640+640*i,640+(i===L.bump?(L.profile===1?128:L.profile===2?-128:0):0)]);
 const optional=[centers[L.attach],centers[L.attach+1]].map(([x,y])=>[x,y+640]);
 const discs=[[...transform([128,640]),96],...centers.map(p=>[...transform(p),288]),...optional.map(p=>[...transform(p),288]),[...L.boss,352]];
 const edges=[[transform([128,640]),transform(centers[0])],...centers.slice(1).map((p,i)=>[transform(centers[i]),transform(p)]),[transform(centers[L.attach]),transform(optional[0])],[transform(optional[0]),transform(optional[1])],[transform(centers.at(-1)),L.boss]];
 if(L.mode==='loop')edges.push([transform(optional[1]),transform(centers[L.attach+1])]);
 const cells=[];for(let y=0;y<L.worldBounds.height;y+=16)for(let x=0;x<L.worldBounds.width;x+=16){const corners=[[x,y],[x+16,y],[x,y+16],[x+16,y+16]];const valid=discs.some(([cx,cy,r])=>corners.every(([px,py])=>Math.hypot(px-cx,py-cy)<=r))||edges.some(([a,b])=>{const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);return corners.every(([px,py])=>{const t=((px-a[0])*dx+(py-a[1])*dy)/len;return t>=0&&t<=len&&Math.abs((px-a[0])*dy-(py-a[1])*dx)/len<=96})});if(valid)cells.push([x,y]);}
 const mask=new Set(cells.map(p=>p.join(',')));
 const canOccupy=([x,y])=>{for(let cy=Math.floor((y-16)/16)*16;cy<=y+16;cy+=16)for(let cx=Math.floor((x-16)/16)*16;cx<=x+16;cx+=16){if(mask.has(cx+','+cy))continue;if(Math.hypot(Math.max(cx-x,0,x-cx-16),Math.max(cy-y,0,y-cy-16))<16.01)return false}return true};
 const points=id==='C00'?{entry:L.entry,center:transform(centers[0]),turn:transform(centers[L.bump]),wall:[1640,640],gate:[1408,4864]}:{center:transform(centers[0])};
 if(id==='C00'){const valid=cells.map(([x,y])=>[x+8,y+8]).filter(canOccupy);for(const [name,corner]of Object.entries({NW:[0,0],NE:[L.worldBounds.width,0],SW:[0,L.worldBounds.height],SE:[L.worldBounds.width,L.worldBounds.height]})){points[name]=valid.reduce((a,b)=>Math.hypot(...b.map((v,i)=>v-corner[i]))<Math.hypot(...a.map((v,i)=>v-corner[i]))?b:a)}}
 const invalid=Object.entries(points).filter(([,p])=>!canOccupy(p));if(invalid.length)throw Error(JSON.stringify(invalid));
 const members=records.filter(m=>m.caseId===id).map(m=>({id:m.memberId,region:m.homeRegionId,cluster:m.clusterId,role:m.role,rarity:m.rarity,leader:m.leader==='true',x:Number(m.x),y:Number(m.y),r:Number(m.r)}));
 models.push({id,identity:c.input,layout:L,discs,edges,cells,points,members,validPlayerPoses:true});
}
const rows=[];
for(const [id,W,H,touch,insets]of [['M320',320,720,true,[0,0,0,0]],['M390',390,844,true,[0,0,0,0]],['L844',844,390,true,[0,0,0,0]],['T768',768,1024,true,[0,0,0,0]],['D1440',1440,1000,false,[0,0,0,0]],['D1920',1920,1080,false,[0,0,0,0]],['M390-safe',390,844,true,[24,0,16,0]],['L844-safe',844,390,true,[0,44,21,44]]]){
 const [T,R,B,L]=insets,margin=touch?8:24,u={x:L+margin,y:T+8,width:W-L-R-2*margin,height:H-T-B-16},land=touch&&W>H;
 const header={x:u.x,y:u.y,width:u.width,height:44};let rect,hud,controls,slot;
 if(land){rect={x:u.x+136,y:u.y+52,width:u.width-272,height:u.height-52};hud={x:u.x,y:rect.y,width:128,height:80};slot={x:rect.x+rect.width+16,y:rect.y,width:112,height:112};controls=[{id:'move',x:u.x,y:rect.y+88,width:128,height:rect.height-88},{id:'aim',x:rect.x+rect.width+8,y:rect.y+120,width:128,height:rect.height-120}]}
 else{hud={x:u.x,y:u.y+52,width:u.width,height:128};rect={x:u.x,y:u.y+188,width:u.width,height:u.height-188-(touch?152:64)};slot={x:u.x+u.width-120,y:hud.y+8,width:112,height:112};const cy=rect.y+rect.height+8;controls=touch?[{id:'move',x:u.x,y:cy,width:(u.width-8)/2,height:144},{id:'aim',x:u.x+(u.width+8)/2,y:cy,width:(u.width-8)/2,height:144}]:[];}
 const buttons=Array.from({length:3},(_,i)=>({id:['reset','locale','pause'][i],x:u.x+u.width-140+i*48,y:u.y,width:44,height:44}));
 const q=.75,z=Math.min(rect.width/512,rect.height/384),spanD=[rect.width/z/32,rect.height/(z*q)/32],maxOffset=[rect.width/(2*z)-232,rect.height/(2*z*q)-232];
 const row={id,W,H,touch,insets,usable:u,header,hud,controls,buttons,slot,rect,q,z,spanD,maxOffset,ring:[224*z,224*z*q],guard:[8*z,8*z*q],playerBody:40*z,scenarios:[]};
 const overlaps=(a,b)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
 if([slot,...controls,...buttons].some(b=>overlaps(rect,b)))throw Error('LANE '+id);if([...controls,...buttons].some(b=>b.width<44||b.height<44))throw Error('44PX '+id);
 for(const m of models)for(const [pose,player]of Object.entries(m.points))for(const aim of [[0,0],[24,0],[-24,0],[0,24],[0,-24]]){
  const cam=player.map((p,i)=>p+Math.max(-maxOffset[i],Math.min(maxOffset[i],aim[i]))),screen=player.map((p,i)=>(i?rect.y+rect.height/2:rect.x+rect.width/2)+(p-cam[i])*z*(i?q:1));
  const error=[];for(let i=0;i<81;i++){const p=[(i%9)*87.125-234,Math.floor(i/9)*61.75-199],s=[rect.x+rect.width/2+(p[0]-cam[0])*z,rect.y+rect.height/2+(p[1]-cam[1])*z*q],back=[cam[0]+(s[0]-rect.x-rect.width/2)/z,cam[1]+(s[1]-rect.y-rect.height/2)/(z*q)];error.push(Math.hypot((back[0]-p[0])*z,(back[1]-p[1])*z*q))}
  const margins=[screen[0]-232*z-rect.x,rect.x+rect.width-screen[0]-232*z,screen[1]-232*z*q-rect.y,rect.y+rect.height-screen[1]-232*z*q];if(Math.min(...margins)<-1e-7)throw Error('GUARD '+id);
  row.scenarios.push({caseId:m.id,pose,player,cam,aim,screen,margins,minMargin:Math.min(...margins),maxRoundtripError:Math.max(...error)});
 }
 rows.push(row);
}
const result={kind:'STATIC_DESIGN_WORKSHEET_NOT_GAME_RUNTIME',revision:2,date:'2026-11-16',q:.75,angleEquivalentDegrees:Math.asin(.75)*180/Math.PI,models,rows};
await fs.writeFile(dest+'/worksheet-v2.json',JSON.stringify(result)+'\n');
const cases=rows.flatMap(r=>r.scenarios);console.log(JSON.stringify({models:models.map(m=>({id:m.id,members:m.members.length,poses:m.points})),rows:rows.map(({id,rect,z,spanD,playerBody,slot})=>({id,rect,z,spanD,playerBody,slot})),scenarioCases:cases.length,roundtrips:cases.length*81,maxRoundtripError:Math.max(...cases.map(c=>c.maxRoundtripError)),minGuardMargin:Math.min(...cases.map(c=>c.minMargin))},null,2));
