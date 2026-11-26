import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import ts from 'typescript';

// Load K-W and K-A geometry directly. This probe evaluates the proposal, not a live Boss.
const src = new URL('../../../../../src/', import.meta.url).href;
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('.') && specifier.endsWith('.js') && context.parentURL?.startsWith(src)) {
      const url = new URL(specifier.replace(/\.js$/, '.ts'), context.parentURL);
      if (existsSync(url)) return { url: url.href, shortCircuit: true };
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (!url.startsWith(src) || !url.endsWith('.ts')) return next(url, context);
    const { outputText } = ts.transpileModule(readFileSync(new URL(url), 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, verbatimModuleSyntax: true },
    });
    return { format: 'module', source: outputText, shortCircuit: true };
  },
});
const source = name => import(src + name + '.ts');
const [{ D, distance }, { WorldQueries }, { generateWorld }, { aimAt }, { along, rayCircleFraction, impactContains },
  { PLAYER_SPEED, PLAYER_RADIUS, FIXED_STEP }, { resolveDungeonNodeStats }] = await Promise.all([
  source('game/dungeon/geometry'), source('game/dungeon/queries'), source('game/dungeon/world'),
  source('game/dungeon/wardenGeometry'), source('game/dungeon/hitGeometry'), source('game/movement'),
  source('game/dungeon/skillStats'),
]);
const previous = JSON.parse(readFileSync(new URL('../DR-P4-SPEC-03/results.json', import.meta.url), 'utf8'));
const sides = direction => [{ x: -direction.y, y: direction.x }, { x: direction.y, y: -direction.x }];
const clear = sweep => sweep.ok && !sweep.hit;
const close = (a, b) => Math.abs(a - b) <= 1e-9;
const round = n => Number(n.toFixed(4));
const point = ({ x, y }) => [round(x), round(y)];
const radius = PLAYER_RADIUS;
const stride = PLAYER_SPEED * FIXED_STEP;

function rectangleDistance(start, direction, length, halfWidth, p) {
  const dx = p.x - start.x, dy = p.y - start.y;
  const forward = dx * direction.x + dy * direction.y;
  const side = Math.abs(dx * direction.y - dy * direction.x);
  return Math.hypot(Math.max(-forward, 0, forward - length), Math.max(0, side - halfWidth));
}

function firstContact(wall, nail, player) {
  const ordered = [['wall', wall], ['nail', nail], ['player', player]]
    .filter(([, fraction]) => fraction !== null);
  const firstFraction = Math.min(...ordered.map(([, fraction]) => fraction));
  return ordered.find(([, fraction]) => close(firstFraction, fraction))?.[0] ?? 'range';
}

function lunge(query, boss, target, nail) {
  const direction = aimAt(boss, target);
  const end = along(boss, direction, 5 * D);
  const result = query.firstWallHit(boss, end, D, 'boss');
  assert.ok(result.ok);
  const wall = result.hit?.fraction ?? null;
  const pin = rayCircleFraction(boss, end, nail, 0.6 * D);
  const length = 5 * D * Math.min(1, wall ?? 1, pin ?? 1);
  return { direction, length, wall, pin, stop: firstContact(wall, pin, null) };
}

function walk(query, start, end, boss) {
  return rayCircleFraction(start, end, boss, D + radius) === null &&
    clear(query.sweepDisc(start, end, radius, 'boss'));
}

function escapes(query, start, boss, headings, speed, windup, separation) {
  return headings.flatMap((direction, index) => {
    for (let steps = 0; steps <= windup - 13; steps++) {
      if (steps * speed > 7 * D) break;
      const end = along(start, direction, steps * speed);
      if (separation(end) >= D / 4 - 1e-9 && walk(query, start, end, boss)) {
        return [{ index, steps, end: point(end) }];
      }
    }
    return [];
  });
}

function bait(query, home, anchor, headings, area, speed) {
  const disk = 0.75 * D * area;
  let best = null;
  for (const direction of headings) {
    const boss = along(anchor, direction, -3 * D);
    if (!query.canOccupy(boss, D, 'boss') || !query.lineOfSight(boss, anchor, 'boss')) continue;
    if (!clear(query.sweepDisc(home, boss, D, 'boss')) && !query.path(home, boss, D, 'boss').ok) continue;
    const markHits = impactContains({kind:'disk', radius:disk}, anchor, 'boss', query);
    assert.ok(markHits(-1, anchor));
    for (const depth of [1.25, 1, 0.75, 0.5]) {
      const lockAt = along(anchor, direction, Math.ceil(depth * D / speed) * speed);
      const markSteps = Math.ceil((disk + D / 4) / speed);
      const afterMark = along(anchor, direction, markSteps * speed);
      if (markSteps > 54 - 13 || distance(afterMark, lockAt) > speed * 59 ||
          markHits(-1, afterMark) || !walk(query, anchor, afterMark, boss) ||
          !walk(query, afterMark, lockAt, boss)) continue;
      const move = lunge(query, boss, lockAt, anchor);
      if (move.stop !== 'nail') continue;
      // Two separate exits must require actual movement. A stationary position can already be beyond the clipped cue.
      const dodgeSteps = Math.ceil(1.05 * D / speed);
      assert.ok(dodgeSteps <= 60 - 13);
      const moving = sides(direction).flatMap((side, index) => {
        const end = along(lockAt, side, dodgeSteps * speed);
        return walk(query, lockAt, end, boss) &&
          rectangleDistance(boss, move.direction, move.length, 0.4 * D, end) >= D / 4
          ? [{ side: index, steps:dodgeSteps, end: point(end) }] : [];
      });
      if (!moving.length) continue;
      const witness = { boss, lockAt, markSteps, move, dodges: moving };
      if (moving.length === 2) return witness;
      best ??= witness;
    }
  }
  return best;
}

