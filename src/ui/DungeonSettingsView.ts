import type { DungeonTutorialSnapshot, DungeonTutorialStepId } from '../game/dungeon/dungeonTutorial.js';
import type { DungeonLocale, DungeonSettings } from '../game/dungeon/expeditionProfile.js';
import { t, tf } from '../i18n.js';

export interface RenderDungeonSettingsOptions {
  container: HTMLElement;
  settings: DungeonSettings;
  context: 'menu' | 'pause';
  replayFeedback: boolean;
  onUpdate: (partial: Partial<DungeonSettings>) => void;
  onReplayTutorial: () => void;
  onClose: () => void;
}

export interface RenderDungeonTutorialBannerOptions {
  container: HTMLElement;
  step: DungeonTutorialStepId;
  snapshot: DungeonTutorialSnapshot;
  touch: boolean;
  onSkip: () => void;
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  parent: HTMLElement,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  parent.append(node);
  return node;
}

function makeBtn(
  parent: HTMLElement,
  label: string,
  onClick: () => void,
  className = 'p5-btn',
): HTMLButtonElement {
  const button = el('button', parent, className, label);
  button.type = 'button';
  button.addEventListener('click', onClick);
  return button;
}

function clampPct(value: number): number {
  const pct = Math.round(value * 100);
  return Math.max(0, Math.min(100, Number.isFinite(pct) ? pct : 0));
}

function stepPercent(current: number, deltaPct: number): number {
  const nextPct = Math.max(0, Math.min(100, clampPct(current) + deltaPct));
  return Math.round(nextPct) / 100;
}

