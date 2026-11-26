// Các state của bản ghép dùng snapshot minh họa, nhập độc lập với fixture P1.
const query = new URLSearchParams(location.search);
const lang = query.get('lang') === 'en' ? 'en' : 'vi';
document.documentElement.lang = lang;
const t = (vi, en) => lang === 'vi' ? vi : en;
const view = query.get('view') ?? 'M320';
const state = query.get('state') ?? 'ready';
const corner = query.get('corner');
const views = {
  M320: [320, 720, [0, 0, 0, 0]], M390: [390, 844, [0, 0, 0, 0]],
  L844: [844, 390, [0, 0, 0, 0]], L844safe: [844, 390, [0, 24, 10, 24]],
  D1440: [1440, 1000, [0, 0, 0, 0]],
};
const [width, height, safe] = views[view];
const [it, ir, ib, il] = safe;
const desktop = view.startsWith('D');
const landscape = view.startsWith('L');
const portrait = !desktop && !landscape;
const margin = desktop ? 24 : 8;
const x = il + margin;
const y = it + 8;
const w = width - x - ir - margin;
const top = y + 52;
const bottom = height - ib - 8;
const play = landscape ? [x + 136, top, w - 272, bottom - top]
  : [x, top + 136, w, bottom - (desktop ? 56 : 144) - 8 - top - 136];
const sourceMap = [x + w - 120, landscape ? top : top + 8, 112, 112];
const p1 = '../../../../evidence/DR-P1-REV2-REVIEW/';
const glyphRef = '../../DR-P3-CONCEPT-02/';
const baseline = corner ? (view === 'M320' ? `../baseline/M320-${corner}.png` : `${p1}${view}-${corner}.png`)
  : view === 'L844safe' ? `${p1}L844-safe-pending-en.png`
  : `${glyphRef}${view}-compare-v1.png`;
const crop = corner || view === 'L844safe' ? [0, 0] : [16, 84];
const screen = document.querySelector('#screen');
screen.style.width = `${width}px`;
screen.style.height = `${height}px`;
screen.className = desktop ? 'desktop' : landscape ? 'landscape' : 'portrait';
const glyphs = {};
const styles = {
  main: ['#95f3cd','#82cbb7'], dash: ['#cab1fa','#8f7baa'], sub: ['#95f3cd','#587e82'],
  flask: ['#f2c58b','#9e7b57'], empty: ['#a9b9c5','#4b626f'],
};
const names = {
  A1: ['Liềm quét','Cleave'], A5: ['Chấn nổ','Blast'], A7: ['Giáp hộ thân','Ward'],
  P4: ['Mở rộng','Expand'], P7: ['Tăng nhịp','Haste'], P8: ['Hồi chiêu','Recovery'], P9: ['Cường hóa','Empower'],
};
const named = id => t(...names[id]);
const pos = ([left, top, w, h]) => `left:${left}px;top:${top}px;width:${w}px;height:${h}px`;
const button = (body, attr = '') => `<button type="button" ${attr}>${body}</button>`;
const icon = (id, size = 24) => `<img src="${glyphs[id]}" width="${size}" height="${size}" alt="">`;
const aiming = state === 'aim';
const hasPending = !['combat','manual','gate'].includes(state);
const gateOpen = state === 'gate';
const modal = ['draft','build','salvage','reject','pause'].includes(state);

function load(path) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(path));
    image.src = path;
  });
}

function extractGlyphs(board) {
  const anchors = {
    A1:[33,107], Dash:[233,107], A5:[233,212], A7:[433,212],
    P4:[333,317], P7:[633,317], P8:[733,317], P9:[833,317], Flask:[33,422], Auto:[133,422],
  };
  const special = { Dash:[202,177,250], Flask:[242,197,139], Auto:[116,232,252] };
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 24;
  const context = canvas.getContext('2d', {willReadFrequently:true});
  for (const [id,[sx,sy]] of Object.entries(anchors)) {
    context.drawImage(board,sx,sy,24,24,0,0,24,24);
    const pixels = context.getImageData(0,0,24,24);
    const color = special[id] ?? (id.startsWith('A') ? [149,243,205] : [184,213,216]);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const alpha = 255 * Math.max(0,Math.min(1,(pixels.data[i+1]-27)/(color[1]-27)));
      pixels.data.set([...color,alpha],i);
    }
    context.putImageData(pixels,0,0);
    glyphs[id] = canvas.toDataURL();
  }
}

