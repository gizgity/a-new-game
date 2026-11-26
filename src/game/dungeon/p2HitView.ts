import type Phaser from 'phaser';
import { FIXED_STEP } from '../movement';
import type { WorldCamera } from './camera';
import type { Point } from './geometry';

type Sprite = Phaser.GameObjects.Image;
type Label = Phaser.GameObjects.Text;
type ScreenBox = { x: number; y: number; width: number; height: number };
type Impact = { tick: number; damage: number; direction: number; point: Point; fatal: boolean };
type NumberCue = {
  id: number; anchor: Point; point: Point; follow: boolean; start: number; duration: number; text: Label;
  resting: ScreenBox; offset: Point;
};

const tickMs = 1000 * FIXED_STEP;
const ivory = 0xfff4d7, blush = 0xffddd1, coral = 0xff826e, rim = 0xff725f;
const enemyFlashHoldMs = 58, enemyFlashEndMs = 190, enemyRecoilPeakMs = 34, enemyRecoilEndMs = 156;
const outline = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
const numberLimit = 48;
const maskLimit = 96;
const formats = {
  vi: new Intl.NumberFormat('vi', { maximumFractionDigits: 1 }),
  en: new Intl.NumberFormat('en', { maximumFractionDigits: 1 }),
};
const placementOffsets = [[0, 0], [0, 11], [0, -10], [-12, 10], [12, 10]] as const;

function intersects(a: ScreenBox, b: ScreenBox) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function artBounds(sprite: Sprite, camera: WorldCamera) {
  const { frame, displayOriginX, displayOriginY, scaleX, scaleY } = sprite;
  const { x, y } = camera.worldToScreen({
    x: sprite.x + (frame.x - displayOriginX) * scaleX,
    y: (sprite.y + (frame.y - displayOriginY) * scaleY) / camera.q,
  });
  return { x, y, width: frame.cutWidth * scaleX * camera.zoom, height: frame.cutHeight * scaleY * camera.zoom };
}

function artAnchor(sprite: Sprite, camera: WorldCamera) {
  const box = artBounds(sprite, camera);
  return camera.screenToWorld({ x: box.x + box.width / 2, y: box.y });
}

function visible(point: Point, camera: WorldCamera) {
  const { x, y, width, height } = camera.rect;
  const screen = camera.worldToScreen(point);
  return screen.x >= x && screen.x <= x + width && screen.y >= y && screen.y <= y + height;
}

export class DungeonP2HitView {
  private readonly impacts = new Map<number, Impact>();
  private readonly pending = new Map<number, Map<number, Impact>>();
  private readonly labels: Label[] = [];
  private readonly numbers: NumberCue[] = [];
  private readonly overlays: Sprite[] = [];
  private readonly masks = new Map<string, string>();
  private readonly usedMasks = new Set<string>();
  private readonly touch = matchMedia('(pointer: coarse)');
  private usedOverlays = 0;

  constructor(private readonly scene: Phaser.Scene) {}

  record(id: number, tick: number, damage: number, direction: number, point: Point, fatal: boolean,
    player: boolean, camera: WorldCamera) {
    if (damage <= 0 || !player && !visible(point, camera)) return;
    let hits = this.pending.get(tick);
    if (!hits) this.pending.set(tick, hits = new Map());
    const existing = hits.get(id);
    if (existing) {
      existing.damage += damage;
      existing.fatal ||= fatal;
    } else {
      hits.set(id, { tick, damage, direction, point, fatal });
    }
  }