function extraMoves(query, anchor, directions, speed, area) {
  const result = {};
  for (const direction of directions) {
    const boss = along(anchor, direction, -3 * D);
    if (!query.canOccupy(boss, D, 'boss') || !query.lineOfSight(boss, anchor, 'boss')) continue;
    if (!result.miss) for (const side of sides(direction)) {
      const target = along(along(boss, direction, 3.5 * D), side, 1.5 * D);
      if (!query.canOccupy(target, radius, 'boss') || !query.lineOfSight(boss, target, 'boss')) continue;
      const move = lunge(query, boss, target, anchor);
      if (move.stop !== 'nail' && rectangleDistance(boss, move.direction, move.length, 0.4 * D, target) < 1e-9) {
        const routes = escapes(query, target, boss, directions, speed, 60,
          p => rectangleDistance(boss, move.direction, move.length, 0.4 * D, p));
        if (routes.length) {
          result.miss = { target:point(target), stop:move.stop, dodge:routes[0] };
          break;
        }
      }
    }
    if (!result.wing) {
      const target = along(boss, direction, 2 * D);
      const wing = {kind:'cone', direction, halfAngle: 75 * Math.PI / 180, radius: 2.25 * D * area};
      const escapesWing = escapes(query, target, boss, directions, speed, 48,
        p => distance(boss, p) - wing.radius);
      if (impactContains(wing, boss, 'boss', query)(-1, target) && escapesWing.length) result.wing = escapesWing[0];
    }
    if (!result.cord) {
      const lay = along(boss, direction, 1.5 * D);
      const outside = escapes(query, lay, boss, sides(direction), speed, 54,
        p => rectangleDistance(boss, direction, 3 * D, 0.3 * D, p));
      const far = directions.map(away => along(boss, away, 5.5 * D)).find(candidate =>
        query.canOccupy(candidate, radius, 'boss') && query.lineOfSight(boss, candidate, 'boss') &&
        lunge(query, boss, candidate, anchor).stop !== 'nail');
      if (outside.length && far) {
        result.cord = { escapeFromLine: outside[0], farStanding: point(far) };
      }
    }
    if (!result.step) {
      for (const side of sides(direction)) {
        const next = along(boss, side, 1.5 * D);
        if (!clear(query.sweepDisc(boss, next, D, 'boss'))) continue;
        const axis = aimAt(next, anchor);
        const target = along(anchor, axis, D);
        if (!query.canOccupy(target, radius, 'boss') || !query.lineOfSight(next, target, 'boss')) continue;
        const move = lunge(query, next, target, anchor);
        if (move.stop === 'nail' && escapes(query, target, next, directions, speed, 60,
          p => rectangleDistance(next, move.direction, move.length, 0.4 * D, p)).length) {
          result.step = { from: point(boss), to: point(next), nextAim: point(target), stop: move.stop };
          break;
        }
      }
    }
  }
  return result;
}

