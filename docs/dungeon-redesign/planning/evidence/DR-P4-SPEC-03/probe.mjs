import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

// Read the checked-out TS sources for this geometry probe. No game build is emitted.
const root = new URL('../../../../../src/', import.meta.url).href;
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('.') && specifier.endsWith('.js') && context.parentURL?.startsWith(root)) {
      const source = new URL(specifier.replace(/\.js$/, '.ts'), context.parentURL);
      if (existsSync(source)) return { url: source.href, shortCircuit: true };
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (!url.startsWith(root) || !url.endsWith('.ts')) return next(url, context);
    const source = ts.transpileModule(readFileSync(fileURLToPath(url), 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, verbatimModuleSyntax: true },
    }).outputText;
    return { format: 'module', source, shortCircuit: true };
  },
});
const source = path => import(root + path + '.ts');
const [{ D, EPS, distance, makeLayout }, { WorldQueries }, { generateWorld }, { DUNGEON_WARDEN: WARDEN },
  { aimAt, registerWardenPads, wardenPose, wardenRoute }, { along, impactContains, rayCircleFraction, volleyDirection },
  { digest }, { resolveDungeonNodeStats, scaleDungeonEnemy }, { PLAYER_SPEED, PLAYER_RADIUS, FIXED_STEP }, { packCount }] = await Promise.all([
  source('game/dungeon/geometry'), source('game/dungeon/queries'), source('game/dungeon/world'),
  source('game/config/dungeonEncounters'), source('game/dungeon/wardenGeometry'), source('game/dungeon/hitGeometry'),
  source('game/dungeon/random'), source('game/dungeon/skillStats'), source('game/movement'), source('game/dungeon/roster'),
]);
const headings = Array.from({ length: 8 }, (_, index) => volleyDirection(index * Math.PI / 4, 0, 1, 0));
const side = direction => ({ x: -direction.y, y: direction.x });
const reverse = direction => ({ x: -direction.x, y: -direction.y });
const clear = result => result.ok && !result.hit;
const clip = (query, start, axis, length, radius) => {
  const result = query.firstWallHit(start, along(start, axis, length), radius, 'boss');
  return result.ok ? length * (result.hit?.fraction ?? 1) : 0;
};
const margin = D / 4;
const arena = [
  ['center', 6, 0], ['gate', 0.54, -2.43], ['upperBay', 9, -14.43],
  ['lowerBay', 8, 13.43], ['eastBay', 23.43, 2.9],
  ['northwestCorner', 1.54, -10.43], ['northeastCorner', 21.43, 10.43],
];
const attacks = [
  ['archer-fan', 48], ['archer-lanes', 60], ['archer-burst', 54],
  ['binder-seals', 51], ['binder-ring', 66], ['binder-cross', 60],
  ['regent-lane', 54], ['regent-fan', 48], ['regent-seals', 60], ['regent-slam', 66],
];
const baseline = { area: 1, extra: 0, flight: 1 };
const capped = { area: 1.15, extra: 1, flight: 1.3 };

function attackParts(query, key, boss, player, mod) {
  const f = aimAt(boss, player), n = side(f);
  const line = (o, axis, lengthD, widthD) => {
    const length = clip(query, o, axis, lengthD * D, 0);
    if (!query.canOccupy(o, 0, 'boss') || length <= EPS) return null;
    return { kind: 'lane', o, axis, length, width: widthD * D };
  };
  const disk = (o, radiusD) => query.canOccupy(o, 0, 'boss') && query.lineOfSight(boss, o, 'boss')
    ? { kind: 'radial', o, inner: 0, outer: radiusD * D * mod.area } : null;
  switch (key) {
    case 'archer-lanes': return [-2, 0, 2].map(offset => line(along(boss, n, offset * D), f, 7, 0.6));
    case 'regent-lane': return [line(boss, f, 7, 0.8)];
    case 'binder-cross': return [f, reverse(f), n, reverse(n)].map(axis => line(player, axis, 3.5, 0.8));
    case 'binder-seals': return [0, 2.5, -2.5].map(offset => disk(along(player, n, offset * D), 1.7));
    case 'regent-seals': return [0, 2.5].map(offset => disk(along(player, n, offset * D), 2));
    case 'regent-slam': return [disk(player, 3)];
    case 'binder-ring': return [{ kind: 'radial', o: boss, inner: 3 * D, outer: 5 * D * mod.area }];
    default: {
      const burst = key === 'archer-burst';
      const count = (burst ? 3 : 5) + mod.extra;
      const angle = (burst ? 12 : 28) * Math.PI / 180;
      return Array.from({ length: count }, (_, index) => {
        const axis = volleyDirection(Math.atan2(f.y, f.x), angle, count, index);
        const radius = D / 8, length = clip(query, boss, axis, 7 * D, radius);
        return { kind: 'ray', o: boss, axis, length, radius, speed: 7 * D * mod.flight };
      });
    }
  }
}

