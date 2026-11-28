import Phaser from 'phaser';
import { setLocale, t, type Locale, type TranslationKey } from '../i18n';
import { preloadActorArt } from '../game/ActorArt';
import { FIXED_STEP } from '../game/movement';
import { DUNGEON_CLEAR, DUNGEON_FLASK } from '../game/config/dungeonEncounters';
import { DUNGEON_REWARDS } from '../game/config/dungeonResolution';
import { checkBossEntry } from '../game/dungeon/bossEntry';
import { WorldCamera, type Rect } from '../game/dungeon/camera';
import { DungeonEnvironment, loadDungeonMetadata, queueDungeonArt } from '../game/dungeon/environment';
import {
  defaultStorageAccess,
  type ExpeditionEntrySnapshot,
} from '../game/dungeon/expeditionProfile';
import { ExpeditionController, type NodeOutcomeEnvelope } from '../game/dungeon/expeditionRun';
import { collectPathModifiers } from '../game/dungeon/expeditionTree';
import type { Point } from '../game/dungeon/geometry';
import { DungeonP2Audio } from '../game/dungeon/p2Audio';
import type { MapIdentity } from '../game/dungeon/roster';
import { WorldSession } from '../game/dungeon/session';
import { resolveDungeonNodeStats } from '../game/dungeon/skillStats';
import { DungeonSkillView, queueDungeonSkillArt } from '../game/dungeon/skillView';
import { DungeonView } from '../game/dungeon/view';
import { DungeonExpeditionUi } from '../ui/DungeonExpeditionUi';
import { DungeonMinimap } from '../ui/DungeonMinimap';
import { DungeonP3Panel } from '../ui/DungeonP3Panel';
import { format as formatP3, mountDungeonActionControls, p3Glyph } from './dungeonActionFixture';
import '../ui/dungeon.css';
import '../ui/dungeonP3.css';
import '../ui/dungeonP5.css';

type CombatPhase = 'idle' | 'loading' | 'playing' | 'paused' | 'draft' | 'map' | 'error' | 'settling' | 'exited';
type OverlayMode = 'ui' | 'combat' | 'bossReward' | 'buildEditor';
type PanelRunArg = Parameters<DungeonP3Panel['render']>[1];

const flaskNotices = { full: 'p2FlaskFull', 'low-charge': 'p2FlaskChargeLow', reuse: 'p2FlaskReusing' } as const;
const noticeTicks = Math.ceil(2 / FIXED_STEP);

function locate(el: HTMLElement, r: Rect) {
  Object.assign(el.style, { left: r.x + 'px', top: r.y + 'px', width: r.width + 'px', height: r.height + 'px' });
}

