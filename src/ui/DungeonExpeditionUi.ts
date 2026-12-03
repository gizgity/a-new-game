import {
  ASCENSION_POINT_PERCENT,
  BASE_BOSS_POINTS,
  BASE_CLEAR_BONUS,
  EXPEDITION_MODIFIERS,
  EXPEDITION_MODIFIER_IDS,
  HIGH_STAKES_BOSS_BONUS_SHARDS,
  UNLOCK_CATALOG,
  UNLOCK_ITEM_IDS,
  type ExpeditionModifierId,
  type ExpeditionNodeRisk,
  type UnlockItemId,
} from '../game/config/dungeonExpedition.js';
import { DUNGEON_EFFECTS, DUNGEON_SCALING } from '../game/config/dungeonResolution.js';
import type { BossProfileId } from '../game/dungeon/bossProfile.js';
import {
  classifyNodeModifiers,
  computeModifierTotals,
  formatModifierValue,
  isExpeditionModifierId,
} from '../game/dungeon/expeditionModifiers.js';
import type { DungeonTutorialSnapshot } from '../game/dungeon/dungeonTutorial.js';
import {
  DUNGEON_PROFILE_CORRUPT_KEY,
  DUNGEON_PROFILE_KEY,
  pointsForAscension,
  type AscensionLevel,
  type DungeonProfileV1,
  type DungeonSettings,
  type ExpeditionEntrySnapshot,
  type ExpeditionRunRecord,
} from '../game/dungeon/expeditionProfile.js';
import type { ExpeditionController } from '../game/dungeon/expeditionRun.js';
import {
  getLockedSiblingNodes,
  getReachableNodes,
  type ExpeditionNode,
} from '../game/dungeon/expeditionTree.js';
import { getLocale, setLocale, t, tf, type Locale, type TranslationKey } from '../i18n.js';
import { renderDungeonSettings, renderDungeonTutorialBanner } from './DungeonSettingsView.js';

export type ExpeditionUiSubview = 'menu' | 'unlock' | 'tree' | 'summary';

export interface DungeonExpeditionUiOptions {
  container: HTMLElement;
  controller: ExpeditionController;
  onEnterNode?: (entry: ExpeditionEntrySnapshot) => void;
  onOpenBuildEditor?: () => void;
  onLocaleChange?: (locale: Locale) => void;
  onSettingsChange?: (settings: DungeonSettings) => void;
  onReplayTutorial?: () => void;
  onSkipTutorial?: () => void;
  getTutorialSnapshot?: () => DungeonTutorialSnapshot | null;
  isTouchContext?: () => boolean;
  onResumePendingBossReward?: () => void;
  onStartRun?: () => void;
}

const NODE_RISK_KEYS: Record<ExpeditionNodeRisk, TranslationKey> = {
  opener: 'p5NodeRiskOpener',
  balanced: 'p5NodeRiskBalanced',
  highStakes: 'p5NodeRiskHighStakes',
  climax: 'p5NodeRiskClimax',
};

const BOSS_NAME_KEYS: Record<BossProfileId, TranslationKey> = {
  warden: 'p5BossWarden',
  archer: 'p5BossArcher',
  binder: 'p5BossBinder',
  regent: 'p5BossRegent',
};

const MOD_NAME_KEYS: Record<ExpeditionModifierId, TranslationKey> = {
  B01: 'p5ModB01Name',
  B02: 'p5ModB02Name',
  B03: 'p5ModB03Name',
  B04: 'p5ModB04Name',
  B05: 'p5ModB05Name',
  B06: 'p5ModB06Name',
  B07: 'p5ModB07Name',
  B08: 'p5ModB08Name',
  B09: 'p5ModB09Name',
  B10: 'p5ModB10Name',
  D01: 'p5ModD01Name',
  D02: 'p5ModD02Name',
  D03: 'p5ModD03Name',
  D04: 'p5ModD04Name',
  D05: 'p5ModD05Name',
  D06: 'p5ModD06Name',
  D07: 'p5ModD07Name',
  D08: 'p5ModD08Name',
  D09: 'p5ModD09Name',
  D10: 'p5ModD10Name',
  D11: 'p5ModD11Name',
  D12: 'p5ModD12Name',
};

const MOD_DESC_KEYS: Record<ExpeditionModifierId, TranslationKey> = {
  B01: 'p5ModB01Desc',
  B02: 'p5ModB02Desc',
  B03: 'p5ModB03Desc',
  B04: 'p5ModB04Desc',
  B05: 'p5ModB05Desc',
  B06: 'p5ModB06Desc',
  B07: 'p5ModB07Desc',
  B08: 'p5ModB08Desc',
  B09: 'p5ModB09Desc',
  B10: 'p5ModB10Desc',
  D01: 'p5ModD01Desc',
  D02: 'p5ModD02Desc',
  D03: 'p5ModD03Desc',
  D04: 'p5ModD04Desc',
  D05: 'p5ModD05Desc',
  D06: 'p5ModD06Desc',
  D07: 'p5ModD07Desc',
  D08: 'p5ModD08Desc',
  D09: 'p5ModD09Desc',
  D10: 'p5ModD10Desc',
  D11: 'p5ModD11Desc',
  D12: 'p5ModD12Desc',
};

const UNLOCK_NAME_KEYS: Record<UnlockItemId, TranslationKey> = {
  A3: 'p5UnlockA3Name',
  A4: 'p5UnlockA4Name',
  A6: 'p5UnlockA6Name',
  A8: 'p5UnlockA8Name',
  A9: 'p5UnlockA9Name',
  A10: 'p5UnlockA10Name',
  A11: 'p5UnlockA11Name',
  A12: 'p5UnlockA12Name',
  P1: 'p5UnlockP1Name',
  P2: 'p5UnlockP2Name',
  P3: 'p5UnlockP3Name',
  P5: 'p5UnlockP5Name',
  P6: 'p5UnlockP6Name',
  P11: 'p5UnlockP11Name',
  P12: 'p5UnlockP12Name',
  P14: 'p5UnlockP14Name',
  P15: 'p5UnlockP15Name',
};

const UNLOCK_DESC_KEYS: Record<UnlockItemId, TranslationKey> = {
  A3: 'p5UnlockA3Desc',
  A4: 'p5UnlockA4Desc',
  A6: 'p5UnlockA6Desc',
  A8: 'p5UnlockA8Desc',
  A9: 'p5UnlockA9Desc',
  A10: 'p5UnlockA10Desc',
  A11: 'p5UnlockA11Desc',
  A12: 'p5UnlockA12Desc',
  P1: 'p5UnlockP1Desc',
  P2: 'p5UnlockP2Desc',
  P3: 'p5UnlockP3Desc',
  P5: 'p5UnlockP5Desc',
  P6: 'p5UnlockP6Desc',
  P11: 'p5UnlockP11Desc',
  P12: 'p5UnlockP12Desc',
  P14: 'p5UnlockP14Desc',
  P15: 'p5UnlockP15Desc',
};

