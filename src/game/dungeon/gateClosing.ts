import type Phaser from 'phaser';
import type { Point } from './geometry';
import { D } from './geometry';

const duration = 300;
const q = .75;

export class GateClosing {
  private readonly panels: [Phaser.GameObjects.Image, Phaser.GameObjects.Image];
  private readonly threshold: Phaser.GameObjects.Rectangle;
  private elapsed = duration;
  private readonly cropStart: number;
  private readonly cropEnd: number;

  constructor(scene: Phaser.Scene, private readonly root: Point, private readonly acrossX: boolean, texture: string,
    imageRoot: readonly [number, number], size: readonly [number, number],
    private readonly alphaBounds: readonly number[], pierHeight: number) {
    const makePanel = () => scene.add.image(root.x, root.y * q, texture)
      .setOrigin(imageRoot[0] / size[0], imageRoot[1] / size[1]).setDepth(221).setVisible(false);
    this.panels = [makePanel(), makePanel()];
    this.threshold = scene.add.rectangle(root.x, root.y * q, acrossX ? 6 * D : 3, acrossX ? 3 : 6 * D * q,
      0xffd68c).setDepth(222).setVisible(false);
    // For the E/W art the projected piers already cover part of the sliding path.
    this.cropStart = acrossX ? imageRoot[0] - 3 * D : imageRoot[1] - 3 * D * q;
    this.cropEnd = acrossX ? imageRoot[0] + 3 * D : imageRoot[1] + 3 * D * q - pierHeight;
  }

  get progress() { return this.elapsed < duration ? this.elapsed / duration : null; }

  begin() { this.elapsed = 0; }

  update(deltaMs: number, visible: boolean) {
    this.elapsed = Math.min(duration, this.elapsed + deltaMs);
    const progress = this.progress;
    this.threshold.setVisible(visible && progress !== null);
    if (progress !== null) this.threshold.setAlpha(.95 - .55 * progress);
    const center = (this.cropStart + this.cropEnd) / 2, half = center - this.cropStart;
    const amount = progress === null ? 0 : half * progress * (2 - progress);
    for (const [index, panel] of this.panels.entries()) {
      panel.setVisible(visible && amount > 0);
      if (!panel.visible) continue;
      const offset = (half - amount) * (index === 0 ? -1 : 1);
      const first = index === 0 ? center - amount : center;
      const [left, top, right, bottom] = this.alphaBounds;
      if (this.acrossX) {
        panel.setPosition(this.root.x + offset, this.root.y * q).setCrop(first, top, amount, bottom - top);
      } else {
        panel.setPosition(this.root.x, this.root.y * q + offset).setCrop(left, first, right - left, amount);
      }
    }
  }

  cancel() { this.elapsed = duration; this.update(0, false); }

  destroy() {
    this.threshold.destroy();
    for (const panel of this.panels) panel.destroy();
  }
}
