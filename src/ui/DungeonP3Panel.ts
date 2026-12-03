
import { t, tf, type Locale, type TranslationKey } from '../i18n.js';
import { DUNGEON_MAIN } from '../game/config/dungeonActions.js';
import { DUNGEON_CLEAR } from '../game/config/dungeonEncounters.js';
import { DUNGEON_BUILD, DUNGEON_REWARDS, type SkillId, type SupportId } from '../game/config/dungeonResolution.js';
import type { BossProfileId } from '../game/dungeon/bossProfile.js';
import {
  editDungeonBuild,
  supportCopyLevel,
  supportSalvageShards,
  supportUpgradeCost,
  type DungeonBuild,
  type DungeonBuildCommand,
  type DungeonBuildSlot,
  type DungeonSlotId,
  type DungeonSocket,
  type DungeonSupportCopy,
} from '../game/dungeon/build.js';
import type { DungeonSettings } from '../game/dungeon/expeditionProfile.js';
import type { DungeonFixtureRun } from '../game/dungeon/fixtureRun.js';
import { D } from '../game/dungeon/geometry.js';
import { resolveDungeonSkill, resolveDungeonSlotStats, type DungeonSkillStats } from '../game/dungeon/skillStats.js';
import { format, itemInfo, itemName, p3Glyph, slotNames } from './DungeonP3Hud.js';
import { renderDungeonSettings } from './DungeonSettingsView.js';

export interface DungeonP3PauseContext {
  depth: number;
  totalDepth: number;
  bossProfile: BossProfileId;
  ascension: number;
  gatePercent: number;
  pausedByBlur: boolean;
}

export interface DungeonP3PauseConfig {
  getContext: () => DungeonP3PauseContext | null;
  getSettings: () => DungeonSettings;
  onUpdateSettings: (partial: Partial<DungeonSettings>) => void;
  onReplayTutorial: () => void;
  onOpenMap: () => void;
  onAbandon: () => void;
}

const BOSS_NAME_KEYS: Record<BossProfileId, TranslationKey> = {
  warden: 'p5BossWarden',
  archer: 'p5BossArcher',
  binder: 'p5BossBinder',
  regent: 'p5BossRegent',
};

type EditPayload<T = DungeonBuildCommand> = T extends DungeonBuildCommand
  ? Pick<T, Exclude<keyof T, 'token' | 'runId' | 'nodeId' | 'window' | 'expectedBuildRev'>> : never;
type PanelKind = 'map' | 'pause' | 'draft';
type ItemId = SkillId | SupportId;
type BagTab = 'skills' | 'supports' | 'upgrades';
type BuildPreview = { command: DungeonBuildCommand; build: DungeonBuild };
type BuildEditor = {
  preview: (payload: EditPayload) => BuildPreview | null;
  commit: (preview: BuildPreview) => void;
  showDelta: (parent: HTMLElement, preview: BuildPreview, onlySlot?: DungeonSlotId) => void;
};
type Picker = { dialog: HTMLDialogElement; body: HTMLElement; position: () => void };
type PanelRun = Pick<DungeonFixtureRun, 'state' | 'draftWindow' | 'lastError' | 'progressSnapshot' | 'claim' | 'edit' | 'nodeStats'> & {
  readonly buildWindow?: DungeonBuildCommand['window'] | null;
  readonly bossShardsEarned?: number | null;
};

const errors: Record<string, TranslationKey> = {
  'wrong-session': 'p3ErrorSession', 'wrong-window': 'p3ErrorWindow', 'stale-revision': 'p3ErrorRevision',
  'not-owned': 'p3ErrorNotOwned', 'already-owned': 'p3ErrorNotOwned', 'wrong-location': 'p3ErrorLocation',
  'invalid-slot': 'p3ErrorSlot', 'wrong-role': 'p3ErrorRole', 'invalid-socket': 'p3ErrorSocket',
  'empty-slot': 'p3ErrorEmpty', incompatible: 'p3ErrorCompatibility', 'duplicate-type': 'p3ErrorDuplicate',
  occupied: 'p3ErrorOccupied', 'insufficient-shards': 'p3ErrorShards', 'max-level': 'p3ErrorLevel',
  'copy-equipped': 'p3ErrorEquipped', 'already-claimed': 'p3ErrorClaimed', 'not-offered': 'p3ErrorOffer',
  'wrong-claim': 'p3ErrorOffer', 'checkpoint-write': 'dungeonFixtureRetry',
};

const bagTabs: Record<BagTab, TranslationKey> = {
  skills: 'p3Build', supports: 'p3BagSupports', upgrades: 'p3BagUpgrades',
};

function socketLabel({slotId, socketIndex}: DungeonSocket) {
  return format('p3SocketTarget', t(slotNames[slotId]), format('p3Socket', socketIndex + 1));
}

function groupSupports(copies: readonly DungeonSupportCopy[]) {
  const groups = new Map<SupportId, DungeonSupportCopy[]>();
  for (const copy of copies) {
    const group = groups.get(copy.supportId) ?? [];
    group.push(copy);
    groups.set(copy.supportId, group);
  }
  return groups;
}

