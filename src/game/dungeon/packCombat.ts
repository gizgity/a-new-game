import { DUNGEON_AFFIX_ATTACKS, DUNGEON_HOSTILE_PROJECTILE } from '../config/dungeonEncounters.js';
import { DungeonActions, type ActionFrame, type ActionLoadout, type ActionWorld } from './actions.js';
import { DungeonDamageResolver, type DungeonAttackEmission, type DungeonAuxSources, type DungeonDamageActor, type DungeonEmission,
  type DungeonPlayerDamageActor } from './damageResolver.js';
import type { DungeonEncounter, DungeonPackActor } from './encounters.js';
import { applyEncounterAdaptiveScale } from './encounters.js';
import { clipBeamLength } from './hitGeometry.js';
import { DungeonPackAI } from './packAi.js';
import type { PackWindup } from './packAttacks.js';
import type { WorldQueries } from './queries.js';
import type { DungeonNodeStats } from './skillStats.js';
import { isBossProfileId, prepareBossProfile, type AdaptiveBossScale, type BossEncounter, type BossAdmission, type BossProfileId } from './bossProfile.js';

const DEFAULT_ADAPTIVE_SCALE: AdaptiveBossScale = { monsterHp: 1, bossHp: 1, damage: 1 };

type ActionResult = NonNullable<ReturnType<DungeonActions['step']>>;
type PackAIFrame = NonNullable<ReturnType<DungeonPackAI['step']>>;
type Frame = Readonly<{
  token: string;
  tick: number;
  playing: boolean;
  player: DungeonPlayerDamageActor;
  emissions?: readonly DungeonEmission[];
  protection?: ActionResult['protection'];
  cancelPendingEchoes?: boolean;
  slowFor?: (actor: DungeonDamageActor) => number;
  auxSources?: DungeonAuxSources;
}>;
type PackVolley = Readonly<{ speed: number; radius: number; halfAngle: number; count: number; range: number }>;
type Cue = PackWindup & { phase: 'windup' | 'commit' | 'cancel'; projectile?: PackVolley; clippedLength?: number };
type SelfDetonation = Readonly<{
  token: string; tick: number; zone: 'dungeon'; target: number; attackId: number; kind: 'selfDetonated'; owner: null;
}>;

/** Session-bound bridge between pack AI and the shared K-A damage batch. */
export class DungeonPackCombat {
  readonly resolver: DungeonDamageResolver;
  readonly ai: DungeonPackAI;
  readonly actions: DungeonActions;
  private readonly dungeonActors: Map<number, DungeonDamageActor>;
  private dungeonPlayerId: number | undefined;
  private warden: BossEncounter | null = null;
  devFreezeAi = false;

  constructor(private readonly encounter: DungeonEncounter, private readonly queries: WorldQueries, private readonly node: DungeonNodeStats,
    readonly profileId: BossProfileId = 'warden', readonly adaptiveScale: AdaptiveBossScale = DEFAULT_ADAPTIVE_SCALE) {
    if (!isBossProfileId(profileId)) throw new RangeError('Unknown boss profile');
    this.resolver = new DungeonDamageResolver(encounter.token, true);
    applyEncounterAdaptiveScale(encounter, adaptiveScale);
    this.dungeonActors = new Map(encounter.actors);
    this.actions = new DungeonActions(encounter.token, this.resolver.nextCast);
    this.ai = new DungeonPackAI(encounter, queries, node.monsterAreaScale, this.resolver.nextCast);
  }

  stepActions(playerId: number, frame: ActionFrame, world: ActionWorld, loadout: ActionLoadout,
    beforeActions?: Parameters<DungeonActions['step']>[3]) {
    const tick = this.actions.snapshot().tick + 1;
    const walkSlow = Math.max(world.walkSlow ?? 0, this.resolver.slowFor(playerId, tick));
    return this.actions.step(frame, { ...world, walkSlow }, loadout, beforeActions);
  }

  prepareBoss(input: BossAdmission) {
    if (this.warden || input.token !== this.encounter.token || input.identity !== this.encounter.identity &&
        Object.keys(this.encounter.identity).some(key => {
          const field = key as keyof BossAdmission['identity'];
          return this.encounter.identity[field] !== input.identity[field];
        })) return null;
    return prepareBossProfile(this.profileId, input, this.queries, this.resolver, this.node, this.adaptiveScale);
  }

