import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import ts from 'typescript';

// SPEC-05 design probe: Seal Binder "Ấn Truy" on the 24 K-W datums used by SPEC-03/04.
// Rule (K-B §4.2): 12 reaction ticks, arrive at least one tick before the hit, straight r16 sweeps on the engaged
// mask, not through the Boss body, ≥0.25D from the union of live hazards. Multi-layer moves re-apply 12 reaction ticks
// after the previous layer ends. Requires Node with module.registerHooks (Node ≥ 22.15).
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
const [{ D, distance }, { WorldQueries }, { generateWorld }, { aimAt }, { along, rayCircleFraction },
  { PLAYER_SPEED, PLAYER_RADIUS, FIXED_STEP }] = await Promise.all([
  source('game/dungeon/geometry'), source('game/dungeon/queries'), source('game/dungeon/world'),
  source('game/dungeon/wardenGeometry'), source('game/dungeon/hitGeometry'), source('game/movement'),
]);
const previous = JSON.parse(readFileSync(new URL('../DR-P4-SPEC-03/results.json', import.meta.url), 'utf8'));
const r = PLAYER_RADIUS, stride = PLAYER_SPEED * FIXED_STEP, REACT = 12, GAP = D / 4;
const clear = s => s.ok && !s.hit;
const round = n => Number(n.toFixed(4));
const pt = ({ x, y }) => [round(x), round(y)];

// Final table proposed for K-B §2.6 (ticks after S of each cue).
const T = {
  anTruy: { radius: 1.5 * D, cue: [30, 28], stagger: 14, count: 3 },
  vanhKep: { inner: 3 * D, outer: 5 * D, core: 3.5 * D, bandAt: 48, active: 6, coreAt: Number(process.env.CORE_AT ?? 78) },
  thapTu: { half: 3 * D, width: 0.8 * D, first: 27, step: 10, active: 6, newest: 3 },
  giangAn: { radius: 1.6 * D, track: 30, slam: 28, stuckRadius: 0.6 * D },
  kichAn: { radius: 1.5 * D, first: 44, step: 12 },
};
const walkOk = (q, a, b, boss) => clear(q.sweepDisc(a, b, r, 'boss')) &&
  (!boss || rayCircleFraction(a, b, boss, D + r) === null);
const laneGap = (o, f, len, w, p) => {
  const dx = p.x - o.x, dy = p.y - o.y, u = dx * f.x + dy * f.y, v = Math.abs(dx * f.y - dy * f.x);
  return Math.hypot(Math.max(0, -u, u - len), Math.max(0, v - w / 2));
};
const clipLen = (q, o, f, n) => { const h = q.firstWallHit(o, along(o, f, n), 0, 'boss'); return h.ok ? n * (h.hit?.fraction ?? 1) : 0; };

// Minimum straight-line steps from start to a point with sep(p) ≥ GAP within `budget` steps.
function escape(q, start, boss, headings, speed, budget, sep) {
  let best = null;
  for (const [index, h] of headings.entries()) for (let k = 0; k <= budget; k++) {
    if (k * speed > 7 * D) break;
    const end = along(start, h, k * speed);
    if (!walkOk(q, start, end, boss)) break;
    if (sep(end) >= GAP - 1e-9) { if (!best || k < best.steps) best = { index, steps: k, end }; break; }
  }
  return best;
}

// Ấn truy: three tracking disks. Player runs straight on heading h from tick REACT, optionally turning once to h2
// after the first hit. Disk i locks at i*stagger on the live position and hits cue ticks later.
function anTruy(q, P, boss, headings, speed, area, cue) {
  const rad = T.anTruy.radius * area, last = (T.anTruy.count - 1) * T.anTruy.stagger + cue;
  let best = null;
  for (const h of headings) for (const h2 of [h, ...headings]) {
    const pos = t => {
      const a = Math.max(0, Math.min(t, cue) - REACT), b = Math.max(0, t - cue);
      return along(along(P, h, a * speed), h2, b * speed);
    };
    const turn = pos(cue), end = pos(last);
    if (!walkOk(q, P, turn, boss) || !walkOk(q, turn, end, boss)) continue;
    let ok = true, margin = Infinity;
    const marks = [];
    for (let i = 0; i < T.anTruy.count && ok; i++) {
      const lock = i * T.anTruy.stagger, center = pos(lock), hit = lock + cue;
      marks.push(center);
      if (!q.canOccupy(center, 0, 'boss') || !q.lineOfSight(boss, center, 'boss')) { ok = false; break; }
      // Clearance must hold one tick before the hit through the hit tick (player keeps moving away).
      for (const t of [hit - 1, hit]) margin = Math.min(margin, distance(pos(t), center) - rad);
      if (distance(pos(hit - 1), center) - rad < GAP - 1e-9) ok = false;
    }
    if (ok && (!best || margin > best.margin)) best = { margin: round(margin / D), marks, end, turned: h2 !== h };
  }
  return best;
}

