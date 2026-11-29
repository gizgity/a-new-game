import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { DungeonActionInput, safeDirectPoint } from '../.test-build/dungeon/actionInput.js';
import { computeEffectiveMusicGain, computeEffectiveSfxGain } from '../.test-build/dungeon/dungeonMusic.js';
import { DungeonTutorialTracker } from '../.test-build/dungeon/dungeonTutorial.js';
import {
  DUNGEON_PROFILE_KEY,
  defaultDungeonProfile,
  defaultDungeonSettings,
  isTutorialDismissed,
  loadDungeonProfile,
  validateDungeonSettings,
} from '../.test-build/dungeon/expeditionProfile.js';
import { ExpeditionController } from '../.test-build/dungeon/expeditionRun.js';
import { setLocale, t } from '../.test-build/p5-ui/i18n.js';
import { DungeonExpeditionUi } from '../.test-build/p5-ui/ui/DungeonExpeditionUi.js';
import { DungeonP3Panel } from '../.test-build/p5-ui/ui/DungeonP3Panel.js';

function createMemoryStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  const accesses = [];
  return {
    getItem(key) {
      accesses.push({ op: 'getItem', key });
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      accesses.push({ op: 'setItem', key });
      store.set(key, String(value));
    },
    removeItem(key) {
      accesses.push({ op: 'removeItem', key });
      store.delete(key);
    },
    rawSnapshot: key => (store.get(key) ?? null),
    getAccesses: () => accesses,
  };
}

