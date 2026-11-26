import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Read the checked-out K-W/K-A modules, without building the game.
const source = new URL('../../../../../src/game/', import.meta.url).href;
registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.startsWith(source) && specifier.startsWith('.') && specifier.endsWith('.js')) {
      return next(specifier.slice(0, -3) + '.ts', context);
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (!url.startsWith(source) || !url.endsWith('.ts')) return next(url, context);
    const compilerOptions = { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 };
    const contents = readFileSync(new URL(url), 'utf8');
    return { format: 'module', source: ts.transpileModule(contents, { compilerOptions }).outputText, shortCircuit: true };
  },
});

const { generateWorld } = await import(source + 'dungeon/world.ts');
const { D, EPS, distance } = await import(source + 'dungeon/geometry.ts');
const { WorldQueries } = await import(source + 'dungeon/queries.ts');
const { along, impactContains, rayCircleFraction, unitVector } = await import(source + 'dungeon/hitGeometry.ts');
const { DUNGEON_REWARDS } = await import(source + 'config/dungeonResolution.ts');
const { rollDungeonStarter } = await import(source + 'dungeon/rewards.ts');
const { PLAYER_RADIUS, PLAYER_SPEED } = await import(source + 'movement.ts');
const zone = 'boss';
const bossRadius = 32;
const hookRadius = .4 * D;
const margin = .25 * D;
const headings = Array.from({ length: 8 }, (_, i) => ({ x: Math.cos(i * Math.PI / 4), y: Math.sin(i * Math.PI / 4) }));
const points = {
  front: [6, 0], gate: [.54, -2.43], upperWall: [9, -14.43], lowerWall: [8, 13.43],
  endPocket: [23.43, 2.9], nearCorner: [1.54, -10.43], farCorner: [21.43, 10.43],
};
const attacks = [
  { name: 'sweep', windup: 42, max: area => 4 * area },
  { name: 'slam', windup: 54, max: () => 3.5 },
  { name: 'hook', windup: 51, max: () => 7 },
];

function segmentDistance(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)));
  return distance(p, { x: a.x + dx * t, y: a.y + dy * t });
}

function roomFrame(layout) {
  const forward = unitVector({ x: layout.boss.x - layout.gate.x, y: layout.boss.y - layout.gate.y });
  const [first, second] = layout.gateEnds;
  const side = unitVector({ x: second.x - first.x, y: second.y - first.y });
  return (u, v) => along(along(layout.gate, forward, u * D), side, v * D);
}

function attackShape(attack, boss, player, area, queries) {
  const aim = unitVector({ x: player.x - boss.x, y: player.y - boss.y });
  if (attack.name === 'hook') {
    const wall = queries.firstWallHit(boss, along(boss, aim, 7 * D), hookRadius, zone);
    assert.ok(wall.ok);
    const length = (wall.hit?.fraction ?? 1) * 7 * D;
    return { length, danger: p => segmentDistance(p, boss, along(boss, aim, length)) - (hookRadius + PLAYER_RADIUS) };
  }
  if (attack.name === 'slam') {
    const radius = 2.5 * area * D;
    return { danger: p => distance(p, player) - radius };
  }
  const radius = 4 * area * D, halfAngle = 75 * Math.PI / 180;
  const angle = Math.atan2(aim.y, aim.x);
  const tips = [-1, 1].map(sign => along(boss, { x: Math.cos(angle + sign * halfAngle), y: Math.sin(angle + sign * halfAngle) }, radius));
  return { danger(p) {
    const d = distance(p, boss);
    const dot = (p.x - boss.x) * aim.x + (p.y - boss.y) * aim.y;
    if (dot >= d * Math.cos(halfAngle)) return d - radius;
    return Math.min(...tips.map(tip => segmentDistance(p, boss, tip)));
  } };
}

