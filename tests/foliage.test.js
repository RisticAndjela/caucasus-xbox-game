import test from 'node:test';import assert from 'node:assert/strict';import {makeFoliage,resolveTreeMotion} from '../src/foliage.js';import {START} from '../src/world.js';
test('tree placements are deterministic and leave the starting point free',()=>{const a=makeFoliage(),b=makeFoliage();assert.ok(a.length>30);assert.deepEqual(a,b);assert.ok(a.every(t=>Number.isFinite(t.y)&&Math.hypot(t.x-START.x,t.z-START.z)>1.5));});
test('walking is blocked by trunks and a player inside can escape',()=>{const tree=[{x:0,z:0}];assert.deepEqual(resolveTreeMotion(2,0,-.8,0,tree),{x:2,z:0,blocked:true});assert.equal(resolveTreeMotion(1,0,.8,0,tree).x,1.8);assert.equal(resolveTreeMotion(5,0,0,1,tree).z,1);});
test('the forest is thick, keeps its trails open and leaves room between the trunks',async()=>{
 const {distanceToTrail}=await import('../src/world.js'),{WORLD_OBJECTS}=await import('../src/objects.js'),{treeWithin,treesIn}=await import('../src/foliage.js');const trees=makeFoliage();
 assert.ok(trees.length>12000);assert.ok(trees.every(t=>distanceToTrail(t.x,t.z)>=8.5||t.grove||Math.hypot(t.x+430,t.z+50)<400));
 for(const o of WORLD_OBJECTS)assert.ok(!treeWithin(trees,o.x,o.z,3.5),o.id);
 for(const [x,z,r] of [[-300,180,2],[-480,225,6],[14,-900,30],[700,300,1.6]])assert.equal(treeWithin(trees,x,z,r),trees.some(t=>Math.hypot(t.x-x,t.z-z)<r));
 assert.ok(treesIn(trees,-310,170,-290,190).length<60);
});