function node<K extends keyof HTMLElementTagNameMap>(tag: K, parent: HTMLElement, css?: string) {
  const element = document.createElement(tag);
  if (css) element.className = css;
  parent.append(element);
  return element;
}
function caption(parent: HTMLElement, title: string, detail: string) {
  const body = node('span', parent);
  node('b', body).textContent = title;
  node('small', body).textContent = detail;
}
function button(parent: HTMLElement, text: string, click: () => void, key: string, css?: string) {
  const element = node('button', parent, css);
  element.type = 'button';
  element.textContent = text;
  element.dataset.panelFocus = key;
  element.addEventListener('click', click);
  return element;
}
function meter(parent: HTMLElement, label: string, value: number, mark: number) {
  const track = node('div', parent, 'p3-progress');
  const reading = node('div', track);
  node('span', reading).textContent = label;
  node('b', reading).textContent = Math.round(value * 100) + '%';
  const fill = node('div', track, 'p3-progress-track');
  node('i', fill).style.width = Math.min(100, value * 100) + '%';
  node('em', fill).style.left = mark * 100 + '%';
}
function describe(stats: DungeonSkillStats | null) {
  if (!stats) return [];
  const values: [TranslationKey, number][] = [
    ['p3Damage', stats.damage],
    ['p3Cadence', 'interval' in stats.timing ? stats.interval : 0],
    ['p3Cooldown', 'cooldown' in stats.timing ? stats.timing.cooldown : 0],
    ['p3Radius', stats.radius / D], ['p3Duration', stats.duration], ['p3Shield', stats.shield], ['p3Slow', stats.slow],
    ['p3Projectiles', stats.volley?.count ?? 0], ['p3Pierce', stats.volley?.pierce ?? 0],
    ['p3Hops', stats.volley?.hops ?? 0], ['p3Echo', stats.echoDamage],
    ['p3Fork', stats.volley?.forkDamage ?? 0], ['p3Return', stats.volley?.returnDamage ?? 0],
    ['p3Nova', stats.volley?.nova ? 1 : 0], ['p3Fracture', stats.combo.fractureScale],
    ['p3Shatter', stats.combo.shatterPct], ['p3Shock', stats.combo.shockBonus],
    ['p3Conduct', stats.combo.conductArcScale],
    ['p3HexBonus', stats.hexBonus], ['p3HexDot', stats.hexDotDamage],
  ];
  return values;
}

function statValue(key: TranslationKey, value: number) {
  if (key === 'p3Nova') return value ? '360°' : '–';
  if (key === 'p3Echo' || key === 'p3Fork' || key === 'p3Return' || key === 'p3Fracture' ||
      key === 'p3Shatter' || key === 'p3Shock' || key === 'p3Conduct' || key === 'p3HexBonus') {
    return value ? (key === 'p3Shock' || key === 'p3HexBonus' ? '+' : '') + Math.round(value * 100) + '%' : '–';
  }
  const percent = key === 'p3Slow' || key === 'p3BossSlow';
  const number = new Intl.NumberFormat(document.documentElement.lang, {maximumFractionDigits: 2});
  const formatted = number.format(percent ? value * 100 : value);
  if (percent) return formatted + '%';
  if (['p3Cadence', 'p3Cooldown', 'p3Duration', 'p3SkillWindup', 'p3SkillRecovery'].includes(key)) return format('p3Seconds', formatted);
  if (['p3Radius', 'p3SkillRange', 'p3SkillBeam'].includes(key)) return formatted + ' D';
  if (key === 'p3VolleySpeed') return formatted + ' D/s';
  return formatted;
}

export class DungeonP3Panel {
  private kind: PanelKind | null = null;
  private showBuild = false;
  private showPauseSettings = false;
  private tutorialResetFeedback = false;
  private award: ItemId | null = null;
  private showBag = false;
  private bagTab: BagTab = 'skills';
  private readonly sheet: HTMLElement;
  private readonly glyph;
  private readonly stash = document.createDocumentFragment();
  private origin: HTMLElement | null = null;

  constructor(private readonly backdrop: HTMLElement, asset: (path: string) => string,
    private readonly onClose: () => void, private readonly onLocale: (locale: Locale) => void,
    private readonly onEdit: () => void, private readonly showFixtureActions: (host: HTMLElement) => void,
    private readonly pauseConfig?: DungeonP3PauseConfig) {
    this.glyph = p3Glyph(asset);
    this.sheet = node('article', backdrop, 'p3-sheet');
    this.sheet.tabIndex = -1;
    this.sheet.style.setProperty('--p3-header', 'url("' + asset('assets/dungeon/p3/panel-header-v1.webp') + '")');
    backdrop.addEventListener('keydown', event => {
      if (!this.kind) return;
      if (this.sheet.querySelector('.p3-picker[open]')) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        this.sheet.querySelector<HTMLButtonElement>('[data-panel-focus="close"]:not(:disabled)')?.click();
      }
      if (event.key !== 'Tab') return;
      const controls = [...this.sheet.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
      const first = controls[0], last = controls.at(-1);
      if (!first || !last) return;
      if (event.shiftKey && (document.activeElement === first || document.activeElement === this.sheet)) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
    });
  }

  reset() {
    this.showBuild = false;
    this.showPauseSettings = false;
    this.tutorialResetFeedback = false;
    this.showBag = false;
    this.bagTab = 'skills';
    this.award = null;
    this.sheet.scrollTop = 0;
  }