function renderWorld(background) {
  const canvas = document.createElement('canvas');
  const [left, upper, cw, ch] = state === 'baseline' ? [0,0,width,height] : play;
  canvas.width = cw;
  canvas.height = ch;
  canvas.style.cssText = pos([left,upper,cw,ch]);
  const context = canvas.getContext('2d');
  context.drawImage(background,crop[0]+left,crop[1]+upper,cw,ch,0,0,cw,ch);
  screen.append(canvas);
  if (state === 'baseline') return '';
  const map = document.createElement('canvas');
  map.width = map.height = 112;
  map.getContext('2d').drawImage(background,crop[0]+sourceMap[0],crop[1]+sourceMap[1],112,112,0,0,112,112);
  return map.toDataURL();
}

function meter(label, current, max, color, threshold = null) {
  const tick = threshold === null ? '' : `<i class="meter-mark" style="left:${threshold}%"></i>`;
  return `<div class="reading"><span>${label}</span><b>${current}${max === 100 && threshold !== null ? '%' : ' / ' + max}</b></div>
    <div class="meter" role="meter" aria-label="${label}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${current}" style="--tone:${color}">
    <i class="meter-fill" style="width:${100*current/max}%"></i>${tick}</div>`;
}

function status(map) {
  const autoOn = state !== 'manual';
  const autoMode = autoOn ? t('bật','on') : t('tắt','off');
  const auto = button(`${icon('Auto',18)} Auto ${autoMode}`, `class="auto" aria-pressed="${autoOn}" aria-label="${t('Tự đánh chính','Auto-main')}: ${autoMode}"`);
  const pause = button('<span aria-hidden="true">Ⅱ</span>', `class="pause" aria-label="${t('Tạm dừng','Pause')}"`);
  const gateLabel = gateOpen ? t('Cửa Boss đã mở','Boss gate open') : t('Cửa Boss đang khóa','Boss gate locked');
  const header = `<header class="chrome" style="${pos([x,y,w,44])}"><div class="location">
    <strong>${t('Độ sâu','Depth')} 1 / 9</strong><small>${gateLabel}</small></div>${auto}${pause}</header>`;
  const healthBox = landscape ? [x,top,128,55] : desktop ? [x,top+8,272,93] : [x,top,w-128,34];
  const progressBox = landscape ? [x,top+61,128,73] : desktop ? [x+284,top+8,318,93] : [x,top+37,w-128,44];
  const health = `<section class="plate vitals" aria-label="${t('Nhân vật','Character')}" style="${pos(healthBox)}">
    ${portrait ? '' : `<h2>${t('Nhân vật','Character')}</h2>`}${meter('HP',41,100,'#9ae9cd')}</section>`;
  const progress = `<section class="plate progress${portrait ? ' condensed' : ''}" aria-label="${t('Tiến độ màn','Stage progress')}" style="${pos(progressBox)}">
    ${!portrait ? `<h2>${t('Tiến độ màn','Stage progress')}</h2>` : ''}
    ${meter(t('Mở cửa Boss','Boss gate'),gateOpen ? 78 : 62,100,'#86b4c6',75)}
    ${meter(t('Thưởng Elite','Elite reward'),hasPending || gateOpen ? 46 : 34,100,'#d2ad76',45)}</section>`;
  const mapBox = [sourceMap[0],landscape ? top : top+2,112,130];
  const minimap = `<figure class="map" style="${pos(mapBox)}"><img src="${map}" width="112" height="112" alt="${t('Sơ đồ phần dungeon đã khám phá','Map of explored dungeon')}"/><figcaption>${t('Bản đồ','Map')}</figcaption></figure>`;
  const rewardBox = landscape ? [x,top+141,128,44] : desktop ? [x+614, top+8,173,44] : [x,top+84,w-128,44];
  const reward = hasPending ? button(`<span aria-hidden="true">◇</span>${t('Mở thưởng','Open reward')}`, `class="reward" style="${pos(rewardBox)}"`) : '';
  return header + health + progress + minimap + reward;
}

