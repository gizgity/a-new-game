import { DUNGEON_AUX } from '../config/dungeonActions.js';
import { DUNGEON_EFFECTS, DUNGEON_REWARDS, DUNGEON_SUPPORT, type SkillId, type SupportId } from '../config/dungeonResolution.js';
import { editDungeonBuild, type DungeonBuild, type DungeonBuildCommand, type DungeonBuildContext, type DungeonSlotId } from './build.js';
import { claimDungeonReward, rollDungeonStarter, triggerDungeonReward, type DungeonRewardCommand, type DungeonRewardRun,
  type DungeonRewardState } from './rewards.js';
import type { CommandHeader, WorldSession } from './session.js';
import { resolveDungeonNodeStats, resolveDungeonSlotStats } from './skillStats.js';

type DraftWindow = DungeonRewardCommand['window'];
const actionCases: Partial<Record<string, readonly [SkillId, SkillId, SkillId | null]>> = {
  beam: ['A4', 'A6', 'A5'], sweep: ['A1', 'A6', 'A5'], nova: ['A3', 'A6', 'A5'],
  field: ['A2', 'A6', 'A5'], ward: ['A2', 'A7', 'A5'], totem: ['A2', 'A8', 'A5'], empty: ['A2', 'A6', null],
};

/** Fixture owner for injected progression and in-memory reward checkpoints. */
export class DungeonFixtureRun {
  readonly run: DungeonRewardRun;
  readonly nodeStats;
  readonly injectedBuild: boolean;
  private rewards: DungeonRewardState;
  private window: DraftWindow | null = null;
  private checkpoint: string | null = null;
  private injectedProgress = false;
  private error: string | null = null;

  constructor(private readonly session: WorldSession, private readonly nextCommand: () => CommandHeader,
    rewardSeed: number, scenario: string | null, private failBossClaim: boolean) {
    const { identity, modifiers } = session.definition;
    const loadout = scenario && Object.hasOwn(actionCases, scenario) ? actionCases[scenario] : null;
    this.injectedBuild = !!loadout;
    const catalog = loadout ? { actives: Object.keys(DUNGEON_EFFECTS) as SkillId[], supports: Object.keys(DUNGEON_SUPPORT) as SupportId[] }
      : { actives: DUNGEON_REWARDS.initialActives, supports: DUNGEON_REWARDS.initialSupports };
    const runId = JSON.stringify(['p3', identity.nodeId, identity.depth, identity.ascension, identity.modifierSnapshotId, rewardSeed, scenario]);
    this.run = { schemaVersion: 1, runId, rewardSeed, catalog };
    this.nodeStats = resolveDungeonNodeStats(modifiers);
    const rolled = rollDungeonStarter(this.run);
    if (!rolled.ok) throw new Error(rolled.reason);
    const build: DungeonBuild = loadout ? { ...rolled.build, copies: [], ownedActives: loadout.filter(id => id !== null),
      slots: rolled.build.slots.map((slot, index) => ({ ...slot, activeId: loadout[index] })) } : rolled.build;
    this.rewards = { runId, nodeId: identity.nodeId, depth: identity.depth, build, pending: null, receipts: {} };
  }

  get state() { return this.rewards; }
  get draftWindow() { return this.window; }
  get lastError() { return this.error; }

  private context(): DungeonBuildContext {
    return { token: this.session.token, runId: this.state.runId, nodeId: this.state.nodeId, window: this.window };
  }

  slotStats(slotId: DungeonSlotId) {
    return resolveDungeonSlotStats(this.state.build, slotId, this.nodeStats);
  }

  progressSnapshot(alive: boolean) {
    const { totalKill, totalElite, mainKill, mainElite } = this.session.definition.budget;
    return { totalKill, totalElite, killed: this.injectedProgress ? mainKill : 0, earnedElite: this.injectedProgress ? mainElite : 0,
      alive, draftPending: this.state.pending !== null };
  }

  syncGate(alive: boolean) {
    this.session.progress(this.nextCommand(), this.progressSnapshot(alive));
  }

  injectGateProgress() {
    this.injectedProgress = true;
    this.syncGate(true);
  }

  injectMilestone(kind: 'mid' | 'boss', alive: boolean) {
    const { gate, playing } = this.session;
    if (!playing || !alive || (kind === 'boss' ? gate !== 'engaged' : gate === 'engaged' || gate === 'cleared')) return false;
    const { runId, nodeId } = this.state;
    const result = triggerDungeonReward(this.run, this.state, kind === 'mid' ? { runId, nodeId, kind } : { runId, nodeId, kind, playerAlive: alive });
    if (!result.ok) return false;
    if (kind === 'boss') {
      const checkpoint = result.outcome === 'pending' ? JSON.stringify(result.state) : null;
      if (!this.session.clear(this.nextCommand()).ok) return false;
      this.checkpoint = checkpoint;
    } else {
      this.injectedProgress = true;
    }
    this.rewards = result.state;
    this.syncGate(alive);
    return true;
  }

  openDraft() {
    if (!this.session.playing || !this.state.pending || this.window) return false;
    this.window = this.state.pending.kind === 'mid' ? 'draft' : 'postBoss';
    this.error = null;
    return true;
  }

  closeDraft() {
    if (!this.window || this.window === 'postBoss' && this.state.pending) return false;
    this.window = null;
    return true;
  }

  claim(command: DungeonRewardCommand) {
    const result = claimDungeonReward(this.state, this.context(), command);
    this.error = result.ok ? null : result.reason;
    if (!result.ok || !result.changed) return;
    if (this.window === 'postBoss') {
      if (this.failBossClaim) {
        this.failBossClaim = false;
        this.error = 'checkpoint-write';
        return;
      }
      this.checkpoint = JSON.stringify(result.state);
    }
    this.rewards = result.state;
  }

  edit(command: DungeonBuildCommand) {
    const result = editDungeonBuild(this.state.build, this.context(), command);
    this.error = result.ok ? null : result.reason;
    if (!result.ok || !result.changed) return;
    const next = { ...this.state, build: result.build };
    if (this.window === 'postBoss') this.checkpoint = JSON.stringify(next);
    this.rewards = next;
  }

  reserveAux() {
    if (this.state.build.slots.some(slot => slot.slotId === 'sub2' && slot.activeId !== null)) return null;
    return this.state.build.ownedActives.find(id => Object.hasOwn(DUNGEON_AUX, id) &&
      !this.state.build.slots.some(slot => slot.activeId === id)) ?? null;
  }

  inspect(alive: boolean) {
    return { run: this.run, ...this.state, window: this.window, error: this.error,
      injected: { targets: true, build: this.injectedBuild, modifiers: this.session.definition.modifiers, progress: this.injectedProgress,
        bossClear: this.session.gate === 'cleared', checkpoint: 'memory' },
      nodeStats: this.nodeStats, progress: this.progressSnapshot(alive), checkpoint: this.checkpoint && JSON.parse(this.checkpoint) as DungeonRewardState,
    };
  }
}