function vanhKep(q, P, O, headings, speed, area) {
  const outer = T.vanhKep.outer * area, bandEnd = T.vanhKep.bandAt + T.vanhKep.active;
  // Plan A: stay outside the band for the whole move (layer 2 never reaches).
  const outside = escape(q, P, O, headings, speed, T.vanhKep.bandAt - 13, p => distance(O, p) - outer);
  // Plan B: enter the core (but not the Boss body), then leave past the core radius after the band ends.
  const core = escape(q, P, O, headings, speed, T.vanhKep.bandAt - 13,
    p => Math.min(T.vanhKep.inner - distance(O, p), distance(O, p) - (D + r) - GAP + GAP));
  let exit = null;
  if (core) exit = escape(q, core.end, O, headings, speed, T.vanhKep.coreAt - bandEnd - 13,
    p => Math.min(distance(O, p) - T.vanhKep.core, outer - distance(O, p) + GAP) );
  const planB = core && exit ? { core: core.steps, exit: exit.steps, slack: T.vanhKep.coreAt - bandEnd - 13 - exit.steps, end: exit.end } : null;
  const planA = outside ? { steps: outside.steps, slack: T.vanhKep.bandAt - 13 - outside.steps, end: outside.end } : null;
  return planA || planB ? { planA, planB } : null;
}

// Crosses use the F/N snapshot of the cast (F = Boss → Player at S), as in K-B §2.1.
function crossLanes(q, marks, F) {
  const N = { x: -F.y, y: F.x };
  return marks.flatMap(m => [F, N, { x: -F.x, y: -F.y }, { x: -N.x, y: -N.y }].map(f =>
    ({ o: m, f, len: clipLen(q, m, f, T.thapTu.half) })));
}
function thapTu(q, start, boss, headings, speed, marks) {
  const lanes = crossLanes(q, marks.slice(-T.thapTu.newest), aimAt(boss, start));
  const e = escape(q, start, boss, headings, speed, T.thapTu.first - 13,
    p => Math.min(...lanes.map(l => laneGap(l.o, l.f, l.len, T.thapTu.width, p))));
  return e ? { steps: e.steps, slack: T.thapTu.first - 13 - e.steps } : null;
}
function kichAn(q, start, boss, headings, speed, area, marks) {
  const rad = T.kichAn.radius * area;
  const e = escape(q, start, boss, headings, speed, T.kichAn.first - 13,
    p => Math.min(...marks.map(m => distance(m, p) - rad)));
  return e ? { steps: e.steps, slack: T.kichAn.first - 13 - e.steps, end: e.end } : null;
}
function giangAn(q, L, boss, headings, speed, area) {
  const rad = T.giangAn.radius * area;
  const e = escape(q, L, boss, headings, speed, T.giangAn.slam - 13, p => distance(L, p) - rad);
  return e ? { steps: e.steps, slack: T.giangAn.slam - 13 - e.steps } : null;
}

// Fallback rule: drop the oldest mark until a witness exists; Thập tự ấn with no mark uses one cross through P.
function fallback(fn, ms, start) {
  for (let k = 0; k <= ms.length; k++) { const set = ms.slice(k);
    const used = set.length ? set : (fn === thapTuF ? [start] : []);
    if (!used.length) return { slack: null, used: 0, skipped: true };
    const w = fn(used, start); if (w) return { ...w, used: set.length }; }
  return null;
}
let thapTuF;
// Mark spacing rule tested here: a new mark within 1.5D of an existing one consumes the older (merge).
const stressLayouts = { square15: [[0, 0], [1.5, 0], [0, 1.5], [1.5, 1.5]],
  hex5: [[0, 0], [1.5, 0], [-1.5, 0], [0.75, 1.3], [-0.75, 1.3]],
  square20: [[0, 0], [2, 0], [0, 2], [2, 2]], hex20: [[0, 0], [2, 0], [-2, 0], [1, 1.73], [-1, 1.73]] };