function separation(part, point) {
  if (part.kind === 'radial') {
    const radius = distance(part.o, point);
    return Math.max(part.inner - radius, radius - part.outer, 0);
  }
  const x = point.x - part.o.x, y = point.y - part.o.y;
  const u = x * part.axis.x + y * part.axis.y;
  const v = Math.abs(y * part.axis.x - x * part.axis.y);
  const past = Math.max(-u, u - part.length, 0);
  if (part.kind === 'lane') return Math.hypot(past, Math.max(0, v - part.width / 2));
  return Math.hypot(past, v) - part.radius - PLAYER_RADIUS;
}

function threatens(query, part, player) {
  if (part.kind !== 'ray') return separation(part, player) <= EPS && query.lineOfSight(part.o, player, 'boss');
  if (part.length <= EPS) return false;
  const end = along(part.o, part.axis, part.length);
  const fraction = rayCircleFraction(part.o, end, player, part.radius + PLAYER_RADIUS);
  return fraction !== null && (fraction < 1 - 1e-10 || part.length >= 7 * D) &&
    query.lineOfSight(along(part.o, part.axis, fraction * part.length), player, 'boss');
}

function pose(query, key, windup, origin, player, mod, walkScale = 1) {
  const range = distance(origin, player) / D;
  const [min, max] = key === 'binder-ring' ? [3.5, 4.5] : [2, 6];
  if (range < min - 1e-9 || range > max + 1e-9 || !query.canOccupy(origin, D, 'boss') ||
      !query.lineOfSight(origin, player, 'boss')) return null;
  const parts = attackParts(query, key, origin, player, mod);
  if (parts.some(part => !part) || !parts.some(part => threatens(query, part, player))) return null;
  const stride = PLAYER_SPEED * walkScale * FIXED_STEP;
  for (let steps = 1; steps <= windup - 13 && steps * stride <= 7 * D; steps++) {
    const length = steps * stride;
    for (const direction of headings) {
      const end = along(player, direction, length);
      if (rayCircleFraction(player, end, origin, PLAYER_RADIUS + D + EPS) !== null ||
          !clear(query.sweepDisc(player, end, PLAYER_RADIUS, 'boss'))) continue;
      const clearance = Math.min(...parts.map(part => separation(part, end)));
      if (clearance + 1e-9 < margin) continue;
      return { origin, end, length, clearance, steps, parts };
    }
  }
  return null;
}

function findPose(query, key, windup, start, player, mod, walkScale = 1) {
  const [min, max] = key === 'binder-ring' ? [3.5, 4.5] : [2, 6];
  const ring = Array.from({ length: 2 * (max - min) + 1 }, (_, index) => min + index / 2);
  const origins = ring.flatMap(radius => headings.map(axis => along(player, axis, radius * D)));
  origins.sort((a, b) => {
    const gap = distance(start, a) - distance(start, b);
    return Math.abs(gap) <= 1e-9 ? 0 : gap;
  });
  for (const origin of [start, ...origins]) {
    const witness = pose(query, key, windup, origin, player, mod, walkScale);
    if (witness && (clear(query.sweepDisc(start, origin, D, 'boss')) || query.path(start, origin, D, 'boss').ok)) return witness;
  }
  return null;
}

const round = value => Number(value.toFixed(3));
const point = ({ x, y }) => [round(x), round(y)];
const brief = result => ({ origin: point(result.origin), end: point(result.end),
  walkD: round(result.length / D), clearanceD: round(result.clearance / D), steps: result.steps,
  parts: result.parts.map(part => ({ kind: part.kind, origin: point(part.o), ...(part.axis && { axis: point(part.axis) }),
    ...(part.length !== undefined && { clippedLengthD: round(part.length / D) }),
    ...(part.outer !== undefined && { innerD: part.inner / D, outerD: part.outer / D }),
  })),
});

