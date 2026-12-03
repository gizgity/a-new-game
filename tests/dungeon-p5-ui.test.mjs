import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DUNGEON_PROFILE_CORRUPT_KEY,
  DUNGEON_PROFILE_KEY,
} from '../.test-build/p5-ui/game/dungeon/expeditionProfile.js';
import { ExpeditionController } from '../.test-build/p5-ui/game/dungeon/expeditionRun.js';
import { setLocale } from '../.test-build/p5-ui/i18n.js';
import { DungeonExpeditionUi } from '../.test-build/p5-ui/ui/DungeonExpeditionUi.js';

function createFakeDom() {
  class FakeEvent {
    constructor(type) {
      this.type = type;
      this.stopped = false;
      this.defaultPrevented = false;
    }
    stopPropagation() {
      this.stopped = true;
    }
    preventDefault() {
      this.defaultPrevented = true;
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
      this.hidden = false;
      this.disabled = false;
      this._text = '';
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
    queryAll(predicate, out = []) {
      for (const c of this.children) {
        if (predicate(c)) out.push(c);
        c.queryAll(predicate, out);
      }
      return out;
    }
    querySelectorAll(selector) {
      if (selector === '[data-node]') {
        return this.queryAll(n => typeof n.dataset.node === 'string');
      }
      return [];
    }
    getBoundingClientRect() {
      return { left: 0, top: 0, width: 0, height: 0 };
    }
  }

  const fakeDoc = {
    documentElement: { lang: 'vi' },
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
  };
  return { fakeDoc, FakeNode, FakeEvent };
}

function createMemoryStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  let failNextSetItem = null;
  return {
    getItem: key => (store.has(key) ? store.get(key) : null),
    setItem: (key, val) => {
      if (failNextSetItem) {
        const err = failNextSetItem;
        failNextSetItem = null;
        throw err;
      }
      store.set(key, String(val));
    },
    removeItem: key => {
      store.delete(key);
    },
    failNextSetItem: err => {
      failNextSetItem = err;
    },
    rawSnapshot: key => (store.get(key) ?? null),
  };
}

function findByAction(root, action) {
  return root.queryAll(n => n.dataset?.p5Action === action)[0] ?? null;
}

test('DR-P5 UI: renders menu, unlock, tree, preview, postBossTree abandon, summary and blocks click-through', () => {
  const { fakeDoc, FakeNode, FakeEvent } = createFakeDom();
  const prevDoc = globalThis.document;
  globalThis.document = fakeDoc;

  try {
    const storage = createMemoryStorage();
    const controller = new ExpeditionController(storage);
    const container = new FakeNode('DIV');
    let parentClicked = false;
    container.addEventListener('pointerdown', () => {
      parentClicked = true;
    });

    const enteredNodes = [];
    let buildEditorOpened = 0;
    const ui = new DungeonExpeditionUi({
      container,
      controller,
      onEnterNode: entry => enteredNodes.push(entry),
      onOpenBuildEditor: () => {
        buildEditorOpened++;
      },
    });

    const shell = container.children[0];
    assert.equal(shell.dataset.p5Screen, 'menu');

    // Click-through prevention
    const ptrEvent = new FakeEvent('pointerdown');
    shell.dispatchEvent(ptrEvent);
    assert.equal(ptrEvent.stopped, true);
    assert.equal(parentClicked, false);

    // Language toggle VI -> EN -> VI
    findByAction(shell, 'toggle-locale').click();
    assert.equal(controller.getProfile().settings.locale, 'en');
    assert.ok(shell.textContent.includes('DUNGEON EXPEDITION'));
    findByAction(shell, 'toggle-locale').click();
    assert.equal(controller.getProfile().settings.locale, 'vi');

    // Open Unlock catalog
    findByAction(shell, 'open-unlocks').click();
    assert.equal(shell.dataset.p5Screen, 'unlock');
    assert.equal(shell.queryAll(n => typeof n.dataset?.unlockId === 'string').length, 17);
    findByAction(shell, 'back-menu').click();
    assert.equal(shell.dataset.p5Screen, 'menu');

    // Start run -> prep tree
    findByAction(shell, 'start-run').click();
    assert.equal(shell.dataset.p5Screen, 'prep');
    assert.equal(findByAction(shell, 'abandon-run'), null); // abandon only in postBossTree
    findByAction(shell, 'edit-build').click();
    assert.equal(buildEditorOpened, 1);

    // Click first selectable node -> confirmNode preview
    const nodeBtn = shell.queryAll(n => n.dataset?.node === 'd1-0')[0];
    nodeBtn.click();
    assert.equal(shell.dataset.p5Screen, 'confirmNode');
    assert.ok(findByAction(shell, 'cancel-preview'));
    assert.ok(findByAction(shell, 'confirm-node'));

    // Confirm node -> enters combat and hides UI
    findByAction(shell, 'confirm-node').click();
    assert.equal(enteredNodes.length, 1);
    assert.equal(enteredNodes[0].nodeId, 'd1-0');
    assert.equal(ui.isVisible(), false);

    // Settle depth 1 boss clear & claim reward -> postBossTree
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
    assert.ok(settled.ok);
    const pending = settled.pendingBossReward.pending;
    const claimed = controller.claimBossReward(pending.claimId, pending.offers[0]);
    assert.ok(claimed.ok);

    ui.show();
    assert.equal(shell.dataset.p5Screen, 'postBossTree');
    const abandonBtn = findByAction(shell, 'abandon-run');
    assert.ok(abandonBtn);
    abandonBtn.click();
    assert.equal(shell.dataset.p5Screen, 'abandoned');
    assert.ok(shell.textContent.includes('+3'));

    findByAction(shell, 'leave-menu').click();
    assert.equal(shell.dataset.p5Screen, 'menu');
    assert.equal(controller.getProfile().metaPoints, 3);
    ui.destroy();
  } finally {
    globalThis.document = prevDoc;
    setLocale('vi');
  }
});