const ASCENSIONS: readonly AscensionLevel[] = [0, 1, 2, 3, 4];
const TOTAL_UNLOCK_COST = UNLOCK_ITEM_IDS.reduce((sum, id) => sum + UNLOCK_CATALOG[id], 0);
const FULL_CLEAR_BASE_BY_ASC = ASCENSIONS.map(asc =>
  BASE_BOSS_POINTS.reduce((sum, bp) => sum + pointsForAscension(bp, asc), 0) +
  pointsForAscension(BASE_CLEAR_BONUS, asc),
);

function formatNumberValue(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  parent: HTMLElement,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  parent.append(node);
  return node;
}

function btn(
  parent: HTMLElement,
  label: string,
  onClick: () => void,
  className = 'p5-btn',
  disabled = false,
): HTMLButtonElement {
  const node = el('button', parent, className, label);
  node.type = 'button';
  node.disabled = disabled;
  if (!disabled) {
    node.addEventListener('click', onClick);
  }
  return node;
}

function addStatRow(dl: HTMLElement, label: string, value: string): void {
  el('dt', dl, undefined, label);
  el('dd', dl, undefined, value);
}

export class DungeonExpeditionUi {
  private readonly controller: ExpeditionController;
  private readonly onEnterNode?: (entry: ExpeditionEntrySnapshot) => void;
  private readonly onOpenBuildEditor?: () => void;
  private readonly onLocaleChange?: (locale: Locale) => void;
  private readonly onSettingsChange?: (settings: DungeonSettings) => void;
  private readonly onReplayTutorial?: () => void;
  private readonly onSkipTutorial?: () => void;
  private readonly getTutorialSnapshot?: () => DungeonTutorialSnapshot | null;
  private readonly isTouchContext?: () => boolean;
  private readonly onResumePendingBossReward?: () => void;
  private readonly onStartRun?: () => void;

  private readonly shell: HTMLElement;
  private subview: ExpeditionUiSubview = 'menu';
  private selectedAscension: AscensionLevel = 0;
  private previewedNodeId: string | null = null;
  private settingsOpen = false;
  private tutorialResetFeedback = false;
  private edgeFrameId: number | null = null;
  private treeCanvas: HTMLElement | null = null;
  private treeSvg: SVGSVGElement | null = null;
  private edgeSpecs: { from: string; to: string; state: string }[] = [];
  private destroyed = false;

  private readonly handleResize = () => {
    this.scheduleDrawEdges();
  };

  private readonly stopEventPropagation = (event: Event) => {
    if (!this.shell.hidden) {
      event.stopPropagation();
    }
  };

  private readonly handleKeyDown = (event: KeyboardEvent) => {
    if (this.shell.hidden) return;
    event.stopPropagation();
    if (event.key !== 'Escape') return;
    if (this.controller.getStatus() === 'corrupt' || this.controller.hasPendingCommit()) return;
    if (this.settingsOpen) {
      event.preventDefault();
      this.settingsOpen = false;
      this.tutorialResetFeedback = false;
      this.render();
      return;
    }
    if (this.subview === 'tree' && this.previewedNodeId !== null) {
      event.preventDefault();
      this.previewedNodeId = null;
      this.render();
      return;
    }
    if (this.subview === 'unlock') {
      event.preventDefault();
      this.subview = 'menu';
      this.render();
    }
  };

  constructor(options: DungeonExpeditionUiOptions) {
    this.controller = options.controller;
    this.onEnterNode = options.onEnterNode;
    this.onOpenBuildEditor = options.onOpenBuildEditor;
    this.onLocaleChange = options.onLocaleChange;
    this.onSettingsChange = options.onSettingsChange;
    this.onReplayTutorial = options.onReplayTutorial;
    this.onSkipTutorial = options.onSkipTutorial;
    this.getTutorialSnapshot = options.getTutorialSnapshot;
    this.isTouchContext = options.isTouchContext;
    this.onResumePendingBossReward = options.onResumePendingBossReward;
    this.onStartRun = options.onStartRun;

    this.shell = el('div', options.container, 'p5-shell');
    this.shell.dataset.p5Ui = 'true';

    const profile = this.controller.getProfile();
    if (profile) {
      setLocale(profile.settings.locale);
      this.selectedAscension = profile.maxUnlockedAscension;
    }
    this.syncDefaultSubview();

    for (const evt of [
      'pointerdown',
      'pointerup',
      'mousedown',
      'mouseup',
      'click',
      'wheel',
      'touchstart',
      'touchend',
      'keyup',
    ] as const) {
      this.shell.addEventListener(evt, this.stopEventPropagation);
    }
    this.shell.addEventListener('keydown', this.handleKeyDown);
    if (typeof globalThis.addEventListener === 'function') {
      globalThis.addEventListener('resize', this.handleResize);
    }

    this.render();
  }

  show(): void {
    if (this.destroyed) return;
    this.shell.hidden = false;
    this.syncDefaultSubview();
    this.render();
  }

  hide(): void {
    this.shell.hidden = true;
  }

  isVisible(): boolean {
    return !this.shell.hidden;
  }

  isOverlayBlocked(): boolean {
    return (
      this.settingsOpen ||
      this.controller.hasPendingCommit() ||
      this.controller.getStatus() === 'corrupt'
    );
  }

  setSubview(view: ExpeditionUiSubview): void {
    this.subview = view;
    if (view !== 'tree') this.previewedNodeId = null;
    if (view !== 'menu') {
      this.settingsOpen = false;
      this.tutorialResetFeedback = false;
    }
    this.render();
  }

  syncDefaultSubview(): void {
    const screen = this.controller.getScreenState();
    if (screen === 'prep' || screen === 'postBossTree') {
      this.subview = 'tree';
    } else if (screen === 'finalVictory' || screen === 'defeat' || screen === 'abandoned') {
      this.subview = 'summary';
    } else {
      this.subview = 'menu';
    }
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    if (this.edgeFrameId !== null && typeof globalThis.cancelAnimationFrame === 'function') {
      globalThis.cancelAnimationFrame(this.edgeFrameId);
      this.edgeFrameId = null;
    }
    if (typeof globalThis.removeEventListener === 'function') {
      globalThis.removeEventListener('resize', this.handleResize);
    }
    this.shell.remove();
  }

