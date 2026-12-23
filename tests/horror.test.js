import test from 'node:test';
import assert from 'node:assert/strict';
import {BUNKERS,insideBunker,nearBunker,makeBunkerGeometry,resolveBunkerMotion} from '../src/bunkers.js';
import {createHorrorDirector,advanceHorrorDirector} from '../src/horror.js';
import {createEnemy,updateEnemy} from '../src/enemy.js';
import {createCombat,beginSwing,advanceSwing} from '../src/combat.js';
import {ROUTES} from '../src/world.js';
function rng(items){let i=0;return ()=>items[i++]??.9;}
function scenario(values){const d=createHorrorDirector(rng(values));d.remaining=0;const m=createEnemy({id:'main',x:1200,z:1200});const p={x:0,z:0,yaw:0,monsters:[m],hidden:false,climb:null,grab:null,inBunker:false};return {d,p,options:{findSpot:()=>({x:0,z:-25}),canSpawn:()=>true}};}
test('seven 3D bunkers have an open doorway and collidable walls',()=>{
 assert.equal(BUNKERS.length,7);assert.ok(makeBunkerGeometry().data.length>100);
 for(const b of BUNKERS){assert.ok(nearBunker(b.x,b.z));assert.ok(insideBunker(b.x,b.z));
  const entrance=resolveBunkerMotion(b.x,b.z+7,0,-7,[b]);assert.ok(insideBunker(entrance.x,entrance.z,[b]));
  const side=resolveBunkerMotion(b.x-7,b.z,7,0,[b]);assert.equal(side.blocked,true);assert.ok(side.x<b.x-4);
  const back=resolveBunkerMotion(b.x,b.z-7,0,7,[b]);assert.equal(back.blocked,true);assert.ok(back.z<b.z-4);
  const exit=resolveBunkerMotion(b.x,b.z,0,7,[b]);assert.ok(exit.z>b.z+5);
 }
});
test('fog can scare without spawning and the next scare is a real creature',()=>{
 const {d,p,options}=scenario([.1,.9,.9]);let e=advanceHorrorDirector(d,p,.01,options);assert.equal(e[0].type,'fog');assert.equal(p.monsters.length,1);assert.ok(d.fogRemaining>0);
 d.remaining=0;e=advanceHorrorDirector(d,p,.01,options);assert.equal(e[0].type,'ambush');assert.equal(e[0].count,1);assert.equal(p.monsters[0].state,'emerging');updateEnemy(p.monsters[0],p,{},4.01);assert.equal(p.monsters[0].state,'watch');
});
test('different encounters produce one, two or three chasing creatures',()=>{
 for(const [random,count] of [[[.9,.9,.9],1],[[.9,.1,.9,.9],2],[[.9,.1,.1,.9],3]]){const {d,p,options}=scenario(random);const events=advanceHorrorDirector(d,p,.01,options);assert.equal(events[0].count,count);assert.equal(p.monsters.length,count);for(const m of p.monsters){assert.equal(m.state,'emerging');updateEnemy(m,p,{},4.01);assert.equal(m.state,'watch');}}
});
test('horn is selected at 10 percent of dangerous encounters and releases a grab',()=>{
 let selected=0;for(let i=0;i<100;i++){const {d,p,options}=scenario([.9,.9,(i+.5)/100]);advanceHorrorDirector(d,p,.01,options);const events=advanceHorrorDirector(d,p,5.1,options);if(events.some(e=>e.type==='horn'))selected++;}assert.equal(selected,10);
 const {d,p,options}=scenario([.9,.1,.1,.05]);advanceHorrorDirector(d,p,.01,options);p.grab={enemy:p.monsters[0],remaining:2,presses:0};for(const m of p.monsters)m.state='chase';const e=advanceHorrorDirector(d,p,5.1,options);assert.equal(e[0].type,'horn');assert.equal(p.grab,null);assert.ok(p.monsters.every(m=>m.state==='called'));assert.ok(p.monsters.every(m=>Math.hypot(m.targetX,m.targetZ)>150));
 const m=p.monsters[0],before=Math.hypot(m.x-p.x,m.z-p.z);for(let i=0;i<100;i++)assert.deepEqual(updateEnemy(m,p,{},.1),[]);assert.ok(Math.hypot(m.x-p.x,m.z-p.z)>before+40);
 const c=createCombat();beginSwing(c);const stun=m.stunRemaining;advanceSwing(c,{x:m.x,z:m.z+2,yaw:0},[m],.2);assert.equal(m.stunRemaining,stun);assert.equal(m.state,'called');
});
test('bunkers stop attacks and prevent new jump scares while player is inside',()=>{
 const m=createEnemy({id:'x',x:2,z:0}),p={x:0,z:0,inBunker:true};m.state='windup';m.attackType='swipe';m.timer=0;assert.deepEqual(updateEnemy(m,p,{},.1),[]);assert.notEqual(m.state,'windup');
 const {d,p:player,options}=scenario([.9,.9,.05]);player.inBunker=true;assert.deepEqual(advanceHorrorDirector(d,player,90,options),[]);assert.equal(player.monsters[0].x,1200);
});

test('bunker walls leave the existing main routes unobstructed',()=>{for(const line of ROUTES)for(let i=1;i<line.length;i++){const [ax,az]=line[i-1],[bx,bz]=line[i],n=Math.ceil(Math.hypot(bx-ax,bz-az));for(let j=0;j<n;j++){const x=ax+(bx-ax)*j/n,z=az+(bz-az)*j/n;const move=resolveBunkerMotion(x,z,(bx-ax)/n,(bz-az)/n);assert.equal(move.blocked,false,`route is blocked near ${x},${z}`);}}});
