import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { EXPEDITION_MODIFIER_IDS, UNLOCK_ITEM_IDS } from '../.test-build/p5-ui/game/config/dungeonExpedition.js';
import { getLocale, setLocale, t, tf } from '../.test-build/p5-ui/i18n.js';

function loadDictionaries() {
  const compiled = readFileSync('.test-build/p5-ui/i18n.js', 'utf8');
  const script = compiled.replace(/^export\s+/gm, '') + '\n;({ vi, en });';
  return vm.runInNewContext(script);
}

function extractPlaceholders(text) {
  return [...text.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort();
}

test('DR-P5 i18n: vi and en dictionaries have 100% matching non-empty keys and placeholders', () => {
  const { vi, en } = loadDictionaries();
  const viKeys = Object.keys(vi).sort();
  const enKeys = Object.keys(en).sort();

  assert.deepEqual(viKeys, enKeys, 'vi and en keys must match exactly');
  assert.ok(viKeys.length > 0);

  for (const key of viKeys) {
    assert.equal(typeof vi[key], 'string', `vi.${key} must be string`);
    assert.equal(typeof en[key], 'string', `en.${key} must be string`);
    assert.ok(vi[key].trim().length > 0, `vi.${key} must not be empty`);
    assert.ok(en[key].trim().length > 0, `en.${key} must not be empty`);

    assert.deepEqual(
      extractPlaceholders(vi[key]),
      extractPlaceholders(en[key]),
      `Placeholders mismatch for key "${key}"`,
    );
  }
});

test('DR-P5 i18n: covers all 22 modifiers, 4 bosses, 9 unlocks, summary, storage & corrupt dialogs', () => {
  const { vi, en } = loadDictionaries();

  for (const id of EXPEDITION_MODIFIER_IDS) {
    for (const suffix of ['Name', 'Desc']) {
      const key = `p5Mod${id}${suffix}`;
      assert.ok(Object.hasOwn(vi, key), `Missing vi.${key}`);
      assert.ok(Object.hasOwn(en, key), `Missing en.${key}`);
    }
  }
  assert.equal(EXPEDITION_MODIFIER_IDS.length, 22);

  for (const boss of ['Warden', 'Archer', 'Binder', 'Regent']) {
    const key = `p5Boss${boss}`;
    assert.ok(Object.hasOwn(vi, key), `Missing vi.${key}`);
    assert.ok(Object.hasOwn(en, key), `Missing en.${key}`);
  }

  for (const id of UNLOCK_ITEM_IDS) {
    for (const suffix of ['Name', 'Desc']) {
      const key = `p5Unlock${id}${suffix}`;
      assert.ok(Object.hasOwn(vi, key), `Missing vi.${key}`);
      assert.ok(Object.hasOwn(en, key), `Missing en.${key}`);
    }
  }
  assert.equal(UNLOCK_ITEM_IDS.length, 13);

  const requiredKeys = [
    'p5MenuTitle',
    'p5ContinueTitle',
    'p5StartBtn',
    'p5UnlockBtn',
    'p5AscTitle',
    'p5TreeTitle',
    'p5PreviewTitle',
    'p5CapWarnBanner',
    'p5EnterNode',
    'p5CancelPreview',
    'p5Abandon',
    'p5VictoryTitle',
    'p5DefeatTitle',
    'p5AbandonedTitle',
    'p5ErrStorageTitle',
    'p5ErrStorageRetry',
    'p5ErrCorruptTitle',
    'p5ErrCorruptReset',
  ];
  for (const key of requiredKeys) {
    assert.ok(Object.hasOwn(vi, key) && vi[key].trim().length > 0, `Missing vi.${key}`);
    assert.ok(Object.hasOwn(en, key) && en[key].trim().length > 0, `Missing en.${key}`);
  }
});

test('DR-P5 i18n: tf() formats parameterized keys cleanly in both vi and en', () => {
  const prev = getLocale();
  try {
    setLocale('vi');
    assert.equal(t('p5BossRegent'), 'Abyss Regent');
    assert.equal(tf('p5TreeTitle', { depth: 5, total: 9 }), 'CÂY HÀNH TRÌNH · NẤC 5/9');
    assert.equal(tf('p5ModB01Desc', { val: '12' }), '+12% sát thương kỹ năng & trụ');
    assert.equal(tf('p5UnlockBuyCost', { cost: 45 }), 'Mở khóa · 45');

    setLocale('en');
    assert.equal(tf('p5TreeTitle', { depth: 5, total: 9 }), 'EXPEDITION TREE · DEPTH 5/9');
    assert.equal(tf('p5ModB01Desc', { val: '12' }), '+12% skill & turret damage');
    assert.equal(tf('p5UnlockBuyCost', { cost: 45 }), 'Unlock · 45');
  } finally {
    setLocale(prev);
  }
});
