import {editDungeonBuild} from '../../../../src/game/dungeon/build.ts';
import {DUNGEON_BUILD,DUNGEON_EFFECTS,DUNGEON_SUPPORT} from '../../../../src/game/config/dungeonResolution.ts';
import {format,itemInfo,itemName,p3Glyph,slotNames} from '../../../../src/ui/DungeonP3Hud.ts';
import {t} from '../../../../src/i18n.ts';

const ids = ['main','sub1','sub2'];
const roles = ids.map(id => t(slotNames[id]));
const context = {token:'concept',runId:'concept',nodeId:null,window:'prepare'};
let build = {buildRev:0,shards:0,ownedActives:Object.keys(DUNGEON_EFFECTS),
  slots:['A1','A5','A7'].map((activeId,i)=>({activeId,slotId:ids[i],level:1})),
  copies:Object.keys(DUNGEON_SUPPORT).map(supportId=>({copyId:supportId,supportId,location:'bag'}))};
const glyph = p3Glyph(path=>'./'+path);
const dialog = document.querySelector('dialog');
const choices = document.querySelector('#choices');
const status = document.querySelector('#status');
const bag = document.querySelector('#bag');
const bagContent = document.querySelector('#bag-content');
const bagTabs = [...document.querySelectorAll('#bag-tabs button')];
const slotList = document.querySelector('#slots');
const loadoutTab = document.querySelector('#loadout-tab');
const bagTab = document.querySelector('#bag-tab');
let anchor;
let selectedBagTab = bagTabs[0];
function button(parent,label,detail,action,id) {
  const b=document.createElement('button');
  if(id)b.append(glyph(id));
  const copy=document.createElement('div');
  const title=document.createElement('strong');
  title.textContent=label; copy.append(title);
  if(detail){const line=document.createElement('span');line.textContent=detail;copy.append(line);}
  b.append(copy); b.onclick=action;parent.append(b);return b;
}
function occupant(slotId,socketIndex){
  return build.copies.find(c=>c.location.slotId===slotId && c.location.socketIndex===socketIndex);
}
function position(){
  if(!anchor)return;
  const r=anchor.getBoundingClientRect();
  dialog.style.left=Math.max(4,Math.min(r.right+8,innerWidth-dialog.offsetWidth-8))+'px';
  dialog.style.top=Math.max(4,Math.min(r.top,innerHeight-dialog.offsetHeight-8))+'px';
}
function showBag(visible) {
  bag.hidden = !visible;
  slotList.hidden = visible;
  bagTab.setAttribute('aria-pressed', String(visible));
  loadoutTab.setAttribute('aria-pressed', String(!visible));
  status.textContent = '';
  draw();
}

function draw(){
  if (!bag.hidden) {
    drawBag();
    return;
  }
  slotList.replaceChildren();
  build.slots.forEach(({activeId,slotId,level},i)=>{
    const row=document.createElement('article');slotList.append(row);
    const mount=(parent,n,label,detail,id)=>{
      const b=button(parent,label,detail,()=>open(i,n,b),id);
      b.id=slotId+'-'+n;return b;
    };
    mount(row,-1,itemName(activeId),format('p3Level', roles[i], level),activeId).className='skill';
    const sockets=document.createElement('div');sockets.className='sockets';row.append(sockets);
    for(let n=0;n<(i===0?3:2);n++){
      const copy=occupant(slotId,n);
      mount(sockets,n,copy?itemName(copy.supportId):'+ Hỗ trợ',null,copy?.supportId)
        .setAttribute('aria-label',roles[i]+' · Hỗ trợ '+(n+1)+' · '+(copy?itemName(copy.supportId):'Trống'));
    }
  });
}

function bagGroup(title) {
  const group = document.createElement('section');
  group.className = 'bag-group';
  const heading = document.createElement('h2');
  heading.textContent = title;
  group.append(heading);
  bagContent.append(group);
  return group;
}

function bagItem(group, id, name, detail) {
  const row = document.createElement('div');
  row.className = 'bag-item';
  const label = document.createElement('div');
  label.className = 'bag-label';
  const text = document.createElement('div');
  const title = document.createElement('strong');
  title.textContent = name;
  const subtitle = document.createElement('small');
  subtitle.textContent = detail;
  text.append(title, subtitle);
  label.append(glyph(id), text);
  row.append(label);
  group.append(row);
  return row;
}

