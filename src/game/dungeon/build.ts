import { DUNGEON_MAIN } from '../config/dungeonActions.js';
import { DUNGEON_BUILD, type SkillId, type SupportId } from '../config/dungeonResolution.js';
import { supportsDungeonSkill } from './skillStats.js';

export type DungeonSlotId = 'main' | 'sub1' | 'sub2';
export type DungeonSocket = Readonly<{ slotId: DungeonSlotId; socketIndex: number }>;
export type DungeonCopyLocation = 'bag' | DungeonSocket;
export type DungeonSupportCopy = Readonly<{ copyId: string; supportId: SupportId; location: DungeonCopyLocation; level?: number }>;
export type DungeonBuildSlot = Readonly<{ slotId: DungeonSlotId; activeId: SkillId | null; level: number }>;

export function supportCopyLevel(copy: Pick<DungeonSupportCopy, 'level'>): number {
  const lvl = copy.level ?? 1;
  return Number.isInteger(lvl) && lvl >= 1 && lvl <= DUNGEON_BUILD.maxSupportLevel ? lvl : 1;
}

export function supportUpgradeCost(level: number): number | undefined {
  return DUNGEON_BUILD.supportUpgradeCosts[level - 1];
}

/** Anti-exploit refund: salvage(L) - invested(L) <= salvage(1) for all L in 1..5. */
export function supportSalvageShards(level: number): number {
  let invested = 0;
  for (let i = 0; i < Math.max(0, Math.min(level - 1, DUNGEON_BUILD.supportUpgradeCosts.length)); i++) {
    invested += DUNGEON_BUILD.supportUpgradeCosts[i];
  }
  return DUNGEON_BUILD.salvageShards + Math.ceil(invested * 0.5);
}
export type DungeonBuild = Readonly<{
  buildRev: number;
  ownedActives: readonly SkillId[];
  copies: readonly DungeonSupportCopy[];
  slots: readonly DungeonBuildSlot[];
  shards: number;
}>;

type DungeonBuildWindow = 'prepare' | 'draft' | 'postBoss';
export type DungeonBuildContext = Readonly<{
  token: string; runId: string; nodeId: string | null;
  // The session owner supplies null when no build window is open.
  window: DungeonBuildWindow | null;
}>;
export type DungeonBuildCommand = Readonly<{
  token: string; runId: string; nodeId: string | null; window: DungeonBuildWindow; expectedBuildRev: number;
} & (
  | { kind: 'equip'; slotId: DungeonSlotId; activeId: SkillId }
  | { kind: 'move'; copyId: string; from: DungeonCopyLocation; to: DungeonCopyLocation; replaceCopyId?: string }
  | { kind: 'upgrade'; slotId: DungeonSlotId }
  | { kind: 'upgradeSupport'; copyId: string }
  | { kind: 'salvage'; copyId: string }
)>;

export type DungeonBuildReject = 'wrong-session' | 'wrong-window' | 'stale-revision' | 'not-owned' | 'wrong-location'
  | 'invalid-slot' | 'wrong-role' | 'invalid-socket' | 'empty-slot' | 'incompatible' | 'duplicate-type' | 'occupied'
  | 'insufficient-shards' | 'max-level' | 'copy-equipped';
export type DungeonBuildResult = Readonly<
  | { ok: true; changed: boolean; build: DungeonBuild }
  | { ok: false; reason: DungeonBuildReject; build: DungeonBuild }
>;

function sameLocation(first: DungeonCopyLocation, second: DungeonCopyLocation) {
  return first === second || (typeof first === 'object' && first && typeof second === 'object' && second &&
    first.slotId === second.slotId && first.socketIndex === second.socketIndex);
}

/** Prepare the next snapshot from the owner's live session state. Publish it under
 * that same revision, after persistence when the edit is part of a checkpoint. */
