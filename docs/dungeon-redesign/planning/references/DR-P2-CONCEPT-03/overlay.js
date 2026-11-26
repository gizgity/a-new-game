// Chỉ chạy trong fixture chụp concept.
const labels = {
  vi: {
    flask: 'Bình hồi phục', low: 'Chưa đủ 40 điểm', reuse: 'Bình đang hồi',
    full: 'Máu đã đầy', ready: 'Uống được', hot: 'Đang hồi máu',
    locked: 'Cửa Boss khóa', open: 'Cửa Boss mở', pending: 'Chờ chọn thưởng',
    error: 'Lỗi tạo thưởng', choose: 'Chọn thưởng', retry: 'Thử lại',
  },
  en: {
    flask: 'Healing flask', low: 'Need 40 charge', reuse: 'Flask on cooldown',
    full: 'Health is full', ready: 'Ready to use', hot: 'Healing',
    locked: 'Boss gate locked', open: 'Boss gate open', pending: 'Reward unclaimed',
    error: 'Reward unavailable', choose: 'Choose reward', retry: 'Retry',
  },
};

export function paint(state, locale) {
  const text = labels[locale];
  const format = new Intl.NumberFormat(locale);
  const button = document.querySelector('[data-dungeon-action="flask"]');
  const face = button.querySelector('.p3-combat-face');
  const caption = face.querySelector('small');
  const health = document.querySelector('.p3-hp');
  const progress = document.querySelector('.p3-vitals progress');
  const chapter = document.querySelector('.p3-chapter');
  const gate = chapter.querySelector('small');
  const reward = document.querySelector('.p3-tools .p3-reward');
  const cooldown = Math.max(0, state.reuseReadyTick - state.tick);
  const status = state.hp === 100 ? 'full' : cooldown > 0 ? 'reuse' : state.charge < 40 ? 'low' : 'ready';
  const hot = state.hotUntil !== null && state.tick < state.hotUntil;
  const charge = format.format(Math.floor(state.charge)) + '/100';
  const description = [text.flask, charge, text[status], ...(hot ? [text.hot] : [])].join(' · ');
  button.dataset.p2FlaskPreview = status;
  button.setAttribute('aria-label', description);
  button.title = description;
  caption.dataset.p2Charge = charge;
  if (!face.querySelector('.p2-flask-key')) {
    const key = face.appendChild(document.createElement('kbd'));
    key.className = 'p2-flask-key';
    key.textContent = 'F';
    key.setAttribute('aria-hidden', 'true');
  }
  face.querySelector('.p2-reuse-arc')?.remove();
  if (cooldown > 0) {
    const arc = face.appendChild(document.createElement('i'));
    arc.className = 'p2-reuse-arc';
    arc.setAttribute('aria-hidden', 'true');
    arc.style.setProperty('--p2-reuse-left', Math.min(100, cooldown * 100 / 30) + '%');
  }
  face.querySelector('.p2-review-note')?.remove();
  if (state.rejected) {
    const note = face.appendChild(document.createElement('span'));
    note.className = 'p2-review-note';
    note.textContent = text[status];
  }
  health.querySelector('b').textContent = format.format(state.hp);
  progress.value = state.hp;
  health.querySelector('.p2-hot-marker')?.remove();
  if (hot) {
    const badge = health.appendChild(document.createElement('span'));
    badge.className = 'p2-hot-marker';
    badge.textContent = '+';
    badge.setAttribute('aria-label', text.hot);
    badge.title = text.hot;
  }

  const needsReward = state.mid === 'pending' || state.mid === 'error';
  chapter.toggleAttribute('data-p2-draft', needsReward);
  gate.textContent = needsReward
    ? format.format(state.clear) + '% · ' + text[state.mid]
    : text[state.gate] + ' · ' + format.format(state.clear) + '%';
  gate.setAttribute('aria-label', needsReward ? text.locked + ' · ' + gate.textContent : gate.textContent);
  reward.hidden = !needsReward;
  reward.textContent = text[state.mid === 'error' ? 'retry' : 'choose'];

  const mapStatus = document.querySelector('.p3-atlas > div:last-child b:last-child');
  if (mapStatus) mapStatus.textContent = gate.getAttribute('aria-label');
  for (const [index, row] of [...document.querySelectorAll('.p3-progress')].entries()) {
    const value = index === 0 ? state.clear : state.elite;
    row.querySelector('.p3-progress-track i').style.width = value + '%';
    row.querySelector('div:first-child b').textContent = format.format(value) + '%';
  }
}