  enterBoss(warden: BossEncounter) {
    this.warden = warden;
    this.actions.leaveZone();
    return this.isolateDungeon(this.encounter.token);
  }

  bossSnapshot() { return this.warden?.snapshot() ?? null; }

  /** Regent transform: no action or damage tick may run while this is true. */
  get bossFrozen() { return this.warden?.frozen === true; }

  advanceBossFreeze(deltaMs: number, foreground: boolean) { return this.warden?.advanceFreeze?.(deltaMs, foreground) ?? 0; }

  movementBodies(zone: DungeonPlayerDamageActor['zone']) {
    return zone === 'boss' ? this.warden?.actors ?? [] : this.encounter.actors.values();
  }

  previewWindup(windup: PackWindup) { return this.cue(windup, 'windup'); }

  actionTargets(activeOnly = false) {
    if (!this.warden) return this.ai.actionTargets(activeOnly);
    return this.warden.closed ? [] : this.warden.actors.map(actor => ({
      id: actor.id, point: actor.point, zone: actor.zone, active: actor.hp > 0, alive: actor.hp > 0,
    }));
  }

  finishBoss(batch: NonNullable<ReturnType<DungeonDamageResolver['step']>>, player: DungeonPlayerDamageActor,
    register: (ids: readonly number[]) => boolean) {
    if (!this.warden || player.zone !== 'boss') return true;
    const ok = this.warden.finish(batch, player, register);
    if (!batch.playerAlive || this.warden.actor.hp <= 0) this.closeBoss();
    return ok;
  }

  discardBoss(tick: number) {
    this.warden?.close(tick, 'discarded');
    this.closeBoss();
  }

  devLeaveBoss(tick: number) {
    if (this.warden) {
      this.warden.close(tick, 'discarded');
      this.warden = null;
    }
    this.closeBoss();
  }

  private closeBoss() {
    this.resolver.discardZoneAttacks('boss');
    this.actions.leaveZone();
  }

  // Called after K-E accepts a gate crossing, before it publishes the new zone.
  isolateDungeon(token: string) {
    if (token !== this.encounter.token) return [];
    this.resolver.discardZoneAttacks('dungeon');
    return this.ai.isolate(token).map(windup => this.cue(windup, 'cancel'));
  }

  step(frame: Frame) {
    const { token, tick, playing, player } = frame;
    if (!playing || token !== this.encounter.token || player.hp <= 0 || this.bossFrozen) return null;
    if (this.encounter.actors.has(player.id)) throw new RangeError('Player ID collides with dungeon roster');
    const warden = this.warden;
    if (warden && (player.zone !== 'boss' || warden.closed || warden.actor.hp <= 0)) return null;
    const actors = warden ? new Map(warden.actors.map(actor => [actor.id, actor])) : this.dungeonActors;
    if (!warden && this.dungeonPlayerId !== player.id) {
      if (this.dungeonPlayerId !== undefined) actors.delete(this.dungeonPlayerId);
      this.dungeonPlayerId = player.id;
    }
    actors.set(player.id, player);
    const cues = { started: [] as Cue[], committed: [] as Cue[], cancelled: [] as Cue[] };
    const selfDetonations: SelfDetonation[] = [];
    let due: PackAIFrame['due'] = [];
    const batch = this.resolver.step({
      token, tick, playing, actors, queries: this.queries, emissions: frame.emissions?.filter(shot => !warden || shot.zone === 'boss'),
      cancelPendingEchoes: frame.cancelPendingEchoes,
      playerProtection: { owner: player.id, dash: frame.protection },
      auxSources: frame.auxSources,
      externalSlowFor: frame.slowFor,
      beforeContacts: () => {
        if (this.devFreezeAi) return;
        if (warden) {
          warden.begin(tick, player, actor => Math.max(frame.slowFor?.(actor) ?? 0, this.resolver.slowFor(actor.id, tick)));
          return;
        }
        if (player.zone !== 'dungeon') cues.cancelled.push(...this.isolateDungeon(token));
        const ai = this.ai.step({ token, tick, playing, player: { point: player.point, zone: player.zone, alive: true },
          slowFor: actor => Math.max(frame.slowFor?.(actor) ?? 0, this.resolver.slowFor(actor.id, tick)) });
        if (!ai) throw new Error('Pack AI and damage clocks are out of sync');
        due = ai.due;
        cues.started.push(...ai.started.map(windup => this.cue(windup, 'windup')));
        cues.cancelled.push(...ai.cancelled.map(windup => this.cue(windup, 'cancel')));
      },
      defenseFor: (actor, contactTick, contact) => {
        if (warden) return warden.defenseFor?.(actor, contactTick, contact);
        const member = this.encounter.actors.get(actor.id);
        return member ? this.ai.defenseFor(member, contactTick) : undefined;
      },
      atDeadline: () => {
        if (this.devFreezeAi) return [];
        return warden ? warden.atDeadline(tick, player) : due.flatMap(windup => {
        if (!this.ai.finishWindup(token, tick, windup, 'commit')) {
          cues.cancelled.push(this.cue(windup, 'cancel'));
          return [];
        }
        const cue = this.cue(windup, 'commit');
        const actor = this.encounter.actors.get(cue.actorId)!;
        cues.committed.push(cue);
        if (cue.key === 'volatile') {
          actor.hp = 0;
          selfDetonations.push({ token, tick, zone: actor.zone, target: actor.id, attackId: cue.attackId, kind: 'selfDetonated', owner: null });
        }
        return this.emissions(cue, actor);
      });
      },
    });
    if (!batch) return null;
    if (!warden) {
      for (const hit of batch.hits) {
        if (hit.owner === player.id) this.ai.recordContact(token, tick, hit.target, 'playerHit');
        if (hit.target === player.id && hit.damage + hit.absorbed > 0) this.ai.recordContact(token, tick, hit.owner, 'hitPlayer');
      }
      cues.cancelled.push(...this.ai.cancelDeadWindups().map(windup => this.cue(windup, 'cancel')));
      if (!batch.playerAlive) cues.cancelled.push(...this.isolateDungeon(token));
    }
    return { ...batch, cues, selfDetonations };
  }