function createFakeDom() {
  class FakeEvent {
    constructor(type, extra = {}) {
      this.type = type;
      this.stopped = false;
      this.defaultPrevented = false;
      Object.assign(this, extra);
    }
    stopPropagation() {
      this.stopped = true;
    }
    preventDefault() {
      this.defaultPrevented = true;
    }
  }

  class FakeClassList {
    constructor(node) {
      this.node = node;
    }
    _set() {
      return new Set((this.node.className || '').split(/\s+/).filter(Boolean));
    }
    add(...names) {
      const s = this._set();
      for (const n of names) s.add(n);
      this.node.className = [...s].join(' ');
    }
    toggle(name, force) {
      const s = this._set();
      const on = force !== undefined ? Boolean(force) : !s.has(name);
      if (on) s.add(name);
      else s.delete(name);
      this.node.className = [...s].join(' ');
      return on;
    }
    contains(name) {
      return this._set().has(name);
    }
  }

  class FakeNode {
    constructor(tagName) {
      this.tagName = tagName;
      this.children = [];
      this.parentNode = null;
      this.attributes = new Map();
      this.dataset = {};
      this.listeners = new Map();
      this.style = { setProperty() {} };
      this.classList = new FakeClassList(this);
      this.hidden = false;
      this.disabled = false;
      this.tabIndex = 0;
      this.scrollTop = 0;
      this.value = '';
      this._text = '';
      this.id = '';
    }
    get textContent() {
      if (this.children.length === 0) return this._text;
      return this._text + this.children.map(c => c.textContent).join('');
    }
    set textContent(v) {
      this._text = String(v ?? '');
      this.children = [];
    }
    set className(v) {
      this.attributes.set('class', v);
    }
    get className() {
      return this.attributes.get('class') ?? '';
    }
    append(...nodes) {
      for (const n of nodes) {
        if (typeof n === 'string') {
          const tNode = new FakeNode('#text');
          tNode._text = n;
          tNode.parentNode = this;
          this.children.push(tNode);
          continue;
        }
        if (n.parentNode) n.parentNode.removeChild(n);
        n.parentNode = this;
        this.children.push(n);
      }
    }
    removeChild(n) {
      const idx = this.children.indexOf(n);
      if (idx >= 0) this.children.splice(idx, 1);
      n.parentNode = null;
    }
    replaceChildren(...nodes) {
      for (const c of this.children) c.parentNode = null;
      this.children = [];
      this._text = '';
      if (nodes.length > 0) this.append(...nodes);
    }
    remove() {
      if (this.parentNode) this.parentNode.removeChild(this);
    }
    setAttribute(k, v) {
      this.attributes.set(k, String(v));
    }
    getAttribute(k) {
      return this.attributes.get(k) ?? null;
    }
    removeAttribute(k) {
      this.attributes.delete(k);
    }
    addEventListener(type, fn) {
      const arr = this.listeners.get(type) ?? [];
      arr.push(fn);
      this.listeners.set(type, arr);
    }
    dispatchEvent(event) {
      for (const fn of this.listeners.get(event.type) ?? []) {
        fn(event);
      }
      if (!event.stopped && this.parentNode) {
        this.parentNode.dispatchEvent(event);
      }
    }
    click() {
      if (this.disabled) return;
      this.dispatchEvent(new FakeEvent('click'));
    }
    focus() {}
    matches(sel) {
      if (sel === ':disabled') return Boolean(this.disabled);
      return false;
    }
    hasPointerCapture() {
      return false;
    }
    setPointerCapture() {}
    releasePointerCapture() {}
    queryAll(predicate, out = []) {
      for (const c of this.children) {
        if (predicate(c)) out.push(c);
        c.queryAll(predicate, out);
      }
      return out;
    }
    querySelector(selector) {
      return this.querySelectorAll(selector)[0] ?? null;
    }
    querySelectorAll(selector) {
      if (selector === '[data-node]') return this.queryAll(n => typeof n.dataset.node === 'string');
      if (selector === '.p3-picker[open]') return [];
      if (selector === 'button:not(:disabled)') return this.queryAll(n => n.tagName === 'BUTTON' && !n.disabled);
      if (selector === '[data-panel-focus]') return this.queryAll(n => typeof n.dataset.panelFocus === 'string');
      if (selector === '[data-p6-setting="close-x"]') return this.queryAll(n => n.dataset.p6Setting === 'close-x');
      if (selector === '[data-panel-focus="close"]:not(:disabled)') {
        return this.queryAll(n => n.dataset.panelFocus === 'close' && !n.disabled);
      }
      if (selector === '[data-bag-tabs] [aria-current="true"]') return [];
      return [];
    }
    getBoundingClientRect() {
      return { left: 0, top: 0, width: 0, height: 0 };
    }
  }

  const docListeners = new Map();
  const fakeDoc = {
    documentElement: { lang: 'vi' },
    activeElement: null,
    hidden: false,
    _hasFocus: true,
    hasFocus() {
      return this._hasFocus;
    },
    createElement(tag) {
      return new FakeNode(tag.toUpperCase());
    },
    createElementNS(_ns, tag) {
      return new FakeNode(tag);
    },
    createTextNode(text) {
      const n = new FakeNode('#text');
      n.textContent = text;
      return n;
    },
    createDocumentFragment() {
      return new FakeNode('#fragment');
    },
    addEventListener(type, fn) {
      const arr = docListeners.get(type) ?? [];
      arr.push(fn);
      docListeners.set(type, arr);
    },
    dispatchEvent(event) {
      for (const fn of docListeners.get(event.type) ?? []) fn(event);
    },
  };
  return { fakeDoc, FakeNode, FakeEvent };
}

function loadDictionaries() {
  const compiled = readFileSync('.test-build/p5-ui/i18n.js', 'utf8');
  const script = compiled.replace(/^export\s+/gm, '') + '\n;({ vi, en });';
  return vm.runInNewContext(script);
}

test('U-09: legacy schemaVersion 1 profile without tutorialDismissed loads cleanly and defaults to false', () => {
  const legacyProfile = {
    ...defaultDungeonProfile(),
    settings: {
      locale: 'vi',
      autoMain: true,
      masterVolume: 0.8,
      musicVolume: 0.45,
      sfxVolume: 0.8,
      muted: false,
      reduceCameraShake: false,
    },
  };
  assert.equal(Object.hasOwn(legacyProfile.settings, 'tutorialDismissed'), false);
  assert.equal(validateDungeonSettings(legacyProfile.settings), true);
  assert.equal(isTutorialDismissed(legacyProfile.settings), false);

  const storage = createMemoryStorage({
    [DUNGEON_PROFILE_KEY]: JSON.stringify(legacyProfile),
  });
  const loaded = loadDungeonProfile(storage);
  assert.equal(loaded.status, 'ok');
  assert.equal(loaded.isNew, false);
  assert.equal(isTutorialDismissed(loaded.profile.settings), false);
  assert.equal(loaded.profile.settings.locale, 'vi');
  assert.equal(loaded.profile.settings.autoMain, true);
  assert.equal(loaded.profile.settings.masterVolume, 0.8);
  assert.equal(loaded.profile.settings.musicVolume, 0.45);
  assert.equal(loaded.profile.settings.sfxVolume, 0.8);
  assert.equal(loaded.profile.settings.muted, false);
  assert.equal(loaded.profile.settings.reduceCameraShake, false);

  assert.equal(defaultDungeonSettings().tutorialDismissed, false);
  assert.equal(validateDungeonSettings({ ...legacyProfile.settings, tutorialDismissed: 'bad' }), false);
});