  render(kind: PanelKind | null, run: PanelRun | null, token: string | undefined, mapHost: HTMLElement) {
    this.sheet.querySelector<HTMLDialogElement>('.p3-picker[open]')?.close();
    const previous = this.kind;
    this.kind = kind;
    this.sheet.hidden = !kind;
    if (!kind) {
      if (previous) {
        this.stash.append(mapHost);
        this.sheet.replaceChildren();
        this.origin?.focus({ preventScroll: true });
        this.origin = null;
        this.reset();
      }
      this.backdrop.removeAttribute('role');
      this.backdrop.removeAttribute('aria-modal');
      return;
    }
    if (!previous) this.origin = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const oldFocus = document.activeElement instanceof HTMLElement ? document.activeElement.dataset.panelFocus : undefined;
    const scroll = this.sheet.scrollTop;
    this.stash.append(mapHost);
    this.sheet.replaceChildren();
    this.backdrop.setAttribute('role', 'dialog');
    this.backdrop.setAttribute('aria-modal', 'true');
    this.backdrop.setAttribute('aria-labelledby', 'p3-panel-title');
    const rerender = (panel: DungeonP3Panel) => { panel.render(kind, run, token, mapHost); };
    const isExpeditionPause = kind === 'pause' && !!this.pauseConfig && !this.showBuild;
    this.sheet.className = isExpeditionPause
      ? (this.showPauseSettings ? 'p3-sheet p6-settings-mode' : 'p3-sheet p6-pause-mode')
      : 'p3-sheet';

    if (isExpeditionPause && this.showPauseSettings && this.pauseConfig) {
      this.backdrop.setAttribute('aria-labelledby', 'p6-settings-title');
      const closeSettings = () => {
        this.showPauseSettings = false;
        this.tutorialResetFeedback = false;
        rerender(this);
      };
      renderDungeonSettings({
        container: this.sheet,
        settings: this.pauseConfig.getSettings(),
        context: 'pause',
        replayFeedback: this.tutorialResetFeedback,
        onUpdate: partial => {
          this.pauseConfig!.onUpdateSettings(partial);
          rerender(this);
        },
        onReplayTutorial: () => {
          this.tutorialResetFeedback = true;
          this.pauseConfig!.onReplayTutorial();
          rerender(this);
        },
        onClose: closeSettings,
      });
      const closeX = this.sheet.querySelector<HTMLButtonElement>('[data-p6-setting="close-x"]');
      if (closeX) closeX.dataset.panelFocus = 'close';
    } else {
      const pending = run?.state.pending;
      const protectedBoss = kind === 'draft' && pending?.kind === 'boss';
      const build = run?.state.build;
      const header = node('header', this.sheet, 'p3-sheet-header');
      const title = node('h2', header);
      title.id = 'p3-panel-title';
      title.textContent = t(this.showBuild && kind !== 'map' ? (this.showBag ? 'p3Bag' : 'p3Loadout') : kind === 'map' ? 'dungeonMap' :
        kind === 'pause' ? (this.pauseConfig ? 'p6PauseTitle' : 'pause') : pending?.kind === 'boss' ? 'p3DraftBoss' : 'p3DraftMid');
      if (kind !== 'map') {
        const pauseHint = run?.buildWindow === 'prepare' ? 'p2SkillReviewHint' : (this.pauseConfig ? 'p6PauseSub' : 'p3PauseHint');
        const draftHint = pending && run?.bossShardsEarned && run.bossShardsEarned > 0
          ? `${t('p3DraftHint')} · ${tf('p5BossShardsEarned', { shards: run.bossShardsEarned })}`
          : pending?.kind === 'mid' && DUNGEON_BUILD.midClearShards > 0
            ? `${t('p3DraftHint')} · ${format('p3MidShardsBonus', DUNGEON_BUILD.midClearShards)}`
            : t(pending ? 'p3DraftHint' : 'dungeonFixtureReceived');
        node('small', header).textContent = this.showBuild && build ? format('p3BuildShards', build.shards) :
          kind === 'pause' ? t(pauseHint) : draftHint;
      }
      const close = button(header, '×', this.onClose, 'close');
      close.disabled = protectedBoss;
      close.setAttribute('aria-label', t('p3Close'));

      const changeTab = (value: boolean) => {
        this.showBuild = value;
        this.showPauseSettings = false;
        this.sheet.scrollTop = 0;
        rerender(this);
      };
      if (kind === 'map') {
        const progress = run?.progressSnapshot(true);
        const atlas = node('div', this.sheet, 'p3-atlas');
        atlas.append(mapHost);
        mapHost.hidden = false;
        if (run && progress) {
          const mapText = node('div', atlas);
          node('b', mapText).textContent = format('p3Depth', run.state.depth, DUNGEON_REWARDS.finalDepth);
          const status = mapHost.getAttribute('data-gate-label');
          if (status) node('b', mapText).textContent = status;
          meter(this.sheet, t('p3GateMeter'), progress.killed / progress.totalKill, DUNGEON_CLEAR.killPercent / 100);
          meter(this.sheet, t('p3EliteMeter'), progress.earnedElite / progress.totalElite, DUNGEON_CLEAR.elitePercent / 100);
        }
      } else {
        if (build && (!isExpeditionPause || this.showBuild)) {
          const tabs = node('nav', this.sheet, 'p3-tabs');
          button(tabs, t(kind === 'pause' ? (this.pauseConfig ? 'p6PauseTitle' : 'p3Settings') : 'p3Reward'), () => changeTab(false), 'tab-first')
            .setAttribute('aria-current', String(!this.showBuild));
          tabs.classList.add('p3-main-tabs');
          for (const bag of [false, true]) {
            button(tabs, t(bag ? 'p3Bag' : 'p3Loadout'), () => {
              this.showBag = bag;
              changeTab(true);
            }, bag ? 'tab-bag' : 'tab-build').setAttribute('aria-current', String(this.showBuild && this.showBag === bag));
          }
        }
        if (this.showBuild && run && token) this.renderBuild(run, token, () => rerender(this));
        else if (kind === 'draft' && run && token) this.renderReward(run, token, () => rerender(this));
        else if (kind === 'pause' && this.pauseConfig) this.renderExpeditionPause(this.pauseConfig, () => rerender(this));
        else {
          node('strong', this.sheet).textContent = t('language');
          const locales = node('div', this.sheet, 'p3-locales');
          for (const locale of ['vi', 'en'] as const) {
            const choice = button(locales, t(locale === 'vi' ? 'p3Vietnamese' : 'p3English'), () => this.onLocale(locale), locale);
            choice.setAttribute('aria-pressed', String(document.documentElement.lang === locale));
          }
          button(this.sheet, t('resume'), this.onClose, 'resume', 'p3-primary');
          this.showFixtureActions(this.sheet);
        }
      }
    }
    this.sheet.scrollTop = scroll;
    if (!previous) this.sheet.focus({ preventScroll: true });
    else if (oldFocus) {
      const target = [...this.sheet.querySelectorAll<HTMLElement>('[data-panel-focus]')].find(element =>
        element.dataset.panelFocus === oldFocus && !element.matches(':disabled'));
      const tab = this.sheet.querySelector<HTMLElement>('[data-bag-tabs] [aria-current="true"]');
      (target ?? tab ?? this.sheet).focus({ preventScroll: true });
    }
  }