  render(tick: number, playerId: number, player: Sprite, camera: WorldCamera, actorSprite: (id: number) => Sprite | undefined) {
    if (!this.impacts.size && !this.numbers.length && !this.pending.size && !this.usedOverlays) return;
    const now = tick * tickMs;
    const playerBox = artBounds(player, camera);
    const font = this.touch.matches || camera.rect.width < 1000 ? 17 : 21;
    const format = formats[document.documentElement.lang === 'en' ? 'en' : 'vi'];
    for (let i = this.numbers.length - 1; i >= 0; i--) {
      const number = this.numbers[i];
      if (now >= number.start + number.duration) {
        number.text.setVisible(false);
        this.labels.push(number.text);
        this.numbers.splice(i, 1);
      }
    }
    for (const hits of this.pending.values()) {
      const enemies = [...hits].filter(([id, hit]) => id !== playerId && visible(hit.point, camera));
      for (const [id, hit] of hits) this.impacts.set(id, { ...hit, tick });
      const duration = enemies.length > 4 ? 340 : 650;
      enemies.sort((a, b) => b[1].point.y - a[1].point.y || a[0] - b[0]);
      for (const [id, hit] of enemies) {
        if (this.numbers.length >= numberLimit) break;
        const sprite = actorSprite(id);
        const anchor = sprite ? artAnchor(sprite, camera) : { x: hit.point.x, y: hit.point.y - 42 / camera.q };
        const sign = hit.damage < .1 ? '>−' : '−';
        const value = sign + format.format(Math.max(.1, hit.damage));
        const fontSize = font + 'px';
        let text = this.labels.pop();
        if (text) {
          if (text.style.fontSize !== fontSize) text.setFontSize(fontSize);
          text.setText(value);
        } else {
          text = this.scene.add.text(0, 0, value, {
            fontFamily: 'Arial, sans-serif', fontStyle: 'bold', fontSize, color: '#fff5db', resolution: 2,
            stroke: '#171017', strokeThickness: 4, padding: { x: 2, y: 2 },
          }).setOrigin(.5, 1).setDepth(294);
        }
        const screen = camera.worldToScreen(anchor);
        let start = now;
        let resting = this.numberBox(screen, text.width, text.height, camera, playerBox);
        for (let wave = 0; wave < 4; wave++) {
          start = now + wave * duration;
          const free = placementOffsets.map(([x, y]) => this.numberBox(
            { x: screen.x + x, y: screen.y - y }, text.width, text.height, camera, playerBox,
          )).find(box => !this.numbers.some(other =>
            start < other.start + other.duration && other.start < start + duration && intersects(box, other.resting)));
          if (free) { resting = free; break; }
        }
        this.numbers.push({ id, anchor, point: hit.point, follow: !hit.fatal, start, duration, text, resting,
          offset: { x: resting.x - screen.x, y: resting.y - screen.y } });
      }
    }
    this.pending.clear();

    const displayed: ScreenBox[] = [];
    for (const number of this.numbers) {
      const age = now - number.start;
      const sprite = number.follow ? actorSprite(number.id) : undefined;
      if (sprite) {
        number.anchor = artAnchor(sprite, camera);
        number.point = { x: sprite.x, y: sprite.y / camera.q };
      }
      if (age < 0 || !visible(number.point, camera)) { number.text.setVisible(false); continue; }
      const screen = camera.worldToScreen(number.anchor);
      const rise = 18 * (1 - (1 - age / number.duration) ** 2);
      const scale = 1 + .14 * Math.max(0, 1 - age / 95);
      const width = number.text.width * scale, height = number.text.height * scale;
      const bottom = screen.y + number.offset.y + number.text.height + 3 - rise;
      const center = screen.x + number.offset.x + number.text.width / 2;
      let box: ScreenBox | undefined;
      for (const [x, y] of placementOffsets) {
        const slot = this.numberBox({ x: center + x, y: bottom - y }, width, height, camera, playerBox, false);
        if (!displayed.some(other => intersects(slot, other))) { box = slot; break; }
      }
      if (!box) { number.text.setVisible(false); continue; }
      displayed.push(box);
      const world = camera.screenToWorld({ x: box.x + box.width / 2, y: box.y + box.height });
      number.text.setPosition(world.x, world.y * camera.q).setScale(scale / camera.zoom)
        .setAlpha(Math.min(1, (number.duration - age) / (number.duration * .3))).setVisible(true);
    }

    this.usedOverlays = 0;
    this.usedMasks.clear();
    for (const [id, hit] of this.impacts) {
      const isPlayer = id === playerId;
      const age = (tick - hit.tick) * tickMs;
      if (age >= (isPlayer ? 225 : enemyFlashEndMs)) { this.impacts.delete(id); continue; }
      const sprite = isPlayer ? player : actorSprite(id);
      if (sprite) this.react(sprite, hit, age, isPlayer, camera.zoom);
    }
    for (let i = this.usedOverlays; i < this.overlays.length; i++) this.overlays[i].setVisible(false);
    for (const [id, key] of this.masks) {
      if (this.masks.size <= maskLimit) break;
      if (this.usedMasks.has(id)) continue;
      this.scene.textures.remove(key);
      this.masks.delete(id);
    }
  }