test('U-10: Tutorial Group 1 (move_dash) requires movedPx >= 48 AND dash >= 1 and preserves progress across overlays', () => {
  const tracker = new DungeonTutorialTracker(false);
  assert.equal(tracker.status, 'move_dash');
  assert.equal(tracker.visibleStep(false, 'inNode'), 'move_dash');
  assert.equal(tracker.visibleStep(false, 'menu'), null);

  // (a) Move 48px without Dash -> stays in move_dash
  tracker.advance({ screen: 'inNode', playing: true, movedPxDelta: 48, dashCountDelta: 0 });
  assert.equal(tracker.status, 'move_dash');
  assert.equal(tracker.visibleStep(false, 'inNode'), 'move_dash');

  // Opening pause/draft overlay hides banner without losing accumulated 48px
  assert.equal(tracker.visibleStep(true, 'inNode'), null);
  assert.equal(tracker.snapshot().movedPx, 48);
  assert.equal(tracker.visibleStep(false, 'inNode'), 'move_dash');

  // (b) Fresh tracker: Dash with only 20px moved -> stays in move_dash
  const trackerB = new DungeonTutorialTracker(false);
  trackerB.advance({ screen: 'inNode', playing: true, movedPxDelta: 20, dashCountDelta: 1 });
  assert.equal(trackerB.status, 'move_dash');
  assert.equal(trackerB.snapshot().dashCount, 1);

  // (c) Remaining 28px completes Group 1 -> advances to Group 2 ('skills')
  trackerB.advance({ screen: 'inNode', playing: true, movedPxDelta: 28 });
  assert.equal(trackerB.status, 'skills');
  assert.equal(trackerB.visibleStep(false, 'inNode'), 'skills');
});

test('U-11: Tutorial Group 2 (skills) and Group 3 (flask_draft_tree) flow and persist tutorialDismissed', () => {
  const tracker = new DungeonTutorialTracker(false);
  tracker.advance({ screen: 'inNode', playing: true, movedPxDelta: 50, dashCountDelta: 1 });
  assert.equal(tracker.status, 'skills');

  // Sub-skill OR Auto/Manual toggle completes Group 2
  tracker.advance({ screen: 'inNode', playing: true, toggledAutoOrManual: true });
  assert.equal(tracker.status, 'awaiting_group3');
  assert.equal(tracker.visibleStep(false, 'inNode'), null);

  // Draft pending triggers Group 3
  tracker.advance({ screen: 'inNode', playing: true, draftPending: true });
  assert.equal(tracker.status, 'flask_draft_tree');
  assert.equal(tracker.visibleStep(false, 'inNode'), 'flask_draft_tree');
  assert.equal(tracker.visibleStep(true, 'inNode'), null); // hidden when draft modal opens

  // Claiming draft completes Group 3 and signals persistence
  const doneSnap = tracker.advance({ screen: 'inNode', playing: false, claimedDraft: true });
  assert.equal(doneSnap.status, 'completed');
  assert.equal(doneSnap.shouldPersistDismissed, true);
  assert.equal(tracker.visibleStep(false, 'inNode'), null);
  assert.equal(tracker.visibleStep(false, 'postBossTree'), null);

  // Separate check: postBossTree shows Group 3 if not dismissed and completes on node entry
  const treeTracker = new DungeonTutorialTracker(false);
  treeTracker.advance({ screen: 'postBossTree', playing: false });
  assert.equal(treeTracker.visibleStep(false, 'postBossTree'), 'flask_draft_tree');
  treeTracker.advance({ screen: 'postBossTree', enteredNodeFromPostBossTree: true });
  assert.equal(treeTracker.status, 'completed');
});