  private renderExpeditionPause(config: DungeonP3PauseConfig, redraw: () => void) {
    const ctx = config.getContext();
    if (ctx) {
      const meta = node('div', this.sheet, 'pause-run-meta');
      const d = String(ctx.depth).padStart(2, '0');
      const total = String(ctx.totalDepth).padStart(2, '0');
      node('span', meta, 'p5-pill mint').textContent = format('p3Depth', d, total);
      node('span', meta, 'p5-pill').textContent = tf('p5PreviewBoss', { boss: t(BOSS_NAME_KEYS[ctx.bossProfile]) });
      node('span', meta, 'p5-pill amber').textContent = tf('p6PauseAscGate', {
        asc: ctx.ascension,
        pct: ctx.gatePercent,
      });
    }

    const notice = node('div', this.sheet, 'pause-notice');
    notice.setAttribute('role', 'status');
    notice.textContent = t(ctx?.pausedByBlur ? 'p6PauseBlurNotice' : 'p6PauseManualNotice');

    const actions = node('div', this.sheet, 'pause-actions');
    const contBtn = button(actions, t('p6PauseContinue'), this.onClose, 'resume', 'p5-btn primary');
    contBtn.dataset.p6Pause = 'continue';

    const settingsBtn = button(actions, t('p6PauseSettings'), () => {
      this.showPauseSettings = true;
      this.tutorialResetFeedback = false;
      redraw();
    }, 'pause-settings', 'p5-btn');
    settingsBtn.dataset.p6Pause = 'settings';

    const row2 = node('div', actions, 'pause-row-2');
    const buildBtn = button(row2, t('p6PauseBuild'), () => {
      this.showBuild = true;
      this.showBag = false;
      this.showPauseSettings = false;
      this.sheet.scrollTop = 0;
      redraw();
    }, 'tab-build', 'p5-btn');
    buildBtn.dataset.p6Pause = 'build';

    const mapBtn = button(row2, t('p6PauseMap'), () => config.onOpenMap(), 'pause-map', 'p5-btn');
    mapBtn.dataset.p6Pause = 'map';

    const abandonWrap = node('div', this.sheet, 'pause-abandon-wrap');
    const abandonBtn = button(abandonWrap, t('p6PauseAbandon'), () => config.onAbandon(), 'abandon', 'p5-btn danger');
    abandonBtn.dataset.p6Pause = 'abandon';
    node('p', abandonWrap, 'pause-abandon-hint').textContent = t('p6PauseAbandonHint');
  }

  private renderReward(run: PanelRun, token: string, redraw: () => void) {
    const {pending, build, runId, nodeId} = run.state;
    const window = run.draftWindow;
    if (!pending || !window) {
      button(this.sheet, t('resume'), this.onClose, 'resume', 'p3-primary');
      return;
    }
    const offers = node('div', this.sheet, 'p3-offers');
    for (const id of pending.offers) {
      const offer = button(offers, '', () => { this.award = id; redraw(); }, id, 'p3-offer');
      offer.dataset.fixtureOffer = id;
      offer.setAttribute('aria-pressed', String(this.award === id));
      const seal = node('span', offer, 'p3-offer-seal');
      seal.append(this.glyph(id));
      caption(offer, itemName(id), itemInfo(id));
    }
    if (run.lastError) this.showError(run.lastError);
    const selectedId = this.award;
    const claim = button(this.sheet, selectedId ? format('p3Take', itemName(selectedId)) : t('p3DraftHint'), () => {
      if (!selectedId) return;
      run.claim({token, runId, nodeId, window, expectedBuildRev: build.buildRev, claimId: pending.claimId, selectedId});
      if (!run.lastError) { this.award = null; this.showBuild = true; this.onEdit(); }
      redraw();
    }, 'claim', 'p3-primary');
    claim.dataset.claim = '';
    claim.disabled = !selectedId;
  }

  private showError(error: string) {
    const warning = node('p', this.sheet, 'p3-error');
    warning.setAttribute('role', 'status');
    warning.textContent = t(errors[error] ?? 'dungeonFixtureRejected');
  }

