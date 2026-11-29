export const TUTORIAL_MOVE_TARGET_PX = 48;
export const TUTORIAL_DASH_TARGET = 1;

export type DungeonTutorialStepId = 'move_dash' | 'skills' | 'flask_draft_tree';

export type DungeonTutorialStatus =
  | 'move_dash'
  | 'skills'
  | 'awaiting_group3'
  | 'flask_draft_tree'
  | 'completed'
  | 'dismissed';

export type DungeonTutorialScreen =
  | 'menu'
  | 'unlock'
  | 'tree'
  | 'prep'
  | 'inNode'
  | 'postBossPending'
  | 'postBossTree'
  | 'finalVictory'
  | 'defeat'
  | 'abandoned'
  | 'corrupt';

export type DungeonTutorialEventInput = Readonly<{
  screen?: DungeonTutorialScreen;
  playing?: boolean;
  movedPxDelta?: number;
  dashCountDelta?: number;
  usedSubSkill?: boolean;
  toggledAutoOrManual?: boolean;
  draftPending?: boolean;
  draftOpen?: boolean;
  usedFlask?: boolean;
  claimedDraft?: boolean;
  enteredNodeFromPostBossTree?: boolean;
}>;

export type DungeonTutorialSnapshot = Readonly<{
  status: DungeonTutorialStatus;
  activeStep: DungeonTutorialStepId | null;
  stepNumber: 1 | 2 | 3 | null;
  movedPx: number;
  moveTargetPx: number;
  dashCount: number;
  dashTarget: number;
  group1Done: boolean;
  group2Done: boolean;
  group3Triggered: boolean;
  group3Done: boolean;
  dismissed: boolean;
  shouldPersistDismissed: boolean;
}>;

/** Pure TS 3-group R10 in-situ tutorial state machine (no Phaser/DOM dependencies). */
export class DungeonTutorialTracker {
  private dismissed = false;
  private group1Done = false;
  private group2Done = false;
  private group3Triggered = false;
  private group3Done = false;
  private movedPx = 0;
  private dashCount = 0;

  constructor(tutorialDismissed = false) {
    this.reset(tutorialDismissed);
  }

  reset(tutorialDismissed = false): void {
    this.dismissed = tutorialDismissed === true;
    this.group1Done = false;
    this.group2Done = false;
    this.group3Triggered = false;
    this.group3Done = false;
    this.movedPx = 0;
    this.dashCount = 0;
  }

  skip(): boolean {
    if (this.dismissed) return false;
    this.dismissed = true;
    return true;
  }

  advance(input: DungeonTutorialEventInput): DungeonTutorialSnapshot {
    if (this.dismissed || this.group3Done) {
      return this.snapshot();
    }

    const screen = input.screen ?? 'inNode';
    const isPlayingInNode = screen === 'inNode' && input.playing !== false;

    if (!this.group1Done && isPlayingInNode) {
      if (typeof input.movedPxDelta === 'number' && Number.isFinite(input.movedPxDelta) && input.movedPxDelta > 0) {
        this.movedPx += input.movedPxDelta;
      }
      if (typeof input.dashCountDelta === 'number' && Number.isFinite(input.dashCountDelta) && input.dashCountDelta > 0) {
        this.dashCount += Math.floor(input.dashCountDelta);
      }
      if (this.movedPx >= TUTORIAL_MOVE_TARGET_PX && this.dashCount >= TUTORIAL_DASH_TARGET) {
        this.group1Done = true;
      }
    }

    if (this.group1Done && !this.group2Done && isPlayingInNode) {
      if (input.usedSubSkill || input.toggledAutoOrManual) {
        this.group2Done = true;
      }
    }

    if (!this.group3Done) {
      const wasTriggered = this.group3Triggered;
      const canTriggerFromCombat =
        this.group1Done &&
        this.group2Done &&
        Boolean(input.draftPending || input.draftOpen || input.usedFlask);

      if (!wasTriggered && (canTriggerFromCombat || screen === 'postBossTree' || input.enteredNodeFromPostBossTree)) {
        this.group3Triggered = true;
        if (input.enteredNodeFromPostBossTree) {
          this.group3Done = true;
        }
      } else if (wasTriggered) {
        if (input.usedFlask || input.claimedDraft || input.enteredNodeFromPostBossTree) {
          this.group3Done = true;
        }
      }
    }

    return this.snapshot();
  }

  visibleStep(overlayBlocked: boolean, screen: DungeonTutorialScreen): DungeonTutorialStepId | null {
    if (this.dismissed || this.group3Done || overlayBlocked) return null;
    if (screen === 'postBossTree') return 'flask_draft_tree';
    if (screen !== 'inNode') return null;
    if (!this.group1Done) return 'move_dash';
    if (!this.group2Done) return 'skills';
    return this.group3Triggered ? 'flask_draft_tree' : null;
  }

  get status(): DungeonTutorialStatus {
    if (this.dismissed) return 'dismissed';
    if (this.group3Done) return 'completed';
    if (!this.group1Done) return 'move_dash';
    if (!this.group2Done) return 'skills';
    return this.group3Triggered ? 'flask_draft_tree' : 'awaiting_group3';
  }

  get activeStep(): DungeonTutorialStepId | null {
    const st = this.status;
    if (st === 'move_dash' || st === 'skills' || st === 'flask_draft_tree') return st;
    return null;
  }

  snapshot(): DungeonTutorialSnapshot {
    const activeStep = this.activeStep;
    const stepNumber =
      activeStep === 'move_dash'
        ? 1
        : activeStep === 'skills'
          ? 2
          : activeStep === 'flask_draft_tree'
            ? 3
            : null;
    return {
      status: this.status,
      activeStep,
      stepNumber,
      movedPx: this.movedPx,
      moveTargetPx: TUTORIAL_MOVE_TARGET_PX,
      dashCount: this.dashCount,
      dashTarget: TUTORIAL_DASH_TARGET,
      group1Done: this.group1Done,
      group2Done: this.group2Done,
      group3Triggered: this.group3Triggered,
      group3Done: this.group3Done,
      dismissed: this.dismissed,
      shouldPersistDismissed: this.dismissed || this.group3Done,
    };
  }
}
