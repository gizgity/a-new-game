import assert from 'node:assert/strict';
import test from 'node:test';
import { generateDungeonProps } from '../.test-build/dungeon/envProps.js';
import { CELL } from '../.test-build/dungeon/geometry.js';
import { WorldSession } from '../.test-build/dungeon/session.js';
import { generateWorld } from '../.test-build/dungeon/world.js';

const BASE_ID = {
  worldSpecVersion: 1,
  generatorVersion: 3,
  mapSeed: 202607,
  nodeId: 'n1',
  depth: 1,
  ascension: 0,
  modifierSnapshotId: 'none',
};

test('H-P7 rev2 envProps: deterministic Room Archetypes & architectural kit vary across mapSeeds', async () => {
  const w1 = await generateWorld(BASE_ID, []);
  const w2 = await generateWorld({ ...BASE_ID, mapSeed: 909111 }, []);
  assert.equal(w1.ok, true);
  assert.equal(w2.ok, true);

  const a = generateDungeonProps(w1.definition);
  const b = generateDungeonProps(w1.definition);
  const c = generateDungeonProps(w2.definition);

  assert.deepEqual(a, b, 'Same decorationSeed must produce identical prop layout');
  assert.equal(
    Object.keys(a.roomArchetypes).length,
    w1.definition.layout.regions.length,
    'Every room region must receive a deterministic RoomArchetype',
  );
  const uniqueArchetypes = new Set(Object.values(a.roomArchetypes));
  assert.equal(
    uniqueArchetypes.size,
    Math.min(10, w1.definition.layout.regions.length),
    'Bag/deck shuffle must assign unique non-repeating blueprints across up to 10 rooms',
  );
  assert.ok(a.floorZones.length >= 10, 'Should generate floor zoning decals (carpets/mosaics/seals/cracked stone)');
  assert.ok(a.blockingCells.length >= 20, 'Should generate substantial macro blocking cover across rooms');
  assert.ok(a.props.some(p => p.kind === 'wall_buttress'), 'Should generate rhythmic wall buttresses');
  assert.ok(a.props.some(p => p.kind === 'occult_banner'), 'Should generate hanging occult banners');
  assert.ok(
    a.props.some(p => p.kind === 'urn_cluster' || p.kind === 'rubble_cluster'),
    'Should generate clustered storytelling clutter',
  );
  assert.notDeepEqual(a.blockingCells, c.blockingCells, 'Different mapSeed should change prop layout');
});

test('H-P7 rev2 envProps: zero blocking in Boss/Gate, open archway passages, real collision & full BFS connectivity', async () => {
  for (const [seed, depth] of [[202607, 1], [441902, 3], [882113, 5], [133799, 7], [777001, 9]]) {
    const res = await generateWorld({ ...BASE_ID, mapSeed: seed, depth }, []);
    assert.equal(res.ok, true);
    const world = res.definition;
    const propSet = generateDungeonProps(world);

    // 1. Zero blocking cells inside Boss arena or gate threshold
    const vx = world.layout.boss.x - world.layout.gate.x;
    const vy = world.layout.boss.y - world.layout.gate.y;
    const vLen = Math.hypot(vx, vy);
    for (const cell of propSet.blockingCells) {
      const px = (cell.gx + 0.5) * CELL;
      const py = (cell.gy + 0.5) * CELL;
      const proj = ((px - world.layout.gate.x) * vx + (py - world.layout.gate.y) * vy) / vLen;
      assert.ok(proj < -2 * CELL, `Seed ${seed}: Blocking cell must never enter Gate/Boss arena`);
      assert.ok(Math.hypot(px - world.layout.boss.x, py - world.layout.boss.y) > 16 * CELL);
    }

    // 2. Apply blocking obstacles to live WorldQueries and verify collision + full connectivity
    const session = new WorldSession(world);
    session.queries.setObstacleCells(propSet.blockingCells);

    for (const cell of propSet.blockingCells) {
      const cx = (cell.gx + 0.5) * CELL;
      const cy = (cell.gy + 0.5) * CELL;
      assert.equal(
        session.queries.canOccupy({ x: cx, y: cy }, 6, 'world'),
        false,
        `Seed ${seed}: Blocking cell (${cell.gx},${cell.gy}) must block occupation`,
      );
    }

    // Ruined archways block on their side piers while leaving their center walk-through passage OPEN
    for (const prop of propSet.props) {
      if (prop.kind === 'ruined_archway') {
        assert.equal(
          session.queries.canOccupy({ x: prop.x, y: prop.y }, 10, 'world'),
          true,
          `Seed ${seed}: Ruined archway center passage must remain walkable`,
        );
      } else if (prop.blocking) {
        assert.equal(
          session.queries.canOccupy({ x: prop.x, y: prop.y }, 6, 'world'),
          false,
          `Seed ${seed}: Blocking prop ${prop.kind} center must block occupation`,
        );
      }
    }

    // Gate approach & all pack spawns remain reachable and clear
    const approachPath = session.queries.path(world.layout.entry, world.layout.approach, 12, 'world');
    assert.equal(approachPath.ok, true, `Seed ${seed}: Gate approach must remain reachable`);
    assert.ok(approachPath.points.length > 0);

    for (const pack of world.packAnchors) {
      assert.equal(
        session.queries.canOccupy(pack.home, 12, 'world'),
        true,
        `Seed ${seed}: Pack ${pack.packId} home must remain clear`,
      );
      for (const member of pack.members) {
        assert.equal(
          session.queries.canOccupy(member, member.radius, 'dungeon'),
          true,
          `Seed ${seed}: Member ${member.memberId} (r=${member.radius}) must pass dungeon occupancy`,
        );
      }
    }

    // Sweep into a blocking cell registers solid collision
    const first = propSet.blockingCells[0];
    const center = { x: (first.gx + 0.5) * CELL, y: (first.gy + 0.5) * CELL };
    const outside = { x: center.x - 2 * CELL, y: center.y };
    const sweep = session.queries.sweepDisc(outside, center, 6, 'world');
    assert.equal(sweep.ok, true);
    assert.ok(sweep.hit !== null, `Seed ${seed}: Sweep into blocking obstacle must register collision`);
  }
});
