import type Phaser from 'phaser';
import { CELL, type Point } from './geometry';
import type { WorldCamera, Rect } from './camera';
import type { WorldDefinition } from './session';
import type { GateState } from './queries';
import { GateClosing } from './gateClosing';

const directory = 'assets/dungeon/';
const chunkSize = 256, q = .75, face = 64;
interface Asset {
file: string; version: number; size: [number, number]; sourceRoot: [number, number]; sampleScale: number; stats: { alphaBounds: number[] };
  registration?: { parts?: { height: number; footprint: [number, number][] }[] }
}
interface Kit {
revision: number; task: string; q: number; gateOpeningWorld: number; wallExtrusionWorld: number; outputs: Asset[];
  variantBindings: { variant: number; seed: number; transform: number; worldRoot: [number, number] }[]
}
export async function loadDungeonMetadata(assetUrl: (path: string) => string, signal?: AbortSignal): Promise<Kit> {
  const response = await fetch(assetUrl(directory + 'metadata.json'), { signal });
  if (!response.ok) throw Error('Missing dungeon metadata');
  const kit: Kit = await response.json();
  if (kit.revision !== 1 || kit.task !== 'DR-P1-ART-01' || kit.q !== q || kit.wallExtrusionWorld !== face || kit.gateOpeningWorld !== 192 ||
    kit.outputs.length !== 57 || new Set(kit.outputs.map(a => a.file)).size !== 57 ||
    kit.outputs.some(a => a.version !== 1 || !/^[-\w]+\.png$/.test(a.file) || !a.sourceRoot || !(a.sampleScale > 0))) throw Error('Invalid dungeon kit revision');
  return kit;
}
const textureKey = (file: string) => 'dr-p1/' + file;
export function queueDungeonArt(scene: Phaser.Scene, kit: Kit, assetUrl: (path: string) => string) {
  for (const item of kit.outputs) if (!scene.textures.exists(textureKey(item.file))) scene.load.image(textureKey(item.file), assetUrl(directory + item.file));
}
const intersects = (a: Rect, b: Rect) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
// N/S are the authored views facing the doorway as registered in PACK V1.
const doorView = (p: Point) => Math.abs(p.x) > Math.abs(p.y) ? (p.x > 0 ? 'E' : 'W') : (p.y > 0 ? 'N' : 'S');
interface Chunk { key: string; textureKeys: string[]; objects: Phaser.GameObjects.Image[]; wall?: Phaser.GameObjects.Image; faces: Rect[] }
interface Piece { image: Phaser.GameObjects.Image; rect: Rect; occluders: Rect[] }
type Strip = { x: number; y: number; side: 'N' | 'S' | 'E' | 'W' };

