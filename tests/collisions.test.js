import test from 'node:test';import assert from 'node:assert/strict';
import {Geometry,groundHeightAt,makeScenery,heightAt} from '../src/world.js';
import {makeRaveGeometry} from '../src/rave.js';
import {LANDMARK_SOLIDS,insideLandmark,resolveLandmarkMotion,firstSolidHit} from '../src/landmarks.js';
import {BUNKERS,resolveBunkerMotion} from '../src/bunkers.js';
import {WORLD_OBJECTS} from '../src/objects.js';import {NPCS} from '../src/npcs.js';
import {hasClearSight,resolveCircleMotion,bodiesNear} from '../src/stealth.js';
import {resolveTreeMotion} from '../src/foliage.js';
test('every wall-sized box drawn at ground level is solid',()=>{
 const drawn=[],box=Geometry.prototype.box;Geometry.prototype.box=function(x,y,z,w,h,d,c){drawn.push({x,y,z,w,h,d});return box.call(this,x,y,z,w,h,d,c);};
 try{makeScenery({rocks:[],trees:[]},new Geometry(),Object.fromEntries(['wall','roof','wood','bark','needles'].map(k=>[k,new Geometry()])));makeRaveGeometry();}finally{Geometry.prototype.box=box;}
 const walls=drawn.filter(b=>{const g=groundHeightAt(b.x,b.z);return !(b.w===1.3&&b.d===1.3)&&b.y<g+1.8&&b.y+b.h>g+.6;});assert.ok(walls.length>5);
 for(const b of walls)assert.ok(insideLandmark(b.x,b.z,.35),`nothing stops Filip at ${b.x},${b.z}`);
});
test('houses, chapel and towers are solid where their walls are drawn, and the tower door is open',()=>{
 const wall=new Geometry(),layers=Object.fromEntries(['roof','wood','bark','needles'].map(k=>[k,new Geometry()]));makeScenery({rocks:[],trees:[]},new Geometry(),{...layers,wall,tower:wall});let seen=0;
 for(let i=0;i<wall.data.length;i+=9){const [x,y,z]=wall.data.slice(i,i+3),g=groundHeightAt(x,z);if(y<g+.7||y>g+1.9)continue;seen++;assert.ok(insideLandmark(x,z,1.15),`nothing stops Filip at ${x},${z}`);}
 assert.ok(seen>300);for(const dx of [-2.4,0,2.4])assert.equal(insideLandmark(-620+dx,-747,.3),false);
});
test('no item, character or bunker is sealed inside a building',()=>{for(const o of [...WORLD_OBJECTS,...NPCS,...BUNKERS])assert.equal(insideLandmark(o.x,o.z,.5),false,o.id);});
test('touching a wall by a hair does not let anyone walk through it',()=>{const house=LANDMARK_SOLIDS.find(b=>b.halfZ===6.5);let x=house.x-house.halfX-.29,z=house.z;assert.equal(insideLandmark(x,z),true);for(let i=0;i<100;i++){const p=resolveLandmarkMotion(x,z,.2,0);x=p.x;z=p.z;}assert.ok(x<house.x-house.halfX);const b=BUNKERS[0];x=b.x-4.27;z=b.z;for(let i=0;i<100;i++){const p=resolveBunkerMotion(x,z,.2,0);x=p.x;z=p.z;}assert.ok(x<b.x-4);});
test('people, animals and creatures are solid, unless they are gone or not yet there',()=>{const npc={id:'n',kind:'npc',role:'villager',x:2,z:0},m={id:'m',x:-2,z:0,state:'mimic'};const bodies=bodiesNear(0,0,[npc],[m,{x:0,z:2,state:'dead'},{x:0,z:-2,state:'emerging'}]);assert.equal(bodies.length,2);assert.ok(resolveCircleMotion(0,0,2,0,bodies).x<1.3);assert.ok(resolveCircleMotion(0,0,-2,0,bodies).x>-.9);assert.ok(resolveCircleMotion(2,0,2,0,bodies).x>3.9,'overlap can always be left');});
test('houses block sight, and walls stop the camera',()=>{const b=LANDMARK_SOLIDS.find(b=>b.halfZ===6.5),y=groundHeightAt(b.x,b.z)+2,a={x:b.x,y,z:b.z-12},c={x:b.x,y,z:b.z+12},far=()=>-100,blocked=(p,q)=>firstSolidHit(p,q)<1;assert.equal(hasClearSight(a,c,{terrain:far}),true);assert.equal(hasClearSight(a,c,{terrain:far,blocked}),false);const hit=firstSolidHit(a,c);assert.ok(Math.abs(a.z+24*hit-(b.z-b.halfZ))<1e-6);assert.equal(firstSolidHit(a,{...a,x:a.x+3}),1);});
test('a trunk is passed by sliding around it, not by sticking to it',()=>{let p={x:0,z:3};for(let i=0;i<100;i++)p=resolveTreeMotion(p.x,p.z,.02,-.1,[{x:0,z:0}]);assert.ok(p.z<-3);});
test('stored ground heights match the terrain function',()=>{const step=3000/320;for(let i=0;i<=320;i+=40)for(let j=0;j<=320;j+=40){const x=-1500+i*step,z=-1500+j*step;assert.ok(Math.abs(groundHeightAt(x,z)-heightAt(x,z))<1e-6);}});