test('U-12 & U-13: Menu Settings Modal, Skip, Replay Tutorial, Live Settings & reduceCameraShake', () => {
  const { fakeDoc, FakeNode, FakeEvent } = createFakeDom();
  const prevDoc = globalThis.document;
  globalThis.document = fakeDoc;

  try {
    const storage = createMemoryStorage();
    const controller = new ExpeditionController(storage);
    const tracker = new DungeonTutorialTracker(isTutorialDismissed(controller.getProfile().settings));
    const container = new FakeNode('DIV');
    const liveLog = [];

    const ui = new DungeonExpeditionUi({
      container,
      controller,
      onSettingsChange: next => liveLog.push(next),
      onReplayTutorial: () => tracker.reset(false),
      onSkipTutorial: () => {
        tracker.skip();
        controller.updateSettings({ tutorialDismissed: true });
      },
      getTutorialSnapshot: () => tracker.snapshot(),
    });

    const shell = container.children[0];
    // Skip tutorial in Group 1
    assert.equal(tracker.visibleStep(false, 'inNode'), 'move_dash');
    assert.equal(tracker.skip(), true);
    controller.updateSettings({ tutorialDismissed: true });
    assert.equal(tracker.visibleStep(false, 'inNode'), null);
    assert.equal(controller.getProfile().settings.tutorialDismissed, true);

    // Open Menu Settings Modal
    const openSettingsBtn = shell.queryAll(n => n.dataset?.p5Action === 'open-settings')[0];
    assert.ok(openSettingsBtn);
    openSettingsBtn.click();
    assert.equal(shell.dataset.p5Screen, 'settings');
    const modal = shell.queryAll(n => n.dataset?.p6SettingsModal === 'menu')[0];
    assert.ok(modal);

    // Click-through blocked on modal backdrop
    const ptr = new FakeEvent('pointerdown');
    modal.dispatchEvent(ptr);
    assert.equal(ptr.stopped, true);

    // Toggle Reduce Camera Shake -> true -> shakeScale = 0
    const shakeBtn = modal.queryAll(n => n.dataset?.p6Setting === 'reduceCameraShake')[0];
    shakeBtn.click();
    assert.equal(controller.getProfile().settings.reduceCameraShake, true);
    assert.equal((controller.getProfile().settings.reduceCameraShake ? 0 : 1), 0);

    // Step Master volume -5% (0.80 -> 0.75) and Music +5% (0.45 -> 0.50)
    modal.queryAll(n => n.dataset?.p6Vol === 'masterVolume' && n.dataset?.delta === '-5')[0].click();
    modal.queryAll(n => n.dataset?.p6Vol === 'musicVolume' && n.dataset?.delta === '5')[0].click();
    const s = controller.getProfile().settings;
    assert.equal(s.masterVolume, 0.75);
    assert.equal(s.musicVolume, 0.5);
    assert.ok(Math.abs(computeEffectiveMusicGain(s) - 0.375) < 1e-9);
    assert.ok(Math.abs(computeEffectiveSfxGain(s) - 0.6) < 1e-9);

    // Toggle Mute -> true -> gain 0
    modal.queryAll(n => n.dataset?.p6Setting === 'muted')[0].click();
    assert.equal(computeEffectiveMusicGain(controller.getProfile().settings), 0);
    assert.equal(computeEffectiveSfxGain(controller.getProfile().settings), 0);

    // Toggle Auto Main -> false
    modal.queryAll(n => n.dataset?.p6Setting === 'autoMain')[0].click();
    assert.equal(controller.getProfile().settings.autoMain, false);

    // Switch Locale -> EN
    modal.queryAll(n => n.dataset?.p6SettingLocale === 'en')[0].click();
    assert.equal(controller.getProfile().settings.locale, 'en');
    assert.equal(fakeDoc.documentElement.lang, 'en');

    // Replay Tutorial -> resets tutorialDismissed = false, resets tracker to Group 1, shows feedback
    modal.queryAll(n => n.dataset?.p6Setting === 'replayTutorial')[0].click();
    assert.equal(controller.getProfile().settings.tutorialDismissed, false);
    assert.equal(tracker.status, 'move_dash');
    assert.equal(tracker.visibleStep(false, 'inNode'), 'move_dash');
    assert.ok(shell.queryAll(n => n.dataset?.p6SettingFeedback === 'tutorial-reset')[0]);
    assert.ok(liveLog.length >= 6);

    // Close modal back to Menu
    shell.queryAll(n => n.dataset?.p6Setting === 'back')[0].click();
    assert.equal(shell.dataset.p5Screen, 'menu');

    // Verify postBossTree renders Group 3 banner safely and Skip hides it
    controller.startRun(0, 808);
    controller.confirmNode('d1-0');
    const run = controller.getActiveRun();
    const settled = controller.settleNodeOutcome({
      kind: 'normal-clear',
      outcomeId: 'out-1',
      runId: run.runId,
      nodeId: 'd1-0',
      depth: 1,
      playerAlive: true,
      build: run.build,
    });
    const pending = settled.pendingBossReward.pending;
    controller.claimBossReward(pending.claimId, pending.offers[0]);
    tracker.advance({ screen: 'postBossTree', playing: false });
    ui.show();
    assert.equal(shell.dataset.p5Screen, 'postBossTree');
    const skipTreeBtn = shell.queryAll(n => typeof n.dataset?.p6TutSkip === 'string')[0];
    assert.ok(skipTreeBtn);
    skipTreeBtn.click();
    assert.equal(controller.getProfile().settings.tutorialDismissed, true);
    assert.equal(shell.queryAll(n => typeof n.dataset?.p6TutSkip === 'string').length, 0);

    ui.destroy();
  } finally {
    globalThis.document = prevDoc;
    setLocale('vi');
  }
});

