// Bản ghép thiết kế. Mỗi frame nhận dữ liệu minh họa độc lập.
const query = new URLSearchParams(location.search);
const locale = query.get('lang') === 'en' ? 'en' : 'vi';
document.documentElement.lang = locale;
const label = (vi, en) => locale === 'vi' ? vi : en;
const state = query.get('state') ?? 'pending';
const viewport = query.get('view') ?? 'M320';
const corner = query.get('corner');
const glyphPath = '../DR-P3-CONCEPT-02/inventory-v1.png';
const hudPath = '../../../../../public/assets/ui/';
const reviewPath = '../../../evidence/DR-P1-REV2-REVIEW/';
const views = {
  M320: [320, 720, [0, 0, 0, 0]], M390: [390, 844, [0, 0, 0, 0]],
  L844: [844, 390, [0, 0, 0, 0]], D1440: [1440, 1000, [0, 0, 0, 0]],
  L844safe: [844, 390, [0, 24, 10, 24]],
};
const [width, height, [topInset, rightInset, bottomInset, leftInset]] = views[viewport];
const desktop = viewport.startsWith('D');
const landscape = viewport.startsWith('L');
const margin = desktop ? 24 : 8;
const x = leftInset + margin;
const top = topInset + 60;
const w = width - x - rightInset - margin;
const bottom = height - bottomInset - 8;
const play = landscape ? [x + 136, top, w - 272, bottom - top]
  : [x, top + 136, w, bottom - (desktop ? 56 : 144) - 8 - top - 136];
const baseline = corner ? (viewport === 'M320' ? `baseline/M320-${corner}.png` : `${reviewPath}${viewport}-${corner}.png`)
  : viewport === 'L844safe' ? `${reviewPath}L844-safe-pending-en.png`
  : `../DR-P3-CONCEPT-02/${viewport}-compare-v1.png`;
const crop = corner || viewport === 'L844safe' ? [0, 0] : [16, 84];
const scene = document.querySelector('#scene');
scene.className = desktop ? 'desktop' : landscape ? 'landscape' : 'portrait';
Object.assign(scene.style, { width: `${width}px`, height: `${height}px` });
scene.style.setProperty('--frame', `url('${hudPath}hud-frame.svg')`);
scene.style.setProperty('--inset', `url('${hudPath}hud-inset.svg')`);
const place = ([left, y, boxWidth, boxHeight]) => `left:${left}px;top:${y}px;width:${boxWidth}px;height:${boxHeight}px`;
const canvas = document.createElement('canvas');
canvas.width = width;
canvas.height = height;
scene.append(canvas);

const page = awaitImage(baseline);
const board = awaitImage(glyphPath);
const glyphs = {};
const colors = { active: [149, 243, 205], support: [184, 213, 216], Dash: [202, 177, 250], Flask: [242, 197, 139], Auto: [116, 232, 252] };
const names = {
  A1: ['Liềm quét', 'Cleave'], A5: ['Chấn nổ', 'Blast'], A7: ['Giáp hộ thân', 'Ward'],
  P4: ['Mở rộng', 'Expand'], P7: ['Tăng nhịp', 'Haste'], P8: ['Hồi chiêu', 'Recovery'], P9: ['Cường hóa', 'Empower'],
};
const nameOf = id => label(...names[id]);
const image = (id, size = 24) => `<img src="${glyphs[id]}" width="${size}" height="${size}" alt="">`;
const button = (body, attributes = '') => `<button type="button" ${attributes}>${body}</button>`;

function awaitImage(path) {
  return new Promise((resolve, reject) => {
    const source = new Image();
    source.onload = () => resolve(source);
    source.onerror = () => reject(new Error(path));
    source.src = path;
  });
}

