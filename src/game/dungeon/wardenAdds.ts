import { DUNGEON_ROLES, DUNGEON_ROLE_ATTACKS, DUNGEON_WARDEN as WARDEN } from '../config/dungeonEncounters.js';
import { FIXED_STEP } from '../movement.js';
import type { DungeonAttackEmission, DungeonDamageActor } from './damageResolver.js';
import { distance, EPS, type Point } from './geometry.js';
import { attackOffers, createPackWindup, roleAttackRange, type PackWindup } from './packAttacks.js';
import { PackNavigation, packMovement } from './packNavigation.js';
import type { WorldQueries } from './queries.js';
import type { WorldSessionBinding } from './session.js';
import { scaleDungeonEnemy, type DungeonNodeStats } from './skillStats.js';
import { aimAt, type WardenPad } from './wardenGeometry.js';

type Grunt = DungeonDamageActor & { zone: 'boss'; role: 'grunt'; point: Point; waveId: string; maxHP: number;
  facing: Point; windup: PackWindup | null; recoveryUntil: number; readyTick: number };
type Body = Pick<DungeonDamageActor, 'id' | 'point' | 'radius'> & { zone: 'boss' };

export class WardenAdds {
  readonly actors = new Map<number, Grunt>();
  private readonly nav = new PackNavigation();
  private readonly stats;
  private readonly area: number;
  private readonly range: number;
  private readonly speed: number;

  constructor(binding: WorldSessionBinding, node: DungeonNodeStats, private readonly queries: WorldQueries,
    private readonly nextCast: () => number,
    adaptive?: Readonly<{ monsterHp: number; damage: number }>) {
    const { depth, ascension } = binding.identity;
    this.stats = scaleDungeonEnemy({ ...WARDEN.adds, kind: 'monster' }, depth, ascension, node, undefined,
      adaptive ? { hp: adaptive.monsterHp, damage: adaptive.damage } : undefined);
    this.area = node.monsterAreaScale;
    this.range = roleAttackRange('grunt', this.area);
    this.speed = DUNGEON_ROLES.grunt.speed * node.monsterMoveScale;
  }

  spawn(pad: WardenPad, waveId: string, firstId: number, tick: number) {
    for (const [index, point] of pad.slots.entries()) {
      const id = firstId + index;
      this.actors.set(id, { id, point, hp: this.stats.hp, maxHP: this.stats.hp, radius: WARDEN.adds.radius,
        side: 'enemy', role: 'grunt', rarity: 'white', zone: 'boss', add: true, waveId,
        facing: { x: 1, y: 0 }, windup: null, recoveryUntil: tick, readyTick: tick + 1 });
    }
  }

  step(tick: number, player: Point, boss: Body, slowFor: (actor: DungeonDamageActor) => number) {
    // Use one position snapshot to separate the adds, as with regular packs.
    const neighbours = [boss, ...Array.from(this.actors.values(), actor => ({ ...actor }))];
    for (const actor of this.actors.values()) {
      if (actor.windup || tick < actor.recoveryUntil) continue;
      const waypoint = this.nav.waypoint(actor, { kind: 'melee', target: player, range: this.range }, this.queries);
      const step = this.speed * FIXED_STEP * (1 - slowFor(actor));
      const point = packMovement(actor, waypoint, step, neighbours, this.queries);
      if (distance(actor.point, point) > EPS) actor.facing = aimAt(actor.point, point);
      actor.point = point;
      const { role: offer } = attackOffers(actor, player, actor.facing, this.area, tick >= actor.readyTick, undefined, this.queries);
      if (offer) actor.windup = createPackWindup(actor, offer, this.nextCast(), tick);
    }
  }

  commit(tick: number): DungeonAttackEmission[] {
    const emissions: DungeonAttackEmission[] = [];
    const { recovery, cycle, windup: duration } = DUNGEON_ROLE_ATTACKS.grunt;
    for (const actor of this.actors.values()) {
      const windup = actor.windup;
      if (!windup || windup.commitTick !== tick || actor.hp <= 0 || windup.shape.kind !== 'cone') continue;
      actor.windup = null;
      actor.recoveryUntil = tick + recovery;
      actor.readyTick = tick + cycle - duration;
      const { attackId: cast, actorId: owner, origin, direction } = windup;
      emissions.push({ kind: 'impact', cast, owner, origin, emission: 0, side: 'enemy', source: 'grunt', zone: 'boss',
        damage: this.stats.damage, shape: { ...windup.shape, direction } });
    }
    return emissions;
  }

  removeDead() {
    for (const actor of this.actors.values()) if (actor.hp <= 0) this.remove(actor.id);
  }

  clear() {
    const ids = [...this.actors.keys()];
    for (const id of ids) this.remove(id);
    return ids;
  }

  private remove(id: number) {
    this.nav.clear(id);
    this.actors.delete(id);
  }
}
