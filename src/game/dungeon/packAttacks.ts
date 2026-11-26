import { DUNGEON_AFFIX_ATTACKS, DUNGEON_PACK_AI, DUNGEON_ROLE_ATTACKS } from '../config/dungeonEncounters.js';
import type { DungeonPackActor } from './encounters.js';
import { distance, type Point } from './geometry.js';
import { along } from './hitGeometry.js';
import type { WorldQueries } from './queries.js';

export type PackActiveAffix = 'spines' | 'delayedMarks' | 'snareLine';
export type PackAttackSlot = keyof typeof DUNGEON_PACK_AI.slots;
type Shape = Readonly<
  { kind: 'cone'; radius: number; halfAngle: number } | { kind: 'disk'; radius: number } |
  { kind: 'volley'; range: number } | { kind: 'marks'; centers: readonly Point[]; radius: number } |
  { kind: 'lane'; length: number; width: number }
>;
type AttackOffer = Readonly<{
  key: DungeonPackActor['role'] | PackActiveAffix; slot: PackAttackSlot; windup: number;
  origin: Point; direction: Point; shape: Shape;
}>;
type Attacker = Pick<DungeonPackActor, 'id' | 'point' | 'role'> & { zone: 'dungeon' | 'boss' };
export type PackAttackOffers = { role: AttackOffer | null; affix: AttackOffer | null };
export type PackWindup = Readonly<{
  actorId: number; attackId: number; startTick: number; commitTick: number; zone: Attacker['zone'];
  key: AttackOffer['key']; slot: PackAttackSlot; origin: Point; direction: Point; shape: Shape;
}>;

export function roleAttackRange(role: DungeonPackActor['role'], areaScale: number) {
  const { range } = DUNGEON_ROLE_ATTACKS[role];
  return role === 'archer' ? range : range * areaScale;
}

export function attackOffers(actor: Attacker, target: Point, facing: Point, areaScale: number,
  roleReady: boolean, activeAffix: PackActiveAffix | undefined, queries: WorldQueries): PackAttackOffers {
  const role = actor.role, attack = DUNGEON_ROLE_ATTACKS[role], gap = distance(actor.point, target);
  const range = roleAttackRange(role, areaScale);
  const roleInRange = roleReady && gap <= range;
  const affixInRange = activeAffix && gap <= DUNGEON_AFFIX_ATTACKS[activeAffix].range;
  if ((!roleInRange && !affixInRange) || !queries.lineOfSight(actor.point, target, actor.zone)) return { role: null, affix: null };

  const origin = actor.point;
  const direction = gap ? { x: (target.x - origin.x) / gap, y: (target.y - origin.y) / gap } : facing;
  const offeredRole: AttackOffer | null = roleInRange ? {
    key: role, slot: attack.slot, windup: attack.windup, origin, direction,
    shape: 'halfAngle' in attack ? { kind: 'cone', radius: range, halfAngle: attack.halfAngle } :
      role === 'archer' ? { kind: 'volley', range } : { kind: 'disk', radius: range },
  } : null;
  if (!affixInRange) return { role: offeredRole, affix: null };

  const spec = DUNGEON_AFFIX_ATTACKS[activeAffix];
  let shape: Shape;
  if (activeAffix === 'delayedMarks') {
    const { radius, spacing } = DUNGEON_AFFIX_ATTACKS.delayedMarks;
    const normal = { x: -direction.y, y: direction.x };
    const centers = [{ ...target }, along(target, normal, spacing), along(target, normal, -spacing)];
    if (!centers.every(center => queries.canOccupy(center, 0, actor.zone) && queries.lineOfSight(origin, center, actor.zone))) {
      return { role: offeredRole, affix: null };
    }
    shape = { kind: 'marks', centers, radius: radius * areaScale };
  } else if (activeAffix === 'snareLine') {
    shape = { kind: 'lane', length: spec.range, width: DUNGEON_AFFIX_ATTACKS.snareLine.width * areaScale };
  } else {
    shape = { kind: 'volley', range: spec.range };
  }
  return { role: offeredRole, affix: { key: activeAffix, slot: 'special', windup: spec.windup, origin, direction, shape } };
}

export function createPackWindup(actor: Attacker, offer: AttackOffer, attackId: number, tick: number): PackWindup {
  const { windup, ...cue } = offer;
  return { ...cue, origin: { ...cue.origin }, direction: { ...cue.direction }, actorId: actor.id, attackId,
    zone: actor.zone, startTick: tick, commitTick: tick + windup };
}