const cases = [['base', 1, 1], ['cap', 1.15, 1], ['capB06', 1.15, 1.2]];
const rooms = [];
let gateTie;
for (const old of previous.rooms) {
  const { seed } = old;
  const world = await generateWorld({ mapSeed:seed, worldSpecVersion:1, generatorVersion:3,
    nodeId:'dr-world-'+seed+'-g3', depth:1, ascension:0, modifierSnapshotId:'geometry-isolation-c00' }, []);
  assert.ok(world.ok);
  assert.equal(world.digest, old.worldDigest);
  const { grid, layout } = world.definition;
  const query = new WorldQueries(grid, layout);
  query.setGate('engaged');
  const f = aimAt(layout.gate, layout.boss), n = aimAt(...layout.gateEnds);
  const headings = Array.from({length:8}, (_, index) => {
    const theta = index * Math.PI / 4;
    return { x:f.x*Math.cos(theta)+n.x*Math.sin(theta), y:f.y*Math.cos(theta)+n.y*Math.sin(theta) };
  });
  const byPosition = {};
  for (const [name, u, v] of previous.probes) {
    const anchor = along(along(layout.gate,f,u*D),n,v*D);
    const required = ['center','upperBay','lowerBay'].includes(name);
    byPosition[name] = {};
    for (const [key, area, speed] of cases) {
      let chain = bait(query, layout.boss, anchor, headings, area, speed * stride);
      const directBait = Boolean(chain);
      let plant = anchor;
      const rest = extraMoves(query, anchor, headings, speed * stride, area);
      if (!chain || Object.keys(rest).length < 4) {
        for (const direction of headings) {
          const nearby = along(anchor, direction, 2 * D);
          if (!clear(query.sweepDisc(anchor, nearby, radius, 'boss'))) continue;
          if (!chain) {
            chain = bait(query, layout.boss, nearby, headings, area, speed * stride);
            if (chain) plant = nearby;
          }
          const alternatives = extraMoves(query, nearby, headings, speed * stride, area);
          for (const [move, witness] of Object.entries(alternatives)) {
            rest[move] ??= { ...witness, setup:point(nearby) };
          }
          if (chain && Object.keys(rest).length === 4) break;
        }
      }
      if (required) {
        assert.ok(chain, JSON.stringify({seed,name,key}));
        assert.equal(Object.keys(rest).length, 4, JSON.stringify({seed,name,key,rest}));
      }
      const returnToCenter = query.path(anchor, along(layout.gate, f, 6 * D), radius, 'boss').ok;
      assert.ok(chain || returnToCenter, JSON.stringify({seed,name,key}));
      byPosition[name][key] = {
        bait: chain ? { nail:point(plant), boss:point(chain.boss), lockAt:point(chain.lockAt),
          setupD:round(distance(anchor,plant)/D), markSteps:chain.markSteps,
          stopD:round(chain.move.length/D), exits:chain.dodges } : 'WAIT',
        directBait, returnToCenter, ...rest,
      };
    }
  }
  if (seed === 808) {
    const boss = along(layout.gate, f, 3 * D);
    const towardGate = aimAt(boss, layout.gate);
    const end = along(boss, towardGate, 5 * D);
    const closedHit = query.firstWallHit(boss, end, D, 'boss');
    assert.ok(closedHit.ok && closedHit.hit);
    const onTie = along(boss, towardGate, (closedHit.hit.fraction * 5 + .6) * D);
    const move = lunge(query, boss, layout.gate, onTie);
    assert.ok(close(move.wall, move.pin));
    assert.equal(firstContact(move.wall, move.pin, move.pin), 'wall');
    assert.equal(firstContact(null, move.pin, move.pin), 'nail');
    assert.equal(firstContact(null, move.pin, move.pin - .01), 'player');
    gateTie = { seed, boss:point(boss), nail:point(onTie), wallFraction:round(move.wall),
      nailFraction:round(move.pin), stop:move.stop, sameFractionPlayer:'wall', nailPlayerTie:'nail' };
  }
  rooms.push({seed, digest:world.digest, maskVersion:query.maskVersion, transform:layout.transform,
    variant:layout.variant, byPosition});
}
assert.equal(new Set(rooms.map(r => r.transform+'/'+r.variant)).size, 24);
const modifiers = resolveDungeonNodeStats([
  ...previous.cumulativeScalarInput,
  {id:'B06', depth:7, numerator:10, denominator:1},
  {id:'B06', depth:8, numerator:10, denominator:1},
]);
assert.equal(modifiers.moveScale, 1.2);
assert.equal(Math.min(modifiers.monsterMoveScale,1.15), 1.15);
assert.equal(Math.min(modifiers.monsterAreaScale,1.15), cases[1][1]);
assert.equal(modifiers.monsterProjectileSpeedScale, 1.3);
assert.ok(modifiers.monsterProjectiles >= 1);
const summary = Object.fromEntries(cases.map(([key]) => {
  const values = rooms.flatMap(room => Object.values(room.byPosition).map(position => position[key]));
  assert.equal(values.length, 168);
  return [key, { directBait:values.filter(v=>v.directBait).length, bait: values.filter(v=>v.bait!=='WAIT').length,
    twoExits: values.filter(v=>v.bait?.exits?.length===2).length,
    miss: values.filter(v=>v.miss).length, wing: values.filter(v=>v.wing).length,
    cord: values.filter(v=>v.cord).length, step: values.filter(v=>v.step).length }];
}));
const sourceHashes = Object.fromEntries(['game/dungeon/queries.ts', 'game/dungeon/world.ts',
  'game/dungeon/asymmetricLayout.ts', 'game/dungeon/hitGeometry.ts', 'game/dungeon/skillStats.ts',
  'game/movement.ts'].map(path => [path, createHash('sha256')
    .update(readFileSync(new URL(path, src), 'utf8').replace(/\r\n/g, '\n')).digest('hex')]));
console.log(JSON.stringify({ summary, gateTie, modifiers, sourceHashes, rooms }, null, 2));