  render(): void {
    if (this.destroyed) return;
    this.treeCanvas = null;
    this.treeSvg = null;
    this.edgeSpecs = [];
    this.shell.replaceChildren();

    if (this.controller.getStatus() === 'corrupt') {
      this.shell.dataset.p5Screen = 'corrupt';
      this.renderCorruptDialog(this.shell);
      return;
    }

    const profile = this.controller.getProfile();
    if (!profile) {
      this.shell.dataset.p5Screen = 'corrupt';
      this.renderCorruptDialog(this.shell);
      return;
    }

    if (this.selectedAscension > profile.maxUnlockedAscension) {
      this.selectedAscension = profile.maxUnlockedAscension;
    }

    const activeRun = profile.activeRun;
    let effectiveView = this.subview;
    if (activeRun === null && (effectiveView === 'tree' || effectiveView === 'summary')) {
      effectiveView = 'menu';
      this.subview = 'menu';
    } else if (activeRun !== null) {
      const terminal =
        activeRun.phase === 'finalVictory' ||
        activeRun.phase === 'defeat' ||
        activeRun.phase === 'abandoned';
      if (effectiveView === 'summary' && !terminal) {
        effectiveView = activeRun.phase === 'prep' || activeRun.phase === 'postBossTree' ? 'tree' : 'menu';
        this.subview = effectiveView;
      } else if (effectiveView === 'tree' && activeRun.phase !== 'prep' && activeRun.phase !== 'postBossTree') {
        effectiveView = terminal ? 'summary' : 'menu';
        this.subview = effectiveView;
      }
    }

    if (effectiveView === 'unlock') {
      this.settingsOpen = false;
      this.shell.dataset.p5Screen = 'unlock';
      this.renderUnlockCatalog(profile);
    } else if (effectiveView === 'tree' && activeRun) {
      this.settingsOpen = false;
      this.shell.dataset.p5Screen = this.previewedNodeId ? 'confirmNode' : activeRun.phase;
      this.renderTreeView(profile, activeRun);
      this.scheduleDrawEdges();
    } else if (effectiveView === 'summary' && activeRun) {
      this.settingsOpen = false;
      this.shell.dataset.p5Screen = activeRun.phase;
      this.renderSummaryView(profile, activeRun);
    } else {
      this.shell.dataset.p5Screen = this.settingsOpen ? 'settings' : 'menu';
      this.renderMenuView(profile);
      if (this.settingsOpen) {
        this.renderSettingsModal(profile);
      }
    }

    if (this.controller.hasPendingCommit()) {
      this.shell.dataset.p5StorageError = 'true';
      this.renderStorageErrorDialog(this.shell);
    } else {
      delete this.shell.dataset.p5StorageError;
    }
  }

  private renderMenuView(profile: DungeonProfileV1): void {
    const sheet = el('section', this.shell, 'p5-sheet narrow');

    const hero = el('div', sheet, 'p5-menu-hero');
    const heroRow = el('div', hero, 'p5-menu-hero-row');
    el('h1', heroRow, undefined, t('p5MenuTitle'));
    el('span', heroRow, 'p5-pill amber', tf('p5MetaPointsLabel', { points: profile.metaPoints }));
    el('p', hero, 'p5-sub', t('p5MenuSub'));

    const activeRun = profile.activeRun;
    if (activeRun) {
      const continueBox = el('div', sheet, 'p5-panel-box p5-continue-box');
      const row = el('div', continueBox, 'p5-continue-row');
      const info = el('div', row);
      el('b', info, 'p5-continue-title', t('p5ContinueTitle'));
      const displayDepth = activeRun.currentNodeId
        ? activeRun.tree.nodesById[activeRun.currentNodeId]?.depth ?? 1
        : 1;
      el(
        'p',
        info,
        'p5-sub',
        tf('p5ContinueSub', {
          depth: displayDepth,
          asc: activeRun.ascension,
          points: activeRun.runMetaEarned,
        }),
      );
      btn(
        row,
        t('p5ContinueBtn'),
        () => {
          if (activeRun.phase === 'prep' || activeRun.phase === 'postBossTree') {
            this.subview = 'tree';
            this.render();
          } else if (activeRun.phase === 'inNode' && activeRun.entrySnapshot) {
            this.onEnterNode?.(activeRun.entrySnapshot);
          } else if (activeRun.phase === 'postBossPending') {
            this.onResumePendingBossReward?.();
          } else {
            this.subview = 'summary';
            this.render();
          }
        },
        'p5-btn primary',
      );
    }

    const grid = el('div', sheet, 'p5-menu-grid');

    const ascBox = el('div', grid, 'p5-panel-box');
    el('p', ascBox, 'p5-sec-title', t('p5AscTitle'));
    const ascGrid = el('div', ascBox, 'p5-asc-grid');
    for (const asc of ASCENSIONS) {
      const unlocked = asc <= profile.maxUnlockedAscension;
      const multStr = `×${(ASCENSION_POINT_PERCENT[asc] / 100).toFixed(2)}`;
      const ascBtn = el('button', ascGrid, 'p5-asc-btn');
      ascBtn.type = 'button';
      ascBtn.setAttribute('aria-pressed', String(this.selectedAscension === asc));
      ascBtn.disabled = !unlocked;
      ascBtn.dataset.ascension = String(asc);
      el('span', ascBtn, undefined, `A${asc}`);
      el('small', ascBtn, undefined, unlocked ? multStr : t('p5AscLockedTag'));
      if (unlocked) {
        ascBtn.addEventListener('click', () => {
          this.selectedAscension = asc;
          this.render();
        });
      }
    }

    const dl = el('dl', ascBox, 'p5-stat-dl');
    const bonusPct = ASCENSION_POINT_PERCENT[this.selectedAscension] - 100;
    const fullClearPts = FULL_CLEAR_BASE_BY_ASC[this.selectedAscension];
    const hpPct = Math.round((DUNGEON_SCALING.ascensionHP[this.selectedAscension] - 1) * 100);
    const dmgPct = Math.round((DUNGEON_SCALING.ascensionDamage[this.selectedAscension] - 1) * 100);
    addStatRow(
      dl,
      t('p5AscStatMultLabel'),
      tf('p5AscStatMultValue', { bonus: bonusPct, fullClear: fullClearPts }),
    );
    addStatRow(dl, t('p5AscStatHpLabel'), tf('p5AscStatPercent', { pct: hpPct }));
    addStatRow(dl, t('p5AscStatDmgLabel'), tf('p5AscStatPercent', { pct: dmgPct }));
    addStatRow(
      dl,
      t('p5AscStatStatusLabel'),
      this.selectedAscension <= profile.maxUnlockedAscension
        ? tf('p5AscStatusUnlocked', { max: profile.maxUnlockedAscension })
        : tf('p5AscStatusLocked', { req: Math.max(0, this.selectedAscension - 1) }),
    );
    el('p', ascBox, 'p5-sub', t('p5AscHint'));

    const actionBox = el('div', grid, 'p5-panel-box');
    el('p', actionBox, 'p5-sec-title', t('p5SettingsTitle'));
    el('p', actionBox, 'p5-sub', t('p6SettingsSubtitle'));

    const btnRow = el('div', actionBox, 'p5-btn-row single');
    const startBtn = btn(
      btnRow,
      t('p5StartBtn'),
      () => {
        const res = this.controller.startRun(this.selectedAscension);
        if (res.ok) {
          this.previewedNodeId = null;
          this.subview = 'tree';
          this.onStartRun?.();
        }
        this.render();
      },
      'p5-btn primary',
      activeRun !== null,
    );
    startBtn.dataset.p5Action = 'start-run';

    const unlockBtn = btn(
      btnRow,
      tf('p5UnlockBtn', {
        owned: profile.unlocks.length,
        total: UNLOCK_ITEM_IDS.length,
      }),
      () => {
        this.subview = 'unlock';
        this.render();
      },
      'p5-btn',
    );
    unlockBtn.dataset.p5Action = 'open-unlocks';

    const settingsBtn = btn(
      btnRow,
      t('p6SettingsTitle'),
      () => {
        this.settingsOpen = true;
        this.tutorialResetFeedback = false;
        this.render();
      },
      'p5-btn',
    );
    settingsBtn.dataset.p5Action = 'open-settings';

    const langBtn = btn(
      btnRow,
      t('p5LangToggle'),
      () => {
        const currentLocale = getLocale();
        const nextLocale: Locale = currentLocale === 'vi' ? 'en' : 'vi';
        const res = this.controller.updateSettings({ locale: nextLocale });
        if (res.ok) {
          setLocale(nextLocale);
          this.onLocaleChange?.(nextLocale);
          this.onSettingsChange?.(res.profile.settings);
        }
        this.render();
      },
      'p5-btn ghost',
    );
    langBtn.dataset.p5Action = 'toggle-locale';
  }