test('U-13b: Pause Overlay renders blur notice, metadata, Pause->Settings->Back stays in Pause, and Abandon invokes onAbandon', () => {
  const { fakeDoc, FakeNode } = createFakeDom();
  const prevDoc = globalThis.document;
  const prevHtmlEl = globalThis.HTMLElement;
  globalThis.document = fakeDoc;
  globalThis.HTMLElement = FakeNode;

  try {
    setLocale('vi');
    const backdrop = new FakeNode('SECTION');
    const mapHost = new FakeNode('DIV');
    let settings = defaultDungeonSettings();
    let closedCount = 0;
    let mapOpened = 0;
    let abandoned = 0;
    let replayed = 0;

    const panel = new DungeonP3Panel(
      backdrop,
      path => path,
      () => { closedCount++; },
      () => {},
      () => {},
      () => {},
      {
        getContext: () => ({
          depth: 4,
          totalDepth: 9,
          bossProfile: 'warden',
          ascension: 1,
          gatePercent: 48,
          pausedByBlur: true,
        }),
        getSettings: () => settings,
        onUpdateSettings: partial => {
          settings = { ...settings, ...partial };
        },
        onReplayTutorial: () => {
          replayed++;
          settings = { ...settings, tutorialDismissed: false };
        },
        onOpenMap: () => { mapOpened++; },
        onAbandon: () => { abandoned++; },
      },
    );

    panel.render('pause', null, undefined, mapHost);
    assert.ok(backdrop.textContent.includes(t('p6PauseBlurNotice')));
    assert.ok(backdrop.textContent.includes(t('p6PauseAbandonHint')));
    assert.ok(backdrop.textContent.includes('Chain Warden'));
    assert.ok(backdrop.textContent.includes('Ascension 1 · 48%'));

    // Open Settings inside Pause
    backdrop.queryAll(n => n.dataset?.p6Pause === 'settings')[0].click();
    assert.ok(backdrop.queryAll(n => n.dataset?.p6Setting === 'reduceCameraShake')[0]);
    backdrop.queryAll(n => n.dataset?.p6Setting === 'reduceCameraShake')[0].click();
    assert.equal(settings.reduceCameraShake, true);
    backdrop.queryAll(n => n.dataset?.p6Setting === 'replayTutorial')[0].click();
    assert.equal(replayed, 1);

    // Click Back in Pause Settings -> returns to Pause, NEVER jumps straight to combat (closedCount === 0)
    backdrop.queryAll(n => n.dataset?.p6Setting === 'back')[0].click();
    assert.equal(closedCount, 0);
    assert.ok(backdrop.queryAll(n => n.dataset?.p6Pause === 'continue')[0]);

    // Map & Abandon & Continue actions
    backdrop.queryAll(n => n.dataset?.p6Pause === 'map')[0].click();
    assert.equal(mapOpened, 1);
    backdrop.queryAll(n => n.dataset?.p6Pause === 'abandon')[0].click();
    assert.equal(abandoned, 1);
    backdrop.queryAll(n => n.dataset?.p6Pause === 'continue')[0].click();
    assert.equal(closedCount, 1);
  } finally {
    globalThis.document = prevDoc;
    globalThis.HTMLElement = prevHtmlEl;
    setLocale('vi');
  }
});