  private renderBuild(run: PanelRun, token: string, redraw: () => void) {
    const {build, runId, nodeId} = run.state;
    const window = run.buildWindow ?? run.draftWindow;
    if (run.lastError) this.showError(run.lastError);
    const editor: BuildEditor | null = window ? {
      preview: payload => {
        const context = {token, runId, nodeId, window};
        const command = {...context, ...payload, expectedBuildRev: build.buildRev};
        const result = editDungeonBuild(build, context, command);
        return result.ok && result.changed ? {command, build: result.build} : null;
      },
      commit: preview => {
        run.edit(preview.command);
        if (!run.lastError) this.onEdit();
        redraw();
      },
      showDelta: (parent, preview, onlySlot) => {
        for (const slot of build.slots) {
          if (!onlySlot || slot.slotId === onlySlot) this.renderDelta(parent, slot.slotId, build, preview.build, run, !onlySlot);
        }
      },
    } : null;
    if (this.showBag) this.renderBag(build, editor, redraw, run);
    else this.renderSlots(build, editor, run);
    if (!editor) node('p', this.sheet).textContent = t('p3ReadOnly');
    if (!(this.kind === 'draft' && run.state.pending?.kind === 'boss')) {
      button(this.sheet, t(this.pauseConfig ? 'p6PauseContinue' : 'resume'), this.onClose, 'resume', 'p3-primary');
    }
  }

  private renderSlots(build: DungeonBuild, editor: BuildEditor | null, run: PanelRun) {
    const slots = node('div', this.sheet, 'p3-slots');
    for (const slot of build.slots) {
      const row = node('div', slots, 'p3-slot');
      const slotLabel = t(slotNames[slot.slotId]);
      const header = node('div', row, 'p3-slot-title-row');
      const pick = button(header, '', () => {
        if (editor) this.pickActive(pick, build, slot, editor);
      }, slot.slotId, 'p3-slot-choice');
      pick.disabled = !editor;
      pick.setAttribute('aria-haspopup', 'dialog');
      if (slot.activeId) pick.append(this.glyph(slot.activeId));
      caption(pick, slot.activeId ? itemName(slot.activeId) : t('p3Empty'), format('p3Level', slotLabel, slot.level));
      if (slot.activeId) this.skillDetailsButton(header, build, slot.activeId, run, slot, 'details-' + slot.slotId);
      const sockets = node('div', row, 'p3-slot-sockets');
      sockets.setAttribute('aria-label', t('p3BagSupports'));
      const count = slot.slotId === 'main' ? DUNGEON_BUILD.mainSockets : DUNGEON_BUILD.auxSockets;
      for (let socketIndex = 0; socketIndex < count; socketIndex++) {
        const to = {slotId: slot.slotId, socketIndex};
        const current = build.copies.find(copy => copy.location !== 'bag' &&
          copy.location.slotId === slot.slotId && copy.location.socketIndex === socketIndex);
        const socket = button(sockets, current ? '' : slot.activeId ? '+' : '–', () => {
          if (editor && slot.activeId) this.pickSupport(socket, build, to, slot.activeId, current, editor);
          else if (current && slot.activeId) this.openPicker(socket, itemName(slot.activeId) + ' · ' + socketLabel(to),
            picker => this.equippedSupportCard(picker.body, current));
        }, slot.slotId + '.' + socketIndex, 'p3-socket');
        socket.disabled = !slot.activeId || !editor && !current;
        socket.setAttribute('aria-haspopup', 'dialog');
        socket.setAttribute('aria-label', socketLabel(to) + ' · ' + (current ? itemName(current.supportId) : t('p3Empty')));
        if (current) {
          socket.append(this.glyph(current.supportId));
          node('small', socket).textContent = format('p3SupportNameLv', itemName(current.supportId), supportCopyLevel(current));
        }
      }
      if (!slot.activeId && editor) node('small', row).textContent = t('p3BagEquipFirst');
    }
  }

  private equippedSupportCard(parent: HTMLElement, current: DungeonSupportCopy) {
    const equipped = node('div', parent, 'p3-equipped-card');
    equipped.append(this.glyph(current.supportId));
    const title = format('p3SupportNameLv', itemName(current.supportId), supportCopyLevel(current));
    caption(equipped, format('p3CurrentSupport', title), itemInfo(current.supportId));
  }

  private skillDetailsButton(parent: HTMLElement, build: DungeonBuild, id: SkillId, run: PanelRun,
    slot: DungeonBuildSlot | undefined, key: string) {
    const trigger = button(parent, t('p3SkillDetails'), () => {
      const stats = slot ? resolveDungeonSlotStats(build, slot.slotId, run.nodeStats) : resolveDungeonSkill(id, 1, [], run.nodeStats);
      if (!stats) return;
      this.openPicker(trigger, itemName(id), picker => {
        const body = picker.body;
        node('strong', body).textContent = slot ? format('p3Level', t(slotNames[slot.slotId]), slot.level) :
          format('p3Level', t('p3Reserve'), 1);
        node('p', body).textContent = itemInfo(id);
        const values = new Map(describe(stats));
        values.delete('p3Damage');
        values.set(stats.volley ? 'p3DamagePerProjectile' : id === 'A4' || id === 'A6' ? 'p3DamagePerTick' : 'p3Damage', stats.damage);
        values.set('p3Cadence', stats.interval);
        values.set('p3SkillRange', stats.timing.range / D);
        values.set('p3SkillWindup', stats.timing.windup);
        values.set('p3SkillRecovery', stats.timing.recovery);
        values.set('p3SkillBeam', stats.beamWidth / D);
        values.set('p3BossSlow', stats.bossSlow);
        if (stats.volley) values.set('p3VolleySpeed', stats.volley.speed / D);
        const list = node('dl', body, 'p3-details-stats');
        for (const [label, value] of values) {
          if (!value && !(stats.volley && (label === 'p3Pierce' || label === 'p3Hops'))) continue;
          node('dt', list).textContent = t(label);
          node('dd', list).textContent = statValue(label, value);
        }
        if (id === 'A2' && stats.volley) {
          const {hops, pierce} = stats.volley;
          const rule = hops && pierce ? format('p3ChainOrder', hops, pierce) : hops ? format('p3ChainOnly', hops) :
            pierce ? format('p3PierceOnly', pierce) : '';
          if (rule) node('p', body, 'p3-details-rule').textContent = rule;
        }
        if (!slot) return;
        const equipped = build.copies.filter(copy => copy.location !== 'bag' && copy.location.slotId === slot.slotId);
        if (!equipped.length) return;
        node('strong', body).textContent = t('p3BagSupports');
        for (const copy of equipped) {
          const row = node('div', body, 'p3-equipped-card');
          row.append(this.glyph(copy.supportId));
          caption(row, format('p3SupportNameLv', itemName(copy.supportId), supportCopyLevel(copy)), itemInfo(copy.supportId));
        }
      });
    }, key);
    trigger.setAttribute('aria-label', t('p3SkillDetails') + ' · ' + itemName(id));
    trigger.setAttribute('aria-haspopup', 'dialog');
  }

