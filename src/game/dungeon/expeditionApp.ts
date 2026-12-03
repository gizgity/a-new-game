import { getLocale, setLocale, t, type Locale, type TranslationKey } from '../../i18n';
import { AdaptiveMusic } from '../AdaptiveMusic';
import { FIXED_STEP } from '../movement';
import { DUNGEON_CLEAR, DUNGEON_FLASK } from '../config/dungeonEncounters';
import { DUNGEON_REWARDS } from '../config/dungeonResolution';
import { createDungeonRendererAdapter, resolveRendererKind } from '../../render/createAdapter';
import type { DungeonRendererAdapter } from '../../render/types';
import { checkBossEntry } from './bossEntry';
import type { BossProfileId } from './bossProfile';
import { WorldCamera, type Rect } from './camera';
import { computeEffectiveMusicGain, DungeonMusicTracker, type DungeonMusicSnapshot } from './dungeonMusic';
import { DungeonTutorialTracker } from './dungeonTutorial';
import {
  defaultDungeonSettings,
  defaultStorageAccess,
  isTutorialDismissed,
  type DungeonSettings,
  type ExpeditionEntrySnapshot,
} from './expeditionProfile';
import { ExpeditionController, type NodeOutcomeEnvelope } from './expeditionRun';
import { collectPathModifiers } from './expeditionTree';
import { generateDungeonProps } from './envProps';
import { clamp, type Point } from './geometry';
import { DungeonP2Audio } from './p2Audio';
import type { MapIdentity } from './roster';
import { WorldSession } from './session';
import { resolveDungeonNodeStats } from './skillStats';
import { DungeonExpeditionUi } from '../../ui/DungeonExpeditionUi';
import { DungeonDevPanel } from '../../ui/DungeonDevPanel';
import { DungeonMinimap } from '../../ui/DungeonMinimap';
import { DungeonP3Panel } from '../../ui/DungeonP3Panel';
import { renderDungeonTutorialBanner } from '../../ui/DungeonSettingsView';
import { format as formatP3, mountDungeonActionControls, p3Glyph } from '../../ui/DungeonActionControls';
import '../../ui/hd2dTokens.css';
import '../../ui/dungeon.css';
import '../../ui/dungeonP3.css';
import '../../ui/dungeonP5.css';

type CombatPhase = 'idle' | 'loading' | 'playing' | 'paused' | 'draft' | 'map' | 'error' | 'settling' | 'exited';
type OverlayMode = 'ui' | 'combat' | 'bossReward' | 'buildEditor';
type PanelRunArg = Parameters<DungeonP3Panel['render']>[1];

const flaskNotices = { full: 'p2FlaskFull', 'low-charge': 'p2FlaskChargeLow', reuse: 'p2FlaskReusing' } as const;
const noticeTicks = Math.ceil(2 / FIXED_STEP);

function locate(el: HTMLElement, r: Rect) {
  Object.assign(el.style, { left: r.x + 'px', top: r.y + 'px', width: r.width + 'px', height: r.height + 'px' });
}

export type DungeonExpeditionFixtureOptions = Readonly<{
  experienceP6?: boolean;
}>;

