import type { BossProfileId } from '../game/dungeon/bossProfile';
import type { DungeonSlotId } from '../game/dungeon/build';
import { DUNGEON_SUPPORT, type SkillId, type SupportId } from '../game/config/dungeonResolution';
import type { DungeonP2Run } from '../game/dungeon/p2Run';
import type { DungeonRendererAdapter, RenderBloomConfig } from '../render/types';

export interface DevPerfSnapshot {
  readonly fps: number;
  readonly avgFrameMs: number;
  readonly p95FrameMs: number;
  readonly simMs: number;
  readonly renderMs: number;
  readonly uiMs: number;
}

export interface DungeonDevPanelHost {
  getLive(): DungeonP2Run | undefined;
  getAdapter(): DungeonRendererAdapter | undefined;
  getPerf(): DevPerfSnapshot;
  getBossProfile(): BossProfileId | null;
  onSyncAfterAction(): void;
  onSwitchBossProfile(profile: BossProfileId): void;
}

const MAIN_SKILLS: readonly { id: SkillId; label: string }[] = [
  { id: 'A1', label: 'A1 Chém' },
  { id: 'A2', label: 'A2 Tia' },
  { id: 'A3', label: 'A3 Búa' },
  { id: 'A4', label: 'A4 Chùm' },
  { id: 'A9', label: 'A9 Xoáy' },
  { id: 'A10', label: 'A10 Cầu' },
];

const AUX_SKILLS: readonly { id: SkillId | null; label: string }[] = [
  { id: null, label: 'Trống' },
  { id: 'A5', label: 'A5 Nổ' },
  { id: 'A6', label: 'A6 Ấn' },
  { id: 'A7', label: 'A7 Khiên' },
  { id: 'A8', label: 'A8 Tháp' },
  { id: 'A11', label: 'A11 Nguyền' },
  { id: 'A12', label: 'A12 Bẫy' },
];

const ALL_SUPPORTS: readonly SupportId[] = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10', 'P11', 'P12', 'P13', 'P14', 'P15'];
const BOSS_PROFILES: readonly { id: BossProfileId; label: string }[] = [
  { id: 'warden', label: 'Warden' },
  { id: 'archer', label: 'Archer' },
  { id: 'binder', label: 'Binder' },
  { id: 'regent', label: 'Regent' },
];

const PANEL_STYLE_ID = 'cursebreak-dev-panel-style';