/** Shared Settings UI (8 R10 controls) for Menu Modal and Pause Overlay. */
export function renderDungeonSettings(options: RenderDungeonSettingsOptions): void {
  const { container, settings, context, replayFeedback, onUpdate, onReplayTutorial, onClose } = options;

  const header = el('header', container, 'p5-header p6-settings-header');
  const titleWrap = el('div', header, 'p6-header-titles');
  const heading = el('h2', titleWrap, undefined, t('p6SettingsTitle'));
  heading.id = 'p6-settings-title';
  el('p', titleWrap, 'p5-sub', t('p6SettingsSubtitle'));

  const headerActions = el('div', header, 'p5-header-actions');
  el(
    'span',
    headerActions,
    `p5-pill ${context === 'pause' ? 'amber' : 'mint'}`,
    t(context === 'pause' ? 'p6CtxPauseBadge' : 'p6CtxMenuBadge'),
  );
  const closeX = makeBtn(headerActions, '✕', onClose, 'p5-btn');
  closeX.setAttribute('aria-label', t('p6SettingBack'));
  closeX.dataset.p6Setting = 'close-x';
  closeX.dataset.panelFocus = 'settings-close-x';

  const grid = el('div', container, 'settings-grid');

  // 1. Locale (VI / EN)
  const localeRow = el('div', grid, 'setting-row');
  const localeHead = el('div', localeRow, 'setting-head');
  el('span', localeHead, 'setting-label', `1. ${t('p6SettingLocale')}`);
  el('span', localeHead, 'setting-val', settings.locale.toUpperCase());
  const seg = el('div', localeRow, 'seg-two');
  const localeOptions: readonly [DungeonLocale, 'p3Vietnamese' | 'p3English'][] = [
    ['vi', 'p3Vietnamese'],
    ['en', 'p3English'],
  ];
  for (const [loc, labelKey] of localeOptions) {
    const locBtn = makeBtn(
      seg,
      t(labelKey),
      () => {
        if (settings.locale !== loc) onUpdate({ locale: loc });
      },
      'p5-btn',
    );
    locBtn.setAttribute('aria-pressed', String(settings.locale === loc));
    locBtn.dataset.p6SettingLocale = loc;
    locBtn.dataset.panelFocus = `setting-locale-${loc}`;
  }

  // 2. Auto-cast main skill
  const autoRow = el('div', grid, 'setting-row');
  const autoLine = el('div', autoRow, 'setting-toggle-line');
  const autoText = el('div', autoLine);
  el('div', autoText, 'setting-label', `2. ${t('p6SettingAutoMain')}`);
  el('div', autoText, 'setting-sub', t('p6SettingAutoMainSub'));
  const autoBtn = makeBtn(
    autoLine,
    t(settings.autoMain ? 'p6On' : 'p6Off'),
    () => onUpdate({ autoMain: !settings.autoMain }),
    `p5-btn setting-toggle-btn ${settings.autoMain ? '' : 'toggle-off'}`.trim(),
  );
  autoBtn.setAttribute('aria-pressed', String(settings.autoMain));
  autoBtn.dataset.p6Setting = 'autoMain';
  autoBtn.dataset.panelFocus = 'setting-autoMain';

  // 3-5. Master / Music / SFX volumes
  const volumeRows: readonly {
    num: number;
    field: 'masterVolume' | 'musicVolume' | 'sfxVolume';
    labelKey: 'p6SettingMasterVol' | 'p6SettingMusicVol' | 'p6SettingSfxVol';
  }[] = [
    { num: 3, field: 'masterVolume', labelKey: 'p6SettingMasterVol' },
    { num: 4, field: 'musicVolume', labelKey: 'p6SettingMusicVol' },
    { num: 5, field: 'sfxVolume', labelKey: 'p6SettingSfxVol' },
  ];

  for (const item of volumeRows) {
    const pct = clampPct(settings[item.field]);
    const row = el('div', grid, `setting-row${settings.muted ? ' is-dimmed' : ''}`);
    const head = el('div', row, 'setting-head');
    el('span', head, 'setting-label', `${item.num}. ${t(item.labelKey)}`);
    const valEl = el('span', head, 'setting-val', `${pct}%`);
    valEl.dataset.p6SettingVal = item.field;

    const sliderRow = el('div', row, 'slider-row');
    const minusBtn = makeBtn(
      sliderRow,
      '−',
      () => onUpdate({ [item.field]: stepPercent(settings[item.field], -5) }),
      'p5-btn',
    );
    minusBtn.setAttribute('aria-label', `${t(item.labelKey)} −`);
    minusBtn.dataset.p6Vol = item.field;
    minusBtn.dataset.delta = '-5';
    minusBtn.dataset.panelFocus = `setting-${item.field}-minus`;

    const range = el('input', sliderRow, 'slider-input');
    range.type = 'range';
    range.min = '0';
    range.max = '100';
    range.step = '5';
    range.value = String(pct);
    range.setAttribute('aria-label', t(item.labelKey));
    range.dataset.p6Range = item.field;
    const onRange = () => {
      const nextPct = Math.max(0, Math.min(100, Number(range.value)));
      if (!Number.isFinite(nextPct)) return;
      onUpdate({ [item.field]: Math.round(nextPct) / 100 });
    };
    range.addEventListener('input', onRange);
    range.addEventListener('change', onRange);

    const plusBtn = makeBtn(
      sliderRow,
      '+',
      () => onUpdate({ [item.field]: stepPercent(settings[item.field], 5) }),
      'p5-btn',
    );
    plusBtn.setAttribute('aria-label', `${t(item.labelKey)} +`);
    plusBtn.dataset.p6Vol = item.field;
    plusBtn.dataset.delta = '5';
    plusBtn.dataset.panelFocus = `setting-${item.field}-plus`;
  }

  // 6. Mute all audio
  const muteRow = el('div', grid, 'setting-row');
  const muteLine = el('div', muteRow, 'setting-toggle-line');
  const muteText = el('div', muteLine);
  el('div', muteText, 'setting-label', `6. ${t('p6SettingMuted')}`);
  el('div', muteText, 'setting-sub', t('p6SettingMutedSub'));
  const muteBtn = makeBtn(
    muteLine,
    t(settings.muted ? 'p6On' : 'p6Off'),
    () => onUpdate({ muted: !settings.muted }),
    `p5-btn setting-toggle-btn ${settings.muted ? '' : 'toggle-off'}`.trim(),
  );
  muteBtn.setAttribute('aria-pressed', String(settings.muted));
  muteBtn.dataset.p6Setting = 'muted';
  muteBtn.dataset.panelFocus = 'setting-muted';

  // 7. Reduce camera shake
  const shakeRow = el('div', grid, 'setting-row');
  const shakeLine = el('div', shakeRow, 'setting-toggle-line');
  const shakeText = el('div', shakeLine);
  el('div', shakeText, 'setting-label', `7. ${t('p6SettingReduceShake')}`);
  el('div', shakeText, 'setting-sub', t('p6SettingReduceShakeSub'));
  const shakeBtn = makeBtn(
    shakeLine,
    t(settings.reduceCameraShake ? 'p6On' : 'p6Off'),
    () => onUpdate({ reduceCameraShake: !settings.reduceCameraShake }),
    `p5-btn setting-toggle-btn ${settings.reduceCameraShake ? '' : 'toggle-off'}`.trim(),
  );
  shakeBtn.setAttribute('aria-pressed', String(settings.reduceCameraShake));
  shakeBtn.dataset.p6Setting = 'reduceCameraShake';
  shakeBtn.dataset.panelFocus = 'setting-reduceCameraShake';

  // 8. Replay tutorial
  const replayRow = el('div', grid, 'setting-row');
  const replayLine = el('div', replayRow, 'setting-toggle-line');
  const replayText = el('div', replayLine);
  el('div', replayText, 'setting-label', `8. ${t('p6SettingReplayTutorial')}`);
  el('div', replayText, 'setting-sub', t('p6SettingReplayTutorialSub'));
  const replayBtn = makeBtn(replayLine, t('p6SettingReplayTutorial'), onReplayTutorial, 'p5-btn');
  replayBtn.dataset.p6Setting = 'replayTutorial';
  replayBtn.dataset.panelFocus = 'setting-replayTutorial';
  if (replayFeedback) {
    const fb = el('div', replayRow, 'replay-feedback', t('p6SettingTutorialResetDone'));
    fb.setAttribute('role', 'status');
    fb.dataset.p6SettingFeedback = 'tutorial-reset';
  }

  const footer = el('footer', container, 'settings-footer');
  const backBtn = makeBtn(footer, t('p6SettingBack'), onClose, 'p5-btn primary');
  backBtn.dataset.p6Setting = 'back';
  backBtn.dataset.panelFocus = 'settings-back';
}