const rooms = [], witness = {};
let gateClip;
const identity = seed => ({ mapSeed: seed, worldSpecVersion: 1, generatorVersion: 3,
  nodeId: 'dr-world-' + seed + '-g3', depth: 1, ascension: 0, modifierSnapshotId: 'geometry-isolation-c00' });
const datumKey = seed => {
  const layout = makeLayout(seed, Math.round(packCount(identity(seed)) * 85 / 100));
  return layout.transform + '/' + layout.variant;
};
const seeds = [17, 808, 13, 9, 24, 6, 1, 4];
const covered = new Set(seeds.map(datumKey));
for (let seed = 1; covered.size < 24 && seed <= 2048; seed++) {
  const key = datumKey(seed);
  if (covered.has(key)) continue;
  seeds.push(seed);
  covered.add(key);
}
assert.equal(covered.size, 24);
for (const seed of seeds) {
  const world = await generateWorld(identity(seed), []);
  assert.ok(world.ok, 'Missing real K-W room at seed ' + seed);
  const { grid, layout } = world.definition, query = new WorldQueries(grid, layout);
  query.setGate('engaged');
  const pads = registerWardenPads(layout, query);
  assert.equal(pads?.length, 40);
  const data = { seed, transform: layout.transform, artVariant: layout.variant,
    worldDigest: world.digest, datum: [point(layout.gate), point(layout.bossEntry), point(layout.boss)],
    maskVersion: query.maskVersion, padCount: pads.length, byPosition: {} };
  const f = aimAt(layout.gate, layout.boss), n = aimAt(...layout.gateEnds);
  const centralPlayer = along(layout.gate, f, 6 * D);
  const roomMask = Array.from({ length: 64 }, (_, row) =>
    Array.from({ length: 52 }, (_, column) => {
      const sample = along(along(layout.gate, f, (-0.75 + column / 2) * D), n, (-15.75 + row / 2) * D);
      return query.canOccupy(sample, 0, 'boss') ? '1' : '0';
    }).join(''));
  data.canonicalBossMaskDigest = await digest(roomMask);
  assert.ok(query.path(layout.bossEntry, centralPlayer, PLAYER_RADIUS, 'boss').ok);
  if (seed === 808) {
    const origin = along(layout.gate, f, 3 * D), axis = reverse(f);
    const lane = { kind: 'beam', direction: axis, length: 7 * D, width: 0.8 * D };
    const clipped = clip(query, origin, axis, lane.length, 0);
    const contains = impactContains(lane, origin, 'boss', query, clipped);
    const before = along(origin, axis, 1.5 * D), after = along(origin, axis, 3.25 * D);
    assert.equal(round(clipped / D), 3);
    assert.ok(contains(-1, before));
    assert.ok(!contains(-1, after));
    gateClip = { seed, origin: point(origin), gate: point(layout.gate), requestedD: 7, clippedD: round(clipped / D),
      before: point(before), after: point(after), hitsBefore: true, hitsAfter: false };
  }
  for (const [position, u, v] of arena) {
    const player = along(along(layout.gate, f, u * D), n, v * D);
    assert.ok(query.canOccupy(player, PLAYER_RADIUS, 'boss'), position + ' outside engaged mask');
    if (position === 'upperBay' || position === 'lowerBay') {
      assert.ok(query.path(layout.bossEntry, player, PLAYER_RADIUS, 'boss').ok);
    }
    const results = {};
    let pair;
    for (const [caseId, mod, walkScale] of [['base', baseline, 1], ['caps', capped, 1], ['capsB06', capped, 1.2]]) {
      const pass = [], wait = [];
      for (const pattern of WARDEN.patterns) {
        const current = wardenPose(pattern, layout.boss, player, mod.area, mod.flight, query);
        const route = current ? [] : wardenRoute(pattern, layout.boss, player, mod.area, mod.flight, query);
        const result = current ?? wardenPose(pattern, route.at(-1) ?? layout.boss, player, mod.area, mod.flight, query);
        (result ? pass : wait).push('warden-' + pattern.key);
      }
      for (const [key, windup] of attacks) {
        const result = findPose(query, key, windup, layout.boss, player, mod, walkScale);
        (result ? pass : wait).push(key);
        if (seed === 808 && position === 'center' && result) witness[caseId + '/' + key] = brief(result);
        if (key === 'regent-lane' && result) {
          const fan = findPose(query, 'regent-fan', 48, result.origin, result.end, mod, walkScale);
          pair = fan ? { first: brief(result), second: brief(fan), secondPlayer: point(result.end) } : null;
        }
      }
      results[caseId] = { pass: pass.length, wait, pair: !!pair };
      if (wait.length) {
        const returnToCenter = query.path(player, centralPlayer, PLAYER_RADIUS, 'boss');
        assert.ok(returnToCenter.ok);
        results[caseId].returnToCenter = true;
      }
      if (seed === 808 && position === 'center' && pair) witness[caseId + '/regent-combo'] = pair;
    }
    data.byPosition[position] = results;
  }
  rooms.push(data);
}
assert.equal(new Set(rooms.map(room => room.transform + '/' + room.artVariant)).size, 24);
assert.equal(new Set(rooms.map(room => room.canonicalBossMaskDigest)).size, 1);
for (const room of rooms) {
  for (const position of ['center', 'upperBay', 'lowerBay']) {
    assert.ok(Object.values(room.byPosition[position]).every(result => result.pass === 13 && result.pair));
  }
}
const count = caseId => rooms.flatMap(room => Object.values(room.byPosition)).reduce((acc, positions) => {
  const { pass, wait, pair } = positions[caseId];
  acc.pass += pass;
  acc.wait += wait.length;
  acc.combo += Number(pair);
  return acc;
}, { pass: 0, wait: 0, combo: 0 });
const modifiers = [
  ...[6,6,9,9,12,12,12,12,12].map((value, index) => ['D01', index + 1, value]),
  ...[5,6,7,8,9].map(depth => ['D02', depth, 8]),
  ['D03', 7, 10], ['D03', 8, 10], ['D04', 3, 1], ['D04', 4, 1],
  ['D05', 5, 8], ['D05', 6, 8], ['D12', 7, 10], ['D12', 8, 10], ['D12', 9, 10],
].map(([id, depth, numerator]) => ({ id, depth, numerator, denominator: 1 }));
const stats = resolveDungeonNodeStats(modifiers);
const final = scaleDungeonEnemy({ hp: 14000, damage: 32, kind: 'final' }, 9, 4, stats);
assert.equal(final.hp, 39200);
assert.equal(round(final.damage), 62.72);
// A deliberately tight synthetic room isolates a D05 rejection even after all poses are considered:
// Regent's slam is always centered on the Player snapshot, regardless of the firing position.
const closedRoom = Array.from({ length: 13 }, (_, y) =>
  Array.from({ length: 24 }, (_, x) => x >= 4 && x < 19 && y >= 4 && y < 9 ? '4' : '0').join(''));
