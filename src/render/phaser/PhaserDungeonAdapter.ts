import Phaser from 'phaser';
import { preloadActorArt } from '../../game/ActorArt';
import type { Rect, WorldCamera } from '../../game/dungeon/camera';
import { DungeonEnvironment, loadDungeonMetadata, queueDungeonArt } from '../../game/dungeon/environment';
import type { DungeonP2Run } from '../../game/dungeon/p2Run';
import { DungeonSkillView, queueDungeonSkillArt } from '../../game/dungeon/skillView';
import { DungeonView } from '../../game/dungeon/view';
import type {
  DungeonRenderCounts,
  DungeonRenderFrame,
  DungeonRendererAdapter,
  DungeonRenderMountContext,
  RendererBackend,
  RendererKind,
} from '../types';

function createAbortError(signal: AbortSignal): Error {
  const reason = signal.reason;
  if (reason instanceof Error) return reason;
  if (typeof DOMException !== 'undefined') return new DOMException('Aborted', 'AbortError');
  const err = new Error('Aborted');
  err.name = 'AbortError';
  return err;
}

/**
 * Wraps the existing Phaser 2D dungeon rendering pipeline behind {@link DungeonRendererAdapter}.
 */
export class PhaserDungeonAdapter implements DungeonRendererAdapter {
  readonly kind: RendererKind = 'phaser';
  backend: RendererBackend = 'uninitialized';
  readonly projection = null;

  private game: Phaser.Game | undefined;
  private view: DungeonView | undefined;
  private host: HTMLElement | undefined;
  private playRect: Rect = { x: 0, y: 0, width: 1, height: 1 };
  private paused = false;
  private destroyed = false;

  async mount(context: DungeonRenderMountContext): Promise<void> {
    if (context.signal.aborted) {
      throw createAbortError(context.signal);
    }

    this.destroyed = false;
    this.paused = false;
    this.backend = 'uninitialized';
    this.host = context.host;
    this.playRect = context.playRect;

    const [kit, p2View] = await Promise.all([
      loadDungeonMetadata(context.assetUrl, context.signal),
      import('../../game/dungeon/p2View'),
    ]);

    if (context.signal.aborted || this.destroyed) {
      throw createAbortError(context.signal);
    }

    const mountEl = document.createElement('div');
    context.host.replaceChildren(mountEl);

    const adapter = this;

    await new Promise<void>((resolve, reject) => {
      let settled = false;

      const failBoot = (err: unknown) => {
        if (settled) return;
        settled = true;
        context.signal.removeEventListener('abort', onAbort);
        queueMicrotask(() => {
          if (!adapter.destroyed) adapter.destroy();
        });
        reject(err);
      };

      const onAbort = () => {
        if (settled) return;
        settled = true;
        adapter.destroy();
        reject(createAbortError(context.signal));
      };

      context.signal.addEventListener('abort', onAbort, { once: true });

      class ExpeditionScene extends Phaser.Scene {
        preload() {
          this.load.on(Phaser.Loader.Events.FILE_LOAD_ERROR, (file: { key?: string; src?: string }) => {
            const label = file?.key ?? file?.src ?? 'unknown';
            failBoot(new Error(`Failed to load asset: ${label}`));
          });
          queueDungeonArt(this, kit, context.assetUrl);
          preloadActorArt(this, context.assetUrl);
          queueDungeonSkillArt(this, context.assetUrl, true);
          p2View.queueDungeonP2Art(this, context.assetUrl, context.bossProfile);
        }

        create() {
          if (settled || adapter.destroyed || context.signal.aborted) return;
          try {
            if (!this.textures.exists('occult-actors')) {
              throw new Error('Missing actor atlas');
            }
            const skillView = new DungeonSkillView(this, true);
            adapter.view = new DungeonView(
              this,
              context.world,
              new DungeonEnvironment(this, context.world, kit, context.sessionToken),
              skillView,
              p2View.DungeonP2View,
            );
            adapter.backend =
              this.game.renderer?.type === Phaser.WEBGL ? 'phaser-webgl' : 'phaser-canvas';
            settled = true;
            context.signal.removeEventListener('abort', onAbort);
            resolve();
          } catch (err) {
            failBoot(err);
          }
        }

        update(_time: number, delta: number) {
          if (!adapter.paused && !adapter.destroyed && settled) {
            context.onFrame(delta);
          }
        }
      }

      try {
        adapter.game = new Phaser.Game({
          type: Phaser.AUTO,
          parent: mountEl,
          width: adapter.playRect.width,
          height: adapter.playRect.height,
          scene: ExpeditionScene,
          banner: false,
          backgroundColor: '#060910',
          pixelArt: true,
          audio: { noAudio: true },
          input: { keyboard: false, mouse: false, touch: false },
          scale: { mode: Phaser.Scale.NONE, autoCenter: Phaser.Scale.NO_CENTER },
        });
      } catch (err) {
        failBoot(err);
      }
    });
  }

  resize(playRect: Rect): void {
    this.playRect = playRect;
    this.game?.scale?.resize(playRect.width, playRect.height);
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
  }

  advancePlayerWalk(distance: number): void {
    this.view?.advancePlayerWalk(distance);
  }

  advanceP2(
    live: DungeonP2Run,
    frame: NonNullable<ReturnType<DungeonP2Run['step']>>,
    camera: WorldCamera,
  ): void {
    this.view?.advanceP2(live, frame, camera);
  }

  advanceDeathHold(): void {
    this.view?.advanceDeathHold();
  }

  render(frame: DungeonRenderFrame): void {
    this.view?.render(
      frame.camera,
      frame.gate,
      frame.player,
      frame.angle,
      frame.moving,
      frame.aim,
      frame.cues,
      frame.deltaMs,
      frame.skillFrame,
      frame.live,
      frame.queries,
    );
  }

  counts(): DungeonRenderCounts {
    return this.view?.counts ?? { visibleSprites: 0 };
  }

  inspectSkills(): unknown {
    return this.view?.inspectSkills();
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.view?.destroy();
    this.view = undefined;
    if (this.game) {
      this.game.destroy(true);
      this.game = undefined;
    }
    this.host?.replaceChildren();
    this.host = undefined;
    this.backend = 'uninitialized';
  }
}