function confirmBagEdit(trigger, title, detail, command, confirmation) {
  anchor = trigger;
  document.querySelector('#title').textContent = title;
  choices.replaceChildren();
  const message = document.createElement('p');
  message.textContent = detail;
  choices.append(message);
  button(choices, t('p3Apply'), null, () => {
    const result = editDungeonBuild(build, context, command);
    dialog.close();
    if (!result.ok) return;
    build = result.build;
    drawBag();
    const next = document.getElementById(trigger.id);
    (next && !next.disabled ? next : selectedBagTab).focus();
    status.textContent = confirmation;
  });
  const cancel = button(choices, 'Quay lại', null, () => dialog.close());
  dialog.showModal();
  cancel.focus();
  position();
}

function drawBag() {
  const summary = document.querySelector('#bag-summary');
  summary.textContent = build.ownedActives.length + ' kỹ năng đã nhận · ' + format('p3BuildShards', build.shards);
  bagContent.replaceChildren();
  const revision = { ...context, expectedBuildRev: build.buildRev };
  if (selectedBagTab.id === 'bag-upgrades') drawUpgrades(revision);
  else if (selectedBagTab.id === 'bag-supports') drawSupports(revision);
  else drawOwnedSkills();
}

function drawUpgrades(revision) {
  const upgrades = bagGroup('Nâng cấp ô kỹ năng');
  for (const { slotId, activeId, level } of build.slots) {
    if (!activeId) continue;
    const slotName = t(slotNames[slotId]);
    const row = bagItem(upgrades, activeId, itemName(activeId), format('p3Level', slotName, level));
    const cost = DUNGEON_BUILD.upgradeCosts[level - 1];
    if (cost === undefined) {
      const max = document.createElement('small');
      max.textContent = 'Cấp tối đa';
      row.append(max);
      continue;
    }
    const label = format('p3Upgrade', level + 1, cost);
    const upgrade = button(row, label, build.shards < cost ? 'Thiếu ' + (cost - build.shards) + ' mảnh' : null, () =>
      confirmBagEdit(upgrade, 'Nâng cấp ô ' + slotName.toLowerCase(), label,
        { ...revision, kind: 'upgrade', slotId }, format('p3Level', slotName, level + 1)));
    upgrade.id = 'upgrade-' + slotId;
    upgrade.disabled = build.shards < cost;
  }
}

function drawOwnedSkills() {
  const actives = bagGroup('Kỹ năng đã nhận');
  for (const activeId of build.ownedActives) {
    const slot = build.slots.find(candidate => candidate.activeId === activeId);
    bagItem(actives, activeId, itemName(activeId), slot ? 'Đang gắn ở ô ' + t(slotNames[slot.slotId]).toLowerCase() : t('p3Reserve'));
  }
}