export function mountDungeonExpeditionFixture(
  root: HTMLElement,
  assetUrl = (path: string) => import.meta.env.BASE_URL + path,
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

  dialog.dataset.inputBlock = '';

  const media = matchMedia('(pointer:coarse)');
  const events = new AbortController();
  const options = { signal: events.signal };

  let overlayMode: OverlayMode = 'ui';
  let phase: CombatPhase = 'idle';
  let generation = 0;
  let sequence = 0;
  let game: Phaser.Game | undefined;
  let session: WorldSession | undefined;
  let camera: WorldCamera | undefined;
  let view: DungeonView | undefined;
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
  let angle = Math.PI / 2;
  let playRect: Rect = { x: 0, y: 0, width: 1, height: 1 };
  let aimPoint: Point | null = null;
  let activeEntry: ExpeditionEntrySnapshot | null = null;
  let activeIdentity: MapIdentity | null = null;
  let rewardError: string | null = null;
  let buildEditorError: string | null = null;
  let closingOverlayPending = false;
  let bossDeathHold: { outcome: NodeOutcomeEnvelope; elapsedMs: number; durationMs: number } | null = null;

  const p2Audio = new DungeonP2Audio(assetUrl);
  const requestPause = () => {
    if (overlayMode === 'combat' && phase === 'playing' && !bossDeathHold) setPhase('paused');
  };
  const actionControls = mountDungeonActionControls(
    root,
    requestPause,
    null,
    assetUrl,
    true,
    () => p2Audio.unlock(),
    false,
    null,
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
    if (!visible) feedback.hidden = true;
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
        expeditionUi.show();
        return;
      }
      if (overlayMode === 'bossReward') return;
      if (phase === 'draft' && !actionControls.run?.closeDraft()) return;
      setPhase(actionControls.live?.status === 'victory' ? 'paused' : 'playing');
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
      if (overlayMode === 'combat') actionControls.refreshBuild();
    },
    () => {},
  );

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
    onResumePendingBossReward: () => {
      openPendingBossRewardPanel();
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
    mapHost.dataset.gateLabel = gateDetail ? gateName + ' · ' + gateDetail : gateName;
    const depthNum = activeEntry?.depth ?? 1;
    const depthText = formatP3('p3Depth', String(depthNum).padStart(2, '0'), String(DUNGEON_REWARDS.finalDepth).padStart(2, '0'));
    const depthLine = progress.querySelector('b')!;
    if (depthLine.textContent !== depthText) depthLine.textContent = depthText;
    const boss = actionControls.liveFrame?.boss;
    const percent = (live ? Math.floor : Math.round)(state.killed * 100 / state.totalKill) + '%';
    const gateStatus = gateDetail ? percent + ' · ' + gateDetail : gateName + ' · ' + percent;
    const statusLine = progress.querySelector('small')!;
    const value = boss && !boss.terminal ? gateName + ' · ' + Math.ceil(boss.hp) + '/' + boss.maxHP : gateStatus;
    if (statusLine.textContent !== value) statusLine.textContent = value;
    const rewardText = t(live?.draftError ? 'worldRetry' : 'p3OpenReward');
    if (openReward.textContent !== rewardText) openReward.textContent = rewardText;
    openReward.hidden = !run.state.pending && !live?.draftError || actionControls.live?.status === 'postBoss';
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
      feedback.toggleAttribute('data-flask-feedback', !!notice?.flask);
      feedback.hidden = !message;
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
  }

  function drawWorld(deltaMs = 0) {
    if (!view || !camera || !session) return;
    const skillFrame = actionControls.render(session, camera, p, facing());
    view.render(camera, session.gate, p, angle, lastMove, aimPoint, undefined, deltaMs, skillFrame,
      actionControls.live ?? undefined, session.queries);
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
    if (overlayMode !== 'combat') return true;
    if (playRect.width <= 0 || playRect.height <= 0) {
      stopWorld();
      lastError = 'INVALID_PLAY_RECT';
      setPhase('error');
      return false;
    }
    locate(host, playRect);
    locate(dialog, playRect);
    aimPoint = null;
    dtBank = 0;
    dropDelta = true;
    camera?.resize(playRect, p);
    game?.scale?.resize(playRect.width, playRect.height);
    drawWorld();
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
    view?.destroy();
    view = undefined;
    map?.destroy();
    map = undefined;
    camera = undefined;
    if (game) {
      game.destroy(true);
      game = undefined;
    }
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
    if (overlayMode !== 'combat' || phase !== 'playing' || !session || !camera || !view || !map) return;
    const elapsed = dropDelta ? 0 : Math.min(0.1, dt / 1000);
    dropDelta = false;
    if (bossDeathHold) {
      bossDeathHold.elapsedMs += elapsed * 1000;
      dtBank += elapsed;
      while (dtBank + 1e-10 >= FIXED_STEP) {
        dtBank -= FIXED_STEP;
        view.advanceDeathHold();
      }
      if (bossDeathHold.elapsedMs >= bossDeathHold.durationMs) {
        finalizeNodeOutcome(bossDeathHold.outcome);
        return;
      }
      camera.update(p, null, elapsed, false);
      drawWorld(elapsed * 1000);
      map.update(session, p, angle);
      updateP3();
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

    while (dtBank + 1e-10 >= FIXED_STEP) {
      if (freezing()) { syncFreeze(); break; }
      stepped = true;
      dtBank -= FIXED_STEP;
      const frame = actionControls.step(session, camera, p, facing(), moveWorld);
      if (frame) wantsMove = face(frame.move, frame.manualDirection);
      const live = actionControls.live;
      const liveFrame = actionControls.liveFrame;
      if (live) {
        if (liveFrame) view.advanceP2(live, liveFrame, camera);
        if (liveFrame?.entry) camera.snap(live.player.point);
        else walked += Math.hypot(live.player.point.x - p.x, live.player.point.y - p.y);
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
    p2Audio.flush();
    if (stepped || !wantsMove) lastMove = walked > 0.1;
    view.advancePlayerWalk(walked);
    camera.update(p, aimPoint, elapsed, phase === 'playing');
    drawWorld(elapsed * 1000);
    map.update(session, p, angle);
    updateP3();
  }

  async function enterNode(entry: ExpeditionEntrySnapshot) {
    const activeRun = controller.getActiveRun();
    if (!activeRun || activeRun.phase !== 'inNode' || !activeRun.entrySnapshot) return;

    closeOverlayPanel();
    expeditionUi.hide();
    overlayMode = 'combat';
    setCombatHudVisible(true);
    stopWorld();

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
      const [kit, p2View] = await Promise.all([
        loadDungeonMetadata(assetUrl, fetches.signal),
        import('../game/dungeon/p2View'),
      ]);
      if (ticket !== generation) return;
      digest = output.digest;
      const d = output.definition;
      const mount = document.createElement('div');
      host.replaceChildren(mount);

      class ExpeditionScene extends Phaser.Scene {
        preload() {
          queueDungeonArt(this, kit, assetUrl);
          preloadActorArt(this, assetUrl);
          queueDungeonSkillArt(this, assetUrl, true);
          p2View.queueDungeonP2Art(this, assetUrl, entry.bossProfile);
        }

        create() {
          if (ticket !== generation) return;
          try {
            if (!this.textures.exists('occult-actors')) throw Error('Missing actor atlas');
            session = new WorldSession(d);
            sequence = 0;
            p2Audio.reset(session.token);
            const normal = d.layout.entryHeading;
            p = { ...d.layout.entry };
            angle = Math.atan2(normal.y, normal.x);
            const skillView = new DungeonSkillView(this, true);
            camera = new WorldCamera(playRect, p);
            view = new DungeonView(this, d, new DungeonEnvironment(this, d, kit, session.token), skillView, p2View.DungeonP2View);
            map = new DungeonMinimap(mapHost, legend, assetUrl);
            actionControls.start(session, worldCommand, activeRun!.rewardSeed, false, entry.bossProfile, {
              runId: activeRun!.runId,
              catalog: activeRun!.catalogSnapshot,
              initialBuild: entry.build,
              adaptiveScale: entry.adaptiveScale,
            });
            const settings = controller.getProfile()?.settings;
            if (settings) actionControls.setAuto(settings.autoMain);
            lastError = '';
            setPhase('playing');
            session.reveal(p);
            drawWorld();
            map.update(session, p, angle);
          } catch (err) {
            fail(err);
          }
        }

        update(_time: number, delta: number) {
          if (ticket === generation) tick(delta);
        }
      }

      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: mount,
        width: playRect.width,
        height: playRect.height,
        scene: ExpeditionScene,
        banner: false,
        backgroundColor: '#060910',
        pixelArt: true,
        audio: { noAudio: true },
        input: { keyboard: false, mouse: false, touch: false },
        scale: { mode: Phaser.Scale.NONE, autoCenter: Phaser.Scale.NO_CENTER },
      });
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
    if (phase === 'playing' && actionControls.run?.openDraft()) setPhase('draft');
  }, options);

  openMap.addEventListener('click', () => {
    if (overlayMode === 'combat' && phase === 'playing' && !bossDeathHold) setPhase('map');
  }, options);

  pauseBtn.addEventListener('click', requestPause, options);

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
      setPhase('playing');
    }
  }, options);

  window.addEventListener('resize', () => layout(), options);
  media.addEventListener('change', () => layout(true), options);

  root.addEventListener('click', event => {
    const button = event.target instanceof Element && event.target.closest('button');
    if (event.isTrusted && button && !button.disabled) p2Audio.unlock();
  }, { ...options, capture: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) p2Audio.silence();
  }, options);

  const debugHook = {
    inspect: () => ({
      overlayMode,
      phase,
      screenState: controller.getScreenState(),
      hasPendingCommit: controller.hasPendingCommit(),
      profile: controller.getProfile(),
      activeRun: controller.getActiveRun(),
      entry: activeEntry,
      digest,
      lastError,
      session: session
        ? {
            token: session.token,
            gate: session.gate,
            knownCount: session.knownCount,
            bossDiscovered: session.bossDiscovered,
          }
        : null,
      combat: overlayMode === 'combat' ? actionControls.inspect() : null,
    }),
  };
  (window as unknown as Record<string, unknown>).__DR_P5_DEBUG__ = debugHook;

  const destroy = () => {
    stopWorld();
    phase = 'exited';
    events.abort();
    expeditionUi.destroy();
    p2Audio.destroy();
    actionControls.destroy();
    delete (window as unknown as Record<string, unknown>).__DR_P5_DEBUG__;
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
  const { generateWorld } = await import('../game/dungeon/world');
  return generateWorld(identity, modifiers);
}