export function mountDungeonExpeditionFixture(
  root: HTMLElement,
  assetUrl = (path: string) => import.meta.env.BASE_URL + path,
  fixtureOptions: DungeonExpeditionFixtureOptions = {},
) {
  const controller = new ExpeditionController(defaultStorageAccess());
  const initialLocale: Locale = controller.getProfile()?.settings.locale ?? 'vi';
  setLocale(initialLocale);

  root.className = 'dungeon-fixture dungeon-actions-fixture dungeon-p2-hud';
  root.innerHTML = `<div class="dungeon-inset-probe"></div>
    <div class="lane dungeon-map" hidden></div>
    <div class="lane dungeon-play"></div>
    <section class="lane dungeon-dialog" aria-live="polite" hidden><p></p><button></button></section>
    <div class="p5-ui-host"></div>`;

  const get = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const host = get('.dungeon-play');
  const mapHost = get('.dungeon-map');
  const dialog = get('.dungeon-dialog');
  const action = get<HTMLButtonElement>('.dungeon-dialog button');
  const uiHost = get('.p5-ui-host');
  const legend = document.createElement('p');
  legend.className = 'legend';
  legend.setAttribute('role', 'status');

  const vitals = root.appendChild(document.createElement('div'));
  vitals.className = 'p3-vitals';
  vitals.dataset.inputBlock = vitals.dataset.p3WorldOverlay = '';
  vitals.innerHTML = '<img alt=""><div><div class="p3-hp"><span aria-hidden="true">♥</span><b></b><small></small><span class="p2-hot-marker" role="img" hidden>+</span></div><progress></progress></div>';
  vitals.querySelector('img')!.src = assetUrl('assets/dungeon/p3/hp-portrait-v1.webp');

  const progress = root.appendChild(document.createElement('div'));
  progress.className = 'p3-chapter';
  progress.dataset.inputBlock = progress.dataset.p3WorldOverlay = '';
  progress.innerHTML = '<b></b><small></small>';
  const depthLine = progress.querySelector('b')!;
  const statusLine = progress.querySelector('small')!;

  // H-P5: Dedicated Top-Center Fractured Occult Boss Health Bar (dirty-checked in updateP3)
  const bossBar = root.appendChild(document.createElement('div'));
  bossBar.className = 'hd-boss-bar';
  bossBar.dataset.p3WorldOverlay = '';
  bossBar.setAttribute('role', 'status');
  bossBar.hidden = true;
  bossBar.innerHTML =
    '<div class="hd-boss-head"><b class="hd-boss-name"></b><span class="hd-boss-hp"></span></div>' +
    '<div class="hd-boss-track">' +
      '<i class="hd-boss-trail"></i>' +
      '<i class="hd-boss-fill"></i>' +
      '<em class="hd-boss-tick" style="left:25%"></em>' +
      '<em class="hd-boss-tick hd-boss-tick-mid" style="left:50%"></em>' +
      '<em class="hd-boss-tick" style="left:75%"></em>' +
    '</div>';
  const bossNameEl = bossBar.querySelector<HTMLElement>('.hd-boss-name')!;
  const bossHpEl = bossBar.querySelector<HTMLElement>('.hd-boss-hp')!;
  const bossTrailEl = bossBar.querySelector<HTMLElement>('.hd-boss-trail')!;
  const bossFillEl = bossBar.querySelector<HTMLElement>('.hd-boss-fill')!;
  let lastBossBarVisible = false;
  let lastBossBarKey = '';
  let lastBossBarPct = '';
  let lastBossBarHp = '';

  const tools = root.appendChild(document.createElement('nav'));
  tools.className = 'p3-tools';
  const utility = (contents: string) => {
    const button = tools.appendChild(document.createElement('button'));
    button.type = 'button';
    button.dataset.inputBlock = button.dataset.p3WorldOverlay = '';
    button.innerHTML = contents;
    return button;
  };
  const openReward = utility('');
  openReward.className = 'p3-reward';
  const openMap = utility('<svg viewBox="0 0 24 24" class="p3-glyph" aria-hidden="true"><path d="M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15"/></svg>');
  openMap.dataset.p3Map = '';
  const autoBtn = utility('<small></small>');
  autoBtn.prepend(p3Glyph(assetUrl)('auto'));
  autoBtn.dataset.actionAuto = '';
  const pauseBtn = utility('<span aria-hidden="true" class="p3-pause-mark"></span>');
  pauseBtn.dataset.p3Pause = '';
  pauseBtn.title = '';

  const keyHint = root.appendChild(document.createElement('p'));
  keyHint.dataset.p3Keys = keyHint.dataset.p3WorldOverlay = '';

  const feedback = root.appendChild(document.createElement('p'));
  feedback.className = 'p2-fixture-feedback';
  feedback.setAttribute('role', 'status');
  feedback.hidden = true;

  const tutBannerSlot = root.appendChild(document.createElement('div'));
  tutBannerSlot.className = 'tut-banner-slot';
  tutBannerSlot.dataset.inputBlock = '';
  tutBannerSlot.hidden = true;

  dialog.dataset.inputBlock = '';

  const media = matchMedia('(pointer:coarse)');
  const events = new AbortController();
  const options = { signal: events.signal };

  let overlayMode: OverlayMode = 'ui';
  let phase: CombatPhase = 'idle';
  let generation = 0;
  let sequence = 0;
  let session: WorldSession | undefined;
  let camera: WorldCamera | undefined;
  let adapter: DungeonRendererAdapter | undefined;
  let map: DungeonMinimap | undefined;
  let fetches: AbortController | undefined;
  let digest = '';
  let lastError = '';
  let dtBank = 0;
  let dropDelta = true;
  let lastMove = false;
  let wasFrozen = false;
  let notice: { key: TranslationKey; until: number; flask: boolean } | undefined;
  let p: Point = { x: 0, y: 0 };
  const prevP = { x: 0, y: 0 };
  const renderP = { x: 0, y: 0 };
  const snapRenderP = (pt: Point) => {
    prevP.x = renderP.x = pt.x;
    prevP.y = renderP.y = pt.y;
  };
  let angle = Math.PI / 2;
  let playRect: Rect = { x: 0, y: 0, width: 1, height: 1 };
  let aimPoint: Point | null = null;
  let activeEntry: ExpeditionEntrySnapshot | null = null;
  let activeIdentity: MapIdentity | null = null;
  let rewardError: string | null = null;
  let buildEditorError: string | null = null;
  let closingOverlayPending = false;
  let pausedByBlur = false;
  let returnToPauseFromMap = false;
  let bossDeathHold: { outcome: NodeOutcomeEnvelope; elapsedMs: number; durationMs: number } | null = null;
  let shakeScale = controller.getProfile()?.settings.reduceCameraShake ? 0 : 1;
  const tutorialTracker = new DungeonTutorialTracker(
    isTutorialDismissed(controller.getProfile()?.settings ?? defaultDungeonSettings()),
  );
  let lastTutorialRenderKey = '';
  let lastGateLabel = '';
  let lastRewardHidden: boolean | null = null;
  let lastFlaskFeedback: boolean | null = null;
  let lastFeedbackHidden: boolean | null = true;
  let simTickCount = 0;
  const MAX_FRAME_SAMPLES = 3600;
  const frameDeltasRing: number[] = [];
  let frameDeltaCursor = 0;
  let frameDeltaTotal = 0;
  let lastFrameTimestampMs = 0;
  let emaSimMs = 0;
  let emaRenderMs = 0;
  let emaUiMs = 0;

  const p2Audio = new DungeonP2Audio(assetUrl);
  const musicTracker = new DungeonMusicTracker();
  let musicContext: AudioContext | undefined;
  let adaptiveMusic: AdaptiveMusic | undefined;
  let musicPumpFrame: number | null = null;
  let lastMusicGain: number | null = null;
  let lastSfxGain: number | null = null;
  let lastAudioMuted: boolean | null = null;

  function applyAudioSettings() {
    const settings = controller.getProfile()?.settings;
    if (!settings) return;
    const musicGain = computeEffectiveMusicGain(settings);
    const rawSfx = clamp(settings.masterVolume, 0, 1) * clamp(settings.sfxVolume, 0, 1);
    const sfxGain = Number.isFinite(rawSfx) ? rawSfx : 0;
    if (adaptiveMusic && lastMusicGain !== musicGain) {
      lastMusicGain = musicGain;
      adaptiveMusic.setVolume(musicGain);
    }
    if (lastSfxGain !== sfxGain) {
      lastSfxGain = sfxGain;
      p2Audio.setVolume(sfxGain);
    }
    if (lastAudioMuted !== settings.muted) {
      lastAudioMuted = settings.muted;
      p2Audio.setMuted(settings.muted);
    }
  }

  function readMusicSnapshot(): DungeonMusicSnapshot {
    const screen = controller.getScreenState();
    if (overlayMode !== 'combat' || screen !== 'inNode' || !session || !actionControls.live ||
        phase === 'error' || phase === 'exited' || phase === 'idle') {
      return {
        screen: screen === 'inNode' && overlayMode !== 'combat' ? 'menu' : screen,
        inBossRoom: false,
        killProgress: 0,
        aggroCount: 0,
        blueLeaderAggro: false,
        amberLeaderAggro: false,
        bossProfile: null,
        bossHpRatio: null,
        regentPhase2: false,
        regentTransforming: false,
        bossDeathHold: false,
      };
    }
    const live = actionControls.live;
    const snap = live.progressSnapshot();
    const inBossRoom = session.gate === 'engaged' || session.gate === 'cleared' || live.player.zone === 'boss';
    const aggro = inBossRoom
      ? { aggroCount: 0, blueLeaderAggro: false, amberLeaderAggro: false }
      : live.combat.ai.aggroSummary();
    const boss = inBossRoom ? live.combat.bossSnapshot() : null;
    return {
      screen: 'inNode',
      inBossRoom,
      killProgress: snap.totalKill > 0 ? clamp(snap.killed / snap.totalKill, 0, 1) : 0,
      aggroCount: aggro.aggroCount,
      blueLeaderAggro: aggro.blueLeaderAggro,
      amberLeaderAggro: aggro.amberLeaderAggro,
      bossProfile: activeEntry?.bossProfile ?? live.profileId ?? null,
      bossHpRatio: boss ? clamp(boss.hp / Math.max(1, boss.maxHP), 0, 1) : null,
      regentPhase2: boss?.regent?.phase2 ?? false,
      regentTransforming: live.frozen,
      bossDeathHold: bossDeathHold !== null,
    };
  }

  function stopMusicPump() {
    if (musicPumpFrame !== null) {
      cancelAnimationFrame(musicPumpFrame);
      musicPumpFrame = null;
    }
  }

  function scheduleTerminalMusicPump() {
    if (musicPumpFrame !== null || phase === 'exited' || !adaptiveMusic) return;
    const screen = controller.getScreenState();
    if ((screen !== 'finalVictory' && screen !== 'defeat') || document.hidden || adaptiveMusic.stats().resultDone) return;
    musicPumpFrame = requestAnimationFrame(() => {
      musicPumpFrame = null;
      syncMusic();
    });
  }

  function syncMusic() {
    applyAudioSettings();
    if (!adaptiveMusic || !musicContext || phase === 'exited') return;
    const snapshot = readMusicSnapshot();
    const nextState = musicTracker.update(snapshot, musicContext.currentTime);
    const ducked = overlayMode === 'combat' && phase === 'draft';
    const frozen =
      document.hidden ||
      snapshot.screen !== 'inNode' && snapshot.screen !== 'finalVictory' && snapshot.screen !== 'defeat' ||
      overlayMode === 'combat' && phase !== 'playing' && phase !== 'draft';
    adaptiveMusic.setDucked(ducked);
    adaptiveMusic.update(nextState, frozen);
    scheduleTerminalMusicPump();
  }

  function unlockAudio() {
    p2Audio.unlock();
    if (document.hidden || phase === 'exited') return;
    try {
      const AudioCtx = (globalThis as { AudioContext?: typeof AudioContext }).AudioContext;
      if (!AudioCtx) return;
      if (!musicContext) {
        musicContext = new AudioCtx();
        adaptiveMusic = new AdaptiveMusic(musicContext, musicContext.destination, assetUrl('assets/music/'));
        lastMusicGain = null;
        applyAudioSettings();
        syncMusic();
      }
      if (musicContext.state !== 'running') {
        void musicContext.resume().then(() => syncMusic()).catch(() => {});
      }
    } catch {
      // WebAudio unavailable or blocked; keep gameplay playable.
    }
  }

  applyAudioSettings();

  function persistTutorialDismissedIfNeeded() {
    const settings = controller.getProfile()?.settings;
    if (!settings || isTutorialDismissed(settings)) return;
    if (tutorialTracker.status === 'completed' || tutorialTracker.status === 'dismissed') {
      const res = controller.updateSettings({ tutorialDismissed: true });
      if (res.ok) applyLiveSettings(res.profile.settings);
    }
  }

  function renderTutorialBanner(force = false) {
    const overlayBlocked = overlayMode !== 'combat' || phase !== 'playing' || closingOverlayPending;
    const step = overlayMode === 'combat' ? tutorialTracker.visibleStep(overlayBlocked, 'inNode') : null;
    if (!step) {
      if (!tutBannerSlot.hidden) {
        tutBannerSlot.hidden = true;
        tutBannerSlot.replaceChildren();
        lastTutorialRenderKey = '';
      }
      return;
    }
    const snap = tutorialTracker.snapshot();
    const touch = media.matches || root.classList.contains('p3-touch');
    const loc = controller.getProfile()?.settings.locale ?? 'vi';
    const key = `${step}:${Math.floor(snap.movedPx)}:${snap.dashCount}:${snap.group1Done}:${snap.group2Done}:${touch}:${loc}`;
    if (!force && !tutBannerSlot.hidden && key === lastTutorialRenderKey) return;
    lastTutorialRenderKey = key;
    tutBannerSlot.replaceChildren();
    renderDungeonTutorialBanner({
      container: tutBannerSlot,
      step,
      snapshot: snap,
      touch,
      onSkip: () => {
        closingOverlayPending = true;
        actionControls.flushInput();
        tutorialTracker.skip();
        persistTutorialDismissedIfNeeded();
        renderTutorialBanner(true);
        queueMicrotask(() => { closingOverlayPending = false; });
      },
    });
    tutBannerSlot.hidden = false;
  }

  function applyLiveSettings(nextSettings?: DungeonSettings) {
    const settings = nextSettings ?? controller.getProfile()?.settings;
    if (!settings) return;
    setLocale(settings.locale);
    applyAudioSettings();
    actionControls.setAuto(settings.autoMain);
    shakeScale = settings.reduceCameraShake ? 0 : 1;
    if (overlayMode === 'combat') {
      labels();
      renderTutorialBanner(true);
    } else {
      expeditionUi.render();
    }
  }

  function resumeFromOverlay(targetPhase: CombatPhase = 'playing') {
    closingOverlayPending = true;
    actionControls.flushInput();
    setPhase(targetPhase);
    queueMicrotask(() => {
      closingOverlayPending = false;
      renderTutorialBanner(true);
    });
  }

  const requestPause = (reason: 'manual' | 'blur' = 'manual') => {
    if (overlayMode !== 'combat' || phase !== 'playing' || bossDeathHold) return;
    const fromBlur =
      reason === 'blur' ||
      document.hidden ||
      (typeof document.hasFocus === 'function' && !document.hasFocus());
    pausedByBlur = fromBlur;
    returnToPauseFromMap = false;
    setPhase('paused');
  };
  const actionControls = mountDungeonActionControls(
    root,
    requestPause,
    null,
    assetUrl,
    true,
    unlockAudio,
    false,
    null,
    nextAuto => {
      const res = controller.updateSettings({ autoMain: nextAuto });
      if (res.ok) applyLiveSettings(res.profile.settings);
      if (overlayMode === 'combat' && phase === 'playing') {
        tutorialTracker.advance({ screen: 'inNode', playing: true, toggledAutoOrManual: true });
        persistTutorialDismissedIfNeeded();
        renderTutorialBanner();
      }
    },
  );

  const joystick = root.querySelector<HTMLElement>('.dungeon-joystick');

  function setCombatHudVisible(visible: boolean) {
    host.hidden = !visible;
    vitals.hidden = !visible;
    progress.hidden = !visible;
    tools.hidden = !visible;
    keyHint.hidden = !visible;
    actionControls.controls.hidden = !visible;
    if (joystick) joystick.hidden = !visible;
    if (!visible) {
      bossBar.hidden = true;
      lastBossBarVisible = false;
      feedback.hidden = true;
      tutBannerSlot.hidden = true;
      tutBannerSlot.replaceChildren();
      lastTutorialRenderKey = '';
    }
  }

  function closeOverlayPanel() {
    closingOverlayPending = false;
    dialog.hidden = true;
    panel.render(null, null, undefined, mapHost);
  }

  function scheduleCloseOverlayPanel() {
    closingOverlayPending = true;
    dialog.hidden = true;
    queueMicrotask(() => {
      if (!closingOverlayPending) return;
      closingOverlayPending = false;
      if (overlayMode !== 'combat') {
        dialog.hidden = true;
        panel.render(null, null, undefined, mapHost);
      }
    });
  }

  function buildRewardPanelRun(): PanelRunArg {
    const run = controller.getActiveRun();
    if (!run || !run.pendingBossReward) return null;
    const nodeStats = resolveDungeonNodeStats(collectPathModifiers(run.tree, run.selectedPath));
    const stateSnapshot = run.pendingBossReward;
    const adapter: NonNullable<PanelRunArg> = {
      state: stateSnapshot,
      draftWindow: 'postBoss',
      buildWindow: null,
      bossShardsEarned: run.lastBossShardsEarned ?? null,
      get lastError() { return rewardError; },
      nodeStats,
      progressSnapshot: () => {
        throw new Error('progressSnapshot unused in boss reward panel');
      },
      claim(command) {
        const res = controller.claimBossReward(command.claimId, command.selectedId);
        if (!res.ok) {
          if (res.reason === 'storage-write-failed') {
            rewardError = null;
            overlayMode = 'ui';
            scheduleCloseOverlayPanel();
            expeditionUi.show();
            return { ok: false, reason: 'checkpoint-write', state: stateSnapshot };
          }
          rewardError = res.reason;
          return { ok: false, reason: res.reason, state: stateSnapshot };
        }
        rewardError = null;
        closingOverlayPending = false;
        overlayMode = 'buildEditor';
        queueMicrotask(() => {
          if (overlayMode !== 'buildEditor') return;
          closeOverlayPanel();
          openBuildEditorPanel();
          if (dialog.hidden) {
            overlayMode = 'ui';
            expeditionUi.show();
          }
        });
        return { ok: true, changed: res.changed, state: res.profile.activeRun ? { ...stateSnapshot, build: res.profile.activeRun.build, pending: null } : stateSnapshot, receipt: res.receipt };
      },
      edit(command) {
        rewardError = 'wrong-window';
        return { ok: false, reason: 'wrong-window', build: command ? stateSnapshot.build : stateSnapshot.build };
      },
    };
    return adapter;
  }

  function buildEditorPanelRun(): PanelRunArg {
    const run = controller.getActiveRun();
    if (!run || (run.phase !== 'prep' && run.phase !== 'postBossTree')) return null;
    const nodeStats = resolveDungeonNodeStats(collectPathModifiers(run.tree, run.selectedPath));
    const depth = Math.min(9, run.selectedPath.length + 1);
    let currentState: NonNullable<PanelRunArg>['state'] = {
      runId: run.runId,
      nodeId: run.currentNodeId as unknown as string,
      depth,
      build: run.build,
      pending: null,
      receipts: {},
    };
    const adapter: NonNullable<PanelRunArg> = {
      get state() { return currentState; },
      draftWindow: null,
      buildWindow: controller.getBuildContext()?.window ?? null,
      get lastError() { return buildEditorError; },
      nodeStats,
      progressSnapshot: () => {
        throw new Error('progressSnapshot unused in build editor panel');
      },
      claim() {
        buildEditorError = 'wrong-window';
        return { ok: false, reason: 'wrong-window', state: currentState };
      },
      edit(command) {
        const res = controller.editBuild(command);
        if (!res.ok) {
          if (res.reason === 'storage-write-failed') {
            buildEditorError = null;
            overlayMode = 'ui';
            scheduleCloseOverlayPanel();
            expeditionUi.show();
            return { ok: false, reason: 'checkpoint-write', build: controller.getActiveRun()?.build ?? currentState.build };
          }
          buildEditorError = res.reason;
          return { ok: false, reason: res.reason, build: controller.getActiveRun()?.build ?? currentState.build };
        }
        buildEditorError = null;
        currentState = { ...currentState, build: res.build };
        return { ok: true, changed: res.changed, build: res.build };
      },
    };
    return adapter;
  }

  function openPendingBossRewardPanel() {
    const run = controller.getActiveRun();
    if (!run || run.phase !== 'postBossPending' || !run.pendingBossReward) return;
    stopWorld();
    setCombatHudVisible(false);
    expeditionUi.hide();
    overlayMode = 'bossReward';
    closingOverlayPending = false;
    rewardError = null;
    dialog.hidden = false;
    const message = get('.dungeon-dialog > p');
    message.hidden = true;
    action.hidden = true;
    panel.reset();
    panel.render('draft', buildRewardPanelRun(), run.runId, mapHost);
  }

  function openBuildEditorPanel() {
    const run = controller.getActiveRun();
    if (!run || (run.phase !== 'prep' && run.phase !== 'postBossTree')) return;
    setCombatHudVisible(false);
    expeditionUi.hide();
    overlayMode = 'buildEditor';
    closingOverlayPending = false;
    buildEditorError = null;
    dialog.hidden = false;
    const message = get('.dungeon-dialog > p');
    message.hidden = true;
    action.hidden = true;
    panel.reset();
    panel.render('pause', buildEditorPanelRun(), run.runId, mapHost);
    dialog.querySelector<HTMLButtonElement>('[data-panel-focus="tab-build"]')?.click();
  }

  const panel = new DungeonP3Panel(
    dialog,
    assetUrl,
    () => {
      if (overlayMode === 'buildEditor') {
        closeOverlayPanel();
        overlayMode = 'ui';
        tutorialTracker.advance({ screen: controller.getScreenState(), playing: false });
        expeditionUi.show();
        return;
      }
      if (overlayMode === 'bossReward') return;
      if (phase === 'map' && returnToPauseFromMap) {
        returnToPauseFromMap = false;
        setPhase('paused');
        return;
      }
      if (phase === 'draft' && !actionControls.run?.closeDraft()) return;
      resumeFromOverlay(actionControls.live?.status === 'victory' ? 'paused' : 'playing');
    },
    nextLocale => {
      const res = controller.updateSettings({ locale: nextLocale });
      if (!res.ok) {
        if (overlayMode === 'buildEditor' || overlayMode === 'bossReward') {
          closeOverlayPanel();
          overlayMode = 'ui';
          expeditionUi.show();
        }
        return;
      }
      setLocale(nextLocale);
      if (overlayMode === 'buildEditor') {
        const run = controller.getActiveRun();
        if (run) panel.render('pause', buildEditorPanelRun(), run.runId, mapHost);
      } else if (overlayMode === 'bossReward') {
        const run = controller.getActiveRun();
        if (run) panel.render('draft', buildRewardPanelRun(), run.runId, mapHost);
      } else {
        labels();
      }
    },
    () => {
      if (overlayMode === 'combat') {
        actionControls.refreshBuild();
        if (phase === 'draft') {
          tutorialTracker.advance({ screen: 'inNode', playing: false, claimedDraft: true });
          persistTutorialDismissedIfNeeded();
        }
      }
    },
    () => {},
    {
      getContext: () => {
        const activeRun = controller.getActiveRun();
        const live = actionControls.live?.progressSnapshot();
        const runSnap = actionControls.run?.progressSnapshot(actionControls.playerAlive());
        const snap = live ?? runSnap;
        const gatePercent = snap && snap.totalKill > 0
          ? Math.floor((snap.killed * 100) / snap.totalKill)
          : 0;
        return {
          depth: activeEntry?.depth ?? 1,
          totalDepth: DUNGEON_REWARDS.finalDepth,
          bossProfile: activeEntry?.bossProfile ?? 'warden',
          ascension: activeRun?.ascension ?? 0,
          gatePercent,
          pausedByBlur,
        };
      },
      getSettings: () => controller.getProfile()?.settings ?? defaultDungeonSettings(),
      onUpdateSettings: partial => {
        const res = controller.updateSettings(partial);
        if (res.ok) applyLiveSettings(res.profile.settings);
      },
      onReplayTutorial: () => {
        const res = controller.updateSettings({ tutorialDismissed: false });
        if (res.ok) {
          tutorialTracker.reset(false);
          applyLiveSettings(res.profile.settings);
        }
      },
      onOpenMap: () => {
        returnToPauseFromMap = true;
        setPhase('map');
      },
      onAbandon: () => {
        const res = controller.abandonRun();
        stopWorld();
        setCombatHudVisible(false);
        closeOverlayPanel();
        pausedByBlur = false;
        returnToPauseFromMap = false;
        phase = 'idle';
        overlayMode = 'ui';
        if (!res.ok) expeditionUi.setSubview('menu');
        expeditionUi.show();
        syncMusic();
      },
    },
  );

  const stopBubble = (event: Event) => {
    event.stopPropagation();
  };
  for (const evt of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchend', 'keyup'] as const) {
    dialog.addEventListener(evt, stopBubble, options);
    tutBannerSlot.addEventListener(evt, stopBubble, options);
  }
  dialog.addEventListener('keydown', stopBubble, options);

  const expeditionUi = new DungeonExpeditionUi({
    container: uiHost,
    controller,
    onEnterNode: entry => {
      void enterNode(entry);
    },
    onOpenBuildEditor: () => {
      openBuildEditorPanel();
    },
    onLocaleChange: nextLocale => {
      setLocale(nextLocale);
    },
    onSettingsChange: nextSettings => {
      applyLiveSettings(nextSettings);
    },
    onReplayTutorial: () => {
      tutorialTracker.reset(false);
    },
    onSkipTutorial: () => {
      tutorialTracker.skip();
      persistTutorialDismissedIfNeeded();
    },
    getTutorialSnapshot: () => tutorialTracker.snapshot(),
    isTouchContext: () => media.matches || root.classList.contains('p3-touch'),
    onResumePendingBossReward: () => {
      openPendingBossRewardPanel();
    },
    onStartRun: () => {
      stopMusicPump();
      musicTracker.reset();
      adaptiveMusic?.reset();
      lastMusicGain = null;
      syncMusic();
    },
  });

  const facing = () => ({ x: Math.cos(angle), y: Math.sin(angle) });

  function worldCommand() {
    return { identity: activeIdentity!, token: session!.token, sequence: ++sequence };
  }

  function updateP3() {
    if (overlayMode !== 'combat') return;
    const run = actionControls.run;
    if (!session || !run) return;
    const live = actionControls.live?.progressSnapshot();
    const state = live ?? run.progressSnapshot(actionControls.playerAlive());
    const gateName = t(({ locked: 'bossGateLocked', open: 'bossGateOpen', engaged: 'bossGateEngaged', cleared: 'bossGateCleared' } as const)[session.gate]);
    const waiting = session.gate === 'locked' && live?.draftPending && live.killed * 100 >= DUNGEON_CLEAR.killPercent * live.totalKill;
    const gateDetail = waiting ? t(live.draftError ? 'p2DraftRetry' : 'p2DraftPending') : '';
    const gateLabel = gateDetail ? gateName + ' · ' + gateDetail : gateName;
    if (lastGateLabel !== gateLabel) {
      lastGateLabel = gateLabel;
      mapHost.dataset.gateLabel = gateLabel;
    }
    const depthNum = activeEntry?.depth ?? 1;
    const depthText = formatP3('p3Depth', String(depthNum).padStart(2, '0'), String(DUNGEON_REWARDS.finalDepth).padStart(2, '0'));
    if (depthLine.textContent !== depthText) depthLine.textContent = depthText;
    const boss = actionControls.liveFrame?.boss;
    const bossActive = Boolean(boss && !boss.terminal && boss.hp > 0);
    if (lastBossBarVisible !== bossActive) {
      lastBossBarVisible = bossActive;
      bossBar.hidden = !bossActive;
    }
    if (bossActive && boss) {
      const bProfile: BossProfileId = boss.archer
        ? 'archer'
        : boss.binder
          ? 'binder'
          : boss.regent
            ? 'regent'
            : 'warden';
      const bPhase2 = Boolean(boss.regent?.phase2);
      const bKey = `${bProfile}:${bPhase2 ? 2 : 1}:${getLocale()}`;
      if (lastBossBarKey !== bKey) {
        lastBossBarKey = bKey;
        bossBar.dataset.boss = bProfile;
        bossBar.toggleAttribute('data-phase2', bPhase2);
        const nameKey =
          bProfile === 'archer'
            ? 'p5BossArcher'
            : bProfile === 'binder'
              ? 'p5BossBinder'
              : bProfile === 'regent'
                ? 'p5BossRegent'
                : 'p5BossWarden';
        bossNameEl.textContent = t(nameKey);
      }
      const hpCeil = Math.max(0, Math.ceil(boss.hp));
      const hpMax = Math.max(1, Math.ceil(boss.maxHP));
      const hpStr = `${hpCeil} / ${hpMax}`;
      if (lastBossBarHp !== hpStr) {
        lastBossBarHp = hpStr;
        bossHpEl.textContent = hpStr;
      }
      const pct = `${(clamp(boss.hp / Math.max(1, boss.maxHP), 0, 1) * 100).toFixed(2)}%`;
      if (lastBossBarPct !== pct) {
        lastBossBarPct = pct;
        bossFillEl.style.width = pct;
        bossTrailEl.style.width = pct;
      }
    }
    const percent = (live ? Math.floor : Math.round)(state.killed * 100 / state.totalKill) + '%';
    const gateStatus = gateDetail ? percent + ' · ' + gateDetail : gateName + ' · ' + percent;
    const value = boss && !boss.terminal ? gateName + ' · ' + Math.ceil(boss.hp) + '/' + boss.maxHP : gateStatus;
    if (statusLine.textContent !== value) statusLine.textContent = value;
    const rewardText = t(live?.draftError ? 'worldRetry' : 'p3OpenReward');
    if (openReward.textContent !== rewardText) openReward.textContent = rewardText;
    const rewardHidden = !run.state.pending && !live?.draftError || actionControls.live?.status === 'postBoss';
    if (lastRewardHidden !== rewardHidden) {
      lastRewardHidden = rewardHidden;
      openReward.hidden = rewardHidden;
    }
    if (live) {
      if (notice && (live.tick >= notice.until ||
        notice.key === 'p2FlaskFull' && live.hp < live.maxHP ||
        notice.key === 'p2FlaskChargeLow' && live.flask.charge >= DUNGEON_FLASK.cost ||
        notice.key === 'p2FlaskReusing' && live.tick >= live.flask.reuseReadyTick)) {
        notice = undefined;
      }
      const key = notice?.key ?? (live.draftError ? 'p2DraftRetry' : null);
      const message = phase === 'playing' && key ? t(key) : '';
      if (feedback.textContent !== message) feedback.textContent = message;
      const hasFlask = !!notice?.flask;
      if (lastFlaskFeedback !== hasFlask) {
        lastFlaskFeedback = hasFlask;
        feedback.toggleAttribute('data-flask-feedback', hasFlask);
      }
      const feedbackHidden = !message;
      if (lastFeedbackHidden !== feedbackHidden) {
        lastFeedbackHidden = feedbackHidden;
        feedback.hidden = feedbackHidden;
      }
    }
  }

  function labels() {
    const currentLocale: Locale = controller.getProfile()?.settings.locale ?? 'vi';
    setLocale(currentLocale);
    document.title = t('p5MenuTitle');
    if (overlayMode !== 'combat') return;

    dialog.hidden = phase === 'playing' || phase === 'exited' || phase === 'idle';
    get('.dungeon-dialog > p').textContent = t(phase === 'error' ? 'worldLoadFailed' : phase === 'paused' ? 'pause' : 'worldLoading');
    if (phase === 'error' && lastError) {
      get('.dungeon-dialog > p').textContent = t('worldLoadFailed') + ' (' + lastError + ')';
    }
    action.hidden = phase !== 'paused' && phase !== 'error';
    action.textContent = t(phase === 'error' ? 'worldRetry' : 'resume');
    mapHost.setAttribute('aria-label', t('dungeonMap'));
    actionControls.labels();

    const panelKind = phase === 'paused' ? 'pause' : phase === 'draft' || phase === 'map' ? phase : null;
    get('.p3-vitals progress').setAttribute('aria-label', t('p3Health'));
    openMap.title = t('dungeonMap');
    get('[data-action-auto] small').textContent = t('p3Auto');
    get('[data-p3-pause]').title = t('pause');
    openReward.textContent = t('p3OpenReward');
    updateP3();
    if (!session) openReward.hidden = true;
    const overlays = [...tools.querySelectorAll('button'), ...actionControls.controls.querySelectorAll('button')];
    if (!panelKind) for (const button of overlays) button.inert = phase !== 'playing';
    const message = get('.dungeon-dialog > p');
    message.hidden = action.hidden = !!panelKind || phase === 'playing';
    if (phase === 'error') action.hidden = false;
    if (phase === 'settling') {
      message.textContent = t('p2CheckpointRetry');
      action.textContent = t('worldRetry');
      action.hidden = false;
    }
    panel.render(panelKind, actionControls.run ?? null, session?.token, mapHost);
    if (panelKind) for (const button of overlays) button.inert = true;
    if (session && map) map.update(session, p, angle);
  }

  function setPhase(next: CombatPhase) {
    phase = next;
    root.dataset.phase = phase;
    adapter?.setPaused(next !== 'playing');
    if (next !== 'paused' && next !== 'map') {
      pausedByBlur = false;
      returnToPauseFromMap = false;
    }
    dtBank = 0;
    dropDelta = true;
    aimPoint = null;
    if (next !== 'playing') p2Audio.silence();
    if (next !== 'playing' && next !== 'paused' && next !== 'draft' && next !== 'map') lastMove = false;
    actionControls.setPlaying(next === 'playing');
    if (camera && next !== 'playing') camera.update(p, null, 0, false);
    if (next !== 'playing') {
      drawWorld();
      notice = undefined;
      feedback.hidden = true;
    }
    labels();
    renderTutorialBanner(true);
    syncMusic();
  }

  function drawWorld(deltaMs = 0, visualPlayer: Point = p, renderAlpha = 1) {
    if (!adapter || !camera || !session) return;
    const skillFrame = actionControls.render(session, camera, visualPlayer, facing());
    adapter.render({
      camera,
      session,
      gate: session.gate,
      player: visualPlayer,
      angle,
      moving: lastMove,
      aim: aimPoint,
      deltaMs,
      renderAlpha,
      skillFrame,
      live: actionControls.live ?? undefined,
      queries: session.queries,
    });
  }

  function layout(refreshModality = false) {
    const inset = getComputedStyle(get('.dungeon-inset-probe'));
    const touch = media.matches;
    const safeArea = {
      top: parseFloat(inset.paddingTop) || 0,
      right: parseFloat(inset.paddingRight) || 0,
      bottom: parseFloat(inset.paddingBottom) || 0,
      left: parseFloat(inset.paddingLeft) || 0,
    };
    playRect = { x: 0, y: 0, width: root.clientWidth, height: root.clientHeight };
    actionControls.layout(safeArea, refreshModality ? touch : undefined);
    aimPoint = null;
    dtBank = 0;
    dropDelta = true;
    if (overlayMode !== 'combat') return true;
    if (playRect.width <= 0 || playRect.height <= 0) {
      stopWorld();
      lastError = 'INVALID_PLAY_RECT';
      setPhase('error');
      return false;
    }
    locate(host, playRect);
    locate(dialog, playRect);
    camera?.resize(playRect, p);
    adapter?.resize(playRect);
    drawWorld();
    renderTutorialBanner(true);
    return true;
  }

  function stopWorld() {
    bossDeathHold = null;
    generation++;
    fetches?.abort();
    fetches = undefined;
    actionControls.setPlaying(false);
    p2Audio.reset();
    actionControls.stop();
    session?.exit();
    session = undefined;
    adapter?.destroy();
    adapter = undefined;
    map?.destroy();
    map = undefined;
    camera = undefined;
    host.replaceChildren();
    mapHost.replaceChildren();
    legend.textContent = '';
    digest = '';
    wasFrozen = false;
    notice = undefined;
    dtBank = 0;
    dropDelta = true;
    lastMove = false;
    aimPoint = null;
  }

  function finalizeNodeOutcome(outcome: NodeOutcomeEnvelope) {
    bossDeathHold = null;
    stopWorld();
    setCombatHudVisible(false);
    phase = 'idle';

    const settled = controller.settleNodeOutcome(outcome);
    if (!settled.ok) {
      if (settled.reason === 'storage-write-failed') {
        overlayMode = 'ui';
        expeditionUi.show();
        return;
      }
      fail(new Error(settled.reason));
      return;
    }

    if (outcome.kind === 'normal-clear') {
      openPendingBossRewardPanel();
    } else {
      overlayMode = 'ui';
      expeditionUi.show();
    }
    syncMusic();
  }

  function handleNodeFinished() {
    const live = actionControls.live;
    const liveFrame = actionControls.liveFrame;
    if (!live) return false;
    const outcome = live.nodeOutcome();
    if (!outcome) return false;
    const isBossClear = outcome.kind === 'normal-clear' || outcome.kind === 'final-clear';
    if (liveFrame) {
      p2Audio.collect(liveFrame, live.player.id, isBossClear ? 'playing' : outcome.kind === 'defeat' ? 'defeat' : 'silent');
      p2Audio.flush();
    }
    if (isBossClear) {
      actionControls.flushInput();
      dtBank = 0;
      dropDelta = true;
      aimPoint = null;
      lastMove = false;
      bossDeathHold = { outcome, elapsedMs: 0, durationMs: 1150 };
      return false;
    }
    finalizeNodeOutcome(outcome);
    return true;
  }

  function tick(dt: number) {
    if (overlayMode !== 'combat') return;
    if (phase === 'draft') {
      syncMusic();
      return;
    }
    if (phase !== 'playing' || !session || !camera || !adapter || !map) return;
    if (dt > 0) {
      if (frameDeltasRing.length < MAX_FRAME_SAMPLES) {
        frameDeltasRing.push(dt);
      } else {
        frameDeltasRing[frameDeltaCursor] = dt;
        frameDeltaCursor = (frameDeltaCursor + 1) % MAX_FRAME_SAMPLES;
      }
      frameDeltaTotal++;
    }
    lastFrameTimestampMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const elapsed = dropDelta ? 0 : Math.min(0.05, dt / 1000);
    dropDelta = false;
    if (bossDeathHold) {
      bossDeathHold.elapsedMs += elapsed * 1000;
      dtBank += elapsed;
      while (dtBank + 1e-10 >= FIXED_STEP) {
        dtBank -= FIXED_STEP;
        adapter.advanceDeathHold();
      }
      if (bossDeathHold.elapsedMs >= bossDeathHold.durationMs) {
        finalizeNodeOutcome(bossDeathHold.outcome);
        return;
      }
      camera.update(p, null, elapsed, false);
      drawWorld(elapsed * 1000);
      map.update(session, p, angle);
      updateP3();
      syncMusic();
      return;
    }
    dtBank += elapsed;
    const face = (moveIntent: Point, aimIntent: Point | null) => {
      aimPoint = aimIntent;
      const wantsMove = moveIntent.x !== 0 || moveIntent.y !== 0;
      if (aimIntent) angle = Math.atan2(aimIntent.y, aimIntent.x);
      else if (wantsMove) angle = Math.atan2(moveIntent.y, moveIntent.x);
      return wantsMove;
    };
    let wantsMove = lastMove;
    let stepped = false;
    let walked = 0;
    let dashCountDelta = 0;
    let usedSubSkill = false;
    let toggledAutoOrManual = false;
    let usedFlask = false;
    let draftPending = false;

    const freezing = () => actionControls.live?.frozen === true;
    const syncFreeze = () => {
      const frozen = freezing();
      if (frozen === wasFrozen) return;
      wasFrozen = frozen;
      actionControls.flushInput();
      dtBank = 0;
      dropDelta = true;
    };
    if (freezing()) {
      syncFreeze();
      actionControls.live!.advanceFreeze(elapsed * 1000, !document.hidden);
      syncFreeze();
      dtBank = 0;
    }

    function moveWorld(delta: Point) {
      const current = session!;
      return { point: current.queries.move(p, delta, 16, 'world'), zone: current.insideBoss(p) ? 'boss' as const : 'dungeon' as const };
    }

    const tSimStart = typeof performance !== 'undefined' ? performance.now() : 0;
    while (dtBank + 1e-10 >= FIXED_STEP) {
      if (freezing()) { syncFreeze(); break; }
      stepped = true;
      simTickCount++;
      dtBank -= FIXED_STEP;
      const frame = actionControls.step(session, camera, p, facing(), moveWorld);
      if (frame) {
        wantsMove = face(frame.move, frame.manualDirection);
        if (frame.manualDirection !== null) toggledAutoOrManual = true;
      }
      const live = actionControls.live;
      const liveFrame = actionControls.liveFrame;
      if (live) {
        if (liveFrame) {
          adapter.advanceP2(live, liveFrame, camera);
          for (const evt of liveFrame.action.events) {
            if (evt.type === 'dash') dashCountDelta++;
            else if (evt.type === 'commit' && (evt.slot === 0 || evt.slot === 1)) usedSubSkill = true;
          }
          if (liveFrame.flaskOutcome === 'used') usedFlask = true;
          if (liveFrame.snapshot.draftPending) draftPending = true;
        }
        if (liveFrame?.entry) {
          camera.snap(live.player.point);
          snapRenderP(live.player.point);
        } else {
          prevP.x = p.x;
          prevP.y = p.y;
          walked += Math.hypot(live.player.point.x - p.x, live.player.point.y - p.y);
        }
        p = live.player.point;
        if (live.status !== 'playing') {
          if (live.status === 'postBoss' || live.status === 'victory' || live.status === 'defeat') {
            if (handleNodeFinished()) return;
            break;
          }
          const next = live.status === 'fault' ? 'error' : live.status === 'settling' ? 'settling' : live.status;
          setPhase(next === 'paused' ? 'paused' : next);
          if (liveFrame) p2Audio.collect(liveFrame, live.player.id, 'silent');
          break;
        }
        if (liveFrame) {
          p2Audio.collect(liveFrame, live.player.id, 'playing');
          const { flaskOutcome, entry, entryError, snapshot } = liveFrame;
          const until = snapshot.tick + noticeTicks;
          if (entryError) notice = { key: 'p2EntryRejected', until, flask: false };
          else if (flaskOutcome && flaskOutcome !== 'used') notice = { key: flaskNotices[flaskOutcome], until, flask: true };
          else if (entry || flaskOutcome === 'used') notice = undefined;
        }
      }
      session.reveal(p);
      if (freezing()) syncFreeze();
    }
    const tSimEnd = typeof performance !== 'undefined' ? performance.now() : 0;
    p2Audio.flush();
    if (stepped || !wantsMove) lastMove = walked > 0.1;
    adapter.advancePlayerWalk(walked);
    const alpha = phase === 'playing' && !freezing() ? Math.max(0, Math.min(1, dtBank / FIXED_STEP)) : 1;
    renderP.x = prevP.x + (p.x - prevP.x) * alpha;
    renderP.y = prevP.y + (p.y - prevP.y) * alpha;
    camera.update(renderP, aimPoint, elapsed, phase === 'playing');
    const tRenderStart = typeof performance !== 'undefined' ? performance.now() : 0;
    drawWorld(elapsed * 1000, renderP, alpha);
    const tRenderEnd = typeof performance !== 'undefined' ? performance.now() : 0;
    map.update(session, p, angle);
    updateP3();
    tutorialTracker.advance({
      screen: 'inNode',
      playing: phase === 'playing',
      movedPxDelta: walked,
      dashCountDelta,
      usedSubSkill,
      toggledAutoOrManual,
      usedFlask,
      draftPending,
      draftOpen: false,
    });
    persistTutorialDismissedIfNeeded();
    renderTutorialBanner();
    syncMusic();
    const tUiEnd = typeof performance !== 'undefined' ? performance.now() : 0;
    const simSample = Math.max(0, tSimEnd - tSimStart);
    const renderSample = Math.max(0, tRenderEnd - tRenderStart);
    const uiSample = Math.max(0, tUiEnd - tRenderEnd);
    emaSimMs = emaSimMs === 0 ? simSample : emaSimMs * 0.88 + simSample * 0.12;
    emaRenderMs = emaRenderMs === 0 ? renderSample : emaRenderMs * 0.88 + renderSample * 0.12;
    emaUiMs = emaUiMs === 0 ? uiSample : emaUiMs * 0.88 + uiSample * 0.12;
  }

  async function enterNode(entry: ExpeditionEntrySnapshot) {
    const activeRun = controller.getActiveRun();
    if (!activeRun || activeRun.phase !== 'inNode' || !activeRun.entrySnapshot) return;

    if (activeRun.selectedPath.length > 1) {
      tutorialTracker.advance({ screen: 'postBossTree', enteredNodeFromPostBossTree: true });
      persistTutorialDismissedIfNeeded();
    }

    closeOverlayPanel();
    expeditionUi.hide();
    overlayMode = 'combat';
    pausedByBlur = false;
    returnToPauseFromMap = false;
    setCombatHudVisible(true);
    stopWorld();

    simTickCount = 0;
    frameDeltasRing.length = 0;
    frameDeltaCursor = 0;
    frameDeltaTotal = 0;
    lastFrameTimestampMs = 0;
    lastGateLabel = '';
    lastRewardHidden = null;
    lastFlaskFeedback = null;
    lastFeedbackHidden = null;

    activeEntry = entry;
    activeIdentity = {
      worldSpecVersion: 1,
      generatorVersion: 3,
      mapSeed: entry.mapSeed,
      nodeId: entry.nodeId,
      depth: entry.depth,
      ascension: activeRun.ascension,
      modifierSnapshotId: entry.modifierSnapshotId,
    };

    const ticket = generation;
    fetches = new AbortController();
    layout();
    setPhase('loading');

    const verdict = checkBossEntry({
      version: 1,
      identity: activeIdentity,
      modifiers: entry.modifiers,
      profile: entry.bossProfile,
      previousProfile: entry.previousBossProfile,
      injected: [],
    });
    if (verdict.result !== 'LEGAL') {
      fail(new Error(`Boss entry ${verdict.result}: ${'reason' in verdict ? verdict.reason : ''}`));
      return;
    }

    try {
      const output = await generateWorldFromIdentity(activeIdentity, entry.modifiers);
      if (ticket !== generation) return;
      if (!output.ok) throw Error(output.reason);
      digest = output.digest;
      const d = output.definition;
      const rendererKind = resolveRendererKind();
      const nextAdapter = await createDungeonRendererAdapter(rendererKind);
      if (ticket !== generation) {
        nextAdapter.destroy();
        return;
      }
      adapter = nextAdapter;
      session = new WorldSession(d);
      const envProps = generateDungeonProps(d);
      if (envProps.blockingCells.length > 0) {
        session.queries.setObstacleCells(envProps.blockingCells);
      }
      sequence = 0;
      p2Audio.reset(session.token);
      const normal = d.layout.entryHeading;
      p = { ...d.layout.entry };
    snapRenderP(p);
      angle = Math.atan2(normal.y, normal.x);

      await adapter.mount({
        host,
        playRect,
        world: d,
        sessionToken: session.token,
        bossProfile: entry.bossProfile,
        initialPlayer: d.layout.entry,
        assetUrl,
        signal: fetches.signal,
        onFrame: delta => {
          if (ticket === generation) tick(delta);
        },
        onError: err => {
          if (ticket === generation) fail(err);
        },
      });
      if (ticket !== generation) {
        nextAdapter.destroy();
        return;
      }

      camera = new WorldCamera(playRect, p);
      camera.setProjection(adapter.projection);
      map = new DungeonMinimap(mapHost, legend, assetUrl);
      actionControls.start(session, worldCommand, activeRun!.rewardSeed, false, entry.bossProfile, {
        runId: activeRun!.runId,
        catalog: activeRun!.catalogSnapshot,
        initialBuild: entry.build,
        adaptiveScale: entry.adaptiveScale,
      });
      const settings = controller.getProfile()?.settings;
      if (settings) {
        actionControls.setAuto(settings.autoMain);
        shakeScale = settings.reduceCameraShake ? 0 : 1;
      }
      lastError = '';
      tutorialTracker.advance({ screen: 'inNode', playing: true });
      setPhase('playing');
      session.reveal(p);
      drawWorld();
      map.update(session, p, angle);
      devPanel.refresh();
    } catch (err) {
      if (ticket === generation) fail(err);
    }
  }

  function fail(err: unknown) {
    lastError = err instanceof Error ? err.message : String(err);
    stopWorld();
    overlayMode = 'combat';
    setCombatHudVisible(true);
    setPhase('error');
  }

  openReward.addEventListener('click', () => {
    if (overlayMode !== 'combat' || bossDeathHold) return;
    const live = actionControls.live;
    if (phase === 'playing' && live?.progressSnapshot().draftError) {
      if (live.retryMid().ok) notice = undefined;
      updateP3();
      return;
    }
    if (phase === 'playing' && actionControls.run?.openDraft()) {
      tutorialTracker.advance({ screen: 'inNode', playing: false, draftPending: true, draftOpen: true });
      setPhase('draft');
    }
  }, options);

  openMap.addEventListener('click', () => {
    if (overlayMode === 'combat' && phase === 'playing' && !bossDeathHold) {
      returnToPauseFromMap = false;
      setPhase('map');
    }
  }, options);

  pauseBtn.addEventListener('click', () => requestPause('manual'), options);

  action.addEventListener('click', () => {
    if (overlayMode !== 'combat') return;
    const live = actionControls.live;
    if (phase === 'settling' && live) {
      const verdict = live.progressSnapshot().verdict;
      if (verdict && live.retryClear(worldCommand(), verdict.clearId).ok) {
        handleNodeFinished();
      }
    } else if (phase === 'error' && activeEntry) {
      void enterNode(activeEntry);
    } else if (phase === 'paused' || (phase === 'draft' && actionControls.run?.closeDraft())) {
      resumeFromOverlay('playing');
    }
  }, options);

  window.addEventListener('resize', () => layout(), options);
  media.addEventListener('change', () => layout(true), options);

  root.addEventListener('pointerdown', event => {
    if (closingOverlayPending) {
      event.stopPropagation();
      event.preventDefault();
    }
  }, { capture: true, signal: events.signal });
  window.addEventListener('keydown', event => {
    if (closingOverlayPending) {
      event.stopPropagation();
    }
  }, { capture: true, signal: events.signal });

  root.addEventListener('click', event => {
    const button = event.target instanceof Element && event.target.closest('button');
    if (event.isTrusted && button && !button.disabled) unlockAudio();
  }, { ...options, capture: true });
  window.addEventListener('blur', event => {
    if (event.target !== window) return;
    queueMicrotask(() => {
      if (!document.hasFocus()) requestPause('blur');
    });
  }, options);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      p2Audio.silence();
      requestPause('blur');
    }
    syncMusic();
  }, options);

  const readTelemetry = () => {
    const start = frameDeltasRing.length < MAX_FRAME_SAMPLES ? 0 : frameDeltaCursor;
    const frameDeltasMs: number[] = [];
    for (let i = 0; i < frameDeltasRing.length; i++) {
      frameDeltasMs.push(frameDeltasRing[(start + i) % frameDeltasRing.length]);
    }
    const inputTel = actionControls.telemetry();
    const rendererKind = adapter?.kind ?? resolveRendererKind();
    const rendererBackend = adapter?.backend ?? 'uninitialized';
    return {
      experienceP6: Boolean(fixtureOptions.experienceP6),
      rendererKind,
      rendererBackend,
      simTick: simTickCount,
      liveTick: actionControls.liveFrame?.action.tick ?? null,
      frameDeltaCount: frameDeltaTotal,
      frameDeltasMs,
      lastFrameTimestampMs,
      enqueueTick: inputTel.currentSimTick,
      inputLatencySamples: inputTel.samples,
      totalInputEnqueued: inputTel.totalEnqueued,
      visibleSprites: adapter?.counts().visibleSprites ?? 0,
    };
  };

  const debugHook = {
    telemetry: readTelemetry,
    inspect: () => {
      const rendererKind = adapter?.kind ?? resolveRendererKind();
      const rendererBackend = adapter?.backend ?? 'uninitialized';
      return {
        experienceP6: Boolean(fixtureOptions.experienceP6),
        rendererKind,
        rendererBackend,
        renderer: {
          kind: rendererKind,
          backend: rendererBackend,
          counts: adapter?.counts() ?? null,
        },
        inspectSkills: adapter?.inspectSkills?.() ?? null,
        overlayMode,
        phase,
        pausedByBlur,
        closingOverlayPending,
        shakeScale,
        simTick: simTickCount,
        tutorial: tutorialTracker.snapshot(),
        tutorialVisibleStep:
          overlayMode === 'combat'
            ? tutorialTracker.visibleStep(phase !== 'playing' || closingOverlayPending, 'inNode')
            : tutorialTracker.visibleStep(expeditionUi.isOverlayBlocked(), controller.getScreenState()),
        screenState: controller.getScreenState(),
        hasPendingCommit: controller.hasPendingCommit(),
        profile: controller.getProfile(),
        activeRun: controller.getActiveRun(),
        entry: activeEntry,
        digest,
        lastError,
        camera: camera ? { center: camera.center, zoom: camera.zoom, shakeScale } : null,
        session: session
          ? {
              token: session.token,
              gate: session.gate,
              knownCount: session.knownCount,
              bossDiscovered: session.bossDiscovered,
            }
          : null,
        combat: overlayMode === 'combat' ? actionControls.inspect() : null,
        telemetry: readTelemetry(),
      };
    },
  };
  (window as unknown as Record<string, unknown>).__DR_P5_DEBUG__ = debugHook;
  (window as unknown as Record<string, unknown>).__DR_P6_DEBUG__ = debugHook;

  const devPanel = new DungeonDevPanel(root, {
    getLive: () => actionControls.live ?? undefined,
    getAdapter: () => adapter,
    getBossProfile: () => activeEntry?.bossProfile ?? null,
    getPerf: () => {
      const len = frameDeltasRing.length;
      if (len === 0) return { fps: 0, avgFrameMs: 0, p95FrameMs: 0, simMs: emaSimMs, renderMs: emaRenderMs, uiMs: emaUiMs };
      const count = Math.min(len, 120);
      const samples: number[] = [];
      let sum = 0;
      for (let i = 0; i < count; i++) {
        const idx = (frameDeltaCursor - 1 - i + len) % len;
        const v = frameDeltasRing[idx];
        samples.push(v);
        sum += v;
      }
      samples.sort((a, b) => a - b);
      const avg = sum / count;
      const p95 = samples[Math.min(samples.length - 1, Math.floor(samples.length * 0.95))];
      return {
        fps: avg > 0 ? 1000 / avg : 0,
        avgFrameMs: avg,
        p95FrameMs: p95,
        simMs: emaSimMs,
        renderMs: emaRenderMs,
        uiMs: emaUiMs,
      };
    },
    onSyncAfterAction: () => {
      const live = actionControls.live;
      if (!live || !session || !camera) return;
      actionControls.refreshBuild();
      p = { ...live.player.point };
    snapRenderP(p);
      camera.snap(p);
      session.reveal(p);
      updateP3();
      drawWorld(0);
      map?.update(session, p, angle);
    },
    onSwitchBossProfile: profile => {
      if (!activeEntry) return;
      const targetDepth =
        profile === 'regent'
          ? DUNGEON_REWARDS.finalDepth
          : activeEntry.depth === DUNGEON_REWARDS.finalDepth
            ? 1
            : activeEntry.depth;
      const depthChanged = targetDepth !== activeEntry.depth;
      void enterNode({
        ...activeEntry,
        depth: targetDepth,
        modifiers: depthChanged ? [] : activeEntry.modifiers,
        bossProfile: profile,
        previousBossProfile: null,
      });
    },
  });

  const destroy = () => {
    stopWorld();
    phase = 'exited';
    stopMusicPump();
    events.abort();
    devPanel.dispose();
    expeditionUi.destroy();
    adaptiveMusic?.destroy();
    adaptiveMusic = undefined;
    if (musicContext) {
      void musicContext.close().catch(() => {});
      musicContext = undefined;
    }
    p2Audio.destroy();
    actionControls.destroy();
    delete (window as unknown as Record<string, unknown>).__DR_P5_DEBUG__;
    delete (window as unknown as Record<string, unknown>).__DR_P6_DEBUG__;
    root.replaceChildren();
  };

  window.addEventListener('pagehide', e => {
    if (!e.persisted) destroy();
    else if (overlayMode === 'combat' && phase === 'playing') setPhase('paused');
  }, options);

  // Resume initial screen state (handle reload in any phase)
  const initialScreen = controller.getScreenState();
  const initialRun = controller.getActiveRun();
  if (initialScreen === 'inNode' && initialRun?.entrySnapshot) {
    void enterNode(initialRun.entrySnapshot);
  } else if (initialScreen === 'postBossPending' && initialRun?.pendingBossReward) {
    openPendingBossRewardPanel();
  } else {
    setCombatHudVisible(false);
    overlayMode = 'ui';
    expeditionUi.show();
    layout();
  }

  return destroy;
}

async function generateWorldFromIdentity(identity: MapIdentity, modifiers: ExpeditionEntrySnapshot['modifiers']) {
  const { generateWorld } = await import('./world');
  return generateWorld(identity, modifiers);
}