function drawSupports(revision) {
  const available = build.copies.filter(copy => copy.location === 'bag');
  const equipped = build.copies.length - available.length;
  const supports = bagGroup('Hỗ trợ · ' + available.length + ' trong túi · ' + equipped + ' đang gắn');
  if (!build.copies.length) {
    const empty = document.createElement('p');
    empty.textContent = 'Chưa có hỗ trợ.';
    supports.append(empty);
  }
  for (const supportId of Object.keys(DUNGEON_SUPPORT)) {
    const copies = build.copies.filter(copy => copy.supportId === supportId);
    if (!copies.length) continue;
    const stored = copies.filter(copy => copy.location === 'bag');
    const locations = copies.filter(copy => copy.location !== 'bag').map(({location}) =>
      t(slotNames[location.slotId]) + ' · ' + format('p3Socket', location.socketIndex + 1));
    const row = bagItem(supports, supportId, itemName(supportId),
      [stored.length + ' trong túi', ...locations].join(' / '));
    if (!stored.length) continue;
    const yieldShards = DUNGEON_BUILD.salvageShards;
    const label = 'Phân giải · +' + yieldShards + ' mảnh';
    const salvage = button(row, label, null, () =>
      confirmBagEdit(salvage, format('p3SalvageCheck', itemName(supportId)), format('p3Salvage', yieldShards),
        { ...revision, kind: 'salvage', copyId: stored[0].copyId }, itemName(supportId) + ' · +' + yieldShards + ' mảnh'));
    salvage.id = 'salvage-' + supportId;
    salvage.setAttribute('aria-label', 'Phân giải ' + itemName(supportId) + ' · +' + yieldShards + ' mảnh');
  }
}
function open(i,n,b){
  anchor=b;
  const {slotId,activeId}=build.slots[i];
  const dest={slotId,socketIndex:n};
  const current=occupant(slotId,n);
  document.querySelector('#title').textContent=n<0?'Kỹ năng · '+roles[i]:itemName(activeId)+' · Hỗ trợ '+(n+1);
  choices.replaceChildren();
  function offer(id,label,detail,payload,impact=''){
    let preview=build;
    if(current && payload.kind==='move' && payload.to!=='bag'){
      const removal=editDungeonBuild(build,context,{...context,kind:'move',copyId:current.copyId,from:dest,to:'bag',expectedBuildRev:build.buildRev});
      if(!removal.ok)return;
      preview=removal.build;
      impact+=' '+itemName(current.supportId)+' sẽ về túi.';
    }
    const result=editDungeonBuild(preview,context,{...context,...payload,expectedBuildRev:preview.buildRev});
    if(!result.ok)return;
    const returned=result.build.copies.filter((c,k)=>c.location==='bag' && build.copies[k].location!=='bag');
    if(n<0 && returned.length)impact+=' Về túi: '+returned.map(c=>itemName(c.supportId)).join(', ')+'.';
    function commit(){
      build=result.build;const key=anchor.id;dialog.close();draw();
      const target=document.getElementById(key);target.focus();
      status.textContent=label+' · '+roles[i];
    }
    const option=button(choices,label,result.changed?detail:'Đang gắn',()=>{
      if(!impact.trim())return commit();
      choices.replaceChildren();const p=document.createElement('p');p.textContent=impact.trim();p.className='notice';choices.append(p);
      button(choices,'Xác nhận',label,commit).focus();
      button(choices,'Quay lại',null,()=>open(i,n,b));position();
    },id);
    option.className='choice';option.disabled=!result.changed;
  }
  if(n<0){
    for(const id of build.ownedActives){
      const other=build.slots.findIndex(s=>s.activeId===id);
      const swap=other>=0 && other!==i;
      offer(id,itemName(id),swap?'Đang ở '+roles[other]:itemInfo(id),{kind:'equip',slotId,activeId:id},
        swap?'Đổi chỗ '+itemName(activeId)+' và '+itemName(id)+' giữa hai ô phụ.':'');
    }
  }else{
    if(current)offer(current.supportId,'Tháo '+itemName(current.supportId),'Trả về túi',{kind:'move',copyId:current.copyId,from:dest,to:'bag'});
    for(const c of build.copies){
      if(c===current)continue;
      const source=c.location==='bag'?'':roles[ids.indexOf(c.location.slotId)]+' · Hỗ trợ '+(c.location.socketIndex+1);
      offer(c.supportId,itemName(c.supportId),source?'Đang ở '+source:itemInfo(c.supportId),
        {kind:'move',copyId:c.copyId,from:c.location,to:dest},source?'Chuyển '+itemName(c.supportId)+' từ '+source+' đến '+roles[i]+' · Hỗ trợ '+(n+1)+'.':'');
    }
    if(!choices.childElementCount)choices.textContent='Bạn chưa có hỗ trợ phù hợp cho ô này.';
  }
  if(!dialog.open)dialog.showModal();position();
}
document.querySelector('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}};
loadoutTab.onclick = () => showBag(false);
bagTab.onclick = () => showBag(true);
for (const tab of bagTabs) {
  tab.onclick = () => {
    selectedBagTab.setAttribute('aria-pressed', 'false');
    selectedBagTab = tab;
    tab.setAttribute('aria-pressed', 'true');
    status.textContent = '';
    drawBag();
  };
}
addEventListener('resize',position);draw();