  private openPicker(trigger: HTMLElement, title: string, render: (picker: Picker) => void) {
    const dialog = node('dialog', this.sheet, 'p3-picker');
    const header = node('header', dialog, 'p3-picker-header');
    const heading = node('h3', header);
    heading.id = 'p3-picker-title';
    heading.textContent = title;
    dialog.setAttribute('aria-labelledby', heading.id);
    button(header, '×', () => dialog.close(), 'picker-close').setAttribute('aria-label', t('p3Close'));
    const body = node('div', dialog, 'p3-picker-body');
    const position = () => {
      const anchor = trigger.getBoundingClientRect();
      const width = dialog.offsetWidth;
      const right = anchor.right + 8;
      const left = right + width <= window.innerWidth - 8 ? right : anchor.left - width - 8;
      dialog.style.setProperty('--picker-left', Math.min(window.innerWidth - width - 8, Math.max(8, left)) + 'px');
      dialog.style.setProperty('--picker-top', Math.max(8, Math.min(anchor.top, window.innerHeight - dialog.offsetHeight - 8)) + 'px');
    };
    dialog.addEventListener('close', () => {
      window.removeEventListener('resize', position);
      dialog.remove();
    }, {once: true});
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
    render({dialog, body, position});
    trigger.focus({preventScroll: true});
    dialog.showModal();
    position();
    window.addEventListener('resize', position);
    dialog.querySelector<HTMLElement>('[data-panel-focus="cancel-edit"]')?.focus({preventScroll: true});
  }

  private confirmEdit({dialog, body, position}: Picker, title: string, details: string[], preview: BuildPreview,
    editor: BuildEditor, back: () => void) {
    body.replaceChildren();
    node('strong', body).textContent = title;
    for (const detail of details) node('p', body, 'p3-picker-impact').textContent = detail;
    editor.showDelta(body, preview);
    const actions = node('div', body, 'p3-picker-actions');
    const cancel = button(actions, t('p3CancelEdit'), back, 'cancel-edit');
    button(actions, t('p3Apply'), () => {
      dialog.close();
      editor.commit(preview);
    }, 'apply', 'p3-primary');
    body.scrollTop = 0;
    if (dialog.open) {
      position();
      cancel.focus({preventScroll: true});
    }
  }

  private pickActive(trigger: HTMLElement, build: DungeonBuild, slot: DungeonBuildSlot, editor: BuildEditor) {
    const slotLabel = t(slotNames[slot.slotId]);
    this.openPicker(trigger, format('p3PickActive', slotLabel), picker => {
      const showChoices = () => {
        picker.body.replaceChildren();
        for (const id of build.ownedActives) {
          if (Object.hasOwn(DUNGEON_MAIN, id) !== (slot.slotId === 'main')) continue;
          const source = build.slots.find(other => other.activeId === id);
          const preview = editor.preview({kind: 'equip', slotId: slot.slotId, activeId: id});
          const option = button(picker.body, '', () => {
            if (!preview) return;
            const details = this.activeImpact(build, slot, source, preview);
            if (details.length) this.confirmEdit(picker, format('p3Equip', itemName(id), slotLabel), details, preview, editor, showChoices);
            else {
              picker.dialog.close();
              editor.commit(preview);
            }
          }, id, 'p3-picker-choice');
          option.disabled = !preview;
          option.append(this.glyph(id));
          caption(option, itemName(id), source === slot ? t('p3Equipped') :
            source ? format('p3EquippedAt', t(slotNames[source.slotId])) + ' · ' + itemInfo(id) : itemInfo(id));
        }
        if (!picker.body.childElementCount) node('p', picker.body).textContent = t('p3BagEmpty');
        if (picker.dialog.open) {
          picker.position();
          picker.body.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
        }
      };
      showChoices();
    });
  }

  private activeImpact(build: DungeonBuild, destination: DungeonBuildSlot, source: DungeonBuildSlot | undefined,
    preview: BuildPreview) {
    const details = [];
    if (source && source !== destination) {
      const sourceLabel = t(slotNames[source.slotId]), targetLabel = t(slotNames[destination.slotId]);
      details.push(destination.activeId ?
        format('p3SwapSlots', targetLabel, sourceLabel) : format('p3VacateSlot', sourceLabel));
    }
    build.copies.forEach((copy, index) => {
      if (copy.location !== 'bag' && preview.build.copies[index].location === 'bag') {
        details.push(format('p3ReturnFrom', itemName(copy.supportId), socketLabel(copy.location)));
      }
    });
    return details;
  }