test('U-14 & U-15: window.blur / visibilitychange auto-pause, flushInput, fresh-press resume, and resize flush', async () => {
  const { fakeDoc, FakeNode, FakeEvent } = createFakeDom();
  const prevDoc = globalThis.document;
  const prevWin = globalThis.window;
  globalThis.document = fakeDoc;

  const winListeners = new Map();
  const fakeWin = {
    addEventListener(type, fn) {
      const arr = winListeners.get(type) ?? [];
      arr.push(fn);
      winListeners.set(type, arr);
    },
    dispatchEvent(event) {
      for (const fn of winListeners.get(event.type) ?? []) fn(event);
    },
  };
  globalThis.window = fakeWin;

  try {
    const root = new FakeNode('DIV');
    let cleared = 0;
    const pauseReasons = [];
    const input = new DungeonActionInput({
      root,
      readAim: () => ({
        camera: { rect: { x: 0, y: 0, width: 800, height: 600 }, zoom: 1, screenToWorld: p => p },
        player: { x: 0, y: 0 },
        facing: { x: 1, y: 0 },
        sticky: null,
        aux: [null, null],
      }),
      direct: () => true,
      touchCancel: () => false,
      pause: reason => pauseReasons.push(reason),
      clearBuffer: () => { cleared++; },
    });
    input.setPlaying(true);

    // Hold W and press Space before blur
    fakeWin.dispatchEvent(new FakeEvent('keydown', { code: 'KeyW', repeat: false, isTrusted: true }));
    fakeWin.dispatchEvent(new FakeEvent('keydown', { code: 'Space', repeat: false, isTrusted: true }));
    const frameBefore = input.sample('tok', {
      camera: { rect: { x: 0, y: 0, width: 800, height: 600 }, zoom: 1, screenToWorld: p => p },
      player: { x: 0, y: 0 },
      facing: { x: 1, y: 0 },
      sticky: null,
      aux: [null, null],
    });
    assert.equal(frameBefore.dash, true);
    assert.ok(frameBefore.move.y < 0);

    // Touch inside page (target !== window or hasFocus() === true) must NOT trigger blur pause
    fakeDoc._hasFocus = true;
    fakeWin.dispatchEvent(new FakeEvent('blur', { target: fakeWin }));
    await Promise.resolve();
    assert.equal(pauseReasons.length, 0);

    // Real window.blur -> microtask checks !document.hasFocus() -> auto-pauses with 'blur' and flushes held keys
    fakeDoc._hasFocus = false;
    fakeWin.dispatchEvent(new FakeEvent('blur', { target: fakeWin }));
    await Promise.resolve();
    assert.deepEqual(pauseReasons, ['blur']);
    assert.ok(cleared >= 2);

    // Returning focus does NOT auto-resume, and held key repeat does NOT fire after resume until fresh keydown
    fakeDoc._hasFocus = true;
    input.setPlaying(true);
    fakeWin.dispatchEvent(new FakeEvent('keydown', { code: 'KeyW', repeat: true, isTrusted: true }));
    fakeWin.dispatchEvent(new FakeEvent('keydown', { code: 'Space', repeat: true, isTrusted: true }));
    const frameHeldRepeat = input.sample('tok', {
      camera: { rect: { x: 0, y: 0, width: 800, height: 600 }, zoom: 1, screenToWorld: p => p },
      player: { x: 0, y: 0 },
      facing: { x: 1, y: 0 },
      sticky: null,
      aux: [null, null],
    });
    assert.deepEqual(frameHeldRepeat.move, { x: 0, y: 0 });
    assert.equal(frameHeldRepeat.dash, false);

    // Fresh keydown fires normally
    fakeWin.dispatchEvent(new FakeEvent('keydown', { code: 'Space', repeat: false, isTrusted: true }));
    const frameFresh = input.sample('tok', {
      camera: { rect: { x: 0, y: 0, width: 800, height: 600 }, zoom: 1, screenToWorld: p => p },
      player: { x: 0, y: 0 },
      facing: { x: 1, y: 0 },
      sticky: null,
      aux: [null, null],
    });
    assert.equal(frameFresh.dash, true);

    // visibilitychange hidden -> auto-pause 'blur'
    fakeDoc.hidden = true;
    fakeDoc.dispatchEvent(new FakeEvent('visibilitychange'));
    assert.deepEqual(pauseReasons, ['blur', 'blur']);

    // safeDirectPoint blocks clicks inside overlay bounds (data-input-block)
    const play = { x: 0, y: 0, width: 800, height: 600 };
    const overlay = { x: 100, y: 100, width: 400, height: 300 };
    assert.equal(safeDirectPoint({ x: 200, y: 200 }, play, play, [overlay]), false);
    assert.equal(safeDirectPoint({ x: 50, y: 50 }, play, play, [overlay]), true);

    input.destroy();
  } finally {
    globalThis.document = prevDoc;
    globalThis.window = prevWin;
  }
});