function ensureStyles(): void {
  if (typeof document === 'undefined' || document.getElementById(PANEL_STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = PANEL_STYLE_ID;
  style.textContent = `
.cb-dev-panel {
  position: fixed;
  top: calc(env(safe-area-inset-top, 0px) + 12px);
  right: calc(env(safe-area-inset-right, 0px) + 12px);
  width: min(312px, calc(100vw - 24px));
  max-height: calc(100vh - 24px);
  overflow-y: auto;
  z-index: 9999;
  background: rgba(9, 13, 24, 0.94);
  border: 1px solid rgba(99, 217, 245, 0.45);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.65);
  color: #e4eefc;
  font: 12px/1.35 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  padding: 10px;
  border-radius: 6px;
  user-select: none;
}
.cb-dev-panel[hidden] { display: none; }
.cb-dev-fab {
  position: fixed;
  top: calc(env(safe-area-inset-top, 0px) + 8px);
  left: 50%;
  transform: translateX(-50%);
  z-index: 9998;
  background: rgba(9, 13, 24, 0.84);
  border: 1px solid rgba(99, 217, 245, 0.55);
  color: #63d9f5;
  font: 700 11px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  letter-spacing: 0.06em;
  padding: 7px 12px;
  border-radius: 999px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.5);
  cursor: pointer;
  user-select: none;
  touch-action: manipulation;
}
.cb-dev-fab[hidden] { display: none; }
.cb-dev-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(99, 217, 245, 0.25);
  padding-bottom: 6px;
  margin-bottom: 8px;
  font-weight: 700;
  color: #63d9f5;
}
.cb-dev-close {
  background: transparent;
  border: 1px solid rgba(255,255,255,0.2);
  color: #e4eefc;
  cursor: pointer;
  border-radius: 3px;
  padding: 1px 6px;
}
.cb-dev-sec {
  margin-bottom: 9px;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(255,255,255,0.08);
}
.cb-dev-sec:last-child { border-bottom: 0; margin-bottom: 0; padding-bottom: 0; }
.cb-dev-title {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #9bb3d8;
  margin-bottom: 5px;
}
.cb-dev-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.cb-dev-btn {
  background: rgba(25, 36, 58, 0.9);
  border: 1px solid rgba(155, 179, 216, 0.28);
  color: #dce8fc;
  padding: 4px 7px;
  border-radius: 4px;
  cursor: pointer;
  font: inherit;
  font-size: 11px;
}
.cb-dev-btn:hover { border-color: #63d9f5; color: #fff; }
.cb-dev-btn[data-active="1"] {
  background: rgba(99, 217, 245, 0.22);
  border-color: #63d9f5;
  color: #fff;
  font-weight: 700;
}
.cb-dev-btn[data-warn="1"] {
  background: rgba(255, 92, 114, 0.22);
  border-color: #ff6f87;
  color: #ffdce2;
}
.cb-dev-btn:disabled { opacity: 0.35; cursor: not-allowed; }
.cb-dev-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin: 4px 0;
}
.cb-dev-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3px 8px;
  font-size: 11px;
  color: #c7d8f2;
}
.cb-dev-stats b { color: #7ef2d4; font-weight: 700; }
.cb-dev-slider { width: 120px; accent-color: #63d9f5; }
`;
  document.head.appendChild(style);
}

/**
 * Developer Control Panel (hotkey: F9) for rapid skill/AI/Boss/Bloom/Perf testing.
 * Has zero side effects on gameplay or saved profiles when unused.
 */
export class DungeonDevPanel {
  private readonly el: HTMLElement;
  private readonly body: HTMLElement;
  private readonly perfEl: HTMLElement;
  private readonly enabled = Boolean(import.meta.env?.DEV);
  private readonly toggleBtn: HTMLButtonElement | null = null;
  private open = false;
  private perfTimer: ReturnType<typeof setInterval> | null = null;
  private supportSlot: DungeonSlotId = 'main';
  private readonly onKeyDown: (e: KeyboardEvent) => void;

  constructor(
    private readonly root: HTMLElement,
    private readonly host: DungeonDevPanelHost,
  ) {
    this.el = document.createElement('aside');
    this.perfEl = document.createElement('div');
    this.body = document.createElement('div');
    this.onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'F9') {
        e.preventDefault();
        this.setOpen(!this.open);
      }
    };

    // Completely disabled outside Vite dev environment (production / GitHub Pages).
    if (!this.enabled) {
      return;
    }

    ensureStyles();

    this.el.className = 'cb-dev-panel';
    this.el.dataset.inputBlock = '';
    this.el.hidden = true;
    this.el.innerHTML = `
      <div class="cb-dev-head">
        <span>DEV PANEL [F9]</span>
        <button type="button" class="cb-dev-close" title="Close (F9)">×</button>
      </div>
      <div class="cb-dev-sec">
        <div class="cb-dev-title">Performance & Renderer</div>
        <div class="cb-dev-stats"></div>
      </div>
      <div class="cb-dev-body"></div>
    `;
    this.el.querySelector('.cb-dev-close')!.addEventListener('click', () => this.setOpen(false));
    this.perfEl = this.el.querySelector('.cb-dev-stats')!;
    this.body = this.el.querySelector('.cb-dev-body')!;
    this.root.appendChild(this.el);

    const fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'cb-dev-fab';
    fab.dataset.inputBlock = '';
    fab.textContent = 'DEV';
    fab.title = 'Dev Panel (F9)';
    fab.addEventListener('click', () => this.setOpen(!this.open));
    this.root.appendChild(fab);
    this.toggleBtn = fab;

    window.addEventListener('keydown', this.onKeyDown);

    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('dev') === '1') {
      this.setOpen(true);
    }
  }

  get isOpen(): boolean {
    return this.open;
  }

  setOpen(next: boolean): void {
    if (!this.enabled || this.open === next) return;
    this.open = next;
    this.el.hidden = !next;
    if (this.toggleBtn) {
      this.toggleBtn.hidden = next;
    }
    if (next) {
      this.renderControls();
      this.updatePerf();
      if (this.perfTimer === null) {
        this.perfTimer = setInterval(() => this.updatePerf(), 250);
      }
    } else if (this.perfTimer !== null) {
      clearInterval(this.perfTimer);
      this.perfTimer = null;
    }
  }

  refresh(): void {
    if (!this.open) return;
    this.renderControls();
    this.updatePerf();
  }

  private updatePerf(): void {
    if (!this.open) return;
    const perf = this.host.getPerf();
    const adapter = this.host.getAdapter();
    const stats = adapter?.getRenderDebugStats?.();
    const backend = stats?.backend ?? adapter?.backend ?? 'n/a';
    const dc = stats?.drawCalls ?? 0;
    const sprites = stats?.visibleSprites ?? 0;
    const lights = stats?.activeLights ?? 0;
    const dpr = stats ? stats.dpr.toFixed(2) : '-';

    this.perfEl.innerHTML = `
      <div>FPS: <b>${perf.fps.toFixed(0)}</b></div>
      <div>Frame: <b>${perf.avgFrameMs.toFixed(1)}ms</b> (p95 ${perf.p95FrameMs.toFixed(1)})</div>
      <div>Sim: <b>${perf.simMs.toFixed(2)}ms</b> · Rnd: <b>${perf.renderMs.toFixed(2)}ms</b></div>
      <div>UI: <b>${perf.uiMs.toFixed(2)}ms</b> · DPR: <b>${dpr}</b></div>
      <div>Backend: <b>${backend}</b></div>
      <div>DC: <b>${dc}</b> · Spr: <b>${sprites}</b> · Lgt: <b>${lights}</b></div>
    `;
  }

  private renderControls(): void {
    const live = this.host.getLive();
    const adapter = this.host.getAdapter();
    const bloom: RenderBloomConfig | null = adapter?.getBloomConfig?.() ?? null;
    const activeBossProfile = this.host.getBossProfile();

    this.body.replaceChildren();

    if (!live) {
      const note = document.createElement('div');
      note.style.color = '#9bb3d8';
      note.textContent = 'Vào trận (inNode) để dùng công cụ Skill / AI / Boss.';
      this.body.appendChild(note);
      return;
    }

    const build = live.state.build;
    const slotSkill = (id: DungeonSlotId) => build.slots.find(s => s.slotId === id)?.activeId ?? null;
    const mainId = slotSkill('main');
    const sub1Id = slotSkill('sub1');
    const sub2Id = slotSkill('sub2');

    // 1. Skills & Supports
    const skillSec = this.makeSection('Kỹ năng & Support');
    skillSec.appendChild(
      this.makeButtonRow('Main:', MAIN_SKILLS, mainId, id => {
        if (id) {
          live.devSetSkill('main', id);
          this.host.onSyncAfterAction();
          this.renderControls();
        }
      }),
    );
    skillSec.appendChild(
      this.makeButtonRow('Sub 1:', AUX_SKILLS, sub1Id, id => {
        live.devSetSkill('sub1', id);
        this.host.onSyncAfterAction();
        this.renderControls();
      }),
    );
    skillSec.appendChild(
      this.makeButtonRow('Sub 2:', AUX_SKILLS, sub2Id, id => {
        live.devSetSkill('sub2', id);
        this.host.onSyncAfterAction();
        this.renderControls();
      }),
    );

    const supHeader = document.createElement('div');
    supHeader.className = 'cb-dev-row';
    supHeader.innerHTML = '<span>Support cho:</span>';
    const slotSwitch = document.createElement('div');
    slotSwitch.className = 'cb-dev-grid';
    for (const s of ['main', 'sub1', 'sub2'] as const) {
      const b = this.makeBtn(s.toUpperCase(), this.supportSlot === s, () => {
        this.supportSlot = s;
        this.renderControls();
      });
      slotSwitch.appendChild(b);
    }
    supHeader.appendChild(slotSwitch);
    skillSec.appendChild(supHeader);

    const activeForSup = slotSkill(this.supportSlot);
    const equippedSups = new Set(
      build.copies
        .filter(c => c.location !== 'bag' && c.location.slotId === this.supportSlot)
        .map(c => c.supportId),
    );
    const supGrid = document.createElement('div');
    supGrid.className = 'cb-dev-grid';
    for (const supId of ALL_SUPPORTS) {
      const compat = activeForSup
        ? (DUNGEON_SUPPORT[supId] as readonly SkillId[]).includes(activeForSup)
        : false;
      const btn = this.makeBtn(supId, equippedSups.has(supId), () => {
        live.devToggleSupport(this.supportSlot, supId);
        this.host.onSyncAfterAction();
        this.renderControls();
      });
      btn.disabled = !compat;
      supGrid.appendChild(btn);
    }
    skillSec.appendChild(supGrid);

    const cdRow = document.createElement('div');
    cdRow.className = 'cb-dev-row';
    cdRow.style.marginTop = '6px';
    cdRow.appendChild(
      this.makeBtn(
        live.devZeroCooldown ? '0 Cooldown (Skill + Lướt): BẬT' : '0 Cooldown (Skill + Lướt): TẮT',
        live.devZeroCooldown,
        () => {
          live.setDevZeroCooldown(!live.devZeroCooldown);
          this.renderControls();
        },
      ),
    );
    skillSec.appendChild(cdRow);
    this.body.appendChild(skillSec);

    // 2. AI & Combat
    const aiSec = this.makeSection('AI Quái & Chiến đấu');
    const aiGrid = document.createElement('div');
    aiGrid.className = 'cb-dev-grid';
    aiGrid.appendChild(
      this.makeBtn(
        live.combat.devFreezeAi ? 'AI Quái: ĐỨNG YÊN' : 'AI Quái: HOẠT ĐỘNG',
        live.combat.devFreezeAi,
        () => {
          live.combat.devFreezeAi = !live.combat.devFreezeAi;
          this.renderControls();
        },
        live.combat.devFreezeAi,
      ),
    );
    aiGrid.appendChild(
      this.makeBtn(
        live.devGodMode ? 'God Mode: BẬT' : 'God Mode: TẮT',
        live.devGodMode,
        () => {
          live.devGodMode = !live.devGodMode;
          if (live.devGodMode) live.devHealFull();
          this.host.onSyncAfterAction();
          this.renderControls();
        },
      ),
    );
    aiGrid.appendChild(
      this.makeBtn('Hồi đầy HP/Bình', false, () => {
        live.devHealFull();
        this.host.onSyncAfterAction();
      }),
    );
    aiGrid.appendChild(
      this.makeBtn('Dọn quái thường', false, () => {
        live.devClearPacks();
        this.host.onSyncAfterAction();
      }),
    );
    aiSec.appendChild(aiGrid);
    this.body.appendChild(aiSec);

    // 3. Boss Room
    const bossSec = this.makeSection('Phòng Boss');
    const inBoss = live.player.zone === 'boss';
    const bossGrid = document.createElement('div');
    bossGrid.className = 'cb-dev-grid';
    bossGrid.appendChild(
      this.makeBtn('Vào phòng Boss ngay', inBoss, () => {
        live.devEnterBoss();
        this.host.onSyncAfterAction();
        this.renderControls();
      }),
    );
    bossGrid.appendChild(
      this.makeBtn('Ra khỏi phòng Boss', !inBoss, () => {
        live.devLeaveBoss();
        this.host.onSyncAfterAction();
        this.renderControls();
      }),
    );
    bossSec.appendChild(bossGrid);

    const profileRow = document.createElement('div');
    profileRow.className = 'cb-dev-grid';
    profileRow.style.marginTop = '5px';
    for (const bp of BOSS_PROFILES) {
      profileRow.appendChild(
        this.makeBtn(bp.label, activeBossProfile === bp.id, () => {
          this.host.onSwitchBossProfile(bp.id);
        }),
      );
    }
    bossSec.appendChild(profileRow);
    this.body.appendChild(bossSec);

    // 4. Visuals / Bloom & Wall Cutaway (Three.js)
    if (bloom && adapter?.setBloomConfig) {
      const visSec = this.makeSection('Đồ họa (Three.js)');
      const toggleRow = document.createElement('div');
      toggleRow.className = 'cb-dev-grid';
      toggleRow.style.marginBottom = '5px';
      toggleRow.appendChild(
        this.makeBtn(bloom.enabled ? 'Bloom: BẬT' : 'Bloom: TẮT', bloom.enabled, () => {
          adapter.setBloomConfig?.({ enabled: !bloom.enabled });
          this.renderControls();
        }),
      );
      if (adapter.getWallCutawayEnabled && adapter.setWallCutawayEnabled) {
        const cutOn = adapter.getWallCutawayEnabled();
        toggleRow.appendChild(
          this.makeBtn(cutOn ? 'Tường Nam cắt mờ: BẬT' : 'Tường Nam cắt mờ: TẮT', cutOn, () => {
            adapter.setWallCutawayEnabled?.(!cutOn);
            this.renderControls();
          }),
        );
      }
      if (adapter.getCombatShakeEnabled && adapter.setCombatShakeEnabled) {
        const shakeOn = adapter.getCombatShakeEnabled();
        toggleRow.appendChild(
          this.makeBtn(shakeOn ? 'Rung/hitstop: BẬT' : 'Rung/hitstop: TẮT', shakeOn, () => {
            adapter.setCombatShakeEnabled?.(!shakeOn);
            this.renderControls();
          }),
        );
      }
      visSec.appendChild(toggleRow);

      visSec.appendChild(
        this.makeSlider('Strength', bloom.strength, 0, 1, 0.02, v => {
          adapter.setBloomConfig?.({ strength: v });
        }),
      );
      visSec.appendChild(
        this.makeSlider('Threshold', bloom.threshold, 0.5, 3.0, 0.05, v => {
          adapter.setBloomConfig?.({ threshold: v });
        }),
      );
      this.body.appendChild(visSec);
    }
  }

  private makeSection(title: string): HTMLElement {
    const sec = document.createElement('div');
    sec.className = 'cb-dev-sec';
    const h = document.createElement('div');
    h.className = 'cb-dev-title';
    h.textContent = title;
    sec.appendChild(h);
    return sec;
  }

  private makeBtn(label: string, active: boolean, onClick: () => void, warn = false): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cb-dev-btn';
    btn.textContent = label;
    if (active) btn.dataset.active = '1';
    if (warn) btn.dataset.warn = '1';
    btn.addEventListener('click', onClick);
    return btn;
  }

  private makeButtonRow<T>(
    label: string,
    items: readonly { id: T; label: string }[],
    current: T,
    onSelect: (id: T) => void,
  ): HTMLElement {
    const wrap = document.createElement('div');
    wrap.style.marginBottom = '5px';
    const lbl = document.createElement('div');
    lbl.style.fontSize = '11px';
    lbl.style.color = '#9bb3d8';
    lbl.style.marginBottom = '2px';
    lbl.textContent = label;
    const grid = document.createElement('div');
    grid.className = 'cb-dev-grid';
    for (const item of items) {
      grid.appendChild(this.makeBtn(item.label, item.id === current, () => onSelect(item.id)));
    }
    wrap.append(lbl, grid);
    return wrap;
  }

  private makeSlider(
    label: string,
    value: number,
    min: number,
    max: number,
    step: number,
    onChange: (v: number) => void,
  ): HTMLElement {
    const row = document.createElement('div');
    row.className = 'cb-dev-row';
    const span = document.createElement('span');
    span.textContent = `${label}: ${value.toFixed(2)}`;
    const input = document.createElement('input');
    input.type = 'range';
    input.className = 'cb-dev-slider';
    input.min = String(min);
    input.max = String(max);
    input.step = String(step);
    input.value = String(value);
    input.addEventListener('input', () => {
      const v = Number(input.value);
      span.textContent = `${label}: ${v.toFixed(2)}`;
      onChange(v);
    });
    row.append(span, input);
    return row;
  }

  dispose(): void {
    if (!this.enabled) return;
    window.removeEventListener('keydown', this.onKeyDown);
    if (this.perfTimer !== null) {
      clearInterval(this.perfTimer);
      this.perfTimer = null;
    }
    this.toggleBtn?.remove();
    this.el.remove();
  }
}