function routeWitness(attack, boss, player, area, queries) {
  const shape = attackShape(attack, boss, player, area, queries);
  if (shape.length !== undefined && shape.length + hookRadius + PLAYER_RADIUS <= distance(boss, player) + EPS) return null;
  const available = (attack.windup - 13) * PLAYER_SPEED / 60;
  for (let length = .5 * D; length <= available; length += .5 * D) {
    for (const [heading, vector] of headings.entries()) {
      const end = along(player, vector, length);
      if (shape.danger(end) < margin || rayCircleFraction(player, end, boss, bossRadius + PLAYER_RADIUS + EPS) !== null) continue;
      const sweep = queries.sweepDisc(player, end, PLAYER_RADIUS, zone);
      if (sweep.ok && !sweep.hit) return { heading, lengthD: length / D, end, length: shape.length ?? null };
    }
  }
  return null;
}

function findPose(attack, anchor, player, area, queries) {
  const candidates = [anchor];
  for (let radius = 2; radius <= attack.max(area); radius += .5) {
    for (const heading of headings) candidates.push(along(player, heading, radius * D));
  }
  candidates.sort((a, b) => distance(anchor, a) - distance(anchor, b));
  for (const boss of candidates) {
    const range = distance(boss, player) / D;
    if (range < 2 - 1e-9 || range > attack.max(area) + 1e-9 || !queries.canOccupy(boss, bossRadius, zone) ||
        !queries.lineOfSight(boss, player, zone)) continue;
    const witness = routeWitness(attack, boss, player, area, queries);
    if (!witness) continue;
    const straight = queries.sweepDisc(anchor, boss, bossRadius, zone);
    if (straight.ok && (!straight.hit || queries.path(anchor, boss, bossRadius, zone).ok)) return { boss, ...witness };
  }
  return null;
}

function pads(at, layout, queries) {
  const points = [];
  for (const u of [4, 6, 7, 8, 12, 16, 18, 20]) {
    for (const v of [-9, -4, 0, 4, 9]) {
      const slots = [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]].map(([du, dv]) => at(u + du, v + dv));
      for (const point of slots) {
        assert.ok(queries.canOccupy(point, 14, zone));
        assert.ok(queries.path(layout.bossEntry, point, 14, zone).ok);
      }
      points.push({ id: [u, v], slots });
    }
  }
  return points;
}

const noOverlap = (slots, actor, radius) => slots.every(p => distance(p, actor) > 14 + radius + EPS);
function findPad(pads, player, boss) {
  const eligible = pads.filter(({ slots }) => slots.every(p => distance(p, player) >= 4 * D && distance(p, player) <= 7 * D) &&
    noOverlap(slots, boss, bossRadius));
  return eligible.sort((a, b) => Math.max(...a.slots.map(p => distance(p, player))) - Math.max(...b.slots.map(p => distance(p, player))))[0];
}

const expectedDigest = 'ef7949077dfb72700e2f1f2bd462401d49700a17814742c506bf4530ca6b0a1b';
const seedByTransform = new Map();
for (const seed of [808, ...Array.from({ length: 64 }, (_, i) => i + 1)]) {
  const id = { worldSpecVersion: 1, generatorVersion: 3, mapSeed: seed, nodeId: `dr-world-${seed}-g3`,
    depth: 1, ascension: 0, modifierSnapshotId: seed === 808 ? 'geometry-isolation-c00' : 'p2-warden-mask-audit' };
  const result = await generateWorld(id, []);
  if (!result.ok || seedByTransform.has(result.definition.layout.transform)) continue;
  seedByTransform.set(result.definition.layout.transform, result);
  if (seedByTransform.size === 8) break;
}
assert.equal(seedByTransform.size, 8);

