// Original authored SVG concept family. This file is documentation tooling, not game code.
export const mapStates=['unknown','partial','eligible-unknown','locked','open','engaged','cleared','paused','reload'];
export function makeMinimapSVG(model,state,player,lang='vi',aim=0){
 const dictionary={vi:{dungeonMap:'Bản đồ',mapUnexplored:'Chưa khám phá',partial:'Đã khám phá một phần',eligible:'Đủ điều kiện · chưa khám phá cửa',bossGateLocked:'Cửa Boss khóa',bossGateOpen:'Cửa Boss mở',bossGateEngaged:'Đang giao chiến',bossGateCleared:'Đã hoàn thành',paused:'Tạm dừng · giữ bản đồ',reload:'Vào lại · fog đặt lại',player:'Người chơi',entry:'Điểm vào'},en:{dungeonMap:'Map',mapUnexplored:'Unexplored',partial:'Partially explored',eligible:'Eligible · gate undiscovered',bossGateLocked:'Boss gate locked',bossGateOpen:'Boss gate open',bossGateEngaged:'Boss engaged',bossGateCleared:'Cleared',paused:'Paused · map retained',reload:'Re-enter · fog reset',player:'Player',entry:'Entry'}};
 const t=key=>dictionary[lang][key];
 const labelKey={unknown:'mapUnexplored',partial:'partial','eligible-unknown':'eligible',locked:'bossGateLocked',open:'bossGateOpen',engaged:'bossGateEngaged',cleared:'bossGateCleared',paused:'paused',reload:'reload'}[state];
 if(!labelKey)throw Error('Unknown minimap concept state');
 const bounds=model.layout.worldBounds,scale=Math.min(96/bounds.width,96/bounds.height),offset=[8+(96-bounds.width*scale)/2,8+(96-bounds.height*scale)/2];
 const project=([x,y])=>[offset[0]+x*scale,offset[1]+y*scale];
 const gate=model.layout.gate,entry=model.layout.entry;
 const isUnknown=state==='unknown'||state==='reload',isPartial=state==='partial'||state==='eligible-unknown';
 const discovered=!isUnknown&&!isPartial;
 const gateState=state==='paused'?'locked':state==='eligible-unknown'?'open':state;
 // Explicit injected known-cell snapshots, not a claim to run fog/LOS simulation.
 const main=[entry,...model.discs.slice(1,model.identity.mainRegionCount+1).map(d=>d.slice(0,2)),[gate[0],gate[1]-32]];
 const distanceToSegment=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy,k=l?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l)):0;return Math.hypot(p[0]-a[0]-dx*k,p[1]-a[1]-dy*k)};
 const known=model.cells.filter(([x,y])=>{
  if(isUnknown)return false;const p=[x+8,y+8];
  if(isPartial)return Math.hypot(p[0]-entry[0],p[1]-entry[1])<=224;
  if(state!=='cleared'&&(p[0]-gate[0])*(model.layout.boss[0]-gate[0])+(p[1]-gate[1])*(model.layout.boss[1]-gate[1])>=0)return false;
  if(state==='cleared'&&Math.hypot(p[0]-model.layout.boss[0],p[1]-model.layout.boss[1])<=352)return true;
  return main.some((a,i)=>i&&distanceToSegment(p,main[i-1],a)<=224);
 });
 const path=known.map(([x,y])=>{const [a,b]=project([x,y]),v=16*scale;return`M${a.toFixed(3)},${b.toFixed(3)}h${v.toFixed(3)}v${v.toFixed(3)}h-${v.toFixed(3)}z`}).join('');
 const playerPoint=project(player),entryPoint=project(entry),gatePoint=project(gate);
 const gateGlyph={locked:'M-3 0L0-3L3 0L0 3Z M-1.5-1.5L1.5 1.5M1.5-1.5L-1.5 1.5',open:'M-1-3L-3 0L-1 3M1-3L3 0L1 3',engaged:'M-3-3H3V3H-3Z M-3-1H3M-3 1H3',cleared:'M-3 0L-1 2L3-3'};
 const gatePaint=discovered?`<g id="gate-marker" transform="translate(${gatePoint})" stroke="#e9fff0" stroke-width="1.1" fill="none" stroke-linejoin="round"><path d="${gateGlyph[gateState]||gateGlyph.locked}"/></g>`:'';
 const entryVisible=known.some(([x,y])=>Math.abs(x+8-entry[0])<=16&&Math.abs(y+8-entry[1])<=16);
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="112" height="112" viewBox="0 0 112 112" style="pointer-events:none"><title>${t('dungeonMap')}: ${t(labelKey)}</title><desc>STATIC CONCEPT; north-up fixed bounds; injected fog snapshot; no radar/navigation.</desc><path d="M9 1H103L111 9V103L103 111H9L1 103V9Z" fill="#0b1420" stroke="#38535e"/><path d="M12 4H100L108 12V100L100 108H12L4 100V12Z" fill="none" stroke="#263d48"/><path d="${path}" fill="#8fa7b2" shape-rendering="crispEdges"/>${entryVisible?`<circle id="entry-marker" cx="${entryPoint[0]}" cy="${entryPoint[1]}" r="2.4" fill="#0b1420" stroke="#d0dedf" stroke-width="1"/>`:''}${gatePaint}<g id="player-marker" transform="translate(${playerPoint}) rotate(${aim*180/Math.PI})"><path d="M4 0L-2.5-3L-1.4 0L-2.5 3Z" fill="#9dffe2" stroke="#071017" stroke-width="1"/></g></svg>`;
 return {svg,stats:{state,label:t(labelKey),dictionaryKey:labelKey,knownCount:known.length,discovered,gateRendered:discovered,gateState,player:[...player],playerMapPoint:playerPoint,gateMapPoint:gatePoint,entryMapPoint:entryPoint,worldBounds:bounds,scale,offset,northUp:true,passive:true,minCorridorPixels:192*scale,kind:'INJECTED_STATE_CONCEPT_NOT_RUNTIME_FOG_OR_LOS'}};
}