function controls() {
  const rail = x + w - (landscape ? 128 : 148);
  const boxes = desktop ? {
    main:[x+w-260,bottom-50,48,44], sub1:[x+w-205,bottom-50,44,44], sub2:[x+w-155,bottom-50,44,44],
    dash:[x+w-105,bottom-50,44,44], flask:[x+w-55,bottom-50,44,44], cancel:[x+w-419,bottom-50,151,44],
  } : landscape ? {
    main:[rail+70,bottom-56,52,52], dash:[rail+12,bottom-52,48,48],
    sub1:[rail+17,bottom-108,44,44], sub2:[rail+75,bottom-108,44,44],
    flask:[rail+77,bottom-160,44,44], cancel:[rail+5,bottom-160,65,44],
  } : {
    main:[rail+93,bottom-52,52,52], dash:[rail+22,bottom-48,48,48],
    sub1:[rail+3,bottom-98,44,44], sub2:[rail+51,bottom-98,44,44],
    flask:[rail+99,bottom-98,44,44], cancel:[rail+3,bottom-144,140,44],
  };
  const units = [
    ['main','A1','main',desktop ? 'LMB' : t('Chính','Main'),named('A1')],
    ['sub1','A5','sub',aiming ? (desktop ? 'Q' : t('Ngắm','Aim')) : desktop ? 'Q · 2.4s' : '2.4 s',named('A5')],
    ['sub2',null,'empty',desktop ? 'E' : t('Phụ 2','Sub 2'),t('Ô phụ 2 trống','Empty sub slot 2')],
    ['dash','Dash','dash',desktop ? 'Space' : t('Lướt','Dash'),t('Lướt','Dash')],
    ['flask','Flask','flask',desktop ? 'F · 52' : '52/100',t('Bình hồi phục, 52 trên 100 tích lực','Healing flask, 52 of 100 charge')],
  ];
  const mapped = units.map(([key,id,role,caption,description]) => {
    const mode = key === 'sub1' ? aiming ? 'aimed' : 'cooldown' : '';
    const [accent,rim] = styles[role];
    return button(`${id ? icon(id) : '<span aria-hidden="true">—</span>'}<small>${caption}</small>`,
      `class="combat ${role} ${mode}" aria-label="${description}" style="${pos(boxes[key])};--accent:${accent};--rim:${rim}"${id ? '' : ' aria-disabled="true"'}`);
  }).join('');
  const cancelText = desktop ? t('Hủy · RMB / Esc','Cancel · RMB / Esc') : landscape ? t('Thả để hủy','Drop to cancel') : t('Kéo vào đây để hủy','Drag here to cancel');
  const cancel = aiming ? button(cancelText,`class="cancel-hint" style="${pos(boxes.cancel)}"`) : '';
  const move = desktop ? `<p class="desktop-keys" style="${pos([x,bottom-46,340,28])}">${t('WASD di chuyển · Chuột ngắm','WASD move · Mouse aim')}</p>`
    : button('',`class="stick" aria-label="${t('Joystick di chuyển','Movement joystick')}" style="${pos([x+(landscape?22:24),bottom-99,86,86])}"`);
  return mapped + cancel + move;
}

function offers() {
  const rows = [
    ['A7',t('Khiên hấp thụ sát thương · ô phụ','Damage-absorbing shield · sub slot'),''],
    ['P7',t('+25% nhịp đánh','+25% attack rate'),t('−10% sát thương','−10% damage')],
    ['P4',t('+25% bán kính với Liềm quét','+25% radius with Cleave'),t('−15% sát thương','−15% damage')],
  ];
  return `<div class="offers">${rows.map(([id,perk,cost]) => button(`${icon(id)}<span><b>${named(id)}</b><small>${perk}</small>${cost ? `<small class="tradeoff">${cost}</small>` : ''}</span>`, `class="offer" aria-pressed="${id==='P7'}"`)).join('')}</div>`;
}

