import Phaser from 'phaser';
import { setLocale, t, tf, type Locale, type TranslationKey } from '../i18n';
import { preloadActorArt } from '../game/ActorArt';
import { FIXED_STEP, PLAYER_RADIUS, PLAYER_SPEED } from '../game/movement';
import { DUNGEON_REWARDS } from '../game/config/dungeonResolution';
import { DUNGEON_CLEAR, DUNGEON_FLASK } from '../game/config/dungeonEncounters';
import { WorldCamera, fixtureLanes, type Rect } from '../game/dungeon/camera';
import { DungeonEnvironment, loadDungeonMetadata, queueDungeonArt } from '../game/dungeon/environment';
import { DungeonInput } from '../game/dungeon/input';
import { DungeonP2Audio } from '../game/dungeon/p2Audio';
import { WorldSession } from '../game/dungeon/session';
import { BOSS_ENTRY_CASES, checkBossEntry, type BossEntryPayload } from '../game/dungeon/bossEntry';
import { isBossProfileId, type BossProfileId } from '../game/dungeon/bossProfile';
import type { MapIdentity, Modifier } from '../game/dungeon/roster';
import { DungeonView } from '../game/dungeon/view';
import { generateWorld } from '../game/dungeon/world';
import { DungeonMinimap } from '../ui/DungeonMinimap';
import type * as dungeonP3 from './dungeonActionFixture';
import type { Point } from '../game/dungeon/geometry';
import { DungeonSkillView, queueDungeonSkillArt } from '../game/dungeon/skillView';
import '../ui/dungeon.css';

type Phase = 'loading' | 'playing' | 'paused' | 'draft' | 'map' | 'error' | 'settling' | 'victory' | 'defeat' | 'exited';
const flaskNotices = { full: 'p2FlaskFull', 'low-charge': 'p2FlaskChargeLow', reuse: 'p2FlaskReusing' } as const;
const noticeTicks = Math.ceil(2 / FIXED_STEP);
function locate(el: HTMLElement, r: Rect) { Object.assign(el.style, { left: r.x + 'px', top: r.y + 'px', width: r.width + 'px', height: r.height + 'px' }); }

