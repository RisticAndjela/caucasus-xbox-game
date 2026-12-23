import test from 'node:test';import assert from 'node:assert/strict';
import {createNavigator} from '../src/navigation.js';
import {resolvePursuerMotion} from '../src/chase-physics.js';
import {createEnemy,updateEnemy} from '../src/enemy.js';
import {createRockCollision} from '../src/climbing.js';
import {LANDMARK_SOLIDS,insideLandmark} from '../src/landmarks.js';
import {BUNKERS,onBunkerFootprint} from '../src/bunkers.js';
import {ENEMY_CHASE_SPEED} from '../src/movement.js';
const flat=()=>0,open=createRockCollision([]);
// Runs the same two steps per frame as game.js: decide, then move through solids.
function chase({from,to,collision=open,trees=[],covers=[],steering=true,seconds=14,visible=()=>true,each=()=>{}}){
 const steer=steering?createNavigator({terrain:flat,getCollision:()=>collision,trees,covers}):undefined;
 const m=createEnemy({id:'m',...from}),p={yaw:0,moving:false,hidden:false,...to};m.state='chase';m.lastX=p.x;m.lastZ=p.z;
 for(let t=0;t<seconds;t+=1/30){const {x,z}=m;updateEnemy(m,p,{steer,visible:visible(m,p),canLeapTo:()=>false},1/30);const q=resolvePursuerMotion(x,z,m.x-x,m.z-z,{terrain:flat,collision,trees,covers,keepOutOfBunkers:true});m.x=q.x;m.z=q.z;each(m);if(['windup','retreat'].includes(m.state))break;}
 return m;
}
const boulder=(x,z,w,d)=>{const h=6,t=[];for(const [a,b,c] of [[[-w,-d],[w,-d],[w,d]],[[-w,-d],[w,d],[-w,d]]])for(const [px,pz] of [a,b,c])t.push(x+px,h,z+pz);return {kind:'mesh',asset:'test',x,z,scale:Math.max(w,d)*3,angle:0,triangles:new Float32Array(t)};};
test('a creature walks around a large rock that used to stop it',()=>{const collision=createRockCollision([boulder(0,0,3,9)]),setup={from:{x:14,z:0},to:{x:-14,z:0},collision};assert.equal(chase({...setup,steering:false}).state,'chase','without a route it stays stuck');assert.equal(chase(setup).state,'windup');});
test('a creature reaches the far side of every house without entering a wall',()=>{for(const b of LANDMARK_SOLIDS.filter(b=>b.halfX===9)){const m=chase({from:{x:b.x,z:b.z+b.halfZ+3},to:{x:b.x,z:b.z-b.halfZ-3},each:m=>assert.equal(insideLandmark(m.x,m.z,.2),false)});assert.equal(m.state,'windup',`house at ${b.x},${b.z}`);}});
test('routes go around bunkers and never through the doorway',()=>{for(const b of BUNKERS)chase({from:{x:b.x+.5,z:b.z+9},to:{x:b.x-.5,z:b.z-9},each:m=>assert.equal(onBunkerFootprint(m.x,m.z),false)});const b=BUNKERS[0];let p={x:b.x,z:b.z+7};for(let i=0;i<80;i++)p=resolvePursuerMotion(p.x,p.z,0,-.15,{terrain:flat,collision:open,trees:[],keepOutOfBunkers:true});assert.equal(onBunkerFootprint(p.x,p.z),false,'an open door stays closed to creatures');});
test('a row of trunks with a gap is solved, and a sealed target ends in a stop',()=>{const trees=[];for(let z=-10;z<=10;z+=2)if(z!==8)trees.push({x:0,z});trees.push({x:0,z:12});assert.equal(chase({from:{x:12,z:0},to:{x:-12,z:0},trees}).state,'windup');const ring=Array.from({length:40},(_,i)=>({x:Math.cos(i*Math.PI/20)*11,z:Math.sin(i*Math.PI/20)*11}));const m=chase({from:{x:25,z:0},to:{x:0,z:0},trees:ring,seconds:5});assert.ok(Math.hypot(m.x,m.z)>=11);});
test('open ground is still a straight line at full speed',()=>{const m=chase({from:{x:40,z:0},to:{x:0,z:0},seconds:3});assert.ok(Math.abs(m.z)<1e-6);assert.ok(Math.abs(40-m.x-ENEMY_CHASE_SPEED*3)<.5);});
test('losing sight on a detour gives time to round the corner, but hiding still works',()=>{const run=hidden=>{const m=createEnemy({id:'m',x:30,z:0}),p={x:0,z:0,yaw:0,hidden};m.state='chase';m.lastX=0;m.lastZ=0;let t=0;while(m.state==='chase'&&t<20){updateEnemy(m,p,{visible:false,steer:(e)=>({x:e.x,z:e.z+1,detour:true})},.1);t+=.1;}return t;};assert.ok(run(true)<2.8);assert.ok(run(false)>5&&run(false)<7);});
