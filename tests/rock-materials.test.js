import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {Geometry,makeScenery} from '../src/world.js';
import {createRockCollision,rockSurfaceAt} from '../src/climbing.js';
import {makeScannedSceneryRocks} from '../src/environment.js';

test('all original rock placements become scanned meshes, with matching collision transforms',()=>{
  const oldColliders={rocks:[],trees:[]},splitColliders={rocks:[],trees:[]};
  const combined=makeScenery(oldColliders),rocks=new Geometry(),other=makeScenery(splitColliders,rocks);
  assert.ok(rocks.data.length>10000,'stone draw layer is empty');
  assert.equal(other.data.length+rocks.data.length,combined.data.length,'geometry was lost or duplicated');
  assert.equal(splitColliders.rocks.length,oldColliders.rocks.length);
  assert.equal(splitColliders.trees.length,oldColliders.trees.length);
  const recorded=splitColliders.rocks.reduce((n,r)=>n+r.triangles.length*3,0);
  assert.equal(rocks.data.length,recorded,'all procedural rock surfaces should be in the stone draw layer');
  const replacements=makeScannedSceneryRocks(splitColliders.rocks);
  assert.equal(replacements.length,splitColliders.rocks.length);
  for(let i=0;i<replacements.length;i++){
    assert.equal(replacements[i].asset,'rock_09');
    assert.equal(replacements[i].x,splitColliders.rocks[i].x);
    assert.equal(replacements[i].z,splitColliders.rocks[i].z);
  }
  const collision=createRockCollision(replacements);
  const hits=replacements.slice(0,30).filter(p=>rockSurfaceAt(p.x,p.z,collision)!==undefined);
  assert.ok(hits.length>=20,'replacement rocks must have collidable geometry');
});

test('consistent repeating stone texture is packaged locally',()=>{
  assert.ok(existsSync(new URL('../assets/polyhaven/rock_face_03_diff_1k.jpg',import.meta.url)));
});