export function mountDungeonFixture(root: HTMLElement, assetUrl = (path: string) => import.meta.env.BASE_URL + path,
  actionUi?: typeof dungeonP3, p2 = false, p4 = false) {
  const p3 = actionUi !== undefined;
  const query = new URLSearchParams(location.search);
  const skillReview = p2 && query.get('review') === 'vfx';
  const reviewLoadout = skillReview ? query.get('loadout') : null;
  const legacy = !p3 && query.get('rev') === '1';
  // P4 diagnostic entry: profile and case come from the URL, never from save/tree. Depth/previous profile are injected by case.
  const profileParam = p4 ? query.get('profile') ?? 'warden' : 'warden';
  const profile: BossProfileId = isBossProfileId(profileParam) ? profileParam : 'warden';
  const p4Case = BOSS_ENTRY_CASES[profile];
  const p4Gate = p4 && query.get('case') === 'gate';
  const depth = p4 ? p4Case.depth : !p2 && query.has('depth') ? Number(query.get('depth')) : 1;
  const ascension = !p2 && query.has('asc') ? Number(query.get('asc')) : 0;
  const rewardSeed = !p2 && query.has('rewardSeed') ? Number(query.get('rewardSeed')) : 42;
  const modifiers: readonly Modifier[] = !p2 && p3 && query.get('mods') === '1' ? [
    { id: 'B01', depth: 1, numerator: 7, denominator: 2 },
    { id: 'B05', depth: 1, numerator: 7, denominator: 2 },
  ] : [];
  let scenario = !p2 ? query.get('scenario') ?? 'explore' : p4Gate ? 'gate' : 'explore';
  const seeds = new Set<number>();
  const seedBuffer = new Uint32Array(1);
  function freshSeed() {
    do {
      crypto.getRandomValues(seedBuffer);
    } while (seedBuffer[0] === 0 || seeds.has(seedBuffer[0]));
    return seedBuffer[0];
  }
  function makeIdentity(seed: number): MapIdentity {
    seeds.add(seed);
    return {
      worldSpecVersion: 1, generatorVersion: legacy ? 2 : 3, mapSeed: seed, depth, ascension,
      nodeId: 'dr-world-' + seed + (legacy ? '-g2' : '-g3'),
      modifierSnapshotId: modifiers.length ? 'p3-injected-b01-b05' : seed === 808 ? 'geometry-isolation-c00' : 'geometry-isolation-' + seed
    };
  }
  const p4Injected = p4 ? [...(p4Case.depth > 1 ? ['depth', 'previous'] : []), ...(p4Gate ? ['progress', 'position'] : [])] : [];
  let identity = makeIdentity(p2 ? 808 : query.has('seed') ? Number(query.get('seed')) : legacy ? 808 : freshSeed());
  const p4Payload = (): BossEntryPayload => ({ version: 1, identity, modifiers, profile: profileParam as BossProfileId,
    previousProfile: p4Case.previousProfile, injected: p4Injected });
  root.className = 'dungeon-fixture';
  root.innerHTML = `<div class="dungeon-inset-probe"></div><header class="lane dungeon-header"><h1></h1><button data-new></button><button data-gate-test></button><button data-reset></button><button data-lang></button><button data-pause></button></header>
    <aside class="lane dungeon-hud"><div class="dungeon-copy"><strong data-mode></strong><p data-seed></p><p data-scenario></p><p class="legend" role="status"></p></div></aside>
    <div class="lane dungeon-map"></div><div class="lane dungeon-play"></div>
    <div class="lane dungeon-pad" data-move></div><div class="lane dungeon-pad" data-aim></div><div class="lane dungeon-keys"></div>
    <section class="lane dungeon-dialog" aria-live="polite"><p></p><button></button></section>`;
  const get = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const header = get('header'), hud = get('aside'), host = get('.dungeon-play'), mapHost = get('.dungeon-map'), legend = get('.legend');
  const reset = get<HTMLButtonElement>('[data-reset]'), lang = get<HTMLButtonElement>('[data-lang]'), pause = get<HTMLButtonElement>('[data-pause]');
  const nextDungeon = get<HTMLButtonElement>('[data-new]'), gateTest = get<HTMLButtonElement>('[data-gate-test]');
  const move = get('[data-move]'), aim = get('[data-aim]'), keys = get('.dungeon-keys'), dialog = get('.dungeon-dialog'), action = get<HTMLButtonElement>('.dungeon-dialog button');
  const media = matchMedia('(pointer:coarse)'), events = new AbortController(), options = { signal: events.signal };
  let locale: Locale = query.get('lang') === 'en' ? 'en' : 'vi', phase: Phase = 'loading', generation = 0, sequence = 0;
  let game: Phaser.Game | undefined, session: WorldSession | undefined, camera: WorldCamera | undefined, view: DungeonView | undefined;
  let map: DungeonMinimap | undefined, fetches: AbortController | undefined, digest = '', lastError = '', dtBank = 0, dropDelta = true, lastMove = false;
  let p = { x: 0, y: 0 }, angle = Math.PI / 2, playRect: Rect = { x: 0, y: 0, width: 1, height: 1 };
  let aimPoint: { x: number; y: number } | null = null;
  const requestPause = () => { if (phase === 'playing') setPhase('paused'); };
  let tools: HTMLElement | undefined, progress: HTMLElement | undefined;
  let openMap: HTMLButtonElement | undefined, openReward: HTMLButtonElement | undefined;
  let debug: HTMLButtonElement | undefined;
  let feedback: HTMLElement | undefined, p4Label: HTMLElement | undefined, wasFrozen = false;
  let notice: { key: TranslationKey; until: number; flask: boolean } | undefined;
  if (actionUi) {
    root.classList.add('dungeon-actions-fixture');
    root.classList.toggle('dungeon-p2-hud', p2);
    header.hidden = hud.hidden = keys.hidden = true;
    const vitals = root.appendChild(document.createElement('div'));
    vitals.className = 'p3-vitals';
    vitals.dataset.inputBlock = vitals.dataset.p3WorldOverlay = '';
    vitals.innerHTML = '<img alt=""><div><div class="p3-hp"><span aria-hidden="true">♥</span><b></b><small></small></div><progress></progress></div>';
    if (p2) {
      const hot = vitals.querySelector('.p3-hp')!.appendChild(document.createElement('span'));
      hot.className = 'p2-hot-marker';
      hot.textContent = '+';
      hot.setAttribute('role', 'img');
      hot.hidden = true;
    }
    vitals.querySelector('img')!.src = assetUrl('assets/dungeon/p3/hp-portrait-v1.webp');
    progress = root.appendChild(document.createElement('div'));
    progress.className = 'p3-chapter';
    progress.dataset.inputBlock = progress.dataset.p3WorldOverlay = '';
    progress.innerHTML = '<b></b><small></small>';
    tools = root.appendChild(document.createElement('nav'));
    tools.className = 'p3-tools';
    const utility = (contents: string) => {
      const button = tools!.appendChild(document.createElement('button'));
      button.type = 'button'; button.dataset.inputBlock = button.dataset.p3WorldOverlay = '';
      button.innerHTML = contents;
      return button;
    };
    openReward = utility('');
    openReward.className = 'p3-reward';
    openMap = utility('<svg viewBox="0 0 24 24" class="p3-glyph" aria-hidden="true"><path d="M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15"/></svg>');
    openMap.dataset.p3Map = '';
    const auto = utility('<small></small>');
    auto.prepend(actionUi.p3Glyph(assetUrl)('auto'));
    auto.dataset.actionAuto = '';
    const stop = utility('<span aria-hidden="true" class="p3-pause-mark"></span>');
    stop.dataset.p3Pause = '';
    stop.title = '';
    const hint = root.appendChild(document.createElement('p'));
    hint.dataset.p3Keys = hint.dataset.p3WorldOverlay = '';
    if (p2) {
      feedback = root.appendChild(document.createElement('p'));
      feedback.className = 'p2-fixture-feedback';
      feedback.setAttribute('role', 'status');
      feedback.hidden = true;
    }
    if (p4) {
      p4Label = root.appendChild(document.createElement('p'));
      p4Label.className = 'p4-label';
      p4Label.dataset.p3WorldOverlay = '';
    }
    debug = document.createElement('button');
    debug.type = 'button'; debug.dataset.fixtureMilestone = '';
    dialog.dataset.inputBlock = '';
    mapHost.hidden = true;
  }
  const p2Audio = p2 ? new DungeonP2Audio(assetUrl) : undefined;
  const actionControls = actionUi?.mountDungeonActionControls(root, requestPause, p2 ? null : query.get('actions'), assetUrl, p2,
    p2Audio && (() => p2Audio.unlock()), skillReview, reviewLoadout);
  const panel = actionUi && new actionUi.DungeonP3Panel(dialog, assetUrl,
    () => {
      if (phase === 'draft' && !actionControls?.run?.closeDraft()) return;
      setPhase(actionControls?.live?.status === 'victory' ? 'victory' : 'playing');
    },
    next => { locale = next; labels(); },
    () => actionControls?.refreshBuild(),
    parent => {
      if (p2) { parent.append(reset); return; }
      const diagnostics = document.createElement('div');
      diagnostics.className = 'p3-fixture-options';
      const label = document.createElement('small');
      label.textContent = t('dungeonFixtureInjected') + ' · ' + t('worldSeed') + ' ' + identity.mapSeed;
      diagnostics.append(label, debug!, reset);
      parent.append(diagnostics);
    });
  const input = p3 ? null : new DungeonInput(host, move, aim, requestPause);
  const facing = () => ({ x: Math.cos(angle), y: Math.sin(angle) });
  function worldCommand() { return { identity, token: session!.token, sequence: ++sequence }; }

  function updateP3() {
    const run = actionControls?.run;
    if (!actionUi || !actionControls || !debug || !session || !run) return;
    const live = actionControls.live?.progressSnapshot();
    const state = live ?? run.progressSnapshot(actionControls.playerAlive());
    const gateName = t(({locked: 'bossGateLocked', open: 'bossGateOpen', engaged: 'bossGateEngaged', cleared: 'bossGateCleared'} as const)[session.gate]);
    const waiting = session.gate === 'locked' && live?.draftPending && live.killed * 100 >= DUNGEON_CLEAR.killPercent * live.totalKill;
    const gateDetail = waiting ? t(live.draftError ? 'p2DraftRetry' : 'p2DraftPending') : '';
    mapHost.dataset.gateLabel = gateDetail ? gateName + ' · ' + gateDetail : gateName;
    const depthText = actionUi.format('p3Depth', String(depth).padStart(2, '0'), String(DUNGEON_REWARDS.finalDepth).padStart(2, '0'));
    const depthLine = progress!.querySelector('b')!;
    if (depthLine.textContent !== depthText) depthLine.textContent = depthText;
    const boss = actionControls.liveFrame?.boss;
    const percent = (live ? Math.floor : Math.round)(state.killed * 100 / state.totalKill) + '%';
    const gateStatus = gateDetail ? percent + ' · ' + gateDetail : gateName + ' · ' + percent;
    const statusLine = progress!.querySelector('small')!;
    const value = boss && !boss.terminal ? gateName + ' · ' + Math.ceil(boss.hp) + '/' + boss.maxHP : gateStatus;
    if (statusLine.textContent !== value) statusLine.textContent = value;
    const rewardText = t(live?.draftError ? 'worldRetry' : 'p3OpenReward');
    if (openReward!.textContent !== rewardText) openReward!.textContent = rewardText;
    openReward!.hidden = !run.state.pending && !live?.draftError || actionControls.live?.status === 'postBoss';
    if (feedback && live) {
      if (notice && (live.tick >= notice.until ||
        notice.key === 'p2FlaskFull' && live.hp < live.maxHP ||
        notice.key === 'p2FlaskChargeLow' && live.flask.charge >= DUNGEON_FLASK.cost ||
        notice.key === 'p2FlaskReusing' && live.tick >= live.flask.reuseReadyTick)) notice = undefined;
      const key = notice?.key ?? (live.draftError ? 'p2DraftRetry' : null);
      const message = phase === 'playing' && key ? t(key) : '';
      if (feedback.textContent !== message) feedback.textContent = message;
      feedback.toggleAttribute('data-flask-feedback', !!notice?.flask);
      feedback.hidden = !message;
    }
    debug.hidden = p2 || !state.alive || !!run.state.pending || session.gate === 'cleared' ||
      (session.gate !== 'engaged' && !!run.state.receipts.mid);
    debug.textContent = t(session.gate === 'engaged' ? 'dungeonFixtureInjectBoss' : 'dungeonFixtureInjectMid');
  }

  function labels() {
    setLocale(locale); document.title = t('worldFixtureTitle'); get('h1').textContent = legacy ? t('worldFixtureTitle') : t('worldTitleShort');
    get('[data-mode]').textContent = t(p3 ? 'dungeonActionFixtureMode' : 'worldFixtureMode');
    get('[data-scenario]').textContent = p3 ? t('dungeonFixtureInjected') : scenario === 'gate' ? t('worldInjectedGate') : scenario === 'pending' ? t('worldInjectedPending') : scenario === 'clear' ? t('worldInjectedClear') : '';
    get('[data-seed]').textContent = legacy ? '' : t('worldSeed') + ' ' + identity.mapSeed;
    nextDungeon.hidden = gateTest.hidden = legacy || p2;
    nextDungeon.disabled = gateTest.disabled = phase === 'loading';
    nextDungeon.textContent = t('worldNewShort'); nextDungeon.title = t('worldNewDungeon'); nextDungeon.setAttribute('aria-label', nextDungeon.title);
    gateTest.textContent = t('worldGateShort'); gateTest.title = t(scenario === 'gate' ? 'worldExplore' : 'worldGateTest');
    gateTest.setAttribute('aria-label', gateTest.title);
    gateTest.setAttribute('aria-pressed', String(scenario === 'gate'));
    reset.textContent = t('worldReset'); reset.setAttribute('aria-label', t('worldReset')); reset.title = t('worldReset');
    lang.textContent = t('worldLocaleShort'); lang.setAttribute('aria-label', t('language')); lang.title = t('language');
    const toggle = phase === 'paused' ? 'resume' : 'pause'; pause.textContent = t(phase === 'paused' ? 'resume' : 'worldPauseShort'); pause.setAttribute('aria-label', t(toggle)); pause.title = t(toggle);
    move.textContent = t('move'); move.setAttribute('aria-label', t('touchMove')); aim.textContent = t('aim'); aim.setAttribute('aria-label', t('worldAim'));
    keys.textContent = t(p3 ? 'dungeonActionKeys' : 'worldKeys'); mapHost.setAttribute('aria-label', t('dungeonMap'));
    dialog.hidden = phase === 'playing' || phase === 'exited'; get('.dungeon-dialog p').textContent = t(phase === 'error' ? 'worldLoadFailed' : phase === 'paused' ? 'pause' : 'worldLoading');
    if (p4 && phase === 'error' && lastError) get('.dungeon-dialog p').textContent = tf('dungeonP4Rejected', { reason: lastError });
    action.hidden = phase !== 'paused' && phase !== 'error'; action.textContent = t(phase === 'error' ? 'worldRetry' : 'resume');
    pause.disabled = phase !== 'playing' && phase !== 'paused'; reset.disabled = phase === 'loading';
    actionControls?.labels();
    if (p4Label) p4Label.textContent = tf('dungeonP4Label', { profile, depth, injected: p4Injected.length ? p4Injected.join(', ') : '—' });
    if (panel) {
      const panelKind = phase === 'paused' ? 'pause' : phase === 'draft' || phase === 'map' ? phase : null;
      get('.p3-vitals progress').setAttribute('aria-label', t('p3Health'));
      openMap!.title = t('dungeonMap');
      get('[data-action-auto] small').textContent = t('p3Auto');
      get('[data-p3-pause]').title = t('pause');
      openReward!.textContent = t('p3OpenReward');
      updateP3();
      if (!session) openReward!.hidden = true;
      const overlays = [...tools!.querySelectorAll('button'), ...actionControls!.controls.querySelectorAll('button')];
      if (!panelKind) for (const button of overlays) button.inert = phase !== 'playing';
      const message = get('.dungeon-dialog > p');
      message.hidden = action.hidden = !!panelKind || phase === 'playing';
      if (phase === 'error') action.hidden = false;
      if (phase === 'settling' || phase === 'victory' || phase === 'defeat') {
        message.textContent = t(phase === 'settling' ? 'p2CheckpointRetry' : phase);
        action.textContent = t(phase === 'settling' ? 'worldRetry' : 'worldReset');
        action.hidden = false;
      }
      panel.render(panelKind, actionControls?.run ?? null, session?.token, mapHost);
      if (panelKind) for (const button of overlays) button.inert = true;
    }
    if (session && map) map.update(session, p, angle);
  }
  function setPhase(next: Phase) {
    phase = next; root.dataset.phase = phase; dtBank = 0; dropDelta = true; aimPoint = null;
    if (next !== 'playing') p2Audio?.silence();
    if (!p3 || (next !== 'playing' && next !== 'paused' && next !== 'draft' && next !== 'map')) lastMove = false;
    if (!p2) session?.setPlaying(next === 'playing');
    input?.setPlaying(next === 'playing');
    actionControls?.setPlaying(next === 'playing');
    if (next === 'playing' && actionControls) actionControls.fixtureRun?.syncGate(actionControls.playerAlive());
    if (camera && next !== 'playing') camera.update(p, null, 0, false);
    if (p3 && next !== 'playing') drawWorld();
    if (next !== 'playing') {
      notice = undefined;
      if (feedback) feedback.hidden = true;
    }
    labels();
  }
  function drawWorld(deltaMs = 0) {
    if (!view || !camera || !session) return;
    const skillFrame = actionControls?.render(session, camera, p, facing());
    view.render(camera, session.gate, p, angle, lastMove, aimPoint, undefined, deltaMs, skillFrame,
      actionControls?.live ?? undefined, session.queries);
  }
  function layout(refreshModality = false) {
    const inset = getComputedStyle(get('.dungeon-inset-probe')), touch = media.matches;
    const safeArea = { top: parseFloat(inset.paddingTop), right: parseFloat(inset.paddingRight), bottom: parseFloat(inset.paddingBottom), left: parseFloat(inset.paddingLeft) };
    const lanes = fixtureLanes(root.clientWidth, root.clientHeight, touch, safeArea);
    playRect = p3 ? { x: 0, y: 0, width: root.clientWidth, height: root.clientHeight } : lanes.play;
    if (playRect.width <= 0 || playRect.height <= 0) { stopWorld(); lastError = 'INVALID_PLAY_RECT'; setPhase('error'); return false; }
    if (!p3) { locate(header, lanes.header); locate(hud, lanes.hud); locate(mapHost, lanes.map); }
    locate(host, playRect); locate(dialog, playRect);
    locate(move, lanes.move); locate(aim, lanes.aim); locate(keys, lanes.move);
    move.hidden = aim.hidden = p3 || !touch; keys.hidden = p3 || touch; root.classList.toggle('landscape', lanes.landscape);
    input?.reset(); actionControls?.layout(safeArea, refreshModality ? touch : undefined); aimPoint = null; dtBank = 0; dropDelta = true;
    camera?.resize(playRect, p); game?.scale?.resize(playRect.width, playRect.height);
    drawWorld();
    return true;
  }
  function stopWorld() {
    generation++; fetches?.abort(); fetches = undefined; input?.setPlaying(false); actionControls?.setPlaying(false);
    p2Audio?.reset();
    actionControls?.stop();
    session?.exit(); session = undefined;
    view?.destroy(); view = undefined; map?.destroy(); map = undefined; camera = undefined;
    if (game) { game.destroy(true); game = undefined; } host.replaceChildren(); mapHost.replaceChildren(); legend.textContent = ''; digest = '';
  }
  function tick(dt: number) {
    if (phase !== 'playing' || !session || !camera || !view || !map) return;
    const elapsed = dropDelta ? 0 : Math.min(.1, dt / 1000); dropDelta = false; dtBank += elapsed;
    const control = input?.sample(camera, p);
    let wantsMove = lastMove;
    function face(moveIntent: Point, aimIntent: Point | null) {
      aimPoint = aimIntent;
      wantsMove = moveIntent.x !== 0 || moveIntent.y !== 0;
      if (aimIntent) angle = Math.atan2(aimIntent.y, aimIntent.x);
      else if (wantsMove) angle = Math.atan2(moveIntent.y, moveIntent.x);
    }
    if (control) face(control.move, control.aim);
    let stepped = false;
    let walked = 0;
    // Regent transform: the encounter owns a presentation freeze. Only foreground, unpaused time counts; input is dropped on both edges.
    const freezing = () => actionControls?.live?.frozen === true;
    const syncFreeze = () => {
      const frozen = freezing();
      if (frozen === wasFrozen) return;
      wasFrozen = frozen;
      actionControls?.flushInput();
      dtBank = 0; dropDelta = true;
    };
    if (freezing()) { syncFreeze(); actionControls!.live!.advanceFreeze(elapsed * 1000, !document.hidden); syncFreeze(); dtBank = 0; }
    function moveWorld(delta: Point) {
      // Both fixtures share K-W movement and gate admission.
      const current = session!;
      const dest = current.queries.move(p, delta, PLAYER_RADIUS, 'world');
      const request = current.approach(p, dest);
      if (request) {
        const resolved = current.resolveEntry(worldCommand(), request, true, dest);
        if (resolved.ok) {
          p = { ...resolved.position }; camera!.snap(p);
          if (!p3 && scenario === 'clear') current.clear(worldCommand());
          if (p3) updateP3();
        }
      } else if (current.gate !== 'open' || !current.insideBoss(dest)) {
        walked += Math.hypot(dest.x - p.x, dest.y - p.y);
        p = { ...dest };
      }
      return { point: p, zone: current.insideBoss(p) ? 'boss' as const : 'dungeon' as const };
    }
    while (dtBank + 1e-10 >= FIXED_STEP) {
      if (freezing()) { syncFreeze(); break; }
      stepped = true;
      dtBank -= FIXED_STEP;
      if (control) moveWorld({ x: control.move.x * PLAYER_SPEED * FIXED_STEP, y: control.move.y * PLAYER_SPEED * FIXED_STEP });
      const frame = actionControls?.step(session, camera, p, facing(), moveWorld);
      if (frame) face(frame.move, frame.manualDirection);
      const live = actionControls?.live, liveFrame = actionControls?.liveFrame;
      if (live) {
        if (liveFrame) view.advanceP2(live, liveFrame, camera);
        if (liveFrame?.entry) camera.snap(live.player.point);
        else walked += Math.hypot(live.player.point.x - p.x, live.player.point.y - p.y);
        p = live.player.point;
        if (live.status !== 'playing') {
          const next = live.status === 'postBoss' ? 'draft' : live.status === 'fault' ? 'error' : live.status;
          setPhase(next === 'paused' ? 'paused' : next);
          if (liveFrame) p2Audio?.collect(liveFrame, live.player.id, next === 'defeat' ? 'defeat' : 'silent');
          break;
        }
        if (liveFrame) {
          p2Audio?.collect(liveFrame, live.player.id, 'playing');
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
    p2Audio?.flush();
    if (stepped || !wantsMove) lastMove = walked > 0.1;
    view.advancePlayerWalk(walked);
    camera.update(p, aimPoint, elapsed, phase === 'playing'); drawWorld(elapsed * 1000);
    map.update(session, p, angle);
    if (p2) updateP3();
  }
  async function enter() {
    stopWorld(); const ticket = generation; fetches = new AbortController(); setPhase('loading');
    if (p4) {
      const verdict = checkBossEntry(p4Payload());
      if (verdict.result !== 'LEGAL') { fail(new Error(verdict.reason)); return; }
    }
    try {
      const output = await generateWorld(identity, modifiers);
      if (ticket !== generation) return;
      if (!output.ok) throw Error(output.reason);
      const [kit, p2View] = await Promise.all([loadDungeonMetadata(assetUrl, fetches.signal), p2 ? import('../game/dungeon/p2View') : null]);
      if (ticket !== generation) return;
      digest = output.digest; const d = output.definition;
      const mount = document.createElement('div'); host.replaceChildren(mount);
      class FixtureScene extends Phaser.Scene {
        preload() {
          queueDungeonArt(this, kit, assetUrl);
          preloadActorArt(this, assetUrl);
          if (p3) queueDungeonSkillArt(this, assetUrl, p2);
          p2View?.queueDungeonP2Art(this, assetUrl, profile);
        }
        create() {
          if (ticket !== generation) return;
          try {
            if (!this.textures.exists('occult-actors')) throw Error('Missing actor atlas');
            session = new WorldSession(d); sequence = 0; const atGate = ['gate', 'pending', 'clear'].includes(scenario);
            p2Audio?.reset(session.token);
            const normal = d.layout.entryHeading;
            p = atGate ? { x: d.layout.gate.x - normal.x * 64, y: d.layout.gate.y - normal.y * 64 } : { ...d.layout.entry };
            angle = Math.atan2(normal.y, normal.x);
            if (atGate && !p3) session.progress(worldCommand(), { ...d.budget, killed: d.budget.mainKill, earnedElite: d.budget.mainElite, alive: true, draftPending: scenario === 'pending' });
            const skillView = p3 ? new DungeonSkillView(this, p2) : undefined;
            camera = new WorldCamera(playRect, p);
            view = new DungeonView(this, d, new DungeonEnvironment(this, d, kit, session.token), skillView, p2View?.DungeonP2View);
            map = new DungeonMinimap(mapHost, legend, assetUrl);
            actionControls?.start(session, worldCommand, rewardSeed, query.get('checkpoint') === 'fail-once', profile);
            if (p4Gate) {
              actionControls?.live?.injectMainProgress();
              // Diagnostic placement (labelled injected): the live run starts at the entry, so move it to the gate with `p`.
              if (actionControls?.live) actionControls.live.player.point = { ...p };
            }
            if (atGate && actionControls?.fixtureRun) {
              if (scenario === 'gate') actionControls.fixtureRun.injectGateProgress();
              else actionControls.fixtureRun.injectMilestone('mid', true);
            }
            lastError = ''; setPhase('playing'); session.reveal(p);
            drawWorld(); map.update(session, p, angle);
          } catch (err) { fail(err); }
        }
        update(_time: number, delta: number) { if (ticket === generation) tick(delta); }
      }
      game = new Phaser.Game({
type: Phaser.AUTO, parent: mount, width: playRect.width, height: playRect.height, scene: FixtureScene,
        banner: false, backgroundColor: '#060910', pixelArt: true, audio: { noAudio: true }, input: { keyboard: false, mouse: false, touch: false },
        scale: { mode: Phaser.Scale.NONE, autoCenter: Phaser.Scale.NO_CENTER }
});
    } catch (err) { if (ticket === generation) fail(err); }
  }
  function fail(err: unknown) { lastError = err instanceof Error ? err.message : String(err); stopWorld(); setPhase('error'); }
  reset.addEventListener('click', () => void enter(), options);
  nextDungeon.addEventListener('click', () => { identity = makeIdentity(freshSeed()); scenario = 'explore'; void enter(); }, options);
  gateTest.addEventListener('click', () => { scenario = scenario === 'gate' ? 'explore' : 'gate'; void enter(); }, options);
  lang.addEventListener('click', () => { locale = locale === 'vi' ? 'en' : 'vi'; input?.reset(); aimPoint = null; labels(); }, options);
  pause.addEventListener('click', () => setPhase(phase === 'playing' ? 'paused' : 'playing'), options);
  debug?.addEventListener('click', () => {
    const run = actionControls?.fixtureRun;
    if (phase !== 'paused' || !run || !actionControls) return;
    setPhase('playing');
    if (run.injectMilestone(session?.gate === 'engaged' ? 'boss' : 'mid', actionControls.playerAlive())) updateP3();
  }, options);
  openReward?.addEventListener('click', () => {
    const live = actionControls?.live;
    if (phase === 'playing' && live?.progressSnapshot().draftError) {
      if (live.retryMid().ok) notice = undefined;
      updateP3();
      return;
    }
    if (phase === 'playing' && actionControls?.run?.openDraft()) setPhase('draft');
  }, options);
  openMap?.addEventListener('click', () => {
    if (phase === 'playing') setPhase('map');
  }, options);
  if (p3) get('[data-p3-pause]').addEventListener('click', requestPause, options);
  action.addEventListener('click', () => {
    const live = actionControls?.live;
    if (phase === 'settling' && live) {
      const verdict = live.progressSnapshot().verdict;
      if (verdict && live.retryClear(worldCommand(), verdict.clearId).ok) setPhase('draft');
    } else if (phase === 'error' || phase === 'victory' || phase === 'defeat') void enter();
    else if (phase === 'paused' || phase === 'draft' && actionControls?.run?.closeDraft()) setPhase('playing');
  }, options);
  window.addEventListener('resize', () => layout(), options);
  media.addEventListener('change', () => layout(true), options);
  if (p2Audio) {
    root.addEventListener('click', event => {
      const button = event.target instanceof Element && event.target.closest('button');
      if (event.isTrusted && button && !button.disabled) p2Audio.unlock();
    }, { ...options, capture: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden) p2Audio.silence(); }, options);
  }
  const destroy = () => { stopWorld(); phase = 'exited'; events.abort(); p2Audio?.destroy(); input?.destroy(); actionControls?.destroy(); root.replaceChildren(); inspectDungeon = undefined; };
  window.addEventListener('pagehide', e => {
    if (!e.persisted) destroy();
    else if (!p3 || phase === 'playing') setPhase('paused');
  }, options);
  inspectDungeon = () => ({
    phase, digest, seed: identity.mapSeed, generatorVersion: identity.generatorVersion, scenario, token: session?.token, gate: session?.gate, known: session?.knownCount,
    bossDiscovered: session?.bossDiscovered, maskVersion: session?.queries.maskVersion, player: { ...p }, angle, aim: aimPoint,
    playRect, zoom: camera?.zoom, center: camera?.center, counts: view?.counts,
    gatePoint: session?.definition.layout.gate, heading: session?.definition.layout.entryHeading, lastError,
    ...(p4 && { p4: { profile, case: p4Gate ? 'gate' : 'start', injected: p4Injected, verdict: checkBossEntry(p4Payload()) } }),
    ...(actionControls && { actions: actionControls.inspect(), skillRenderer: view?.inspectSkills() }),
});
  if (layout()) void enter();
  return destroy;
}
// Read-only inspection of the isolated fixture for integration checks.
export let inspectDungeon: (() => unknown) | undefined;
