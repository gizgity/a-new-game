import { t } from '../i18n';
import { DungeonActionInput, elementRect, safeDirectPoint } from '../game/dungeon/actionInput';
import { DungeonActions, groundPoint, type ActionLoadout, type ActionTarget, type ActionWorld } from '../game/dungeon/actions';
import { DungeonAuxSkills, dungeonAuxCues } from '../game/dungeon/auxSkills';
import type { Insets, WorldCamera } from '../game/dungeon/camera';
import type { BossProfileId } from '../game/dungeon/bossProfile';
import { DungeonDamageResolver, type DungeonDamageActor, type DungeonKillEvent } from '../game/dungeon/damageResolver';
import { DungeonFixtureRun } from '../game/dungeon/fixtureRun';
import type { Point } from '../game/dungeon/geometry';
import { DungeonMainAttacks, dungeonMainCues } from '../game/dungeon/mainAttacks';
import { DungeonP2Run, type DungeonP2ExpeditionConfig } from '../game/dungeon/p2Run';
import type { CommandHeader, WorldSession } from '../game/dungeon/session';
import { DungeonSkillPresentation, groundSkillPreview, type DungeonSkillFrame } from '../game/dungeon/skillPresentation';
import { P2SkillVfxPresentation } from '../game/dungeon/p2SkillVfx';
import type { DungeonSkillStats } from '../game/dungeon/skillStats';
import { PLAYER_RADIUS, PLAYER_SPEED } from '../game/movement';
import { mountP3CombatHud } from '../ui/DungeonP3Hud';
import '../ui/dungeonP3.css';
export { DungeonP3Panel } from '../ui/DungeonP3Panel';
export { format, p3Glyph } from '../ui/DungeonP3Hud';

const playerId = -1;

type SkillBinding = { main: DungeonSkillStats; aux: readonly [DungeonSkillStats | null, DungeonSkillStats | null] };