const summary = [];
const vectors = [];
let hookProbe;
let padProbe;
for (const [transform, { definition, digest }] of seedByTransform) {
  const { grid, layout, identity } = definition;
  const at = roomFrame(layout), queries = new WorldQueries(grid, layout);
  queries.setGate('engaged');
  assert.ok(queries.canOccupy(layout.bossEntry, PLAYER_RADIUS, zone));
  assert.ok(queries.canOccupy(layout.boss, bossRadius, zone));
  const padsByRoom = pads(at, layout, queries);
  const inFront = at(-.54, 0);
  for (const [from, to, castZone] of [[layout.bossEntry, inFront, zone], [inFront, layout.bossEntry, 'dungeon']]) {
    const wall = queries.firstWallHit(from, to, hookRadius, castZone);
    assert.ok(wall.ok && wall.hit && wall.hit.fraction > 0 && wall.hit.fraction < 1);
    assert.equal(queries.lineOfSight(from, to, castZone), false);
  }
  let checked = 0;
  for (const [name, local] of Object.entries(points)) {
    const player = at(...local);
    assert.ok(queries.canOccupy(player, PLAYER_RADIUS, zone), `${transform}/${name}`);
    const pad = findPad(padsByRoom, player, layout.boss);
    assert.ok(pad, `${transform}/${name}/pad`);
    // Worst area for the shared capsule/shape contract; legal P2 D05 is smaller.
    for (const area of [1, 1.15]) {
      for (const attack of attacks) {
        const pose = findPose(attack, layout.boss, player, area, queries);
        assert.ok(pose, `${transform}/${name}/${area}/${attack.name}`);
        const aim = unitVector({ x: player.x - pose.boss.x, y: player.y - pose.boss.y });
        if (attack.name !== 'hook') {
          const cone = { kind: 'cone', direction: aim, halfAngle: 75 * Math.PI / 180, radius: 4 * area * D };
          const contains = impactContains(attack.name === 'sweep' ? cone : { kind: 'disk', radius: 2.5 * area * D },
            attack.name === 'slam' ? player : pose.boss, zone, queries);
          assert.equal(contains(1, player), true);
          assert.equal(contains(1, pose.end), false);
        }
        checked++;
        if (identity.mapSeed === 808 && area === 1) vectors.push({ name, attack: attack.name, player, ...pose, pad: pad.id });
      }
    }
  }
  if (identity.mapSeed === 808) {
    const from = at(4, 0), end = at(-3, 0);
    const wall = queries.firstWallHit(from, end, hookRadius, zone);
    assert.ok(wall.ok && wall.hit);
    const inside = rayCircleFraction(from, end, at(2, .89), hookRadius + PLAYER_RADIUS);
    const outside = rayCircleFraction(from, end, at(2, .91), hookRadius + PLAYER_RADIUS);
    assert.ok(inside !== null && inside < wall.hit.fraction);
    assert.equal(outside, null);
    hookProbe = { lengthD: 7 * wall.hit.fraction, inside, outside, flightTicks: Math.ceil(70 * wall.hit.fraction) };
    const original = findPad(padsByRoom, at(6, 0), layout.boss);
    assert.ok(original);
    const moved = original.slots[0];
    assert.equal(original.slots.every(slot => distance(slot, moved) >= 4 * D), false);
    const fallback = findPad(padsByRoom, moved, layout.boss);
    assert.ok(fallback && fallback !== original);
    padProbe = { original: original.id, fallback: fallback.id };
  }
  summary.push({ seed: identity.mapSeed, transform, digest, checked, slots: padsByRoom.length * 5 });
}
assert.equal(summary.find(row => row.seed === 808).digest, expectedDigest);

const base = seedByTransform.get(1).definition.identity;
const modified = await generateWorld({ ...base, modifierSnapshotId: 'p2-warden-d05-035' }, [
  { id: 'D05', depth: 1, numerator: 7, denominator: 2 },
]);
assert.ok(modified.ok, JSON.stringify(modified));
const modifiedAt = roomFrame(modified.definition.layout);
const modifiedQueries = new WorldQueries(modified.definition.grid, modified.definition.layout);
modifiedQueries.setGate('engaged');
for (const local of Object.values(points)) {
  for (const attack of attacks) {
    assert.ok(findPose(attack, modified.definition.layout.boss, modifiedAt(...local), 1.035, modifiedQueries));
  }
}

const run = { schemaVersion: 1, runId: 'p2-spec-03-808', rewardSeed: 42,
  catalog: { actives: DUNGEON_REWARDS.initialActives, supports: DUNGEON_REWARDS.initialSupports } };
const starter = rollDungeonStarter(run);
assert.ok(starter.ok);
const build = { slots: starter.build.slots.map(slot => slot.activeId), support: starter.build.copies[0].supportId };
assert.deepEqual(build, { slots: ['A1', 'A5', null], support: 'P9' });

console.log(JSON.stringify({ summary, modifiedDigest: modified.digest, build, hookProbe, padProbe, vectors }, null, 2));