function build() {
  const rows = [
    [t('Chính · Cấp 2','Main · Lv 2'),'A1',['P9','','']],
    [t('Phụ 1 · Cấp 1','Sub 1 · Lv 1'),'A5',['P4','']],
    [t('Phụ 2 · Cấp 1','Sub 2 · Lv 1'),null,['','']],
  ];
  const slots = rows.map(([label,id,sockets],index) => `<div class="slot">
    ${button(`<b>${label}</b><small>${id ? named(id) : t('Trống','Empty')}</small>`,`class="label" aria-pressed="${index===0}"`)}
    ${sockets.map((support,i) => button(support ? icon(support,18) : id ? '+' : '—',`class="socket" aria-label="${label}, socket ${i+1}${support?', '+named(support):''}"${id?'':' aria-disabled="true"'}`)).join('')}
  </div>`).join('');
  const bag = [['P7','×2'],['P8','×1'],['P4','×1'],['A7',t('Dự bị','Reserve')]];
  const contents = bag.map(([id,count]) => button(`${icon(id,18)}<span><b>${named(id)}</b><small>${count}</small></span>`, `aria-pressed="${state==='reject' ? id==='P8' : id==='P7'}"`)).join('');
  let actions = `<p><b>${t('Nâng ô Chính · Cấp 2 → 3','Upgrade Main · Lv 2 → 3')}</b></p>
    <p class="error">${t('Thiếu 1 mảnh · Có 3, cần 4','1 shard short · Have 3, need 4')}</p>
    ${button(t('Nâng ô · 4 mảnh','Upgrade · 4 shards'),'aria-disabled="true"')}
    <div class="sheet-footer">${button(t('Gắn vào ô Chính','Socket in Main'),'class="primary"')}${button(t('Phân giải…','Salvage…'))}</div>`;
  if (state === 'reject') actions = `<p class="error">${t('Hồi chiêu không tương thích với Liềm quét.','Recovery is incompatible with Cleave.')}</p>
    ${button(t('Phân giải bản trong túi · +2 mảnh','Salvage copy in bag · +2 shards'))}`;
  if (state === 'salvage') actions = `<p><b>${t('Phân giải Tăng nhịp (×1)','Salvage Haste (×1)')}</b></p>
    <p>${t('Mất một bản trong túi. Nhận 2 mảnh kỹ năng.','Remove one copy from the bag. Gain 2 skill shards.')}</p>
    <div class="sheet-footer">${button(t('Quay lại','Back'))}${button(t('Phân giải','Salvage'),'class="primary"')}</div>`;
  return `${slots}<h2>${t('Túi','Bag')}</h2><div class="bag">${contents}</div><section class="actions">${actions}</section>`;
}

function overlay() {
  const box = [x,y,w,bottom-y];
  const draft = state === 'draft';
  const pause = state === 'pause';
  const title = pause ? t('Tạm dừng','Paused') : draft ? t('Thưởng giữa bản đồ','Mid-map reward') : t('Kỹ năng trong lượt','Run build');
  const subtitle = draft ? t('Chọn một thưởng','Choose one reward') : t('3 mảnh kỹ năng','3 skill shards');
  const tabs = `<nav class="sheet-tabs" aria-label="${t('Nội dung panel','Panel sections')}">
    ${button(t('Thưởng','Reward'),`aria-current="${draft}"`)}${button(t('Kỹ năng','Build'),`aria-current="${!draft}"`)}</nav>`;
  const locale = `<h2>${t('Ngôn ngữ','Language')}</h2><div class="sheet-footer">
    ${button('Tiếng Việt',`aria-pressed="${lang==='vi'}"`)}${button('English',`aria-pressed="${lang==='en'}"`)}</div>`;
  const footer = draft ? button(t('Nhận Tăng nhịp','Take Haste'),'class="primary"') : pause ? button(t('Tiếp tục','Resume'),'class="primary"') : '';
  return `<div class="overlay" style="${pos(box)}"><section class="sheet${pause?' pause-sheet':''}" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
    <div class="sheet-header"><div><h1 id="sheet-title">${title}</h1>${pause?'':`<p>${subtitle}</p>`}</div>${pause?'':button(t('Đóng','Close'))}</div>
    ${pause?'':tabs}<div class="panel-scroll" tabindex="0">${pause?locale:draft?offers():build()}</div>${footer}
  </section></div>`;
}

Promise.all([load(baseline),load(`${glyphRef}inventory-v1.png`)]).then(([background,board]) => {
  const miniMap = renderWorld(background);
  extractGlyphs(board);
  if (state !== 'baseline') {
    const live = document.createElement('div');
    live.innerHTML = status(miniMap) + controls();
    if (modal) live.inert = true;
    screen.append(live);
    if (modal) screen.insertAdjacentHTML('beforeend',overlay());
    if (query.has('gray')) screen.style.filter = 'grayscale(1)';
  }
  window.mockup = {width,height,play,baseline,crop,safe};
  document.documentElement.dataset.ready = 'true';
}).catch(error => {document.documentElement.dataset.error = error.message;});