  private pickSupport(trigger: HTMLElement, build: DungeonBuild, to: DungeonSocket, activeId: SkillId,
    current: DungeonSupportCopy | undefined, editor: BuildEditor) {
    this.openPicker(trigger, itemName(activeId) + ' · ' + socketLabel(to), picker => {
      const showChoices = () => {
        picker.body.replaceChildren();
        if (current) {
          this.equippedSupportCard(picker.body, current);
          const curLevel = supportCopyLevel(current);
          const upCost = supportUpgradeCost(curLevel);
          if (upCost !== undefined) {
            const upPreview = editor.preview({kind: 'upgradeSupport', copyId: current.copyId});
            const upTitle = format('p3Upgrade', curLevel + 1, upCost);
            const upBtn = button(picker.body, upTitle, () => {
              if (!upPreview) return;
              this.confirmEdit(
                picker,
                upTitle,
                [format('p3SupportNameLv', itemName(current.supportId), curLevel)],
                upPreview,
                editor,
                showChoices,
              );
            }, 'upgrade-equipped', 'p3-primary');
            upBtn.disabled = !upPreview;
            if (build.shards < upCost) node('small', upBtn).textContent = format('p3ShardsMissing', upCost - build.shards);
          }
          const preview = editor.preview({kind: 'move', copyId: current.copyId, from: to, to: 'bag'});
          if (preview) button(picker.body, format('p3Remove', itemName(current.supportId)), () => {
            picker.dialog.close();
            editor.commit(preview);
          }, 'remove');
        }
        const groups = groupSupports(build.copies.filter(copy => copy !== current));
        const candidates = [...groups.values()].flatMap(copies => {
          const stored = copies
            .filter(copy => copy.location === 'bag')
            .sort((a, b) => supportCopyLevel(b) - supportCopyLevel(a));
          return [...stored.slice(0, 1), ...copies.filter(copy => copy.location !== 'bag')];
        }).sort((a, b) => Number(b.location === 'bag') - Number(a.location === 'bag') || supportCopyLevel(b) - supportCopyLevel(a));
        let hasOptions = false;
        for (const copy of candidates) {
          const from = copy.location;
          const preview = editor.preview({kind: 'move', copyId: copy.copyId, from, to, replaceCopyId: current?.copyId});
          if (!preview) continue;
          hasOptions = true;
          const name = itemName(copy.supportId);
          const nameLv = format('p3SupportNameLv', name, supportCopyLevel(copy));
          const location = from === 'bag' ?
            format('p3BagCopies', groups.get(copy.supportId)!.filter(candidate => candidate.location === 'bag').length) :
            format('p3EquippedAt', socketLabel(from));
          const option = button(picker.body, '', () => {
            const details = [];
            if (from !== 'bag') details.push(format('p3MoveFrom', nameLv, socketLabel(from), socketLabel(to)));
            if (current) details.push(format('p3ReturnFrom', format('p3SupportNameLv', itemName(current.supportId), supportCopyLevel(current)), socketLabel(to)));
            if (details.length) this.confirmEdit(picker, format('p3Equip', nameLv, socketLabel(to)), details, preview, editor, showChoices);
            else {
              picker.dialog.close();
              editor.commit(preview);
            }
          }, copy.copyId, 'p3-picker-choice');
          option.append(this.glyph(copy.supportId));
          caption(option, nameLv, location);
          const delta = node('span', option.lastElementChild as HTMLElement, 'p3-choice-preview');
          editor.showDelta(delta, preview, to.slotId);
          if (delta.childElementCount) delta.setAttribute('aria-label', t('p3ChangePreview'));
        }
        if (!hasOptions) node('p', picker.body).textContent = t('p3NoMatchingSupports');
        if (picker.dialog.open) {
          picker.position();
          picker.body.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
        }
      };
      showChoices();
    });
  }

