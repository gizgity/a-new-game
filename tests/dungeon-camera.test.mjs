import test from 'node:test';
import assert from 'node:assert/strict';
import {fixtureLanes,WorldCamera,touchVector} from '../.test-build/dungeon/camera.js';
const cases=[[320,720,true,8,196,304,364],[390,844,true,8,196,374,488],[844,390,true,144,60,556,322],
 [768,1024,true,8,196,752,668],[1440,1000,false,24,196,1392,732],[1920,1080,false,24,196,1872,812],
 [390,844,true,8,220,374,448,24,0,16,0],[844,390,true,188,60,468,301,0,44,21,44]];
test('C2 locked viewport matrix, 7D ring and inverse',()=>{
 for(const [w,h,t,x,y,width,height,top=0,right=0,bottom=0,left=0] of cases){
  const {play,map}=fixtureLanes(w,h,t,{top,right,bottom,left});
  assert.deepEqual(play,{x,y,width,height});
  assert.ok(map.x>=play.x+play.width || map.y+map.height<=play.y);
  const p={x:1408,y:128},cam=new WorldCamera(play,p);
  for(const direction of [-1,1]){
    cam.update(p,{x:direction,y:direction},.05,true);
    const v=cam.visibleRect;
    assert.ok(p.x-v.x>=232-1e-9 && p.y-v.y>=232-1e-9 && v.x+v.width-p.x>=232-1e-9 && v.y+v.height-p.y>=232-1e-9);
    const a={x:p.x+14.75,y:p.y-23.12},b=cam.screenToWorld(cam.worldToScreen(a));
    assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<1e-9);
  }
 }
});
test('camera freezes, discards hidden delta, touch inverse preserves speed',()=>{
 const p={x:100,y:100},c=new WorldCamera({x:0,y:0,width:320,height:400},p);
 const aim=touchVector(20,15);assert.ok(Math.abs(aim.x-aim.y)<1e-10);
 c.update(p,aim,.08,true);const before=c.center;
 c.update(p,null,4000,false);assert.deepEqual(c.center,before);
 c.update(p,null,4000,true);assert.deepEqual(c.center,before);
 c.update(p,null,.016,true);assert.notDeepEqual(c.center,before);
 assert.throws(()=>new WorldCamera({x:0,y:0,width:0,height:0},p));
});