function prepareGlyphs(source) {
  const ids = [['A1', 'A2', 'Dash'], ['A3', 'A4', 'A5', 'A6', 'A7', 'A8'],
    ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9'], ['Flask', 'Auto']];
  const left = [33, 33, 33, 33];
  const upper = [107, 212, 317, 422];
  const tile = document.createElement('canvas');
  tile.width = tile.height = 24;
  const pen = tile.getContext('2d', { willReadFrequently: true });
  ids.forEach((row, index) => row.forEach((id, col) => {
    pen.drawImage(source, left[index] + 100 * col, upper[index], 24, 24, 0, 0, 24, 24);
    const pixels = pen.getImageData(0, 0, 24, 24);
    const rgb = colors[id] ?? colors[id.startsWith('A') ? 'active' : 'support'];
    for (let i = 0; i < pixels.data.length; i += 4) {
      const background = 27;
      const coverage = (pixels.data[i + 1] - background) / (rgb[1] - background);
      pixels.data.set([...rgb, Math.max(0, Math.min(1, coverage)) * 255], i);
    }
    pen.putImageData(pixels, 0, 0);
    glyphs[id] = tile.toDataURL();
  }));
}

function createControls() {
  const touchBounds = landscape ? [x + w - 128, top + 120, 128, bottom - top - 120]
    : [x + (w + 8) / 2, bottom - 144, (w - 8) / 2, 144];
  const desktopBounds = [x + w - 290, bottom - 50, 290, 50];
  const controls = [
    ['A1', 'ready', desktop ? 'LMB' : label('Chính', 'Main'), nameOf('A1')],
    ['A5', state === 'aim' ? 'ready' : 'cooldown', state === 'aim' ? (desktop ? 'Q' : label('Phụ 1', 'Sub 1')) : '2.4 s', nameOf('A5')],
    ['empty', 'empty-slot', desktop ? 'E' : label('Phụ 2', 'Sub 2'), label('Ô phụ 2 trống', 'Empty sub slot 2')],
    ['Dash', 'ready', desktop ? 'Space' : label('Lướt', 'Dash'), label('Lướt', 'Dash')],
    ['Flask', 'ready', desktop ? 'F · 1' : '×1', label('Bình hồi phục, còn 1 lượt dùng', 'Healing flask, 1 use left')],
    ['Auto', 'ready', label('Bật', 'On'), label('Tự đánh chính, đang bật', 'Auto-main on')],
  ];
  const row = controls.map(([id, mode, caption, accessible]) => {
    const glyph = id === 'empty' ? '<span class="empty" aria-hidden="true">—</span>' : image(id);
    const ring = mode === 'cooldown' ? '<span class="ring"></span>' : '';
    const disabled = id === 'empty' ? ' aria-disabled="true"' : '';
    return button(`${ring}${glyph}<small>${caption}</small>`, `class="control ${mode}" aria-label="${accessible}"${disabled}`);
  }).join('');
  const cancel = state === 'aim' ? button(desktop ? label('Hủy · RMB / Esc', 'Cancel · RMB / Esc')
    : label('Kéo vào đây để hủy', 'Drag here to cancel'), 'class="cancel"') : '';
  return `<div class="controls" style="${place(desktop ? desktopBounds : touchBounds)}">${row}${cancel}</div>`;
}

function pendingButton() {
  const r = landscape ? [x + 4, top + 94, 120, 44] : [x + 18, top + 65, Math.min(w - 152, 168), 44];
  const shade = landscape ? '' : `<div class="status-shade" style="${place([x + 14, top + 34, r[2] + 8, 84])}">Seed 808</div>`;
  return shade + button(label('Thưởng sẵn sàng', 'Reward ready'), `class="pending primary" style="${place(r)}"`);
}

function offers() {
  const choices = [
    ['A7', label('Khiên hấp thụ sát thương · ô phụ', 'Damage-absorbing shield · sub slot'), ''],
    ['P7', label('+25% nhịp đánh', '+25% attack rate'), label('−10% sát thương', '−10% damage')],
    ['P4', label('+25% bán kính với Liềm quét', '+25% radius with Cleave'), label('−15% sát thương', '−15% damage')],
  ];
  return `<div class="offers">${choices.map(([id, gain, cost]) => button(
    `${image(id)}<span><b>${nameOf(id)}</b><span>${gain}</span>${cost ? `<span class="cost">${cost}</span>` : ''}</span>`,
    `class="offer" aria-pressed="${id === 'P7'}"`
  )).join('')}</div>`;
}

function slots() {
  const rows = [
    [label('Chính · Cấp 2', 'Main · Lv 2'), 'A1', ['P9', '', '']],
    [label('Phụ 1 · Cấp 1', 'Sub 1 · Lv 1'), 'A5', ['P4', '']],
    [label('Phụ 2 · Cấp 1', 'Sub 2 · Lv 1'), '', ['', '']],
  ];
  return `<section class="slots" aria-label="${label('Ô kỹ năng', 'Skill slots')}">${rows.map(([slot, id, sockets], index) => {
    const heading = `<span><b>${slot}</b>${id ? nameOf(id) : label('Trống', 'Empty')}</span>`;
    const pick = button(`<span class="row">${id ? image(id, 18) : ''}${heading}</span>`, `aria-pressed="${index === 0}"`);
    const cells = sockets.map((support, i) => button(support ? image(support, 18) : `<span>${id ? '+' : '—'}</span>`,
      `class="socket" aria-label="${slot}, ${label('socket', 'socket')} ${i + 1}${support ? ', ' + nameOf(support) : ''}" ${id ? '' : 'aria-disabled="true"'}`)).join('');
    return `<div class="slot">${pick}${cells}</div>`;
  }).join('')}</section>`;
}

function inventory() {
  const entries = [['P7', '×2'], ['P8', '×1'], ['P4', '×1'], ['A7', label('Dự bị', 'Reserve')]];
  return `<div class="inventory">${entries.map(([id, count]) => button(
    `${image(id, 18)}<span><b>${nameOf(id)}</b><small>${count}</small></span>`,
    `class="entry" aria-pressed="${state === 'reject' ? id === 'P8' : id === 'P7'}"`
  )).join('')}</div>`;
}

function buildDetails() {
  if (state === 'reject') return `<section class="details">
    <p><b>${nameOf('P8')} · ${nameOf('A1')}</b></p>
    <p class="error" role="status">${label('Không tương thích. Hồi chiêu chỉ gắn được vào kỹ năng phụ phù hợp.', 'Incompatible. Recovery only fits compatible sub skills.')}</p>
    ${button(label('Phân giải bản trong túi · +2 mảnh', 'Salvage copy in bag · +2 shards'))}
  </section>`;
  if (state === 'salvage') return `<section class="details">
    <p><b>${label('Phân giải', 'Salvage')} · ${nameOf('P7')} (×1)</b></p>
    <p>${label('Mất một bản trong túi. Nhận 2 mảnh kỹ năng.', 'Remove one copy from the bag. Gain 2 skill shards.')}</p>
    <div class="footer">${button(label('Quay lại', 'Back'))}${button(label('Phân giải', 'Salvage'), 'class="primary"')}</div>
  </section>`;
  return `<section class="details">
    <p><b>${label('Nâng ô Chính · Cấp 2 → 3', 'Upgrade Main slot · Lv 2 → 3')}</b></p>
    <p class="error" role="status">${label('Thiếu 1 mảnh · Có 3, cần 4', '1 shard short · Have 3, need 4')}</p>
    ${button(label('Nâng ô · 4 mảnh', 'Upgrade slot · 4 shards'), 'aria-disabled="true"')}
    <p class="muted">${nameOf('P7')} · ${label('+25% nhịp đánh, −10% sát thương', '+25% attack rate, −10% damage')}</p>
    <div class="footer">${button(label('Gắn vào ô Chính', 'Socket in Main'), 'class="primary"')}${button(label('Phân giải…', 'Salvage…'))}</div>
  </section>`;
}

function panel() {
  const tabs = `<nav class="tabs" aria-label="${label('Nội dung panel', 'Panel sections')}">
    ${button(label('Thưởng', 'Reward'), `aria-pressed="${state === 'draft'}"`)}
    ${button(label('Kỹ năng', 'Build'), `aria-pressed="${state !== 'draft'}"`)}
  </nav>`;
  const isDraft = state === 'draft';
  const title = isDraft ? label('Thưởng giữa bản đồ', 'Mid-map reward') : label('Kỹ năng trong lượt', 'Run build');
  const description = isDraft ? label('Chọn một thưởng · Đang tạm dừng', 'Choose one reward · Paused')
    : label('3 mảnh kỹ năng · Đang tạm dừng', '3 skill shards · Paused');
  const content = isDraft ? offers() : `${slots()}<h2>${label('Túi', 'Bag')}</h2>${inventory()}${buildDetails()}`;
  return `<div class="modal" style="${place([x, topInset + 8, w, bottom - topInset - 8])}">
    <section class="panel" role="dialog" aria-modal="true" aria-labelledby="panel-title">
      <header class="panel-header"><div><h1 id="panel-title">${title}</h1><p>${description}</p></div>${button(label('Đóng', 'Close'))}</header>
      ${tabs}
      <div class="scroll" tabindex="0">${content}</div>
      ${isDraft ? `<div class="footer">${button(label('Nhận Tăng nhịp', 'Take Haste'), 'class="primary"')}</div>` : ''}
    </section>
  </div>`;
}

Promise.all([page, board]).then(([background, glyphBoard]) => {
  canvas.getContext('2d').drawImage(background, ...crop, width, height, 0, 0, width, height);
  prepareGlyphs(glyphBoard);
  if (state !== 'baseline') {
    const isModal = !['pending', 'aim'].includes(state);
    const level = document.createElement('div');
    const move = landscape ? `<div class="move-lane" style="${place([x, top + 88, 128, bottom - top - 88])}">
      <div class="move-pad"><span>${label('Di chuyển', 'Move')}</span></div></div>` : desktop
      ? `<div class="keyboard-lane" style="${place([x, bottom - 56, w, 56])}">${label('WASD di chuyển · Chuột ngắm', 'WASD move · Mouse aim')}</div>`
      : '';
    level.innerHTML = `${move}${pendingButton()}${createControls()}`;
    if (isModal) level.inert = true;
    scene.append(level);
    if (isModal) scene.insertAdjacentHTML('beforeend', panel());
    if (query.has('gray')) scene.style.filter = 'grayscale(1)';
  }
  window.mockup = { width, height, play, baseline, crop, safe: [topInset, rightInset, bottomInset, leftInset] };
  document.documentElement.dataset.ready = 'true';
}).catch(error => { document.documentElement.dataset.error = error.message; });