  private renderBag(build: DungeonBuild, editor: BuildEditor | null, redraw: () => void, run: PanelRun) {
    node('strong', this.sheet).textContent = format('p3OwnedSkills', build.ownedActives.length);
    const tabs = node('nav', this.sheet, 'p3-tabs p3-bag-tabs');
    tabs.dataset.bagTabs = '';
    for (const tab of Object.keys(bagTabs) as BagTab[]) {
      button(tabs, t(bagTabs[tab]), () => { this.bagTab = tab; redraw(); }, 'bag-' + tab)
        .setAttribute('aria-current', String(this.bagTab === tab));
    }
    const list = node('div', this.sheet, 'p3-bag');
    if (this.bagTab === 'skills') {
      for (const id of build.ownedActives) {
        const slot = build.slots.find(candidate => candidate.activeId === id);
        const label = slot ? format('p3EquippedAt', t(slotNames[slot.slotId])) : t('p3Reserve');
        const row = this.bagRow(list, id, label + ' · ' + itemInfo(id));
        this.skillDetailsButton(row, build, id, run, slot, 'details-' + id);
      }
    } else if (this.bagTab === 'supports') {
      const stored = build.copies.filter(copy => copy.location === 'bag').length;
      node('strong', list).textContent = format('p3SupportTotals', stored, build.copies.length - stored);
      for (const [id, copies] of groupSupports(build.copies)) {
        const available = copies
          .filter(copy => copy.location === 'bag')
          .sort((a, b) => supportCopyLevel(a) - supportCopyLevel(b));
        const maxLv = Math.max(...copies.map(supportCopyLevel));
        const sockets = copies.flatMap(copy => copy.location === 'bag' ? [] : [
          `${socketLabel(copy.location)} (Lv.${supportCopyLevel(copy)})`,
        ]);
        const detail = [format('p3BagCopies', available.length), `Lv.${maxLv}`, ...sockets, itemInfo(id)].join(' · ');
        const row = this.bagRow(list, id, detail);
        if (!available.length || !editor) continue;
        const targetCopy = available[0];
        const preview = editor.preview({kind: 'salvage', copyId: targetCopy.copyId});
        if (!preview) continue;
        const refund = supportSalvageShards(supportCopyLevel(targetCopy));
        const action = format('p3Salvage', refund);
        const salvageName = format('p3SupportNameLv', itemName(id), supportCopyLevel(targetCopy));
        const salvage = button(row, action, () => {
          const title = format('p3SalvageCheck', salvageName);
          this.openPicker(salvage, t('p3BagSupports'), picker =>
            this.confirmEdit(picker, title, [action], preview, editor, () => picker.dialog.close()));
        }, 'salvage-' + id);
        salvage.setAttribute('aria-label', format('p3SalvageCheck', salvageName) + ' · ' + action);
        salvage.dataset.salvage = id;
      }
      if (!build.copies.length) node('p', list).textContent = t('p3BagEmpty');
    } else {
      node('strong', list).textContent = t('p3UpgradesSkills');
      for (const slot of build.slots) {
        if (!slot.activeId) continue;
        const slotLabel = t(slotNames[slot.slotId]);
        const cost = DUNGEON_BUILD.upgradeCosts[slot.level - 1];
        const detail = format('p3Level', slotLabel, slot.level);
        const row = this.bagRow(list, slot.activeId, detail);
        if (cost === undefined) {
          node('small', row).textContent = t('p3ErrorLevel');
          continue;
        }
        const preview = editor?.preview({kind: 'upgrade', slotId: slot.slotId});
        const title = format('p3Upgrade', slot.level + 1, cost);
        const upgrade = button(row, title, () => {
          if (preview && editor) this.openPicker(upgrade, t('p3BagUpgrades'), picker =>
            this.confirmEdit(picker, title, [detail], preview, editor, () => picker.dialog.close()));
        }, 'upgrade-' + slot.slotId);
        upgrade.disabled = !preview;
        if (editor && build.shards < cost) node('small', upgrade).textContent = format('p3ShardsMissing', cost - build.shards);
        upgrade.dataset.upgrade = slot.slotId;
      }

      if (build.copies.length) {
        node('strong', list).textContent = t('p3UpgradesSupports');
        const slotRank: Record<DungeonSlotId, number> = { main: 0, sub1: 1, sub2: 2 };
        const sortedCopies = [...build.copies].sort((a, b) => {
          const aEq = a.location !== 'bag' ? slotRank[a.location.slotId] : 9;
          const bEq = b.location !== 'bag' ? slotRank[b.location.slotId] : 9;
          if (aEq !== bEq) return aEq - bEq;
          return supportCopyLevel(b) - supportCopyLevel(a);
        });
        for (const copy of sortedCopies) {
          const level = supportCopyLevel(copy);
          const cost = supportUpgradeCost(level);
          const where = copy.location === 'bag' ? t('p3Bag') : socketLabel(copy.location);
          const detail = format('p3Level', where, level);
          const row = this.bagRow(list, copy.supportId, detail);
          if (cost === undefined) {
            node('small', row).textContent = t('p3ErrorLevel');
            continue;
          }
          const preview = editor?.preview({kind: 'upgradeSupport', copyId: copy.copyId});
          const title = format('p3Upgrade', level + 1, cost);
          const upgrade = button(row, title, () => {
            if (preview && editor) this.openPicker(upgrade, t('p3UpgradesSupports'), picker =>
              this.confirmEdit(
                picker,
                title,
                [format('p3SupportNameLv', itemName(copy.supportId), level) + ' · ' + where],
                preview,
                editor,
                () => picker.dialog.close(),
              ));
          }, 'upgrade-support-' + copy.copyId);
          upgrade.disabled = !preview;
          if (editor && build.shards < cost) node('small', upgrade).textContent = format('p3ShardsMissing', cost - build.shards);
          upgrade.dataset.upgradeSupport = copy.copyId;
        }
      }
    }
  }

  private bagRow(parent: HTMLElement, id: ItemId, detail: string) {
    const row = node('article', parent, 'p3-bag-item');
    const label = node('div', row, 'p3-bag-label');
    label.append(this.glyph(id));
    caption(label, itemName(id), detail);
    return row;
  }

  private renderDelta(parent: HTMLElement, slotId: DungeonSlotId, before: DungeonBuild, after: DungeonBuild, run: PanelRun,
    showSlot = true) {
    const oldStats = new Map(describe(resolveDungeonSlotStats(before, slotId, run.nodeStats)));
    const newStats = new Map(describe(resolveDungeonSlotStats(after, slotId, run.nodeStats)));
    for (const key of new Set([...oldStats.keys(), ...newStats.keys()])) {
      const old = oldStats.get(key) ?? 0, next = newStats.get(key) ?? 0;
      if (old === next) continue;
      const slotLabel = showSlot ? t(slotNames[slotId]) + ' · ' : '';
      node('small', parent, 'p3-stat').textContent = slotLabel + t(key) + ' ' + statValue(key, old) + ' → ' + statValue(key, next);
    }
  }
}
