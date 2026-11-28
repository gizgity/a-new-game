import type { DungeonDamageActor, DungeonDamageResolver, DungeonDefense, DungeonPlayerDamageActor, DungeonAttackEmission } from './damageResolver.js';
import type { WorldQueries } from './queries.js';
import type { DungeonNodeStats } from './skillStats.js';
import { DungeonArcher, type ArcherView, type HitContext } from './archer.js';
import { DungeonBinder, type BinderView } from './binder.js';
import { DungeonRegent, type RegentView } from './regent.js';
import { DungeonWarden, type WardenEntry } from './warden.js';

/** K-B profile IDs. All four profiles are registered. */
export type BossProfileId = 'warden' | 'archer' | 'binder' | 'regent';
export type BossAdmission = WardenEntry;
/** Warden-shaped base every profile fills; profile-specific state rides in an optional extension. */
export type BossSnapshot = Omit<ReturnType<DungeonWarden['snapshot']>, 'profileRevision'> & { profileRevision: number; archer?: ArcherView; binder?: BinderView; regent?: RegentView };
type Batch = NonNullable<ReturnType<DungeonDamageResolver['step']>>;

/** The surface DungeonPackCombat uses; DungeonWarden already satisfies it. */
export interface BossEncounter {
  readonly actor: DungeonDamageActor & { hp: number };
  readonly actors: readonly DungeonDamageActor[];
  readonly closed: boolean;
  /** Regent transform: while true the host must not step combat (K-B §3.2). */
  readonly frozen?: boolean;
  /** Presentation clock of that freeze; only foreground, unpaused time counts. Returns the ms left. */
  advanceFreeze?(deltaMs: number, foreground: boolean): number;
  snapshot(): BossSnapshot;
  /** Optional K-A hook for per-contact defense (Archer hở chuông). */
  defenseFor?(actor: DungeonDamageActor, tick: number, contact?: HitContext): DungeonDefense | undefined;
  begin(tick: number, player: DungeonPlayerDamageActor, slowFor: (actor: DungeonDamageActor) => number): void;
  atDeadline(tick: number, player: DungeonPlayerDamageActor): DungeonAttackEmission[];
  finish(batch: Batch, player: DungeonPlayerDamageActor, register: (ids: readonly number[]) => boolean): boolean;
  close(tick: number, outcome: 'bossDefeated' | 'defeat' | 'discarded'): void;
}

export type AdaptiveBossScale = Readonly<{ monsterHp: number; bossHp: number; damage: number }>;

type Factory = (input: BossAdmission, queries: WorldQueries, resolver: DungeonDamageResolver, node: DungeonNodeStats,
  adaptive?: AdaptiveBossScale) => BossEncounter | null;

const FACTORIES: Readonly<Partial<Record<BossProfileId, Factory>>> = {
  warden: (input, queries, resolver, node, adaptive) => DungeonWarden.prepare(input, queries, resolver, node, adaptive),
  archer: (input, queries, resolver, node, adaptive) => DungeonArcher.prepare(input, queries, resolver, node, adaptive),
  binder: (input, queries, resolver, node, adaptive) => DungeonBinder.prepare(input, queries, resolver, node, adaptive),
  regent: (input, queries, resolver, node, adaptive) => DungeonRegent.prepare(input, queries, resolver, node, adaptive),
};

export const BOSS_PROFILE_IDS: readonly BossProfileId[] = ['warden', 'archer', 'binder', 'regent'];

export const isBossProfileId = (value: unknown): value is BossProfileId => BOSS_PROFILE_IDS.includes(value as BossProfileId);

/** True once a profile has a runtime factory. Unregistered profiles are rejected at entry, before the gate changes. */
export const isBossProfileImplemented = (id: BossProfileId) => FACTORIES[id] !== undefined;

/**
 * Admission preflight shared by every profile: token, identity, mask and spawn ID are checked before the profile
 * builds anything, so a bad request cannot mutate gate state. Returns null when the entry must be rejected.
 */
export function prepareBossProfile(id: BossProfileId, input: BossAdmission, queries: WorldQueries, resolver: DungeonDamageResolver,
  node: DungeonNodeStats, adaptive?: AdaptiveBossScale) {
  const factory = FACTORIES[id];
  if (!factory || input.token !== resolver.token || input.maskVersion !== queries.maskVersion ||
      !Number.isSafeInteger(input.bossSpawnId) || input.bossSpawnId <= 0) return null;
  return factory(input, queries, resolver, node, adaptive);
}

export { BossMarkers } from './bossMarkers.js';