test('U-16: all 32 K-U §3.4 i18n keys exist in vi & en and legacy Arena saves remain untouched', () => {
  const { vi, en } = loadDictionaries();
  const required32 = [
    'p6SettingsTitle',
    'p6SettingsSubtitle',
    'p6SettingLocale',
    'p6SettingAutoMain',
    'p6SettingMasterVol',
    'p6SettingMusicVol',
    'p6SettingSfxVol',
    'p6SettingMuted',
    'p6SettingReduceShake',
    'p6SettingReplayTutorial',
    'p6SettingTutorialResetDone',
    'p6SettingBack',
    'p6On',
    'p6Off',
    'p6PauseTitle',
    'p6PauseBlurNotice',
    'p6PauseContinue',
    'p6PauseSettings',
    'p6PauseBuild',
    'p6PauseMap',
    'p6PauseAbandon',
    'p6PauseAbandonHint',
    'p6TutStepLabel',
    'p6TutSkip',
    'p6TutGroup1Title',
    'p6TutGroup1Touch',
    'p6TutGroup1Desktop',
    'p6TutGroup2Title',
    'p6TutGroup2Touch',
    'p6TutGroup2Desktop',
    'p6TutGroup3Title',
    'p6TutGroup3Body',
  ];
  assert.equal(required32.length, 32);
  for (const key of required32) {
    assert.ok(Object.hasOwn(vi, key) && vi[key].trim().length > 0, `Missing vi.${key}`);
    assert.ok(Object.hasOwn(en, key) && en[key].trim().length > 0, `Missing en.${key}`);
  }

  // Legacy Arena saves are never read or written by ExpeditionController / Tutorial / Settings
  const legacySave = '{"version":3,"settings":{"locale":"vi"}}';
  const legacyPending = '{"run":"arena-pending"}';
  const storage = createMemoryStorage({
    'cursebreak.save.v1': legacySave,
    'cursebreak.pending.v2': legacyPending,
  });
  const ctrl = new ExpeditionController(storage);
  ctrl.updateSettings({
    locale: 'en',
    autoMain: false,
    masterVolume: 0.5,
    reduceCameraShake: true,
    tutorialDismissed: true,
  });
  ctrl.updateSettings({ tutorialDismissed: false });

  const touchedLegacy = storage
    .getAccesses()
    .filter(a => a.key === 'cursebreak.save.v1' || a.key === 'cursebreak.pending.v2');
  assert.deepEqual(touchedLegacy, []);
  assert.equal(storage.rawSnapshot('cursebreak.save.v1'), legacySave);
  assert.equal(storage.rawSnapshot('cursebreak.pending.v2'), legacyPending);
});
