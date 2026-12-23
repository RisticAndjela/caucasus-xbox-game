import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeEnvironmentProps,makeScannedSceneryRocks} from '../src/environment.js';
import {COLLISION_MAPS,COLLISION_GRID_SIZE} from '../src/collision-maps.js';
import {createRockCollision,rockSurfaceAt,surfaceHeightAt,moveAcrossSurface,findRockLedge,steepTrailSpeedFactor} from '../src/climbing.js';
import {groundHeightAt,ROUTES,distanceToTrail,makeScenery} from '../src/world.js';
import {modelHeadingForMovement} from '../src/animation.js';
import {makeFoliage,resolveTreeMotion} from '../src/foliage.js';

const props=makeEnvironmentProps(),collision=createRockCollision(props);
const movement=options=>moveAcrossSurface({grounded:true,terrain:groundHeightAt,collision,...options});

test('procedural scenery rocks use their own rendered triangles and trees block movement',()=>{
  const scenery={rocks:[],trees:[]};makeScenery(scenery);
  assert.ok(scenery.rocks.length>100);assert.ok(scenery.trees.length>100);
  const rock=scenery.rocks[0],r=createRockCollision([rock]),tri=rock.triangles;
  const x=(tri[0]+tri[3]+tri[6])/3,z=(tri[2]+tri[5]+tri[8])/3;
  const surface=rockSurfaceAt(x,z,r),triangleY=(tri[1]+tri[4]+tri[7])/3;
  assert.ok(surface!==undefined&&surface>=triangleY-1e-4,'rendered rock triangle should be solid');
  const tree=scenery.trees[0];
  assert.equal(resolveTreeMotion(tree.x+2,tree.z,-1,0,[tree]).blocked,true);
});

test('the player model faces the direction of travel and the rock being climbed',()=>{
  for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]){
    const modelYaw=modelHeadingForMovement(yaw);
    // Local forward is -Z; use the same Y rotation as the 3D renderer.
    const actual=[-Math.sin(modelYaw),-Math.cos(modelYaw)],wanted=[Math.sin(yaw),-Math.cos(yaw)];
    assert.ok(Math.abs(actual[0]-wanted[0])<1e-9);
    assert.ok(Math.abs(actual[1]-wanted[1])<1e-9);
  }
});

test('collision is available immediately and covers the actual four meshes',()=>{
  for(const [name,encoded] of Object.entries(COLLISION_MAPS)){
    assert.equal(Buffer.from(encoded,'base64').length,COLLISION_GRID_SIZE**2*2);
    const mesh=readFileSync(`assets/polyhaven/${name}/game_mesh.bin`);
    assert.ok(mesh.length>0,`${name} is an actual included 3D mesh`);
  }
  assert.equal(rockSurfaceAt(0,520,collision),undefined);
  for(const prop of props.slice(0,8)){
    let found=false;
    for(let dx=-.5;dx<=.5&&!found;dx+=.08)for(let dz=-.5;dz<=.5;dz+=.08){
      if(rockSurfaceAt(prop.x+dx*prop.scale,prop.z+dz*prop.scale,collision)!==undefined){found=true;break;}
    }
    assert.ok(found,`${prop.asset} should have a collidable surface`);
  }
});

test('walking climbs gentle terrain but does not run through a steep slope',()=>{
  const empty=createRockCollision([]),gentle=(x)=>x*.5,steep=(x)=>x*3;
  let a=moveAcrossSurface({x:0,z:0,feetY:0,grounded:true,dx:2,dz:0,terrain:gentle,collision:empty});
  assert.ok(a.x>1.99);assert.ok(a.feetY>.99);
  let b=moveAcrossSurface({x:0,z:0,feetY:0,grounded:true,dx:2,dz:0,terrain:steep,collision:empty});
  assert.equal(b.blocked,true);assert.ok(b.x<.01);
});

test('a real unmarked mountainside blocks movement when its slope is too steep',()=>{
  const x=1220,z=-1288,empty=createRockCollision([]);
  const result=moveAcrossSurface({x,z,feetY:groundHeightAt(x,z),grounded:true,dx:.3,dz:0,terrain:groundHeightAt,collision:empty,canScramble:(a,b)=>distanceToTrail(a,b)<12});
  assert.equal(result.blocked,true);assert.ok(result.x<x+.01);
});

test('large movement does not tunnel through a real tall cliff',()=>{
  const start={x:-18,z:454,feetY:groundHeightAt(-18,454),dx:-25,dz:0};
  const result=movement(start);
  assert.equal(result.blocked,true);
  assert.ok(result.x>-26,`crossed the cliff: x=${result.x}`);
  assert.ok(result.feetY-start.feetY<1,'should not teleport to the top');
});