const tightBoss = { x: 3.4 * D, y: 3.25 * D }, tightPlayer = { x: 5.4 * D, y: 3.25 * D };
const tight = new WorldQueries({ width: 24, height: 13, rows: closedRoom.map(row => row.replaceAll('4', '1')), zoneRows: closedRoom },
  { boss: tightBoss, gate: { x: 2 * D, y: 3.25 * D }, gateEnds: [{ x: 2 * D, y: 2 * D }, { x: 2 * D, y: 4.5 * D }] });
tight.setGate('engaged');
assert.ok(tight.canOccupy(tightPlayer, PLAYER_RADIUS, 'boss'));
const tightBase = pose(tight, 'regent-slam', 66, tightBoss, tightPlayer, baseline);
assert.ok(tightBase);
assert.equal(findPose(tight, 'regent-slam', 66, tightBoss, tightPlayer, capped), null);
const furthestTightPointD = Math.hypot(3.6, 0.75);
assert.ok(furthestTightPointD < 3 * capped.area + 0.25);
const d05Rejection = { synthetic: true, player: point(tightPlayer), baseWitness: brief(tightBase),
  cap: 'NO_WITNESS', furthestTightPointD: round(furthestTightPointD), requiredClearanceD: 3.7 };
console.log(JSON.stringify({ generatorVersion: 3, probes: arena, baseTotals: count('base'), capTotals: count('caps'),
  capB06Totals: count('capsB06'), final, cumulativeScalarInput: modifiers, rooms, witness, gateClip, d05Rejection,
  datumDigest: await digest(rooms.map(room => [room.seed, room.transform, room.worldDigest])) }, null, 2));