  private renderSettingsModal(profile: DungeonProfileV1): void {
    const backdrop = el('div', this.shell, 'p5-dialog-backdrop');
    backdrop.dataset.inputBlock = '';
    backdrop.dataset.p6SettingsModal = 'menu';
    const dialog = el('section', backdrop, 'p5-sheet p6-settings-sheet');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-labelledby', 'p6-settings-title');

    renderDungeonSettings({
      container: dialog,
      settings: profile.settings,
      context: 'menu',
      replayFeedback: this.tutorialResetFeedback,
      onUpdate: partial => {
        const res = this.controller.updateSettings(partial);
        if (res.ok) {
          if (partial.locale) {
            setLocale(res.profile.settings.locale);
            this.onLocaleChange?.(res.profile.settings.locale);
          }
          this.onSettingsChange?.(res.profile.settings);
        }
        this.render();
      },
      onReplayTutorial: () => {
        const res = this.controller.updateSettings({ tutorialDismissed: false });
        if (res.ok) {
          this.tutorialResetFeedback = true;
          this.onReplayTutorial?.();
          this.onSettingsChange?.(res.profile.settings);
        }
        this.render();
      },
      onClose: () => {
        this.settingsOpen = false;
        this.tutorialResetFeedback = false;
        this.render();
      },
    });
  }

  private renderUnlockCatalog(profile: DungeonProfileV1): void {
    const sheet = el('section', this.shell, 'p5-sheet');
    const header = el('header', sheet, 'p5-header');
    const titleWrap = el('div', header);
    el('h1', titleWrap, undefined, t('p5UnlockTitle'));
    el('p', titleWrap, 'p5-sub', tf('p5UnlockSub', { totalCost: TOTAL_UNLOCK_COST }));

    const right = el('div', header, 'p5-header-right');
    el('span', right, 'p5-pill amber', tf('p5MetaPointsLabel', { points: profile.metaPoints }));
    el('span', right, 'p5-pill mint', `${profile.unlocks.length}/${UNLOCK_ITEM_IDS.length}`);
    btn(
      right,
      t('p5BackMenu'),
      () => {
        this.subview = 'menu';
        this.render();
      },
      'p5-btn',
    ).dataset.p5Action = 'back-menu';

    const isFull = profile.unlocks.length === UNLOCK_ITEM_IDS.length;
    if (isFull) {
      el('div', sheet, 'p5-cap-banner mint', t('p5UnlockFullBanner'));
    } else if (profile.activeRun !== null) {
      el('div', sheet, 'p5-cap-banner', t('p5UnlockActiveRunBanner'));
    }

    const grid = el('div', sheet, 'p5-unlock-grid');
    for (const id of UNLOCK_ITEM_IDS) {
      const cost = UNLOCK_CATALOG[id];
      const owned = profile.unlocks.includes(id);
      const midRun = profile.activeRun !== null;
      const buyable = !owned && !midRun && profile.metaPoints >= cost;
      const stateClass = owned ? 'owned' : buyable ? 'buyable' : 'locked-cost';

      const card = el('article', grid, `p5-unlock-card ${stateClass}`);
      card.dataset.unlockId = id;
      const body = el('div', card);
      const head = el('div', body, 'p5-unlock-head');
      el('b', head, undefined, `${id} · ${t(UNLOCK_NAME_KEYS[id])}`);

      const roleKey: TranslationKey = Object.hasOwn(DUNGEON_EFFECTS, id)
        ? id === 'A3' || id === 'A4'
          ? 'p5UnlockRoleMain'
          : 'p5UnlockRoleAux'
        : 'p5UnlockRoleSupport';
      el('span', head, 'p5-unlock-type', t(roleKey));
      el('p', body, 'p5-unlock-desc', t(UNLOCK_DESC_KEYS[id]));

      if (owned) {
        btn(card, t('p5UnlockOwned'), () => {}, 'p5-btn ghost', true);
      } else if (midRun) {
        btn(card, tf('p5UnlockMidRunCost', { cost }), () => {}, 'p5-btn', true);
      } else if (buyable) {
        const buyBtn = btn(
          card,
          tf('p5UnlockBuyCost', { cost }),
          () => {
            this.controller.buyUnlock(id);
            this.render();
          },
          'p5-btn primary',
        );
        buyBtn.dataset.p5Buy = id;
      } else {
        btn(card, tf('p5UnlockNotEnoughCost', { cost }), () => {}, 'p5-btn', true);
      }
    }
  }