export function mountDungeonActionControls(root: HTMLElement, pause: (reason?: 'manual' | 'blur') => void, scenario: string | null,
  assetUrl: (path: string) => string, useLiveCombat = false, activateAudio?: () => void, skillReview = false,
  reviewLoadout: string | null = null, onAutoToggle?: (auto: boolean) => void) {
  const hud = mountP3CombatHud(root, assetUrl, useLiveCombat);
  const { controls, cancel, joystick } = hud;
  const autoButton = root.querySelector<HTMLButtonElement>('[data-action-auto]')!;
  const vitals = root.querySelector<HTMLDivElement>('.p3-vitals')!;
  const hpValue = vitals.querySelector('b')!, hpMax = vitals.querySelector('small')!;
  const healthBar = vitals.querySelector('progress')!;
  const hotMarker = vitals.querySelector<HTMLElement>('.p2-hot-marker');
  const desktopKeys = root.querySelector<HTMLElement>('[data-p3-keys]')!;
  let insets: Insets = { top: 0, right: 0, bottom: 0, left: 0 };
  let touch = false;
  let health = '';
  let lastCancelHidden: boolean | null = null;
  let lastJoystickHeld: boolean | null = null;
  let lastJoyLeft = '';
  let lastJoyTop = '';
  let lastStickX = '';
  let lastStickY = '';
  let lastHotHidden: boolean | null = null;
  let state: DungeonActions | null = null, world: ActionWorld | null = null, camera: WorldCamera | null = null;
  let resolver: DungeonDamageResolver | null = null, attacks = new DungeonMainAttacks();
  let run: DungeonFixtureRun | DungeonP2Run | null = null;
  let live: DungeonP2Run | null = null;
  let liveFrame: ReturnType<DungeonP2Run['step']> = null;
  let stats: SkillBinding | null = null, loadout: ActionLoadout | null = null;
  let p2Vfx: P2SkillVfxPresentation | undefined;
  const createPresentation = () => new DungeonSkillPresentation(useLiveCombat,
    p2Vfx = useLiveCombat ? new P2SkillVfxPresentation() : undefined);
  let presentation = createPresentation();
  let skillFrame: DungeonSkillFrame | undefined;
  let windup: ({ cast: number } & SkillBinding) | null = null;
  const auxiliary = new DungeonAuxSkills();
  const actors = new Map<number, DungeonDamageActor>();
  const targets: ActionTarget[] = [];
  let lastFrame: ReturnType<DungeonActionInput['sample']> | null = null;
  const trace: NonNullable<ReturnType<DungeonActions['step']>>[] = [];
  const kills: DungeonKillEvent[] = [];
  type CombatStep = {
    result: NonNullable<ReturnType<DungeonDamageResolver['step']>>;
    cues: ReturnType<typeof dungeonMainCues>;
    aux: ReturnType<DungeonAuxSkills['snapshot']> & {
      ward: ReturnType<DungeonDamageResolver['wardFor']>;
      slows: { target: number; slow: number }[];
    };
  };
  const combatTrace: CombatStep[] = [];
  let combat: CombatStep | null = null;
  const events = new AbortController();
  const playerAlive = () => (live?.player.hp ?? actors.get(playerId)?.hp ?? 100) > 0;
  const readAim = () => {
    if (!world || !camera || !state || !loadout) return null;
    const snapshot = live ? state.snapshot() : null;
    return { camera, player: world.player, facing: world.facing,
      sticky: state.stickyPoint(world, loadout.main.range), aux: loadout.aux,
      auxReady: snapshot ? [snapshot.cooldownRemaining[1] === 0, snapshot.cooldownRemaining[2] === 0] as const : undefined };
  };
  const input = new DungeonActionInput({
    root, readAim, pause, clearBuffer: () => state?.flushInput(), activateAudio,
    direct: point => {
      if (!camera) return false;
      const rect = elementRect(root);
      const safe = {
        x: rect.x + insets.left, y: rect.y + insets.top,
        width: rect.width - insets.left - insets.right, height: rect.height - insets.top - insets.bottom,
      };
      const blockers = [...root.querySelectorAll('[data-input-block]')].map(elementRect);
      return safeDirectPoint(point, camera.rect, safe, blockers);
    },
    touchCancel: point => {
      const rect = elementRect(cancel);
      return !cancel.hidden && safeDirectPoint(point, rect, rect, []);
    },
  });
  autoButton.addEventListener('click', () => {
    input.auto = !input.auto;
    labels();
    onAutoToggle?.(input.auto);
  }, { signal: events.signal });
  cancel.addEventListener('click', () => input.cancelPreviews(), { signal: events.signal });

  function modality(nextTouch: boolean) {
    if (touch === nextTouch) return;
    input.flush();
    touch = nextTouch;
    root.classList.toggle('p3-touch', touch);
    hud.readBounds();
  }
  root.addEventListener('pointerdown', event => {
    modality(event.pointerType === 'touch');
  }, { capture: true, signal: events.signal });
  window.addEventListener('keydown', event => {
    if (!event.repeat && /^(Key[WASDQEF]|Space)$/.test(event.code) && !event.ctrlKey && !event.metaKey && !event.altKey) modality(false);
  }, { capture: true, signal: events.signal });
  modality(matchMedia('(pointer: coarse)').matches);

  function labels() {
    labelSkills();
    autoButton.title = t(input.auto ? 'dungeonAutoOn' : 'dungeonAutoOff');
    autoButton.setAttribute('aria-label', autoButton.title);
    autoButton.setAttribute('aria-pressed', String(input.auto));
    desktopKeys.textContent = 'W A S D · ' + t('move') + '  ·  ' + t('p3Mouse');
    if (hotMarker) hotMarker.setAttribute('aria-label', t('p2FlaskHealing'));
    hud.draw(state?.snapshot(), input.auto, touch, live?.progressSnapshot());
  }
  function render(session: WorldSession, nextCamera: WorldCamera, point: Point, facing: Point) {
    camera = nextCamera;
    if (world) world = { ...world, player: point, facing, visible: camera.visibleRect,
      zone: session.insideBoss(point) ? 'boss' : 'dungeon' };
    const cancelHidden = !input.hasPreview;
    if (lastCancelHidden !== cancelHidden) {
      lastCancelHidden = cancelHidden;
      cancel.hidden = cancelHidden;
    }
    const origin = input.joystickOrigin;
    const held = !!origin;
    if (lastJoystickHeld !== held) {
      lastJoystickHeld = held;
      joystick.toggleAttribute('data-held', held);
    }
    if (origin) {
      const left = origin.x - camera.rect.x + 'px';
      const top = origin.y - camera.rect.y + 'px';
      if (lastJoyLeft !== left) { lastJoyLeft = left; joystick.style.left = left; }
      if (lastJoyTop !== top) { lastJoyTop = top; joystick.style.top = top; }
      const offset = input.joystickOffset;
      const sx = 22 * offset.x + 'px';
      const sy = 22 * offset.y + 'px';
      if (lastStickX !== sx) { lastStickX = sx; joystick.style.setProperty('--p3-stick-x', sx); }
      if (lastStickY !== sy) { lastStickY = sy; joystick.style.setProperty('--p3-stick-y', sy); }
    }
    const actionState = state?.snapshot();
    const resources = live?.progressSnapshot();
    hud.draw(actionState, input.auto, touch, resources);
    const maxHP = resources?.maxHP ?? run?.nodeStats.maxHP ?? 0;
    const hp = resources?.hp ?? actors.get(playerId)?.hp ?? maxHP;
    if (hotMarker) {
      const hotHidden = !resources?.flask.hot || !resources.alive;
      if (lastHotHidden !== hotHidden) {
        lastHotHidden = hotHidden;
        hotMarker.hidden = hotHidden;
      }
    }
    const newHealth = hp + '/' + maxHP;
    if (health !== newHealth) {
      hpValue.textContent = String(Math.ceil(hp));
      hpMax.textContent = '/ ' + Math.ceil(maxHP);
      healthBar.max = maxHP || 1;
      healthBar.value = hp;
      vitals.toggleAttribute('data-low', hp <= maxHP * .25);
      health = newHealth;
    }
    hud.markWorldOverlap(camera.worldToScreen(point), camera.zoom * (combat?.aux.ward ? PLAYER_RADIUS * 2.5 : PLAYER_RADIUS * 1.75));
    const previews = [];
    if (world && stats) {
      for (const preview of input.previews(world)) {
        const bound = stats.aux[preview.slot];
        const cue = bound && preview.result && groundSkillPreview(bound.timing.id, preview.result, bound.radius);
        if (cue) previews.push(cue);
      }
      const active = actionState?.active;
      if (active?.kind === 'aux' && active.point) {
        const valid = groundPoint(world, active.point, active.spec.range, false)?.valid ?? false;
        const bound = (windup ?? stats).aux[active.slot];
        const cue = bound && groundSkillPreview(active.spec.id, { point: active.point, valid }, bound.radius);
        if (cue) previews.push(cue);
      }
    }
    return skillFrame = presentation.frame(previews);
  }
  function clearMarkers() {
    if (lastCancelHidden !== true) {
      lastCancelHidden = true;
      cancel.hidden = true;
    }
    if (lastJoystickHeld !== false) {
      lastJoystickHeld = false;
      joystick.removeAttribute('data-held');
    }
  }
  function labelSkills() {
    hud.updateSkills([loadout?.main.id ?? null, loadout?.aux[0]?.id ?? null, loadout?.aux[1]?.id ?? null]);
  }
  function refreshBuild() {
    if (!run) return;
    const main = run.slotStats('main'), sub1 = run.slotStats('sub1'), sub2 = run.slotStats('sub2');
    const first = sub1?.timing ?? null, second = sub2?.timing ?? null;
    if (!main || !('interval' in main.timing) || (first && !('cooldown' in first)) || (second && !('cooldown' in second))) {
      throw new Error('Invalid dungeon loadout');
    }
    stats = { main, aux: [sub1, sub2] };
    loadout = { main: main.timing, aux: [first, second] };
    labelSkills();
  }
  function stop() {
    if (live) live.exit();
    else resolver?.cleanup();
    auxiliary.cleanup();
    resolver = state = world = camera = lastFrame = combat = null;
    run = stats = loadout = windup = live = liveFrame = null;
    presentation = createPresentation();
    skillFrame = undefined;
    trace.length = combatTrace.length = kills.length = 0;
    actors.clear();
    targets.length = 0;
  }
  return {
    start(session: WorldSession, nextCommand: () => CommandHeader, rewardSeed: number, failBossClaim: boolean,
      profileId: BossProfileId = 'warden', expedition?: DungeonP2ExpeditionConfig) {
      stop();
      input.resetTelemetry();
      if (useLiveCombat) {
        run = live = new DungeonP2Run(session, nextCommand, rewardSeed, undefined, undefined, skillReview, reviewLoadout, profileId, expedition);
        state = live.combat.actions;
        resolver = live.combat.resolver;
        refreshBuild();
        return;
      }
      state = new DungeonActions(session.token);
      resolver = new DungeonDamageResolver(session.token);
      run = new DungeonFixtureRun(session, nextCommand, rewardSeed, scenario, failBossClaim);
      refreshBuild();
      attacks = new DungeonMainAttacks();
      // Diagnostic targets on the static P1 roster. P2 owns production profiles and admission.
      for (const [id, member] of session.definition.packAnchors.flatMap(pack => pack.members).entries()) {
        const point = { x: member.x, y: member.y }, zone = session.insideBoss(member) ? 'boss' : 'dungeon';
        const hp = (run.injectedBuild ? 1000 : 100) * run.nodeStats.monsterHP;
        actors.set(id, { id, point, zone, side: 'enemy', radius: member.radius, hp, role: member.role, rarity: member.rarity });
        targets.push({ id, point, zone, alive: true, active: true });
      }
    },
    step(session: WorldSession, nextCamera: WorldCamera, player: Point, facing: Point, move: ActionWorld['move']) {
      if (!state || !resolver || !loadout || !stats || !run || session.token !== state.token) return null;
      const node = run.nodeStats;
      camera = nextCamera;
      if (live) {
        world = live.world(camera.visibleRect, facing);
        lastFrame = input.sample(session.token, readAim()!);
        liveFrame = live.step(lastFrame, world);
        if (!liveFrame) return lastFrame;
        input.markSamplesAdmitted(liveFrame.action.tick);
        if (liveFrame.entry || liveFrame.cancelPendingEchoes) input.cancelPreviews();
        const batch = liveFrame.batch, sources = live.auxiliary.snapshot(), ward = resolver.wardFor(playerId);
        const cues = [...dungeonMainCues(batch, liveFrame.beam), ...dungeonAuxCues(batch, sources.field, ward, live.player.point)];
        combat = { result: batch, cues, aux: { ...sources, ward, slows: [] } };
        if (liveFrame.action.events.length) {
          if (trace.length === 64) trace.shift();
          trace.push(liveFrame.action);
        }
        if (!liveFrame.entry && batch.playerAlive && !liveFrame.boss?.terminal) {
          actors.clear();
          actors.set(playerId, live.player);
          if (liveFrame.boss) {
            for (const add of liveFrame.boss.adds) actors.set(add.id, add);
            const { bossSpawnId, hp, point } = liveFrame.boss;
            actors.set(bossSpawnId, { id: bossSpawnId, hp, point, role: 'boss', radius: 32, side: 'enemy', zone: 'boss' });
          } else {
            for (const hit of batch.hits) {
              const actor = live.encounter.actors.get(hit.target);
              if (actor) actors.set(actor.id, actor);
            }
          }
          p2Vfx?.advance(liveFrame.action, batch, liveFrame.beam, sources, ward, live.player, actors);
          presentation.advance(liveFrame.action, liveFrame.active, batch, cues, sources, live.player.point, facing, actors);
        } else presentation = createPresentation();
        return lastFrame;
      }
      world = {
        playing: session.playing, alive: playerAlive(), player, facing, speed: PLAYER_SPEED * node.moveScale,
        zone: session.insideBoss(player) ? 'boss' : 'dungeon',
        visible: camera.visibleRect, targets, queries: session.queries,
        move(delta) {
          const next = move(delta);
          actors.set(playerId, { id: playerId, point: next.point, zone: next.zone, side: 'player',
            radius: PLAYER_RADIUS, hp: actors.get(playerId)?.hp ?? node.maxHP, role: 'player' });
          return next;
        },
      };
      const aim = readAim()!;
      lastFrame = input.sample(session.token, aim);
      const result = state.step(lastFrame, world, loadout);
      if (!result) return lastFrame;
      input.markSamplesAdmitted(result.tick);
      const committed = result.events.find(event => event.type === 'commit');
      const bound = committed && windup?.cast === committed.cast ? windup : stats;
      const active = state.snapshot().active;
      windup = active && 'cast' in active ? (windup?.cast === active.cast ? windup : { cast: active.cast, ...stats }) : null;
      const { emissions, beam, cancelPendingEchoes } = attacks.step(result, bound.main, playerId, session.queries);
      emissions.push(...auxiliary.step(result, bound.aux, playerId, world));
      if (cancelPendingEchoes) input.cancelPreviews();
      const batch = resolver.step({ token: session.token, tick: result.tick, playing: session.playing,
        actors, queries: session.queries, emissions, cancelPendingEchoes });
      if (batch) {
        if (batch.kills.length) {
          kills.push(...batch.kills);
          if (kills.length > 64) kills.splice(0, kills.length - 64);
        }
        for (const kill of batch.kills) {
          const target = targets[kill.target];
          if (target) target.alive = false;
        }
        const sources = auxiliary.snapshot();
        const ward = resolver.wardFor(playerId);
        const slows: CombatStep['aux']['slows'] = [];
        if (sources.field) {
          for (const actor of actors.values()) {
            const slow = auxiliary.slowFor(actor, session.queries);
            if (slow > 0) slows.push({ target: actor.id, slow });
          }
        }
        const mainCues = dungeonMainCues(batch, beam);
        combat = { result: batch, cues: [...mainCues, ...dungeonAuxCues(batch, sources.field, ward, actors.get(playerId)!.point)],
          aux: { ...sources, ward, slows } };
        if (batch.playerAlive) {
          presentation.advance(result, active, batch, combat.cues, sources, actors.get(playerId)!.point, facing, actors);
        } else {
          presentation = new DungeonSkillPresentation();
        }
        if (mainCues.length || batch.families.length || batch.paths.length || batch.endings.length ||
            result.events.some(event => event.type === 'commit' && event.slot !== undefined)) {
          if (combatTrace.length === 64) combatTrace.shift();
          combatTrace.push(combat);
        }
      }
      if (result.events.length) {
        if (trace.length === 64) trace.shift();
        trace.push(result);
      }
      return lastFrame;
    },
    render, labels,
    get run() { return run; },
    get fixtureRun() { return run instanceof DungeonFixtureRun ? run : null; },
    get live() { return live; },
    get liveFrame() { return liveFrame; },
    playerAlive, refreshBuild,
    controls,
    layout(next: Insets, coarse?: boolean) {
      insets = next;
      input.flush();
      clearMarkers();
      if (coarse !== undefined) modality(coarse);
      hud.readBounds();
    },
    /** Drop held/buffered input and preview markers, e.g. around the Regent transform freeze. */
    flushInput() { input.flush(); clearMarkers(); },
    setPlaying(playing: boolean) { live?.setPlaying(playing); input.setPlaying(playing); clearMarkers(); },
    setAuto(auto: boolean) { input.auto = auto; labels(); },
    telemetry() { return input.telemetrySnapshot(); },
    stop,
    destroy() { stop(); input.destroy(); hud.destroy(); events.abort(); },
    inspect() {
      return structuredClone({
        state: state?.snapshot(), loadout, lastFrame, auto: input.auto, visibleRect: camera?.visibleRect,
        joystickOrigin: input.joystickOrigin, previews: world ? input.previews(world) : [], trace,
        combat, combatTrace, kills, skillFrame, progression: run?.inspect(playerAlive()),
        playerHP: live?.player.hp ?? actors.get(playerId)?.hp ?? run?.nodeStats.maxHP,
      });
    },
  };
}