export function editDungeonBuild(build: DungeonBuild, context: DungeonBuildContext,
  command: DungeonBuildCommand): DungeonBuildResult {
  const unchanged: DungeonBuildResult = { ok: true, changed: false, build };
  const reject = (reason: DungeonBuildReject): DungeonBuildResult => ({ ok: false, reason, build });
  const change = (delta: Partial<Pick<DungeonBuild, 'slots' | 'copies' | 'shards'>>): DungeonBuildResult => ({
    ok: true, changed: true, build: { ...build, ...delta, buildRev: build.buildRev + 1 },
  });

  if (command.token !== context.token || command.runId !== context.runId || command.nodeId !== context.nodeId) {
    return reject('wrong-session');
  }
  if (context.window === null || command.window !== context.window) return reject('wrong-window');
  if (command.expectedBuildRev !== build.buildRev) return reject('stale-revision');

  switch (command.kind) {
    case 'equip': {
      const { slotId, activeId } = command;
      const slot = build.slots.find(slot => slot.slotId === slotId);
      if (!slot) return reject('invalid-slot');
      if (!build.ownedActives.includes(activeId)) return reject('not-owned');
      if ((slotId === 'main') !== Object.hasOwn(DUNGEON_MAIN, activeId)) return reject('wrong-role');
      if (slot.activeId === activeId) return unchanged;

      const other = build.slots.find(slot => slot.activeId === activeId);
      const slots = build.slots.map(existing => {
        if (existing === slot) return { ...existing, activeId };
        if (existing === other) return { ...existing, activeId: slot.activeId };
        return existing;
      });
      const copies = build.copies.map(copy => {
        if (copy.location === 'bag') return copy;
        const location = copy.location.slotId;
        if (location !== slotId && location !== other?.slotId) return copy;
        const nextActive = location === slotId ? activeId : slot.activeId;
        return nextActive && supportsDungeonSkill(nextActive, copy.supportId) ? copy : { ...copy, location: 'bag' as const };
      });
      return change({ slots, copies });
    }
    case 'move': {
      const { copyId, from, to, replaceCopyId } = command;
      const copy = build.copies.find(copy => copy.copyId === copyId);
      if (!copy) return reject('not-owned');
      if (!sameLocation(copy.location, from)) return reject('wrong-location');
      if (replaceCopyId !== undefined && (to === 'bag' || sameLocation(copy.location, to))) return reject('occupied');
      if (sameLocation(copy.location, to)) return unchanged;
      let replaced: DungeonSupportCopy | undefined;
      if (to !== 'bag') {
        if (!to || typeof to !== 'object') return reject('invalid-socket');
        const slot = build.slots.find(slot => slot.slotId === to.slotId);
        if (!slot) return reject('invalid-slot');
        const count = to.slotId === 'main' ? DUNGEON_BUILD.mainSockets : DUNGEON_BUILD.auxSockets;
        if (!Number.isInteger(to.socketIndex) || to.socketIndex < 0 || to.socketIndex >= count) return reject('invalid-socket');
        if (!slot.activeId) return reject('empty-slot');
        if (!supportsDungeonSkill(slot.activeId, copy.supportId)) return reject('incompatible');
        replaced = build.copies.find(other => sameLocation(other.location, to));
        if (replaced?.copyId !== replaceCopyId) return reject('occupied');
        if (build.copies.some(other => other !== copy && other !== replaced && other.supportId === copy.supportId &&
          other.location !== 'bag' && other.location.slotId === to.slotId)) return reject('duplicate-type');
      }
      const location = to === 'bag' ? to : { ...to };
      const copies = build.copies.map(other => {
        if (other === copy) return { ...copy, location };
        if (other === replaced) return { ...other, location: 'bag' as const };
        return other;
      });
      return change({ copies });
    }
    case 'upgrade': {
      const slot = build.slots.find(slot => slot.slotId === command.slotId);
      if (!slot) return reject('invalid-slot');
      if (!slot.activeId) return reject('empty-slot');
      const cost = DUNGEON_BUILD.upgradeCosts[slot.level - 1];
      if (cost === undefined) return reject('max-level');
      if (build.shards < cost) return reject('insufficient-shards');
      const slots = build.slots.map(other => other === slot ? { ...slot, level: slot.level + 1 } : other);
      return change({ slots, shards: build.shards - cost });
    }
    case 'upgradeSupport': {
      const copy = build.copies.find(entry => entry.copyId === command.copyId);
      if (!copy) return reject('not-owned');
      const level = supportCopyLevel(copy);
      const cost = supportUpgradeCost(level);
      if (cost === undefined) return reject('max-level');
      if (build.shards < cost) return reject('insufficient-shards');
      const copies = build.copies.map(other => other === copy ? { ...copy, level: level + 1 } : other);
      return change({ copies, shards: build.shards - cost });
    }
    case 'salvage': {
      const copy = build.copies.find(copy => copy.copyId === command.copyId);
      if (!copy) return reject('not-owned');
      if (copy.location !== 'bag') return reject('copy-equipped');
      const refund = supportSalvageShards(supportCopyLevel(copy));
      return change({ copies: build.copies.filter(other => other !== copy), shards: build.shards + refund });
    }
  }
}