const cases = [['base', 1, 1], ['cap', 1.15, 1], ['capB06', 1.15, 1.2]];
const giangAreaCases = { scaled: a => a, fixed: () => 1 };
const rooms = [];
for (const old of previous.rooms) {
  const world = await generateWorld({ mapSeed: old.seed, worldSpecVersion: 1, generatorVersion: 3,
    nodeId: 'dr-world-' + old.seed + '-g3', depth: 1, ascension: 0, modifierSnapshotId: 'geometry-isolation-c00' }, []);
  assert.ok(world.ok); assert.equal(world.digest, old.worldDigest);
  const { grid, layout } = world.definition;
  const q = new WorldQueries(grid, layout); q.setGate('engaged');
  const f = aimAt(layout.gate, layout.boss), n = aimAt(...layout.gateEnds);
  const headings = Array.from({ length: 8 }, (_, i) => { const th = i * Math.PI / 4;
    return { x: f.x * Math.cos(th) + n.x * Math.sin(th), y: f.y * Math.cos(th) + n.y * Math.sin(th) }; });
  const pose = (P, min, max) => { for (const d of [3.5, 3, 4, 2.5, 4.5, 2, 5, 6].filter(x => x >= min && x <= max))
    for (const h of headings) { const o = along(P, h, d * D);
      if (q.canOccupy(o, D, 'boss') && q.lineOfSight(o, P, 'boss')) return o; } return null; };
  const byPosition = {};
  for (const [name, u, v] of previous.probes) {
    const P = along(along(layout.gate, f, u * D), n, v * D);
    const required = ['center', 'upperBay', 'lowerBay'].includes(name);
    const out = byPosition[name] = { required };
    if (!q.canOccupy(P, r, 'boss')) { out.skip = 'anchor blocked'; continue; }
    const O = pose(P, 2, 6), Oring = pose(P, 3.5, 4.5);
    for (const [key, area, speed] of cases) {
      const s = speed * stride, res = out[key] = {};
      if (!O) { res.pose = 'WAIT'; continue; }
      const p1 = anTruy(q, P, O, headings, s, area, T.anTruy.cue[0]);
      const p2 = anTruy(q, P, O, headings, s, area, T.anTruy.cue[1]);
      res.anTruy = p1 ? { margin: p1.margin, turned: p1.turned } : 'WAIT';
      res.anTruyP2 = p2 ? { margin: p2.margin } : 'WAIT';
      const marks = p1?.marks ?? [P];
      const after = p1?.end ?? P;
      const starts = [after, ...marks].filter(st => q.canOccupy(st, r, 'boss') && distance(st, O) >= D + r); const worst = xs => xs.some(x => !x) ? 'WAIT' : xs.reduce((a, b) => b.slack < a.slack ? b : a);
      const tMarks = marks.length < 2 ? [...marks, P] : marks;
      res.thapTu = worst(starts.map(st => thapTu(q, st, O, headings, s, tMarks)));
      res.kichAn = worst(starts.map(st => kichAn(q, st, O, headings, s, area, marks)));
      for (const [gk, ga] of Object.entries(giangAreaCases))
        res['giangAn_' + gk] = giangAn(q, P, O, headings, s, ga(area)) ?? 'WAIT';
      res.vanhKep = Oring ? (vanhKep(q, P, Oring, headings, s, area) ?? 'WAIT') : 'WAIT';
      // Combo Vành kép → Kích ấn: start Kích ấn from the Vành witness end with the realistic marks.
      const ve = res.vanhKep?.planA?.end ?? res.vanhKep?.planB?.end;
      res.comboVanhKich = ve ? (kichAn(q, ve, Oring, headings, s, area, marks) ?? 'WAIT') : 'WAIT';
      thapTuF = (ms, st) => thapTu(q, st, O, headings, s, ms); const kichF = (ms, st) => kichAn(q, st, O, headings, s, area, ms);
      res.fallback = Object.fromEntries(Object.entries(stressLayouts).map(([lk, offs]) => {
        const ms = offs.map(([a, b]) => along(along(P, f, a * D), n, b * D)).filter(m => q.canOccupy(m, 0, 'boss'));
        const per = st => ({ thapTu: fallback(thapTuF, ms.slice(-T.thapTu.newest), st), kichAn: fallback(kichF, ms, st) });
        const all = ms.filter(st => q.canOccupy(st, r, 'boss') && distance(st, O) >= D + r).map(per);
        return [lk, { marks: ms.length, thapTuWait: all.filter(x => !x.thapTu).length, kichWait: all.filter(x => !x.kichAn).length,
          thapTuMinUsed: Math.min(...all.map(x => x.thapTu?.used ?? 0)), kichMinUsed: Math.min(...all.map(x => x.kichAn?.used ?? 0)) }];
      }));
      res.stress = Object.fromEntries(Object.entries(stressLayouts).map(([lk, offs]) => {
        const ms = offs.map(([a, b]) => along(along(P, f, a * D), n, b * D)).filter(m => q.canOccupy(m, 0, 'boss'));
        return [lk, { marks: ms.length, kichAn: worst(ms.filter(st => q.canOccupy(st, r, 'boss') && distance(st, O) >= D + r).map(st => kichAn(q, st, O, headings, s, area, ms))),
          thapTu: worst(ms.filter(st => q.canOccupy(st, r, 'boss') && distance(st, O) >= D + r).map(st => thapTu(q, st, O, headings, s, ms.slice(-T.thapTu.newest)))) }];
      }));
    }
  }
  rooms.push({ seed: old.seed, digest: world.digest, transform: layout.transform, variant: layout.variant, byPosition });
}
assert.equal(rooms.length, 24);
const moves = ['anTruy', 'anTruyP2', 'vanhKep', 'thapTu', 'kichAn', 'giangAn_scaled', 'giangAn_fixed', 'comboVanhKich'];
const slackOf = v => v === 'WAIT' || v == null ? null : v.slack ?? v.margin ?? Math.max(v.planA?.slack ?? -Infinity, v.planB?.slack ?? -Infinity);
const summary = Object.fromEntries(cases.map(([key]) => [key, Object.fromEntries(['required', 'all'].map(scope => {
  const vals = rooms.flatMap(rm => Object.values(rm.byPosition).filter(p => !p.skip && (scope === 'all' || p.required)).map(p => p[key]));
  return [scope, Object.fromEntries([...moves, 'stress.square15.kichAn', 'stress.hex5.kichAn', 'stress.square15.thapTu', 'stress.hex5.thapTu', 'stress.square20.kichAn', 'stress.hex20.kichAn', 'stress.square20.thapTu', 'stress.hex20.thapTu'].map(m => {
    const xs = vals.map(v => m.split('.').reduce((o, k) => o?.[k], v));
    const s = xs.map(slackOf).filter(x => x !== null);
    return [m, { n: xs.length, wait: xs.length - s.length, min: s.length ? Math.min(...s) : null }];
  }))];
}))]));
const sourceHashes = Object.fromEntries(['game/dungeon/queries.ts', 'game/dungeon/world.ts', 'game/dungeon/hitGeometry.ts',
  'game/movement.ts'].map(p => [p, createHash('sha256').update(readFileSync(new URL(p, src), 'utf8').replace(/\r\n/g, '\n')).digest('hex')]));
const result = { probe: 'DR-P4-SPEC-05', table: T, rule: { reaction: REACT, clearanceD: 0.25, arriveBeforeHitTicks: 1 },
  summary, sourceHashes, rooms: rooms.map(rm => ({ ...rm, byPosition: JSON.parse(JSON.stringify(rm.byPosition, (k, v) =>
    v && typeof v === 'object' && 'x' in v && 'y' in v ? pt(v) : typeof v === 'number' ? round(v) : v)) })) };
writeFileSync(new URL('results.json', import.meta.url), JSON.stringify(result, null, 1) + '\n');
console.log(JSON.stringify(summary, null, 1));
