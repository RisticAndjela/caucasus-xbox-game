import test from 'node:test';
import assert from 'node:assert/strict';
import {WORLD_SIZE,HALF,TERRAIN_CELLS,LANDMARKS,START,MONSTER_START,FOG_ZONES,fogStrengthAt,heightAt,groundHeightAt,distanceToTrail,clampWorld,makeTerrain,makeScenery} from '../src/world.js';
test('terrain and landmarks are finite and remain within a 3 km square',()=>{assert.equal(WORLD_SIZE,3000);assert.ok(LANDMARKS.length>=6);for(const p of [START,MONSTER_START,...LANDMARKS]){assert.ok(Math.abs(p.x)<HALF&&Math.abs(p.z)<HALF);assert.ok(Number.isFinite(heightAt(p.x,p.z)));assert.ok(Number.isFinite(groundHeightAt(p.x,p.z)));}assert.equal(clampWorld(1e6),HALF-12);assert.equal(clampWorld(-1e6),-HALF+12);});
test('trails connect the start and landmark network',()=>{assert.equal(distanceToTrail(START.x,START.z),0);assert.ok(distanceToTrail(-620,-760)<1);assert.ok(distanceToTrail(930,-580)<1);});
test('ground follows the rendered terrain triangles',()=>{let step=WORLD_SIZE/TERRAIN_CELLS;let x=-HALF+23*step,z=-HALF+11*step;const a=heightAt(x,z),b=heightAt(x,z+step),c=heightAt(x+step,z+step);assert.ok(Math.abs(groundHeightAt(x+step*.25,z+step*.75)-(a*.25+b*.5+c*.25))<1e-9);assert.equal(groundHeightAt(x,z),a);});
test('generated world meshes contain valid, finite triangles',()=>{for(const mesh of [makeTerrain(),makeScenery()]){assert.equal(mesh.data.length%27,0);assert.ok(mesh.data.length>1000);assert.ok(mesh.data.every(Number.isFinite));}});
test('black fog is strongest at danger zones and falls off smoothly at the boundary',()=>{
 assert.equal(FOG_ZONES.length,3);assert.equal(fogStrengthAt(START.x,START.z),0);
 for(const zone of FOG_ZONES){
  assert.equal(fogStrengthAt(zone.x,zone.z),1);
  const edge=fogStrengthAt(zone.x+zone.radius*.8,zone.z);
  assert.ok(edge>0&&edge<1);
  assert.equal(fogStrengthAt(zone.x+zone.radius*1.4,zone.z+zone.radius*1.4),0);
 }
});