test('DR-P5 UI: renders storage-write-failed retry dialog and corrupt reset dialog cleanly', () => {
  const { fakeDoc, FakeNode } = createFakeDom();
  const prevDoc = globalThis.document;
  globalThis.document = fakeDoc;

  try {
    // 1. Corrupt profile recovery
    const corruptStorage = createMemoryStorage({
      [DUNGEON_PROFILE_KEY]: '{broken-json',
    });
    const corruptCtrl = new ExpeditionController(corruptStorage);
    const cContainer = new FakeNode('DIV');
    const cUi = new DungeonExpeditionUi({ container: cContainer, controller: corruptCtrl });
    const cShell = cContainer.children[0];
    assert.equal(cShell.dataset.p5Screen, 'corrupt');
    const alertBox = cShell.queryAll(n => n.getAttribute('role') === 'alertdialog')[0];
    assert.ok(alertBox);
    assert.equal(corruptStorage.rawSnapshot(DUNGEON_PROFILE_CORRUPT_KEY), '{broken-json');

    findByAction(cShell, 'reset-corrupt').click();
    assert.equal(cShell.dataset.p5Screen, 'menu');
    cUi.destroy();

    // 2. Storage write failed retry (startRun + locale toggle)
    const retryStorage = createMemoryStorage();
    const retryCtrl = new ExpeditionController(retryStorage);
    const rContainer = new FakeNode('DIV');
    const localeChanges = [];
    let resumedBossReward = 0;
    const rUi = new DungeonExpeditionUi({
      container: rContainer,
      controller: retryCtrl,
      onLocaleChange: loc => localeChanges.push(loc),
      onResumePendingBossReward: () => {
        resumedBossReward++;
      },
    });
    const rShell = rContainer.children[0];

    retryStorage.failNextSetItem(new Error('QuotaExceededError'));
    findByAction(rShell, 'toggle-locale').click();
    assert.equal(rShell.dataset.p5StorageError, 'true');
    assert.equal(fakeDoc.documentElement.lang, 'vi');
    findByAction(rShell, 'retry-storage').click();
    assert.equal(rShell.dataset.p5StorageError, undefined);
    assert.equal(fakeDoc.documentElement.lang, 'en');
    assert.deepEqual(localeChanges, ['en']);

    retryStorage.failNextSetItem(new Error('QuotaExceededError'));
    findByAction(rShell, 'start-run').click();
    assert.equal(rShell.dataset.p5StorageError, 'true');
    assert.ok(findByAction(rShell, 'retry-storage'));

    findByAction(rShell, 'retry-storage').click();
    assert.equal(rShell.dataset.p5StorageError, undefined);
    assert.equal(rShell.dataset.p5Screen, 'prep');

    // 3. Storage write failed on settleNodeOutcome -> retry-storage invokes onResumePendingBossReward
    const nodeBtn = rShell.queryAll(n => n.dataset?.node === 'd1-0')[0];
    nodeBtn.click();
    findByAction(rShell, 'confirm-node').click();
    assert.equal(rUi.isVisible(), false);
    const active = retryCtrl.getActiveRun();
    retryStorage.failNextSetItem(new Error('QuotaExceededError'));
    const failedSettle = retryCtrl.settleNodeOutcome({
      kind: 'normal-clear',
      outcomeId: 'out-retry-1',
      runId: active.runId,
      nodeId: 'd1-0',
      depth: 1,
      playerAlive: true,
      build: active.build,
    });
    assert.equal(failedSettle.ok, false);
    assert.equal(failedSettle.reason, 'storage-write-failed');
    rUi.show();
    assert.equal(rShell.dataset.p5StorageError, 'true');
    findByAction(rShell, 'retry-storage').click();
    assert.equal(rShell.dataset.p5StorageError, undefined);
    assert.equal(retryCtrl.getScreenState(), 'postBossPending');
    assert.equal(resumedBossReward, 1);
    assert.equal(rUi.isVisible(), false);
    rUi.destroy();
  } finally {
    globalThis.document = prevDoc;
    setLocale('vi');
  }
});
