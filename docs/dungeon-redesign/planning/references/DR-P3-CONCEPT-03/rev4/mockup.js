(() => {
// Các state của bản ghép dùng snapshot minh họa, nhập độc lập với fixture P1.
const query = new URLSearchParams(location.search);
const lang = query.get('lang') === 'en' ? 'en' : 'vi';
document.documentElement.lang = lang;
const t = (vi, en) => lang === 'vi' ? vi : en;
const touch = matchMedia('(pointer: coarse)').matches;
const view = query.get('view') ?? (innerWidth >= 1100 && !touch ? 'D1440' : innerWidth > innerHeight ? 'L844' : innerWidth <= 340 ? 'M320' : 'M390');
const state = query.get('state') ?? 'combat';
const context = query.get('from') ?? state;
const corner = query.get('corner');
const views = {
  M320: [320, 720, [0, 0, 0, 0]], M390: [390, 844, [0, 0, 0, 0]],
  L844: [844, 390, [0, 0, 0, 0]], L844safe: [844, 390, [0, 24, 10, 24]],
  D1440: [1440, 1000, [0, 0, 0, 0]],
};
const isLive = Boolean(window.mountHudWorld) && state !== 'baseline';
const fitted = isLive && !query.has('view');
function screenInsets() {
  const probe = document.createElement('div');
  probe.className = 'viewport-insets';
  document.body.append(probe);
  const styles = getComputedStyle(probe);
  const insets = ['Top','Right','Bottom','Left'].map(edge=>Math.round(parseFloat(styles['padding'+edge])));
  probe.remove();
  return insets;
}
const [width, height, safe] = fitted ? [innerWidth,innerHeight,screenInsets()] : views[view];
const [it, ir, ib, il] = safe;
const desktop = view.startsWith('D');
const landscape = view.startsWith('L');
const portrait = !desktop && !landscape;
const margin = desktop ? 24 : 8;
const x = il + margin;

const w = width - x - ir - margin;

const bottom = height - ib - 8;
const pov = landscape ? 'L844' : view;
const scene = corner ?? query.get('scene') ?? 'normal';
const baseline = '../rev3/scene/' + pov + '-' + scene + '.png';

const crop = [0,0];
const play = landscape ? [164,66,width-328,height-78] : desktop ? [14,96,width-28,height-165] : [4,124,width-8,height-284];
const screen = document.querySelector('#screen');
screen.style.width = `${width}px`;
screen.style.height = `${height}px`;
screen.className = desktop ? 'desktop' : landscape ? 'landscape' : 'portrait';
if (!query.has('view')) screen.style.zoom = Math.min(innerWidth/width,innerHeight/height,1);
if (fitted) {
  let resize;
  window.addEventListener('resize', () => {
    clearTimeout(resize);
    if (innerWidth !== width || innerHeight !== height) resize = setTimeout(()=>location.reload(),150);
  });
}
const glyphs = window.hudGlyphs;
const names = {
  A1: ['Liềm quét','Cleave'], A5: ['Chấn nổ','Blast'], A7: ['Giáp hộ thân','Ward'],
  P4: ['Mở rộng','Expand'], P7: ['Tăng nhịp','Haste'], P8: ['Hồi chiêu','Recovery'], P9: ['Cường hóa','Empower'],
};
const named = id => t(...names[id]);
const pos = ([left, top, w, h]) => `left:${left}px;top:${top}px;width:${w}px;height:${h}px`;
const button = (body, attr = '') => `<button type="button" ${attr}>${body}</button>`;
const icon = (id, size = 24) => `<img src="${glyphs[id]}" width="${size}" height="${size}" alt="">`;
const aiming = state === 'aim';
const hasPending = !['combat','manual','gate','low'].includes(context);
const gateOpen = context === 'gate';
const hp = context === 'low' ? 18 : 41;
const autoOn = query.has('auto') ? query.get('auto') === '1' : context !== 'manual';
const modal = ['draft','build','salvage','reject','pause','map'].includes(state);

function load(path) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(path));
    image.src = path;
  });
}

function renderWorld(background) {
  if (!isLive) {
    background.className = 'world';
    background.alt = '';
    screen.append(background);
  }
  return '../rev3/scene/map.png';
}
function meter(label, current, max, color, threshold = null) {
  const tick = threshold === null ? '' : `<i class="meter-mark" style="left:${threshold}%"></i>`;
  return `<div class="reading"><span>${label}</span><b>${current}${max === 100 && threshold !== null ? '%' : ' / ' + max}</b></div>
    <div class="meter" role="meter" aria-label="${label}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${current}" style="--tone:${color}">
    <i class="meter-fill" style="width:${100*current/max}%"></i>${tick}</div>`;
}