/** Shared Tutorial 3-group Hint Banner (DR-P6-UI-T01 rev1). */
export function renderDungeonTutorialBanner(options: RenderDungeonTutorialBannerOptions): void {
  const { container, step, snapshot, touch, onSkip } = options;
  const stepNum = step === 'move_dash' ? 1 : step === 'skills' ? 2 : 3;

  const banner = el('aside', container, 'tut-banner');
  banner.setAttribute('role', 'region');
  banner.setAttribute('aria-label', tf('p6TutStepLabel', { step: stepNum }));
  banner.dataset.p6TutStep = step;

  const topRow = el('div', banner, 'tut-top-row');
  const metaLeft = el('div', topRow, 'tut-meta-left');
  el('span', metaLeft, 'tut-step-pill', tf('p6TutStepLabel', { step: stepNum }));

  const progress = el('div', metaLeft, 'tut-progress');
  progress.setAttribute('aria-hidden', 'true');
  for (let i = 1; i <= 3; i++) {
    const cls = i < stepNum ? 'done' : i === stepNum ? 'active' : '';
    el('span', progress, `tut-pip ${cls}`.trim());
  }

  const skipBtn = makeBtn(topRow, t('p6TutSkip'), onSkip, 'p5-btn ghost tut-skip-btn');
  skipBtn.dataset.p6TutSkip = '';
  skipBtn.dataset.inputBlock = '';

  if (step === 'move_dash') {
    el('h2', banner, 'tut-title', t('p6TutGroup1Title'));
    el('p', banner, 'tut-body', t(touch ? 'p6TutGroup1Touch' : 'p6TutGroup1Desktop'));
    const chips = el('div', banner, 'tut-check-row');
    const curMove = Math.min(snapshot.moveTargetPx, Math.floor(snapshot.movedPx));
    const curDash = Math.min(snapshot.dashTarget, snapshot.dashCount);
    el(
      'span',
      chips,
      `tut-chip${curMove >= snapshot.moveTargetPx ? ' done' : ''}`,
      tf('p6TutCheckMove', { cur: curMove, target: snapshot.moveTargetPx }),
    );
    el(
      'span',
      chips,
      `tut-chip${curDash >= snapshot.dashTarget ? ' done' : ''}`,
      tf('p6TutCheckDash', { cur: curDash, target: snapshot.dashTarget }),
    );
  } else if (step === 'skills') {
    el('h2', banner, 'tut-title', t('p6TutGroup2Title'));
    el('p', banner, 'tut-body', t(touch ? 'p6TutGroup2Touch' : 'p6TutGroup2Desktop'));
    const chips = el('div', banner, 'tut-check-row');
    el('span', chips, 'tut-chip done', '✓ 1/3');
    el('span', chips, 'tut-chip', t('p6TutCheckSkills'));
  } else {
    el('h2', banner, 'tut-title', t('p6TutGroup3Title'));
    el('p', banner, 'tut-body', t('p6TutGroup3Body'));
    const chips = el('div', banner, 'tut-check-row');
    if (snapshot.group1Done) el('span', chips, 'tut-chip done', '✓ 1/3');
    if (snapshot.group2Done) el('span', chips, 'tut-chip done', '✓ 2/3');
    el('span', chips, 'tut-chip', t('p6TutCheckGroup3'));
  }
}