  private renderTreeView(profile: DungeonProfileV1, run: ExpeditionRunRecord): void {
    const sheet = el('section', this.shell, 'p5-sheet');
    const header = el('header', sheet, 'p5-header');
    const titleWrap = el('div', header);
    const currentDepth = Math.min(9, run.selectedPath.length + 1);
    el('h1', titleWrap, undefined, tf('p5TreeTitle', { depth: currentDepth, total: 9 }));
    el(
      'p',
      titleWrap,
      'p5-sub',
      tf('p5TreeSub', {
        seed: run.expeditionSeed,
        asc: run.ascension,
        points: run.runMetaEarned,
      }),
    );

    const right = el('div', header, 'p5-header-right');
    el('span', right, 'p5-pill amber', tf('p5MetaPointsLabel', { points: profile.metaPoints }));
    btn(
      right,
      t('p5BackMenu'),
      () => {
        this.subview = 'menu';
        this.render();
      },
      'p5-btn ghost',
    ).dataset.p5Action = 'back-menu';

    if (this.onOpenBuildEditor) {
      btn(
        right,
        t('p5EditBuild'),
        () => {
          this.onOpenBuildEditor?.();
        },
        'p5-btn',
      ).dataset.p5Action = 'edit-build';
    }

    if (run.phase === 'postBossTree') {
      btn(
        right,
        t('p5Abandon'),
        () => {
          const res = this.controller.abandonRun();
          if (res.ok) {
            this.previewedNodeId = null;
            this.subview = 'summary';
          }
          this.render();
        },
        'p5-btn danger',
      ).dataset.p5Action = 'abandon-run';
    }

    const selectableNodes = this.controller.getSelectableNodes();
    const selectableSet = new Set(selectableNodes.map(n => n.nodeId));
    const clearedSet = new Set(run.selectedPath);
    const reachableSet = new Set(getReachableNodes(run.tree, run.selectedPath).map(n => n.nodeId));
    const lockedSet = new Set(getLockedSiblingNodes(run.tree, run.selectedPath).map(n => n.nodeId));

    if (
      this.previewedNodeId !== null &&
      !selectableSet.has(this.previewedNodeId) &&
      !reachableSet.has(this.previewedNodeId)
    ) {
      this.previewedNodeId = null;
    }

    if (run.phase === 'postBossTree' && !this.settingsOpen && !this.controller.hasPendingCommit()) {
      const tut = this.getTutorialSnapshot?.();
      if (tut && !tut.dismissed && !tut.group3Done) {
        const bannerSlot = el('div', sheet, 'tut-banner-slot is-tree');
        bannerSlot.dataset.inputBlock = '';
        renderDungeonTutorialBanner({
          container: bannerSlot,
          step: 'flask_draft_tree',
          snapshot: tut,
          touch: this.isTouchContext?.() ?? false,
          onSkip: () => {
            this.onSkipTutorial?.();
            this.render();
          },
        });
      }
    }

    const workspace = el(
      'div',
      sheet,
      `p5-tree-workspace ${this.previewedNodeId ? 'has-preview' : ''}`,
    );

    const stage = el('div', workspace, 'p5-tree-stage');
    const legend = el('div', stage, 'p5-tree-legend');
    this.addLegendItem(legend, 'cleared', t('p5LegendCleared'));
    this.addLegendItem(legend, 'available', t('p5LegendAvailable'));
    this.addLegendItem(legend, 'locked', t('p5LegendLocked'));
    this.addLegendItem(legend, 'final', t('p5LegendFinal'));

    const canvas = el('div', stage, 'p5-tree-canvas');
    this.treeCanvas = canvas;
    const svgNs = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNs, 'svg');
    svg.setAttribute('class', 'p5-tree-svg');
    svg.setAttribute('aria-hidden', 'true');
    canvas.append(svg);
    this.treeSvg = svg;

    const rows = el('div', canvas, 'p5-tree-rows');

    const nodeVisualState = (node: ExpeditionNode): string => {
      if (clearedSet.has(node.nodeId)) return 'cleared';
      if (selectableSet.has(node.nodeId)) {
        return this.previewedNodeId === node.nodeId ? 'selected' : 'available';
      }
      if (lockedSet.has(node.nodeId) || (run.selectedPath.length > 0 && !reachableSet.has(node.nodeId))) {
        return 'locked';
      }
      return node.depth === 9 ? 'final' : 'reachable';
    };

    const nodeStateLabel = (st: string, isFinal: boolean): string => {
      if (st === 'cleared') return t('p5NodeCleared');
      if (st === 'available' || st === 'selected') return t('p5NodeAvail');
      if (st === 'locked') return t('p5NodeLocked');
      if (isFinal) return t('p5NodeFinal');
      return '';
    };

    for (let depth = 9; depth >= 1; depth--) {
      const layer = run.tree.layers[depth - 1] ?? [];
      const row = el('div', rows, 'p5-tree-row');
      el('div', row, 'p5-tier-label', `D${depth}`);
      const nodesWrap = el('div', row, 'p5-tier-nodes');

      for (const node of layer) {
        const st = nodeVisualState(node);
        const isFinal = node.depth === 9;
        const classes = ['p5-tree-node', st];
        if (isFinal && st !== 'final') classes.push('final');

        const isSelectable = selectableSet.has(node.nodeId);
        const isReachableFuture = !clearedSet.has(node.nodeId) && reachableSet.has(node.nodeId);
        const interactive = isSelectable || isReachableFuture;

        const nodeBtn = el('button', nodesWrap, classes.join(' '));
        nodeBtn.type = 'button';
        nodeBtn.dataset.node = node.nodeId;
        nodeBtn.dataset.boss = node.bossProfile;
        nodeBtn.disabled = !interactive;
        if (st === 'selected') {
          nodeBtn.setAttribute('aria-pressed', 'true');
        }

        const badge = nodeStateLabel(st, isFinal);
        if (badge) {
          el('span', nodeBtn, 'p5-n-state', badge);
        }
        const sigilWrap = el('span', nodeBtn, 'p5-n-sigil');
        sigilWrap.setAttribute('aria-hidden', 'true');
        sigilWrap.innerHTML = bossSigilSvg(node.bossProfile, st === 'cleared');
        el('span', nodeBtn, 'p5-n-boss', t(BOSS_NAME_KEYS[node.bossProfile]));

        const summary = classifyNodeModifiers(node.depth, node.modifiers);
        nodeBtn.dataset.risk = summary.risk;
        const metaWrap = el('span', nodeBtn, 'p5-n-meta');
        if (summary.buffs > 0) {
          el('span', metaWrap, 'p5-n-pill buff', tf('p5NodeBuffShort', { count: summary.buffs }));
        }
        if (summary.debuffs > 0) {
          el('span', metaWrap, 'p5-n-pill debuff', tf('p5NodeDebuffShort', { count: summary.debuffs }));
        }
        if (isSelectable) {
          const preview = this.controller.previewNode(node.nodeId);
          if (preview.ok && preview.modifierPreviews.some(m => m.cappedOut)) {
            el('span', metaWrap, 'p5-n-pill capped', t('p5NodeCapShort'));
          }
        }

        if (interactive) {
          nodeBtn.addEventListener('click', () => {
            this.previewedNodeId = this.previewedNodeId === node.nodeId ? null : node.nodeId;
            this.render();
          });
        }
      }
    }