function status() {
  const right = x + w;
  const hpWidth = portrait ? Math.min(215,w-144) : desktop ? 284 : 208;
  const hpBox = [x,it+9,hpWidth,51];
  const hero = '<i class="portrait-seal" aria-hidden="true"></i>';
  const health = `<section class="plate vitals${hp<25?' low':''}" aria-label="${t('Sinh lực','Health')}" style="${pos(hpBox)}">${hero}<div class="blood">
    <div class="hp-value"><span aria-hidden="true">♥</span><b>${hp}</b><em>/ 100</em></div>
    <div class="life" role="meter" aria-label="HP" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${hp}"><i style="width:${hp}%"></i></div></div></section>`;
  const stageBox = portrait || (landscape && width<768) ? [x+5,it+65,Math.max(140,w-129),51] : [x+(desktop?314:225),it+8,desktop?282:210,48];
  const gate = gateOpen ? t('Cửa Boss đã mở','Boss gate open') : t('Cửa Boss khóa','Boss gate locked');
  const stage = `<section class="chapter" style="${pos(stageBox)}"><strong>${t('Độ sâu','Depth')} <b>01</b><em>/ 09</em></strong>
    <small>${gate} <i>·</i> ${gateOpen?78:62}%</small></section>`;
  const navBox = [right-140,it+10,140,46];
  const mapIcon='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15"/></svg>';
  const menu = `<nav class="tools" style="${pos(navBox)}">
    ${button(mapIcon,`data-open="map" aria-label="${t('Bản đồ','Map')}"`)}
    ${button(`${icon('Auto',18)}<small>${autoOn?'Auto':t('Tắt','Off')}</small>`,`class="auto" data-auto aria-pressed="${autoOn}" aria-label="${t('Tự đánh chính','Auto-main')}"`)}
    ${button('<i class="pause-mark"></i>',`data-open="pause" aria-label="${t('Tạm dừng','Pause')}"`)}</nav>`;
  const rewardBox = portrait ? [right-117,it+63,117,44] : [right-276,it+11,126,44];
  const reward = hasPending ? button(`<i>✦</i>${t('Mở thưởng','Open reward')}<i>›</i>`,`data-open="draft" class="reward" style="${pos(rewardBox)}"`) : '';
  return health + stage + menu + reward;
}


