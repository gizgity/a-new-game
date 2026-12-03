import type { CameraProjection, WorldCamera, Rect } from '../game/dungeon/camera';
import type { BossProfileId } from '../game/dungeon/bossProfile';
import type { Point } from '../game/dungeon/geometry';
import type { DungeonP2Run } from '../game/dungeon/p2Run';
import type { GateState, WorldQueries } from '../game/dungeon/queries';
import type { WorldDefinition, WorldSession } from '../game/dungeon/session';
import type { DungeonSkillFrame } from '../game/dungeon/skillPresentation';

export type { CameraProjection };

export interface FixtureCue {
  readonly origin: Point;
  readonly angle: number;
  readonly imminent: boolean;
}

export type RendererKind = 'three';

export type RendererBackend =
  | 'webgpu'
  | 'webgl2'
  | 'uninitialized';

export interface DungeonRenderMountContext {
  readonly host: HTMLElement;
  readonly playRect: Rect;
  readonly world: WorldDefinition;
  readonly sessionToken: string;
  readonly bossProfile: BossProfileId;
  readonly initialPlayer: Point;
  readonly assetUrl: (path: string) => string;
  readonly signal: AbortSignal;
  readonly onFrame: (deltaMs: number) => void;
  readonly onError: (err: unknown) => void;
}

export interface DungeonRenderFrame {
  readonly camera: WorldCamera;
  readonly session: WorldSession;
  readonly gate: GateState;
  readonly player: Point;
  readonly angle: number;
  readonly moving: boolean;
  readonly aim: Point | null;
  readonly cues?: readonly FixtureCue[];
  readonly deltaMs: number;
  readonly renderAlpha?: number;
  readonly skillFrame?: DungeonSkillFrame;
  readonly live?: DungeonP2Run;
  readonly queries: WorldQueries;
}

export interface DungeonRenderCounts {
  readonly visibleSprites: number;
  readonly [key: string]: unknown;
}

export interface RenderBloomConfig {
  enabled: boolean;
  strength: number;
  threshold: number;
  radius: number;
}

export interface RenderDebugStats {
  readonly backend: RendererBackend;
  readonly drawCalls: number;
  readonly visibleSprites: number;
  readonly activeLights: number;
  readonly shadowMapSize: number;
  readonly dpr: number;
}

export interface DungeonRendererAdapter {
  readonly kind: RendererKind;
  readonly backend: RendererBackend;
  readonly projection: CameraProjection | null;
  mount(context: DungeonRenderMountContext): Promise<void>;
  resize(playRect: Rect): void;
  setPaused(paused: boolean): void;
  advancePlayerWalk(distance: number): void;
  advanceP2(
    live: DungeonP2Run,
    frame: NonNullable<ReturnType<DungeonP2Run['step']>>,
    camera: WorldCamera,
  ): void;
  advanceDeathHold(): void;
  render(frame: DungeonRenderFrame): void;
  counts(): DungeonRenderCounts;
  inspectSkills?(): unknown;
  getBloomConfig?(): RenderBloomConfig | null;
  setBloomConfig?(patch: Partial<RenderBloomConfig>): void;
  getCombatShakeEnabled?(): boolean;
  setCombatShakeEnabled?(enabled: boolean): void;
  getWallCutawayEnabled?(): boolean;
  setWallCutawayEnabled?(enabled: boolean): void;
  getRenderDebugStats?(): RenderDebugStats;
  destroy(): void;
}