  private numberBox(point: Point, width: number, height: number, camera: WorldCamera, player: ScreenBox, reserveRise = true) {
    const rect = camera.rect;
    const x = Math.max(rect.x + 2, Math.min(rect.x + rect.width - width - 2, point.x - width / 2));
    let y = Math.min(rect.y + rect.height - height - 2, point.y - 3 - height);
    const space = reserveRise ? 20 : 2;
    if (intersects({ x, y: y - space, width, height: height + space }, player)) y = player.y - height - 4;
    return { x, y: Math.max(rect.y + 2, y), width, height };
  }

  private react(sprite: Sprite, hit: Impact, age: number, player: boolean, zoom: number) {
    const kick = player
      ? Math.sin(Math.min(age / 145, 1) * Math.PI) * Math.max(0, 1 - age / 200)
      : age < enemyRecoilPeakMs
        ? .4 + .6 * age / enemyRecoilPeakMs
        : Math.max(0, (enemyRecoilEndMs - age) / (enemyRecoilEndMs - enemyRecoilPeakMs)) ** 2;
    sprite.x += hit.direction * kick * (player ? 5 : 6) / zoom;
    sprite.setAngle(hit.direction * kick * (player ? 8 : 7));
    sprite.setScale(sprite.scaleX * (1 + .055 * kick), sprite.scaleY * (1 - .08 * kick));
    if (player) for (const [x, y] of outline) {
      this.overlay(sprite, rim, Math.min(1, (225 - age) / 95), x * 2 / zoom, y * 2 / zoom, -.000001);
    }
    const opacity = player
      ? .94 * Math.max(0, 1 - age / 190)
      : .97 * Math.min(1, Math.max(0, (enemyFlashEndMs - age) / (enemyFlashEndMs - enemyFlashHoldMs)));
    if (opacity) this.overlay(sprite, player ? age < 55 ? blush : coral : ivory, opacity, 0, 0, .000001);
  }

  private overlay(sprite: Sprite, color: number, alpha: number, dx: number, dy: number, depth: number) {
    const frame = sprite.frame;
    const webgl = this.scene.game.renderer.type === 2;
    const key = webgl ? sprite.texture.key : this.canvasMask(frame, color);
    if (!key) return;
    let image = this.overlays[this.usedOverlays++];
    if (!image) {
      image = this.scene.add.image(0, 0, key);
      this.overlays.push(image);
    }
    const name = webgl ? frame.name : '__BASE';
    if (image.texture.key !== key || image.frame.name !== name) image.setTexture(key, name);
    if (webgl) image.setTintFill(color);
    if (image.depth !== sprite.depth + depth) image.setDepth(sprite.depth + depth);
    image.setOrigin(sprite.originX, sprite.originY).setPosition(sprite.x + dx, sprite.y + dy)
      .setScale(sprite.scaleX, sprite.scaleY).setRotation(sprite.rotation).setAlpha(sprite.alpha * alpha).setVisible(true);
  }

  // Canvas ignores Image tint. Reuse colored alpha masks of the actual atlas frames.
  private canvasMask(frame: Phaser.Textures.Frame, color: number) {
    const id = frame.texture.key + '/' + frame.name + '/' + color;
    this.usedMasks.add(id);
    const cached = this.masks.get(id);
    if (cached) {
      this.masks.delete(id);
      this.masks.set(id, cached);
      return cached;
    }
    const key = 'p2-hit/' + id;
    const texture = this.scene.textures.createCanvas(key, frame.realWidth, frame.realHeight);
    if (!texture) return null;
    const ctx = texture.context;
    ctx.drawImage(frame.source.image as CanvasImageSource, frame.cutX, frame.cutY, frame.cutWidth, frame.cutHeight,
      frame.x, frame.y, frame.cutWidth, frame.cutHeight);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = '#' + color.toString(16);
    ctx.fillRect(0, 0, frame.realWidth, frame.realHeight);
    texture.refresh();
    this.masks.set(id, key);
    return key;
  }

  clear() {
    this.impacts.clear();
    this.pending.clear();
    for (const cue of this.numbers) this.labels.push(cue.text.setVisible(false));
    this.numbers.length = 0;
    for (const image of this.overlays) image.setVisible(false);
  }

  destroy() {
    this.clear();
    for (const label of this.labels) label.destroy();
    for (const image of this.overlays) image.destroy();
    for (const key of this.masks.values()) this.scene.textures.remove(key);
  }
}
