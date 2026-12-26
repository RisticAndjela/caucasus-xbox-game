import test from 'node:test';
import assert from 'node:assert/strict';
import {BLEND,chunkTerrain,createMeadow,firReach,frustum,treesInSight,visibleRanges} from '../src/view.js';
import {makeTerrain} from '../src/world.js';
import {WORLD_VS} from '../src/shaders.js';
import {TILE} from '../src/nature.js';
import {lampMatrix} from '../src/renderer.js';
test('only what lies in front of the camera is in sight, edges included',()=>{const sees=frustum(lampMatrix([0,2,0],[0,0,-1]));assert.ok(sees(0,2,-10,.5));assert.ok(!sees(0,2,10,.5));assert.ok(!sees(60,2,-10,1));assert.ok(sees(0,2,.5,1),'a large thing around the camera counts');assert.ok(sees(60,2,-10,80));});
test('the ground in chunks is the same ground, and every point lies within its bounds',()=>{const {data}=makeTerrain(),g=chunkTerrain(data);assert.equal(g.data.length,data.length);let a=0,b=0;for(let i=0;i<data.length;i++){a+=data[i];b+=g.data[i];}assert.ok(Math.abs(a-b)<Math.abs(a)*1e-6+1e-2);
 let next=0;for(const c of g.chunks){assert.equal(c.first,next);next+=c.count;for(let v=c.first;v<next;v++)assert.ok(Math.hypot(g.data[v*9]-c.x,g.data[v*9+1]-c.y,g.data[v*9+2]-c.z)<=c.r+.01);}assert.equal(next*9,data.length);
 assert.deepEqual(visibleRanges(g.chunks,()=>true),[{first:0,count:next}]);assert.deepEqual(visibleRanges(g.chunks,()=>false),[]);});
test('undergrowth is ready before Filip arrives, grows little per frame, and old tiles are released',()=>{let made=0,freed=0;const m=createMeadow('near',()=>{made++;return {free(){freed++;}};}),reach=42;m.update(0,0,reach);
 let most=0;for(let x=0;x<900;x+=.12){const before=m.tiles.size,here=m.update(x,0,reach);most=Math.max(most,m.tiles.size-before);const s=TILE.near.size;assert.ok(here.some(t=>Math.abs(t.x-x-reach*.8)<=s&&Math.abs(t.z)<=s),'tile ahead at '+x);}
 assert.ok(most<=2,'at most two tiles a frame');for(let x=900;x<2000;x+=2)m.update(x,0,reach);assert.ok(freed>0&&freed<made);assert.ok(m.tiles.size<=430);});

test('real firs give way to pictures softly, and never more of them than allowed',()=>{
 const trees=Array.from({length:40},(_,i)=>({x:i+5,z:0,y:0,height:10,kind:'firA',place:[i,0,0,0,0,0,0,0]})),all=()=>true;
 const {wish,limit}=firReach(trees,0,0,45,all,12);assert.equal(wish,17);assert.ok(limit>wish&&limit<45);
 assert.deepEqual(firReach(trees.slice(0,4),0,0,45,all,12),{wish:45,limit:45});
 const seen=treesInSight(trees,0,0,45,all,30),count=k=>seen[k].length/8;assert.equal(count('firA'),25);assert.ok(count('firA')+count('firAFar')>40,'some are both');
 for(const t of trees)assert.ok(t.x<30||t.x>=30*BLEND);
 assert.match(WORLD_VS,new RegExp(`smoothstep\\(${String(BLEND).replace('0','')},`),'the shader blends over the same stretch');
});
