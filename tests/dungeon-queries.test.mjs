import test from 'node:test';
import assert from 'node:assert/strict';
import { WorldQueries } from '../.test-build/dungeon/queries.js';
import { makeLayout,rasterize } from '../.test-build/dungeon/geometry.js';
const grid={width:8,height:7,rows:['00000000','01110110','01110110','01110110','01111110','01111110','00000000']};
const dummy={gate:{x:-100,y:-100},boss:{x:-101,y:-100},gateEnds:[{x:-100,y:-110},{x:-100,y:-90}]};
test('exact contact, sliding and blocked LOS at a solid wall',()=>{
 const q=new WorldQueries(grid,dummy),a={x:40,y:40},b={x:104,y:40};
 const shot=q.firstWallHit(a,b,4,'world');
 assert.ok(shot.ok && shot.hit);
 assert.ok(Math.abs(shot.hit.fraction-(64-4-.01-40)/64)<1e-10);
 assert.deepEqual(shot.hit.normal,{x:-1,y:0});
 assert.equal(q.lineOfSight(a,b,'world'),false);
 assert.ok(q.move(a,{x:1000,y:0},4,'world').x<60);
 const slide=q.move(a,{x:42,y:15},4,'world');
 assert.ok(slide.x>59 && slide.x<60 && Math.abs(slide.y-55)<.02);
 const corner=q.move(a,{x:-200,y:-230},4,'world');
 assert.ok(q.canOccupy(corner,4,'world') && corner.x>=20 && corner.y>=20);
});
test('walking sweeps against bodies, slides, and can leave a dash overlap', () => {
  const queries = new WorldQueries(grid, dummy);
  const blocker = { id: 1, point: { x: 52, y: 74 }, radius: 5 };
  const start = { x: 32, y: 74 }, step = { x: 24, y: 0 };
  const stopped = queries.move(start, step, 4, 'world', [blocker]);
  assert(stopped.x < 43 && stopped.x > 42.9);
  assert.deepEqual(queries.move(start, step, 4, 'world'), { x: 56, y: 74 });
  const slide = queries.move({ x: 32, y: 68 }, { x: 25, y: 6 }, 4, 'world', [blocker]);
  assert(slide.y < 72);
  assert(Math.hypot(slide.x - blocker.point.x, slide.y - blocker.point.y) >= 9);
  const overlap = { x: 49, y: 74 };
  assert.deepEqual(queries.move(overlap, { x: 2, y: 0 }, 4, 'world', [blocker]), overlap);
  assert.deepEqual(queries.move(overlap, { x: -3, y: 0 }, 4, 'world', [blocker]), { x: 46, y: 74 });
  const behindWall = { id: 2, point: { x: 71, y: 40 }, radius: 7 };
  assert.deepEqual(queries.move({ x: 38, y: 40 }, { x: 36, y: 0 }, 4, 'world', [behindWall]),
    queries.move({ x: 38, y: 40 }, { x: 36, y: 0 }, 4, 'world'));
});
test('radius-dependent A*, disconnected cells, invalid queries',()=>{
 const q=new WorldQueries(grid,dummy),a={x:40,y:40},b={x:88,y:40};
 const path=q.path(a,b,4,'world');
 assert.ok(path.ok && path.points.length>2 && path.length>48);
 for(let i=1;i<path.points.length;i++)assert.equal(q.sweepDisc(path.points[i-1],path.points[i],4,'world').hit,null);
 assert.equal(q.path(a,b,17,'world').reason,'NO_PATH');
 assert.equal(q.path(a,{x:NaN,y:5},0,'world').reason,'INVALID_QUERY');
 assert.equal(q.sweepDisc(a,b,-1,'world').reason,'INVALID_QUERY');
 const diagonal=new WorldQueries({width:2,height:2,rows:['10','01']},dummy);
 assert.equal(diagonal.lineOfSight({x:8,y:8},{x:24,y:24},'world'),false);
});
test('G2 gate version changes path, projectile and zone in both directions',()=>{
 const layout=makeLayout(808,38),q=new WorldQueries(rasterize(layout),layout);
 const a=layout.mainRoute.at(-2),b=layout.boss;
 assert.equal(q.path(a,b,16,'world').reason,'NO_PATH');
 for(const [state,version,open] of [['open',1,true],['engaged',2,false],['cleared',3,false]]) {
   q.setGate(state);q.setGate(state);
   assert.equal(q.maskVersion,version);
   for(const [from,to] of [[a,b],[b,a]]) {
     assert.equal(q.lineOfSight(from,to,'world'),open);
     assert.equal(q.firstWallHit(from,to,4,'world').hit===null,open);
   }
   assert.equal(q.path(a,b,16,'world').ok,open);
   assert.equal(q.path(a,b,16,'dungeon').ok,false);
 }
});