    this.edgeSpecs = run.tree.edges.map(edge => {
      const fromSt = nodeVisualState(run.tree.nodesById[edge.from]);
      const toSt = nodeVisualState(run.tree.nodesById[edge.to]);
      let edgeState = 'reachable';
      if (fromSt === 'cleared' && toSt === 'cleared') edgeState = 'cleared';
      else if ((fromSt === 'cleared' || run.selectedPath.length === 0) && toSt === 'selected') edgeState = 'selected';
      else if ((fromSt === 'cleared' || run.selectedPath.length === 0) && toSt === 'available') edgeState = 'available';
      else if (fromSt === 'locked' || toSt === 'locked') edgeState = 'locked';
      return { from: edge.from, to: edge.to, state: edgeState };
    });

    if (this.previewedNodeId !== null) {
      this.renderNodePreview(workspace, run, this.previewedNodeId, selectableSet.has(this.previewedNodeId));
    }
  }

  private renderNodePreview(
    workspace: HTMLElement,
    run: ExpeditionRunRecord,
    nodeId: string,
    isSelectable: boolean,
  ): void {
    const node = run.tree.nodesById[nodeId];
    if (!node) return;

    const aside = el('aside', workspace, 'p5-preview-card');
    aside.setAttribute('aria-label', tf('p5PreviewTitle', { depth: node.depth, nodeId: node.nodeId }));

    const summary = classifyNodeModifiers(node.depth, node.modifiers);
    const head = el('div', aside);
    const titleRow = el('div', head, 'p5-preview-head-row');
    el('h3', titleRow, undefined, tf('p5PreviewTitle', { depth: node.depth, nodeId: node.nodeId }));
    el('span', titleRow, `p5-risk-pill ${summary.risk}`, t(NODE_RISK_KEYS[summary.risk]));
    el('p', head, 'p5-sub', tf('p5PreviewBoss', { boss: t(BOSS_NAME_KEYS[node.bossProfile]) }));
    if (summary.risk === 'highStakes' && node.depth < 9) {
      el('p', head, 'p5-sub', tf('p5HighStakesShardBonus', { shards: HIGH_STAKES_BOSS_BONUS_SHARDS }));
    }

    if (isSelectable) {
      const preview = this.controller.previewNode(nodeId);
      if (preview.ok) {
        const capped = preview.modifierPreviews.filter(m => m.cappedOut);
        if (capped.length > 0) {
          const cappedNames = capped.map(m => t(MOD_NAME_KEYS[m.id])).join(', ');
          el('div', aside, 'p5-cap-banner', tf('p5CapWarnBanner', { mods: cappedNames }));
        }

        const newWrap = el('div', aside);
        el('p', newWrap, 'p5-sec-title', tf('p5PreviewNewMods', { count: preview.modifierPreviews.length }));
        const newList = el('div', newWrap, 'p5-mod-list');
        if (preview.modifierPreviews.length === 0) {
          el('p', newList, 'p5-sub', t('p5PreviewEmptyMods'));
        } else {
          for (const item of preview.modifierPreviews) {
            const chipClass = item.cappedOut ? 'capped' : item.kind;
            const chip = el('div', newList, `p5-mod-chip ${chipClass}`);
            const nameEl = el('span', chip, 'p5-mod-name');
            el(
              'span',
              nameEl,
              'p5-mod-tag',
              item.cappedOut ? t('p5TagCapZero') : item.kind === 'buff' ? t('p5TagBuff') : t('p5TagDebuff'),
            );
            nameEl.append(document.createTextNode(t(MOD_NAME_KEYS[item.id])));

            const rawText = formatModifierValue(item.modifier.numerator, item.modifier.denominator);
            const rawDesc = tf(MOD_DESC_KEYS[item.id], { val: rawText });
            const valText = item.cappedOut ? tf('p5ModCapZeroVal', { raw: rawDesc }) : rawDesc;
            el('span', chip, 'p5-mod-val', valText);
          }
        }

        const totalsWrap = el('div', aside);
        el('p', totalsWrap, 'p5-sec-title', t('p5PreviewTotals'));
        const totalsList = el('div', totalsWrap, 'p5-mod-list');
        const totals = computeModifierTotals(preview.combinedModifiers);
        const activeIds = EXPEDITION_MODIFIER_IDS.filter(id => (totals[id] ?? 0) > 0);
        if (activeIds.length === 0) {
          el('p', totalsList, 'p5-sub', t('p5PreviewEmptyTotals'));
        } else {
          for (const id of activeIds) {
            const spec = EXPEDITION_MODIFIERS[id];
            const total = totals[id] ?? 0;
            const cappedVal = Math.min(total, spec.cap);
            const isCapped = total >= spec.cap - 1e-9;
            const chip = el('div', totalsList, `p5-mod-chip ${spec.kind}`);
            const nameEl = el('span', chip, 'p5-mod-name');
            el('span', nameEl, 'p5-mod-tag', t('p5TagTotal'));
            nameEl.append(document.createTextNode(t(MOD_NAME_KEYS[id])));
            const totalStr = formatNumberValue(cappedVal);
            const capStr = formatNumberValue(spec.cap);
            el(
              'span',
              chip,
              'p5-mod-val',
              tf(isCapped ? 'p5ModTotalCap' : 'p5ModTotalPair', { total: totalStr, cap: capStr }),
            );
          }
        }
      }
    } else {
      el('div', aside, 'p5-cap-banner', t('p5PreviewReadOnly'));
      const newWrap = el('div', aside);
      el('p', newWrap, 'p5-sec-title', tf('p5PreviewNewMods', { count: node.modifiers.length }));
      const newList = el('div', newWrap, 'p5-mod-list');
      for (const mod of node.modifiers) {
        if (!isExpeditionModifierId(mod.id)) continue;
        const spec = EXPEDITION_MODIFIERS[mod.id];
        const chip = el('div', newList, `p5-mod-chip ${spec.kind}`);
        const nameEl = el('span', chip, 'p5-mod-name');
        el('span', nameEl, 'p5-mod-tag', spec.kind === 'buff' ? t('p5TagBuff') : t('p5TagDebuff'));
        nameEl.append(document.createTextNode(t(MOD_NAME_KEYS[mod.id])));
        const valText = formatModifierValue(mod.numerator, mod.denominator);
        el('span', chip, 'p5-mod-val', tf(MOD_DESC_KEYS[mod.id], { val: valText }));
      }
    }

    const actions = el('div', aside, isSelectable ? 'p5-btn-row' : 'p5-btn-row single');
    btn(
      actions,
      t('p5CancelPreview'),
      () => {
        this.previewedNodeId = null;
        this.render();
      },
      'p5-btn ghost',
    ).dataset.p5Action = 'cancel-preview';

    if (isSelectable) {
      btn(
        actions,
        t('p5EnterNode'),
        () => {
          const res = this.controller.confirmNode(nodeId);
          if (res.ok) {
            this.previewedNodeId = null;
            this.hide();
            this.onEnterNode?.(res.entrySnapshot);
            return;
          }
          this.render();
        },
        'p5-btn primary',
      ).dataset.p5Action = 'confirm-node';
    }
  }

  private renderSummaryView(profile: DungeonProfileV1, run: ExpeditionRunRecord): void {
    const sheet = el('section', this.shell, 'p5-sheet narrow');
    const isVictory = run.phase === 'finalVictory';
    const isDefeat = run.phase === 'defeat';
    const bannerClass = isVictory ? 'victory' : isDefeat ? 'defeat' : 'abandoned';
    const banner = el('div', sheet, `p5-summary-banner ${bannerClass}`);

    const clearedCount = isDefeat ? Math.max(0, run.selectedPath.length - 1) : run.selectedPath.length;
    const failedNode = run.currentNodeId ? run.tree.nodesById[run.currentNodeId] : undefined;
    const failedDepth = failedNode?.depth ?? Math.max(1, run.selectedPath.length);
    const failedBoss = failedNode ? t(BOSS_NAME_KEYS[failedNode.bossProfile]) : t('p5BossWarden');

    if (isVictory) {
      el('h1', banner, undefined, t('p5VictoryTitle'));
      el('p', banner, 'p5-sub', tf('p5VictorySub', { asc: run.ascension }));
    } else if (isDefeat) {
      el('h1', banner, undefined, tf('p5DefeatTitle', { depth: failedDepth }));
      el('p', banner, 'p5-sub', tf('p5DefeatSub', { boss: failedBoss, cleared: clearedCount }));
    } else {
      el('h1', banner, undefined, tf('p5AbandonedTitle', { cleared: clearedCount }));
      el('p', banner, 'p5-sub', tf('p5AbandonedSub', { asc: run.ascension }));
    }

    const box = el('div', sheet, 'p5-panel-box');
    const dl = el('dl', box, 'p5-stat-dl');
    addStatRow(dl, t('p5SumNodesClearedLabel'), tf('p5SumNodesClearedValue', { cleared: clearedCount }));

    if (isVictory) {
      const clearBonus = pointsForAscension(BASE_CLEAR_BONUS, run.ascension);
      const bossTotal = Math.max(0, run.runMetaEarned - clearBonus);
      const mult = (ASCENSION_POINT_PERCENT[run.ascension] / 100).toFixed(2);
      addStatRow(dl, t('p5SumBossPointsLabel'), tf('p5SumEarnedPositive', { points: bossTotal }));
      addStatRow(
        dl,
        tf('p5SumClearBonusLabel', { mult }),
        tf('p5SumEarnedPositive', { points: clearBonus }),
      );
      addStatRow(dl, t('p5SumTotalEarnedLabel'), tf('p5SumEarnedPositive', { points: run.runMetaEarned }));
      if (run.unlockedAscensionDelta !== null) {
        addStatRow(
          dl,
          t('p5SumAscUnlockedLabel'),
          tf('p5SumAscUnlockedValue', { asc: run.unlockedAscensionDelta }),
        );
      }
    } else if (isDefeat) {
      addStatRow(dl, t('p5SumBankedKeptLabel'), tf('p5SumEarnedPositive', { points: run.runMetaEarned }));
      addStatRow(dl, t('p5SumCurrentBossDefeatLabel'), t('p5SumZeroPoints'));
    } else {
      addStatRow(dl, t('p5SumBankedKeptLabel'), tf('p5SumEarnedPositive', { points: run.runMetaEarned }));
    }

    addStatRow(dl, t('p5SumBalanceLabel'), tf('p5SumBalanceValue', { points: profile.metaPoints }));

    const actions = el('div', sheet, 'p5-btn-row three');
    btn(
      actions,
      t('p5BackMenu'),
      () => {
        const res = this.controller.leaveSummary();
        if (res.ok) this.subview = 'menu';
        this.render();
      },
      'p5-btn',
    ).dataset.p5Action = 'leave-menu';

    btn(
      actions,
      t('p5GoUnlock'),
      () => {
        const res = this.controller.leaveSummary();
        if (res.ok) this.subview = 'unlock';
        this.render();
      },
      'p5-btn',
    ).dataset.p5Action = 'leave-unlock';

    btn(
      actions,
      t('p5NewRun'),
      () => {
        const left = this.controller.leaveSummary();
        if (left.ok) {
          const asc = Math.min(this.selectedAscension, left.profile.maxUnlockedAscension) as AscensionLevel;
          const started = this.controller.startRun(asc);
          if (started.ok) {
            this.previewedNodeId = null;
            this.subview = 'tree';
            this.onStartRun?.();
          }
        }
        this.render();
      },
      'p5-btn primary',
    ).dataset.p5Action = 'leave-new-run';
  }

  private renderStorageErrorDialog(parent: HTMLElement): void {
    const backdrop = el('div', parent, 'p5-dialog-backdrop');
    const dialog = el('section', backdrop, 'p5-sheet modal-box p5-error-box');
    dialog.setAttribute('role', 'alertdialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-labelledby', 'p5-storage-err-title');

    const header = el('header', dialog, 'p5-header');
    const title = el('h2', header, undefined, t('p5ErrStorageTitle'));
    title.id = 'p5-storage-err-title';

    el('p', dialog, 'p5-error-body', t('p5ErrStorageBody'));
    el(
      'div',
      dialog,
      'p5-code-note',
      tf('p5ErrStorageNote', {
        key: DUNGEON_PROFILE_KEY,
        phase: this.controller.getScreenState(),
      }),
    );

    const actions = el('div', dialog, 'p5-btn-row single');
    btn(
      actions,
      t('p5ErrStorageRetry'),
      () => {
        const prevPhase = this.controller.getActiveRun()?.phase ?? null;
        const res = this.controller.retryCommit();
        if (res.ok) {
          if (res.profile.settings.locale !== getLocale()) {
            setLocale(res.profile.settings.locale);
            this.onLocaleChange?.(res.profile.settings.locale);
          }
          const nextRun = res.profile.activeRun;
          if (prevPhase !== 'inNode' && nextRun?.phase === 'inNode' && nextRun.entrySnapshot) {
            this.previewedNodeId = null;
            this.render();
            this.hide();
            this.onEnterNode?.(nextRun.entrySnapshot);
            return;
          }
          if (nextRun?.phase === 'postBossPending' && nextRun.pendingBossReward && this.onResumePendingBossReward) {
            this.previewedNodeId = null;
            this.render();
            this.hide();
            this.onResumePendingBossReward();
            return;
          }
          if (prevPhase !== (nextRun?.phase ?? null)) {
            this.syncDefaultSubview();
          }
        }
        this.render();
      },
      'p5-btn primary',
    ).dataset.p5Action = 'retry-storage';
  }

  private renderCorruptDialog(parent: HTMLElement): void {
    const backdrop = el('div', parent, 'p5-dialog-backdrop');
    const dialog = el('section', backdrop, 'p5-sheet modal-box p5-error-box');
    dialog.setAttribute('role', 'alertdialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-labelledby', 'p5-corrupt-err-title');

    const header = el('header', dialog, 'p5-header');
    const title = el('h2', header, undefined, t('p5ErrCorruptTitle'));
    title.id = 'p5-corrupt-err-title';

    el('p', dialog, 'p5-error-body', t('p5ErrCorruptBody'));
    const corrupt = this.controller.getCorruptState();
    el(
      'div',
      dialog,
      'p5-code-note',
      tf('p5ErrCorruptNote', {
        key: DUNGEON_PROFILE_CORRUPT_KEY,
        backupStatus: corrupt?.rawBackedUp ? t('p5BackupSaved') : t('p5BackupUnavailable'),
      }),
    );

    const actions = el('div', dialog, 'p5-btn-row single');
    btn(
      actions,
      t('p5ErrCorruptReset'),
      () => {
        const res = this.controller.resetCorruptProfile();
        if (res.ok) {
          setLocale(res.profile.settings.locale);
          this.selectedAscension = res.profile.maxUnlockedAscension;
          this.subview = 'menu';
          this.previewedNodeId = null;
        }
        this.render();
      },
      'p5-btn danger',
    ).dataset.p5Action = 'reset-corrupt';
  }

  private addLegendItem(parent: HTMLElement, swatchClass: string, label: string): void {
    const item = el('span', parent, 'p5-legend-item');
    el('i', item, `p5-legend-swatch ${swatchClass}`);
    item.append(document.createTextNode(label));
  }

  private scheduleDrawEdges(): void {
    if (!this.treeCanvas || !this.treeSvg || this.edgeSpecs.length === 0) return;
    if (typeof globalThis.requestAnimationFrame !== 'function') return;
    if (this.edgeFrameId !== null && typeof globalThis.cancelAnimationFrame === 'function') {
      globalThis.cancelAnimationFrame(this.edgeFrameId);
    }
    this.edgeFrameId = globalThis.requestAnimationFrame(() => {
      this.edgeFrameId = null;
      this.drawTreeEdges();
    });
  }

  private drawTreeEdges(): void {
    const canvas = this.treeCanvas;
    const svg = this.treeSvg;
    if (!canvas || !svg) return;
    const cr = canvas.getBoundingClientRect();
    if (cr.width <= 0 || cr.height <= 0) return;

    svg.setAttribute('viewBox', `0 0 ${cr.width} ${cr.height}`);
    const pos = new Map<string, { x: number; y: number }>();
    canvas.querySelectorAll<HTMLElement>('[data-node]').forEach(nodeEl => {
      const id = nodeEl.dataset.node;
      if (!id) return;
      const r = nodeEl.getBoundingClientRect();
      pos.set(id, { x: r.left - cr.left + r.width / 2, y: r.top - cr.top + r.height / 2 });
    });

    const svgNs = 'http://www.w3.org/2000/svg';
    svg.replaceChildren();

    const priority: Record<string, number> = {
      locked: 0,
      reachable: 1,
      cleared: 2,
      available: 3,
      selected: 4,
    };
    const sortedEdges = [...this.edgeSpecs].sort(
      (a, b) => (priority[a.state] ?? 1) - (priority[b.state] ?? 1),
    );

    for (const edge of sortedEdges) {
      const p1 = pos.get(edge.from);
      const p2 = pos.get(edge.to);
      if (!p1 || !p2) continue;

      // Graceful S-curve Cubic Bezier path (Slay the Spire / Occult star-map style)
      const midY = (p1.y + p2.y) * 0.5;
      const d = `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} C ${p1.x.toFixed(1)} ${midY.toFixed(1)}, ${p2.x.toFixed(1)} ${midY.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;

      // Soft outer glow halo for cleared / available / selected routes
      if (edge.state === 'cleared' || edge.state === 'available' || edge.state === 'selected') {
        const glow = document.createElementNS(svgNs, 'path');
        glow.setAttribute('d', d);
        glow.setAttribute('fill', 'none');
        glow.setAttribute('class', `p5-edge-glow is-${edge.state}`);
        svg.append(glow);
      }

      const path = document.createElementNS(svgNs, 'path');
      path.setAttribute('d', d);
      path.setAttribute('fill', 'none');
      path.setAttribute('class', `p5-edge-path is-${edge.state}`);
      svg.append(path);

      // Animated flowing energy sparks along available / selected paths (from -> to)
      if (edge.state === 'available' || edge.state === 'selected') {
        const flow = document.createElementNS(svgNs, 'path');
        flow.setAttribute('d', d);
        flow.setAttribute('fill', 'none');
        flow.setAttribute('class', `p5-edge-flow is-${edge.state}`);
        svg.append(flow);
      }
    }
  }
}

function bossSigilSvg(profile: BossProfileId, cleared: boolean): string {
  if (cleared) {
    return '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"/></svg>';
  }
  switch (profile) {
    case 'warden':
      // Heavy chain-hook & cage crest
      return '<svg viewBox="0 0 24 24"><path d="M6 5h12v6l-6 4-6-4V5zm3 3v3m6-3v3M12 15v5m-3-2l3 2 3-2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter"/></svg>';
    case 'archer':
      // Winged crane beak & nail crest
      return '<svg viewBox="0 0 24 24"><path d="M12 3l3 7 6 2-6 2-3 7-3-7-6-2 6-2 3-7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="miter"/></svg>';
    case 'binder':
      // Diamond crystal inside fractured seal square
      return '<svg viewBox="0 0 24 24"><path d="M4 4h16v16H4V4zm8 3l5 5-5 5-5-5 5-5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="miter"/></svg>';
    case 'regent':
      // Grand abyssal crown & void star
      return '<svg viewBox="0 0 24 24"><path d="M3 17l2-9 4 4 3-7 3 7 4-4 2 9H3zm9-4l2 2-2 2-2-2 2-2z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="miter"/></svg>';
  }
}