function controls() {
  const right = x+w;
  const offsets = desktop ? {
    main:[-320,-53,52], dash:[-252,-52,50], sub1:[-180,-50,48], sub2:[-115,-50,48], flask:[-51,-50,48], cancel:[-467,-50,138,44]
  } : {
    main:[-66,-116,64], dash:[-110,-50,48], sub1:[-111,-168,48], sub2:[-151,-109,46], flask:[-49,-221,46], cancel:[-125,-224,68,44]
  };
  const box = key => {const [dx,dy,width,height=width]=offsets[key]; return pos([right+dx,bottom+dy,width,height]);};
  const units = [
    ['main','A1','main',desktop?'LMB':t('Chính','Main'),named('A1')],
    ['dash','Dash','dash',desktop?'Space':t('Lướt','Dash'),t('Lướt','Dash')],
    ['sub1','A5',aiming?'aimed':'cooldown',aiming?(desktop?'Q':t('Ngắm','Aim')):(desktop?'Q · 2.4s':'2.4 s'),named('A5')],
    ['sub2',null,'empty',desktop?'E':t('Phụ 2','Sub 2'),t('Phụ 2 trống','Empty sub 2')],
    ['flask','Flask','flask',desktop?'F · 52':'52/100',t('Bình hồi phục','Healing flask')]
  ];
  const buttons = units.map(([key,id,role,label,description]) => {
    const ring = key === 'main' && !desktop ? `<i class="auto-ring" aria-hidden="true"${autoOn?'':' hidden'}></i>` : '';
    return button(`${ring}${id?icon(id):'<b>–</b>'}<small>${label}</small>`,
      `class="combat ${role}" data-combat="${key}" aria-label="${description}" style="${box(key)}"${id?'':' aria-disabled="true"'}`);
  }).join('');
  const cancel = aiming ? button(desktop?t('Hủy · RMB / Esc','Cancel · RMB / Esc'):t('Hủy','Cancel'),`class="cancel-hint" style="${box('cancel')}"`) : '';
  const move = desktop ? `<p class="desktop-keys" style="${pos([x+260,bottom-44,320,34])}"><kbd>W A S D</kbd> ${t('Di chuyển','Move')}　·　${t('Chuột ngắm','Mouse aim')}</p>`
    : button('<i></i>',`class="stick" aria-label="${t('Di chuyển','Move')}" style="${pos([x+(landscape?20:12),bottom-(landscape?127:120),78,78])}"`);
  return buttons + cancel + move;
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

function overlay(map) {
  const box = [0,0,width,height];
  const draft = state === 'draft';
  const pause = state === 'pause';
  const atlas = state === 'map';
  const title = atlas ? t('Bản đồ','Map') : pause ? t('Tạm dừng','Paused') : draft ? t('Thưởng giữa bản đồ','Mid-map reward') : t('Kỹ năng trong lượt','Run build');
  const subtitle = draft ? t('Chọn một thưởng','Choose one reward') : t('3 mảnh kỹ năng','3 skill shards');
  const tabs = `<nav class="sheet-tabs" aria-label="${t('Nội dung panel','Panel sections')}">
    ${button(t('Thưởng','Reward'),`data-open="draft" aria-current="${draft}"`)}${button(t('Kỹ năng','Build'),`data-open="build" aria-current="${!draft}"`)}</nav>`;
  const locale = `<h2>${t('Ngôn ngữ','Language')}</h2><div class="sheet-footer">
    ${button('Tiếng Việt',`data-lang="vi" aria-pressed="${lang==='vi'}"`)}${button('English',`data-lang="en" aria-pressed="${lang==='en'}"`)}</div>`;
  const footer = draft ? button(t('Nhận Tăng nhịp','Take Haste'),'class="primary"') : pause ? button(t('Tiếp tục','Resume'),'class="primary" data-open="ready"') : '';
  const mapBody = `<figure class="atlas"><img src="${map}" width="112" height="112" alt="${t('Phần đã khám phá','Explored area')}"><figcaption>${t('Độ sâu 1 / 9','Depth 1 / 9')}<br>${(gateOpen?t('Cửa Boss đã mở','Boss gate open'):t('Cửa Boss đang khóa','Boss gate locked'))}</figcaption></figure><div class="atlas-readings">${meter(t('Cửa Boss','Boss gate'),gateOpen?78:62,100,'#e3b77a',75)}${meter(t('Thưởng Elite','Elite reward'),hasPending||gateOpen?46:34,100,'#c49ab5',45)}</div>`;
  return `<div class="overlay" style="${pos(box)};padding:${it}px ${ir}px ${ib}px ${il}px"><section class="sheet${pause?' pause-sheet':''}" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
    <div class="sheet-header"><div><h1 id="sheet-title">${title}</h1>${pause||atlas?'':`<p>${subtitle}</p>`}</div>${pause?'':button('×',`data-open="ready" aria-label="${t('Đóng','Close')}"`)}</div>
    ${pause||atlas?'':tabs}<div class="panel-scroll" tabindex="0">${atlas?mapBody:pause?locale:draft?offers():build()}</div>${footer}
  </section></div>`;
}

Promise.all([load(baseline),load('../rev3/art/descent.png'),load('../rev3/art/seal.png')]).then(([background]) => {
  const miniMap = renderWorld(background);
  const playtest = isLive ? window.mountHudWorld(screen) : null;
  if (state !== 'baseline') {
    const live = document.createElement('div');
    const pad = !playtest && !desktop ? '<div class="move-area"></div>' : '';
    live.innerHTML = pad + status() + controls();
    if (modal) live.inert = true;
    screen.append(live);
    if (!desktop && !modal) window.bindFloatingStick(screen,playtest?.pad ?? live.querySelector('.move-area'),live.querySelector('.stick'));
    if (modal && playtest) playtest.stopWhenReady();
    if (modal) screen.insertAdjacentHTML('beforeend',overlay(miniMap));
    let auto = autoOn;
    screen.addEventListener('click',event => {
      const target = event.target.closest('[data-open],[data-lang],[data-auto]');
      if (!target) return;
      if (target.hasAttribute('data-auto')) {
        auto = !auto;
        query.set('auto',auto?'1':'0');
        target.setAttribute('aria-pressed',String(auto));
        target.querySelector('small').textContent = auto?'Auto':t('Tắt','Off');
        const ring = live.querySelector('.auto-ring');
        if (ring) ring.hidden = !auto;
        return;
      }
      else if (target.dataset.lang) query.set('lang',target.dataset.lang);
      else if (target.dataset.open==='ready') { query.set('state',query.get('from')??'ready'); query.delete('from'); }
      else { if (!modal) query.set('from',state); query.set('state',target.dataset.open); }
      location.search = query.toString();
    });
    if (query.has('gray')) screen.style.filter = 'grayscale(1)';
  }
  window.mockup = {width,height,play,baseline,crop,safe};
  document.documentElement.dataset.ready = 'true';
}).catch(error => {document.documentElement.dataset.error = error.message;});
})();