  private cue(windup: PackWindup, phase: Cue['phase']): Cue {
    if (windup.shape.kind === 'lane') {
      const clippedLength = clipBeamLength(windup.origin, windup.direction, windup.shape.length, windup.zone, this.queries);
      return { ...windup, phase, clippedLength: Math.max(0, clippedLength) };
    }
    if (windup.shape.kind !== 'volley') return { ...windup, phase };
    const base = DUNGEON_HOSTILE_PROJECTILE;
    const spines = DUNGEON_AFFIX_ATTACKS.spines;
    const isSpines = windup.key === 'spines';
    const projectile = {
      range: windup.shape.range, radius: base.radius, speed: base.speed * this.node.monsterProjectileSpeedScale,
      count: (isSpines ? spines.count : 1) + this.node.monsterProjectiles, halfAngle: isSpines ? spines.halfAngle : base.halfAngle,
    };
    return { ...windup, phase, projectile };
  }

  private emissions(cue: Cue, actor: DungeonPackActor): DungeonAttackEmission[] {
    const { attackId: cast, actorId: owner, key: source, origin, zone, shape, direction } = cue;
    const base = { cast, owner, source, origin, zone, side: 'enemy' as const, emission: 0 };
    switch (shape.kind) {
      case 'cone': return [{ ...base, kind: 'impact', damage: actor.damage, shape: { ...shape, direction } }];
      case 'disk': return [{ ...base, kind: 'impact', damage: actor.damage, shape }];
      case 'marks':
        return shape.centers.map((center, emission) => ({ ...base, origin: center, emission, kind: 'impact',
          damage: actor.damage * DUNGEON_AFFIX_ATTACKS.delayedMarks.damageScale, shape: { kind: 'disk', radius: shape.radius } }));
      case 'lane': {
        const spec = DUNGEON_AFFIX_ATTACKS.snareLine;
        return [{ ...base, kind: 'impact', damage: 0, shape: { ...shape, kind: 'beam', direction },
          slow: { amount: spec.slow, ticks: spec.slowTicks, lifetime: spec.lifetime } }];
      }
      case 'volley': {
        const { count, radius, speed, range, halfAngle } = cue.projectile!;
        const damage = actor.damage * (source === 'spines' ? DUNGEON_AFFIX_ATTACKS.spines.damageScale : 1);
        return [{ ...base, kind: 'volley', direction, damage, radius, halfAngle, projectile: { count, speed, range, pierce: 0, hops: 0 } }];
      }
    }
  }
}
