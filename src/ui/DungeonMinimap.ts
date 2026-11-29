import { t, type TranslationKey } from '../i18n';
import { CELL, type Point } from '../game/dungeon/geometry';
import type { WorldSession } from '../game/dungeon/session';

const ns = 'http://www.w3.org/2000/svg';
const glyphBase = 'assets/dungeon/minimap/';
const gateLabel = { locked: 'bossGateLocked', open: 'bossGateOpen', engaged: 'bossGateEngaged', cleared: 'bossGateCleared' } as const;
export class DungeonMinimap {
  private readonly svg = document.createElementNS(ns, 'svg');
  private readonly terrain = document.createElementNS(ns, 'path');
  private readonly title = document.createElementNS(ns, 'title');
  private readonly player = document.createElementNS(ns, 'image');
  private readonly entry = document.createElementNS(ns, 'image');
  private readonly gate = document.createElementNS(ns, 'image');
  private token = '';
  private count = -1;
  private lastEntryKnown: boolean | null = null;
  private lastBossDiscovered: boolean | null = null;
  private lastGate = '';
  private lastPlayerTransform = '';
  private lastPlayerX = NaN;
  private lastPlayerY = NaN;
  private lastPlayerAngle = NaN;
  private lastTitle = '';
  private lastPlayerAria = '';
  private lastEntryAria = '';
  constructor(host: HTMLElement, private readonly legend: HTMLElement, private readonly assetUrl: (path: string) => string) {
    this.svg.setAttribute('viewBox', '0 0 112 112');
    this.svg.setAttribute('role', 'img');
    this.svg.style.cssText = 'display:block;width:112px;height:112px;pointer-events:none';
    host.style.pointerEvents = 'none';
    for (const [d, fill, stroke] of [
      ['M9 1H103L111 9V103L103 111H9L1 103V9Z', '#0b1420', '#38535e'],
      ['M12 4H100L108 12V100L100 108H12L4 100V12Z', 'none', '#263d48']]) {
      const frame = document.createElementNS(ns, 'path'); frame.setAttribute('d', d); frame.setAttribute('fill', fill);
      frame.setAttribute('stroke', stroke); this.svg.append(frame);
    }
    this.terrain.setAttribute('fill', '#8fa7b2'); this.terrain.setAttribute('shape-rendering', 'crispEdges');
    this.svg.append(this.title, this.terrain);
    for (const [node, kind] of [[this.player, 'player'], [this.entry, 'entry'], [this.gate, 'gate']] as const) {
      node.dataset.marker = kind;
      node.setAttribute('x', '-8'); node.setAttribute('y', '-8'); node.setAttribute('width', '16'); node.setAttribute('height', '16');
      if (kind !== 'gate') node.setAttribute('href', this.assetUrl(glyphBase + kind + '.svg'));
    }
    host.replaceChildren(this.svg);
  }
  update(s: WorldSession, p: Point, angle: number, reloaded = false) {
    const { layout, grid } = s.definition, scale = Math.min(96 / layout.width, 96 / layout.height);
    const ox = 8 + (96 - layout.width * scale) / 2, oy = 8 + (96 - layout.height * scale) / 2;
    const point = (pt: Point) => 'translate(' + (ox + pt.x * scale) + ' ' + (oy + pt.y * scale) + ')';
    const tokenChanged = this.token !== s.token;
    if (tokenChanged || this.count !== s.knownCount) {
      this.token = s.token; this.count = s.knownCount;
      // Merge contiguous revealed cells in each row for a compact path. No unknown topology in the DOM.
      const segments: string[] = [];
      const known = Array.from(s.knownSince(0)).sort((a, b) => a - b);
      for (let i = 0; i < known.length;) {
        const first = known[i], row = Math.floor(first / grid.width);
        let last = first; i++;
        while (i < known.length && known[i] === last + 1 && Math.floor(known[i] / grid.width) === row) last = known[i++];
        const x = first % grid.width * CELL, y = row * CELL, width = (last - first + 1) * CELL;
        segments.push('M' + x + ' ' + y + 'h' + width + 'v' + CELL + 'h-' + width + 'z');
      }
      this.terrain.setAttribute('d', segments.join('')); this.terrain.setAttribute('transform', 'translate(' + ox + ' ' + oy + ') scale(' + scale + ')');
      if (tokenChanged) {
        this.lastEntryKnown = null;
        this.lastBossDiscovered = null;
        this.lastGate = '';
        this.lastPlayerTransform = '';
      }
    }
    const entryId = Math.floor(layout.entry.y / CELL) * grid.width + Math.floor(layout.entry.x / CELL);
    const entryKnown = s.isKnown(entryId);
    if (entryKnown !== this.lastEntryKnown) {
      this.lastEntryKnown = entryKnown;
      if (entryKnown) {
        this.entry.setAttribute('transform', point(layout.entry));
        if (!this.entry.parentNode) this.svg.insertBefore(this.entry, this.player.parentNode ? this.player : null);
      } else {
        this.entry.remove();
      }
    }
    if (s.bossDiscovered !== this.lastBossDiscovered || (s.bossDiscovered && s.gate !== this.lastGate)) {
      this.lastBossDiscovered = s.bossDiscovered;
      this.lastGate = s.gate;
      if (s.bossDiscovered) {
        this.gate.setAttribute('href', this.assetUrl(glyphBase + s.gate + '.svg'));
        this.gate.setAttribute('transform', point(layout.gate));
        if (!this.gate.parentNode) this.svg.insertBefore(this.gate, this.player.parentNode ? this.player : null);
      } else {
        this.gate.remove();
      }
    }
    const moved =
      Number.isNaN(this.lastPlayerX) ||
      Math.abs(p.x - this.lastPlayerX) > 0.5 ||
      Math.abs(p.y - this.lastPlayerY) > 0.5 ||
      Math.abs(angle - this.lastPlayerAngle) > 0.01;
    if (moved) {
      this.lastPlayerX = p.x;
      this.lastPlayerY = p.y;
      this.lastPlayerAngle = angle;
      const transform = point(p) + ' rotate(' + angle * 180 / Math.PI + ')';
      if (this.lastPlayerTransform !== transform) {
        this.lastPlayerTransform = transform;
        this.player.setAttribute('transform', transform);
      }
    }
    if (!this.player.parentNode) this.svg.append(this.player);
    const key: TranslationKey = !s.playing ? 'mapPaused' : reloaded ? 'mapReload' : s.bossDiscovered ? gateLabel[s.gate] :
      s.eligible ? 'mapEligibleUndiscovered' : s.knownCount ? 'mapPartial' : 'mapUnexplored';
    const label = t(key);
    if (this.legend.textContent !== label) this.legend.textContent = label;
    const title = t('dungeonMap') + ' · ' + label;
    if (this.lastTitle !== title) {
      this.lastTitle = title;
      this.title.textContent = title;
    }
    const playerAria = t('mapPlayer');
    if (this.lastPlayerAria !== playerAria) {
      this.lastPlayerAria = playerAria;
      this.player.setAttribute('aria-label', playerAria);
    }
    const entryAria = t('mapEntry');
    if (this.lastEntryAria !== entryAria) {
      this.lastEntryAria = entryAria;
      this.entry.setAttribute('aria-label', entryAria);
    }
  }
  destroy() { this.svg.remove(); this.legend.textContent = ''; }
}