export class DungeonEnvironment {
  private readonly assets = new Map<string, Asset>();
  private readonly chunks = new Map<string, Chunk>();
  private readonly strips = new Map<string, Strip[]>();
  private readonly regional: Piece[] = [];
  private readonly gateImage: Phaser.GameObjects.Image;
  private readonly gateClosing?: GateClosing;
  private gateState: GateState = 'locked';
  private gateFaces: Rect[] = [];
  private readonly direction: string;
  private readonly tag: string;
  private readonly useRegion: boolean;
  private readonly marks: { file: string; at: Point }[] = [];
  constructor(private readonly scene: Phaser.Scene, private readonly world: WorldDefinition, kit: Kit, token: string) {
    const l = world.layout;
    this.tag = 'dr-p1/chunk/' + token + '/';
    for (const a of kit.outputs) {
      const key = textureKey(a.file);
      if (!scene.textures.exists(key)) throw Error('Missing dungeon texture: ' + a.file);
      const img = scene.textures.get(key).getSourceImage() as HTMLImageElement;
      if (img.width !== a.size[0] || img.height !== a.size[1]) throw Error('Dungeon texture size mismatch: ' + a.file);
      this.assets.set(a.file, a);
    }
    const bind = kit.variantBindings.find(b => b.variant === l.variant);
    if (!bind) throw Error('Missing architectural binding');
    this.useRegion = world.identity.generatorVersion === 2 && world.identity.mapSeed === bind.seed && l.transform === bind.transform &&
      l.regions[0].x === bind.worldRoot[0] && l.regions[0].y === bind.worldRoot[1];
    this.direction = doorView({ x: l.boss.x - l.gate.x, y: l.boss.y - l.gate.y });
    this.marks.push({ file: 'ENV-07-' + doorView(l.entryHeading) + '.png', at: { x: l.entry.x + l.entryHeading.x * 128, y: l.entry.y + l.entryHeading.y * 128 } },
      { file: 'ENV-09-V' + l.variant + '.png', at: l.boss });
    const degree = new Map<string, number>();
    for (const edge of l.edges) for (const id of [edge.from, edge.to]) degree.set(id, (degree.get(id) ?? 0) + 1);
    for (const reg of l.regions) if ((degree.get(reg.id) ?? 0) >= 3) this.marks.push({ file: 'ENV-05-T.png', at: reg });
    for (const run of world.renderPlacements.boundaryRuns) {
      const h = run.side === 'N' || run.side === 'S';
      for (let i = 0; i < run.length; i += CELL) {
        const x = run.x + (h ? i : 0) + (run.side === 'W' ? -CELL : 0), y = run.y + (h ? 0 : i) + (run.side === 'N' ? -CELL : 0);
        const key = Math.floor(x / chunkSize) + ',' + Math.floor(y / chunkSize);
        if (!this.strips.has(key)) this.strips.set(key, []);
        this.strips.get(key)!.push({ x, y, side: run.side });
      }
    }
    this.gateImage = scene.add.image(l.gate.x, l.gate.y * q, textureKey(this.gateFile('locked'))).setDepth(220);
    this.setGate('locked');
    if (world.identity.generatorVersion === 3) {
      const file = this.gateFile('engaged'), art = this.assets.get(file)!;
      this.gateClosing = new GateClosing(scene, l.gate, l.gateEnds[0].y === l.gateEnds[1].y,
        textureKey(file), art.sourceRoot, art.size, art.stats.alphaBounds, face);
    }
    if (this.useRegion) this.buildRegionalWalls();
  }
  private source(file: string) { return this.scene.textures.get(textureKey(file)).getSourceImage() as HTMLImageElement; }
  private gateFile(state: GateState) { return 'ENV-08-' + state + '-' + this.direction + '.png'; }
  private showGate(state: GateState) {
    const file = this.gateFile(state), a = this.assets.get(file);
    if (!a) throw Error('Missing gate state: ' + state);
    this.gateImage.setTexture(textureKey(file)).setOrigin(a.sourceRoot[0] / a.size[0], a.sourceRoot[1] / a.size[1]);
    return a;
  }
  private setGate(state: GateState) {
    this.gateState = state;
    const a = this.showGate(state);
    const origin = this.world.layout.gate;
    const parts = a.registration?.parts;
    if (!parts?.length) throw Error('Missing gate registration: ' + a.file);
    this.gateFaces = parts.map(part => {
      const xs = part.footprint.map(v => v[0]), ys = part.footprint.map(v => v[1] * q);
      return {
x: origin.x + Math.min(...xs), y: origin.y * q + Math.min(...ys) - part.height,
        width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) + part.height
};
    });
  }
  private buildRegionalWalls() {
    const l = this.world.layout, file = 'architecture-' + l.variant + '-wall.png', a = this.assets.get(file)!;
    const tex = this.scene.textures.get(textureKey(file)), root = l.regions[0];
    // Bound each cut to an authored piece AND a projected G2 wall face in its area.
    for (let y = 0; y < a.size[1]; y += 256)for (let x = 0; x < a.size[0]; x += 256) {
      const w = Math.min(256, a.size[0] - x), h = Math.min(256, a.size[1] - y), name = x + '-' + y;
      if (!tex.has(name)) tex.add(name, 0, x, y, w, h);
      const rect = { x: root.x + (x - a.sourceRoot[0]) / a.sampleScale, y: root.y * q + (y - a.sourceRoot[1]) / a.sampleScale, width: w / a.sampleScale, height: h / a.sampleScale };
      const occluders: Rect[] = [];
      for (const strips of this.strips.values()) for (const s of strips) {
        const faceRect = { x: s.x, y: s.y * q - face, width: CELL, height: CELL * q + face };
        if (intersects(rect, faceRect)) occluders.push(faceRect);
      }
      this.regional.push({
image: this.scene.add.image(rect.x, rect.y, tex.key, name).setOrigin(0).setScale(1 / a.sampleScale).setDepth(210),
        rect, occluders
});
    }
  }
  private bake(cx: number, cy: number): Chunk {
    const { scene, world } = this, g = world.grid, l = world.layout, ox = cx * chunkSize, oy = cy * chunkSize;
    const key = cx + ',' + cy, chunk: Chunk = { key, textureKeys: [], objects: [], faces: [] };
    const make = (kind: string, height: number, depth: number, y: number) => {
      const name = this.tag + key + '/' + kind;
      const tex = scene.textures.createCanvas(name, chunkSize, height);
      if (!tex) throw Error('Cannot allocate dungeon chunk');
      const img = scene.add.image(ox, y, name).setOrigin(0).setDepth(depth);
      chunk.textureKeys.push(name); chunk.objects.push(img); return { tex, img };
    };
    const clip = new Path2D(); let any = false;
    for (let y = 0; y < 16; y++) {
      const row = g.rows[cy * 16 + y]; if (!row) continue;
      let start = -1;
      for (let x = 0; x <= 16; x++) {
        const open = x < 16 && row[cx * 16 + x] === '1';
        if (open && start < 0) start = x;
        if (!open && start >= 0) { clip.rect(start * CELL, y * CELL * q, (x - start) * CELL, CELL * q); any = true; start = -1; }
      }
    }
    if (any) {
      const { tex } = make('ground', chunkSize * q, 0, oy * q), ctx = tex.context;
      ctx.save(); ctx.clip(clip); ctx.save(); ctx.scale(1, q); ctx.translate(-ox, -oy);
      const pattern = ctx.createPattern(this.source('floor-' + l.variant + '.png'), 'repeat');
      if (!pattern) throw Error('Missing floor pattern');
      ctx.fillStyle = pattern; ctx.fillRect(ox, oy, chunkSize, chunkSize);
      ctx.fillStyle = '#080e1955'; ctx.fillRect(ox, oy, chunkSize, chunkSize); ctx.restore();
      const stamp = (file: string, at: Point) => {
        const a = this.assets.get(file)!; const x = at.x - ox - a.sourceRoot[0] / a.sampleScale, y = (at.y - oy) * q - a.sourceRoot[1] / a.sampleScale;
        const w = a.size[0] / a.sampleScale, h = a.size[1] / a.sampleScale;
        if (x < chunkSize && x + w > 0 && y < chunkSize * q && y + h > 0) ctx.drawImage(this.source(file), x, y, w, h);
      };
      if (this.useRegion) stamp('architecture-' + l.variant + '-floor.png', l.regions[0]);
      for (const mark of this.marks) stamp(mark.file, mark.at);
      ctx.restore(); tex.refresh();
    }
    const strips = this.strips.get(key);
    if (strips?.length) {
      const { tex, img } = make('wall', chunkSize * q + face, 200, oy * q - face), ctx = tex.context; chunk.wall = img;
      for (const s of strips) {
        const x = s.x - ox, y = (s.y - oy) * q;
        const horizontal = s.side === 'N' || s.side === 'S';
        const art = this.source('ENV-02-' + s.side + '.png');
        if (horizontal) {
          ctx.drawImage(art, 32 + (s.x % 256 + 256) % 256, 120, 16, 76, x, y, 16, 76);
          chunk.faces.push({ x: s.x, y: s.y * q - face, width: 16, height: 76 });
        } else {
          ctx.drawImage(art, 152, 30 + ((s.y % 256 + 256) % 256) * q, 16, 12, x, y, 16, 12);
          chunk.faces.push({ x: s.x, y: s.y * q - face, width: 16, height: 12 });
        }
      }
      tex.refresh();
    }
    return chunk;
  }
  private drop(c: Chunk) { for (const img of c.objects) img.destroy(); for (const key of c.textureKeys) this.scene.textures.remove(key); }
  update(camera: WorldCamera, state: GateState, protectedRects: readonly Rect[], deltaMs: number) {
    // Phaser scrolls in preprojected world coordinates. Actor sprites keep uniform camera zoom.
    const bounds = camera.visibleRect, view = { x: bounds.x, y: bounds.y * q, width: bounds.width, height: bounds.height * q };
    const wanted = new Set<string>();
    for (let cy = Math.max(-1, Math.floor(bounds.y / chunkSize)); cy <= Math.min(Math.floor(this.world.layout.height / chunkSize), Math.floor((bounds.y + bounds.height + face / q) / chunkSize)); cy++) {
      for (let cx = Math.max(-1, Math.floor(bounds.x / chunkSize)); cx <= Math.min(Math.floor(this.world.layout.width / chunkSize), Math.floor((bounds.x + bounds.width) / chunkSize)); cx++) {
        const key = cx + ',' + cy; wanted.add(key);
        const c = this.chunks.get(key) ?? this.bake(cx, cy); this.chunks.set(key, c);
        if (c.wall) c.wall.setAlpha(c.faces.some(f => protectedRects.some(r => intersects(f, r))) ? .18 : 1);
      }
    }
    for (const [k, c] of this.chunks) if (!wanted.has(k)) { this.drop(c); this.chunks.delete(k); }
    for (const p of this.regional) {
      p.image.setVisible(intersects(p.rect, view));
      if (p.image.visible) p.image.setAlpha(p.occluders.some(f => protectedRects.some(r => intersects(r, p.rect) && intersects(r, f))) ? .18 : 1);
    }
    if (state !== this.gateState) {
      if (state === 'engaged' && this.gateState === 'open' && this.gateClosing) {
        this.gateState = state;
        this.gateClosing.begin();
        deltaMs = 0;
      } else {
        this.gateClosing?.cancel();
        this.setGate(state);
      }
    }
    const a = this.assets.get(this.gateFile(state))!, [left, top, right, bottom] = a.stats.alphaBounds;
    const gate = this.world.layout.gate, rect = { x: gate.x + left - a.sourceRoot[0], y: gate.y * q + top - a.sourceRoot[1], width: right - left, height: bottom - top };
    const visible = intersects(rect, view);
    if (this.gateClosing && this.gateClosing.progress !== null) {
      this.gateClosing.update(deltaMs, visible);
      if (this.gateClosing.progress === null) this.showGate(state);
    }
    this.gateImage.setVisible(visible).setAlpha(this.gateClosing?.progress == null && this.gateFaces.some(f => protectedRects.some(r => intersects(f, r))) ? .18 : 1);
  }
  isBehindWall(point: Point, bodyHeight = 24): boolean {
    const py = point.y * q;
    const occludes = (f: Rect) =>
      point.x >= f.x - 10 && point.x <= f.x + f.width + 10 &&
      py < f.y + f.height - 2 &&
      py >= f.y - 4 &&
      py - bodyHeight < f.y + f.height;
    if (this.useRegion) {
      for (const piece of this.regional) {
        if (point.x < piece.rect.x - 10 || point.x > piece.rect.x + piece.rect.width + 10 ||
          py >= piece.rect.y + piece.rect.height - 2 || py < piece.rect.y - 4) continue;
        if (piece.occluders.some(occludes)) return true;
      }
      return false;
    }
    const cx = Math.floor(point.x / chunkSize);
    const cy = Math.floor(point.y / chunkSize);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const key = (cx + dx) + ',' + (cy + dy);
        const chunk = this.chunks.get(key);
        if (chunk) {
          if (chunk.faces.some(occludes)) return true;
          continue;
        }
        const strips = this.strips.get(key);
        if (!strips) continue;
        for (const s of strips) {
          const horizontal = s.side === 'N' || s.side === 'S';
          if (occludes({ x: s.x, y: s.y * q - face, width: CELL, height: horizontal ? 76 : 12 })) return true;
        }
      }
    }
    return false;
  }
  get counts() { return { chunks: this.chunks.size, regionalPieces: this.regional.length, chunkTextures: [...this.chunks.values()].reduce((n, c) => n + c.textureKeys.length, 0), gateCloseProgress: this.gateClosing?.progress ?? null }; }
  destroy() { for (const c of this.chunks.values()) this.drop(c); this.chunks.clear(); for (const p of this.regional) p.image.destroy(); this.regional.length = 0; this.gateClosing?.destroy(); this.gateImage.destroy(); }
}