test('a nearby boulder offers a climbing ledge while a very high cliff does not',()=>{
 const args={terrain:groundHeightAt,collision};
 const ledge=findRockLedge({...args,x:-16,z:503,feetY:groundHeightAt(-16,503),yaw:Math.PI/2});
 assert.ok(ledge);assert.ok(ledge.rise>1&&ledge.rise<3.8);
 assert.equal(findRockLedge({...args,x:-23.9,z:454,feetY:groundHeightAt(-23.9,454),yaw:-Math.PI/2}),null);
 assert.equal(findRockLedge({...args,x:-16,z:503,feetY:groundHeightAt(-16,503),yaw:-Math.PI/2}),null);
});

test('a small scanned rock can be stepped onto and its elevation follows the model',()=>{
  let x=5,z=508,feetY=groundHeightAt(x,z),top=0;
  for(let i=0;i<100;i++){
    const result=movement({x,z,feetY,dx:.08,dz:0});
    assert.equal(result.blocked,false);
    x=result.x;feetY=Math.max(feetY,result.feetY);
    top=Math.max(top,feetY-groundHeightAt(x,z));
  }
  assert.ok(x>12);assert.ok(top>.4&&top<2,`expected to climb onto a rock; got ${top}`);
});

test('airborne motion cannot phase through a wall, but can clear a low obstacle',()=>{
  const stop=moveAcrossSurface({x:-18,z:454,feetY:groundHeightAt(-18,454)+1,grounded:false,dx:-25,dz:0,terrain:groundHeightAt,collision});
  assert.equal(stop.blocked,true);assert.ok(stop.x>-26);
  const clear=moveAcrossSurface({x:5,z:508,feetY:groundHeightAt(5,508)+2,grounded:false,dx:7,dz:0,terrain:groundHeightAt,collision});
  assert.ok(clear.x>11.9);
});

test('movement can escape from a collider after a teleport without forcing a jump',()=>{
  const rock=props[0],terrain=()=>0,local=createRockCollision([{...rock,y:0}]);
  let x=rock.x,z=rock.z,initial=surfaceHeightAt(x,z,terrain,local);
  assert.ok(initial>1);
  let result=moveAcrossSurface({x,z,feetY:0,grounded:true,dx:4,dz:0,terrain,collision:local});
  assert.ok(result.x>x,`player should be able to escape, got ${result.x}`);
});

test('main marked trail segments remain walkable after collision was added',()=>{
  const scenery={rocks:[],trees:[]};makeScenery(scenery);
  const completeCollision=createRockCollision([...props,...makeScannedSceneryRocks(scenery.rocks)]),trees=[...makeFoliage(),...scenery.trees];
  for(const [route,line] of ROUTES.entries())for(let segment=1;segment<line.length;segment++){
    let [x,z]=line[segment-1];const [endX,endZ]=line[segment];
    const steps=Math.ceil(Math.hypot(endX-x,endZ-z)/.2),dx=(endX-x)/steps,dz=(endZ-z)/steps;
    let feetY=surfaceHeightAt(x,z,groundHeightAt,completeCollision);
    for(let i=0;i<steps;i++){
      const tree=resolveTreeMotion(x,z,dx,dz,trees);
      assert.equal(tree.blocked,false,`route ${route} segment ${segment} blocked by a tree at ${x},${z}`);
      const next=movement({x,z,feetY,dx,dz,collision:completeCollision,canScramble:(a,b)=>distanceToTrail(a,b)<12});
      assert.ok(!next.blocked||Math.hypot(next.x-x,next.z-z)>.001,`route ${route} segment ${segment} stopped at ${x},${z}`);
      x=next.x;z=next.z;feetY=surfaceHeightAt(x,z,groundHeightAt,completeCollision);
    }
    assert.ok(Math.hypot(endX-x,endZ-z)<1,`route ${route} segment ${segment} did not reach its endpoint`);
  }
});

test('zig-zagging uphill cannot gain altitude faster than climbing straight',()=>{const straight=steepTrailSpeedFactor(2,0,1,0);const diagonal=steepTrailSpeedFactor(2,0,Math.SQRT1_2,Math.SQRT1_2);assert.equal(straight,.72);assert.equal(diagonal,.72);assert.ok(2*diagonal*Math.SQRT1_2<2*straight);assert.equal(steepTrailSpeedFactor(2,0,-1,0),1);});
