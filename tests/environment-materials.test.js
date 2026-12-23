import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Geometry,makeScenery} from '../src/world.js';
import {makeDetailedFir} from '../src/models3d.js';
test('splitting world materials preserves every original triangle and collision placement',()=>{
 const old={rocks:[],trees:[]},current={rocks:[],trees:[]};
 const unsplitRocks=new Geometry(),oldOther=makeScenery(old,unsplitRocks);
 const rocks=new Geometry(),layers=Object.fromEntries(['wall','roof','wood','bark','needles'].map(k=>[k,new Geometry()]));
 const rest=makeScenery(current,rocks,layers);
 const splitCount=rest.data.length+Object.values(layers).reduce((a,g)=>a+g.data.length,0);
 assert.equal(splitCount,oldOther.data.length);assert.equal(rocks.data.length,unsplitRocks.data.length);
 assert.deepEqual(current.trees,old.trees);assert.equal(current.rocks.length,old.rocks.length);
 for(const [name,g] of Object.entries(layers))assert.ok(g.data.length>300,`${name} is missing geometry`);
});
test('detailed fir still has all its branches when its bark is separated',()=>{
 const complete=makeDetailedFir(),stem=new Geometry(),crown=makeDetailedFir(stem);
 assert.ok(stem.data.length>0);assert.ok(crown.data.length>stem.data.length);
 assert.equal(complete.data.length,stem.data.length+crown.data.length);
});
test('all surface textures and their normal maps are bundled locally',()=>{
 for(const name of ['rock_wall_09','roof_slates_02','rough_wood','concrete_wall_008','pine_bark']){
  for(const suffix of ['diff_2k','nor_gl_1k']){
   const buffer=readFileSync(new URL(`../assets/polyhaven/${name}_${suffix}.jpg`,import.meta.url));
   assert.ok(buffer.length>50000,`${name} ${suffix} missing or empty`);
   assert.deepEqual([...buffer.subarray(0,2)],[255,216],'expected JPEG texture');
  }
 }
 assert.ok(readFileSync(new URL('../assets/polyhaven/fir_tree_01_twig_diff_1k.jpg',import.meta.url)).length>50000);
});
