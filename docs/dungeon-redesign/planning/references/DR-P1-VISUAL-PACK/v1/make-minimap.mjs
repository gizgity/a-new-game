import fs from 'node:fs/promises';
import {capture,dir} from './capture.mjs';
import {mapStates,makeMinimapSVG} from './minimap.mjs';
await fs.mkdir(dir+'/minimap',{recursive:true});
const model=JSON.parse(await fs.readFile('docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v2/worksheet-v2.json','utf8')).models.find(m=>m.id==='C00');
const stats=[];
for(const lang of ['vi','en']){
 const cards=[];
 for(const [index,state]of mapStates.entries()){
  const result=makeMinimapSVG(model,state,model.layout.entry,lang);stats.push({lang,...result.stats});await fs.writeFile(dir+'/minimap/'+state+'-'+lang+'.svg',result.svg);
  const x=(index%3)*372,y=Math.floor(index/3)*184;
  cards.push(`<g transform="translate(${x},${y})"><rect width="364" height="176" fill="#0b1420" stroke="#263d48"/><text x="12" y="24" font-family="Segoe UI" font-size="13" fill="#e9fff0">${result.stats.label}</text><g transform="translate(12,42)">${result.svg.replace(/<svg[^>]+>/,'').replace('</svg>','')}</g><text x="138" y="76" font-size="11" fill="#92aab3">${state}</text><text x="138" y="100" font-size="10" fill="#92aab3">${result.stats.knownCount} known cells</text><text x="138" y="124" font-size="10" fill="#ffe599">${result.stats.gateRendered?'Gate marker':'No gate marker'}</text></g>`);
 }
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1116" height="552"><rect width="1116" height="552" fill="#080c15"/>${cards.join('')}</svg>`;
 await fs.writeFile(dir+'/minimap/state-board-'+lang+'.svg',svg);
 const html=`<!doctype html><canvas width="1116" height="552"></canvas><script>(async()=>{const c=document.querySelector('canvas'),i=new Image;i.src='data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}';await i.decode();c.getContext('2d').drawImage(i,0,0);const p=document.createElement('pre');p.id='result';p.textContent=JSON.stringify({png:c.toDataURL()});document.body.appendChild(p)})()</script>`;
 await fs.writeFile(dir+'/minimap/board-'+lang+'.html',html);const image=await capture(dir+'/minimap/board-'+lang+'.html',1116,552);await fs.writeFile(dir+'/minimap/state-board-'+lang+'.png',Buffer.from(image.png.split(',')[1],'base64'));
}
const glyphs={player:'M4 0L-2.5-3L-1.4 0L-2.5 3Z',entry:'M2.4 0A2.4 2.4 0 1 1 2.399 -0.01Z',locked:'M-3 0L0-3L3 0L0 3Z M-1.5-1.5L1.5 1.5M1.5-1.5L-1.5 1.5',open:'M-1-3L-3 0L-1 3M1-3L3 0L1 3',engaged:'M-3-3H3V3H-3Z M-3-1H3M-3 1H3',cleared:'M-3 0L-1 2L3-3'};
for(const [id,d]of Object.entries(glyphs))await fs.writeFile(dir+'/minimap/glyph-'+id+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16"><g transform="translate(8 8)"><path d="${d}" fill="${id==='player'?'#9dffe2':id==='entry'?'#0b1420':'none'}" stroke="${id==='player'?'#071017':id==='entry'?'#d0dedf':'#e9fff0'}" stroke-width="${id==='player'||id==='entry'?1:1.1}" stroke-linejoin="round"/></g></svg>`);
await fs.writeFile(dir+'/minimap/states.json',JSON.stringify({task:'DR-P1-CONCEPT-03',kind:'STATIC_SVG_CONCEPT',topology:'C00 DR-WORLD-808-G2',samePlayerPose:model.layout.entry,slot:[112,112],content:[96,96],glyphViewBox:[16,16],runtimeGateGlyphExtent:6,strokeCSS:1.1,localeStats:stats,rights:'Original authored SVG using project Q7B obsidian bevel family, not third-party assets or screenshot crops.'},null,2)+'\n');
console.log(JSON.stringify({states:mapStates.length,locales:2,SVGs:18,glyphs:6,gateLeaks:stats.filter(s=>!s.discovered&&s.gateRendered).length,minCorridorPixels:stats[0].minCorridorPixels}));
const worksheet=JSON.parse(await fs.readFile('docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v2/worksheet-v2.json','utf8'));
const stressMaps=worksheet.models.map(m=>({caseId:m.id,...makeMinimapSVG(m,'cleared',m.layout.entry,'vi')}));
let glyphBoard=`<svg xmlns="http://www.w3.org/2000/svg" width="1116" height="240"><rect width="1116" height="240" fill="#080c15"/>`;
for(const [i,[id,d]]of Object.entries(glyphs).entries()){const x=18+i*120;glyphBoard+=`<text x="${x}" y="24" font-family="Segoe UI" font-size="12" fill="#d9e9e8">${id}</text><g transform="translate(${x+22} 68) scale(4)"><path d="${d}" fill="${id==='player'?'#9dffe2':'none'}" stroke="#e9fff0" stroke-width="1.1"/></g><g transform="translate(${x+22} 120)"><path d="${d}" fill="${id==='player'?'#9dffe2':'none'}" stroke="#e9fff0" stroke-width="1.1"/></g>`}
for(const [i,m]of stressMaps.entries()){const x=752+i*174;glyphBoard+=`<text x="${x}" y="24" font-family="Segoe UI" font-size="11" fill="#d9e9e8">${m.caseId} · ${m.stats.minCorridorPixels.toFixed(2)}px</text><g transform="translate(${x} 40)">${m.svg.replace(/<svg[^>]+>/,'').replace('</svg>','')}</g>`;await fs.writeFile(dir+'/minimap/bounds-'+m.caseId+'.svg',m.svg)}
glyphBoard+='</svg>';await fs.writeFile(dir+'/minimap/glyphs-and-bounds.svg',glyphBoard);
const boardHTML=`<!doctype html><canvas width="1116" height="240"></canvas><script>(async()=>{const c=document.querySelector('canvas'),i=new Image;i.src='data:image/svg+xml;base64,${Buffer.from(glyphBoard).toString('base64')}';await i.decode();c.getContext('2d').drawImage(i,0,0);const p=document.createElement('pre');p.id='result';p.textContent=JSON.stringify({png:c.toDataURL()});document.body.appendChild(p)})()</script>`;
await fs.writeFile(dir+'/minimap/glyphs-and-bounds.html',boardHTML);const image=await capture(dir+'/minimap/glyphs-and-bounds.html',1116,240);await fs.writeFile(dir+'/minimap/glyphs-and-bounds.png',Buffer.from(image.png.split(',')[1],'base64'));
await fs.writeFile(dir+'/minimap/bounds-stress.json',JSON.stringify(stressMaps.map(({svg,...rest})=>rest),null,2)+'\n');
