import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnemy,updateEnemy} from '../src/enemy.js';
import {createCombat,beginSwing,advanceSwing} from '../src/combat.js';
import {choosePrey,canBePrey,chasingBehind,updateGroundMist} from '../src/prey.js';
import {snapshotGame,validateSnapshot,applySnapshot} from '../src/save.js';
import {makeObjects} from '../src/objects.js';
import {createMissionState} from '../src/missions.js';
import {createSurvival} from '../src/survival.js';
import {START,groundHeightAt} from '../src/world.js';

const player={x:0,z:0,yaw:0,hidden:false,moving:false};
test('with a sabre that kills, three light hits or two heavy hits kill, and dead creatures cannot attack',()=>{
 for(const [kind,hits] of [['light',3],['heavy',2]]){const m=createEnemy({id:'m',x:0,z:-1});const c=createCombat();for(let i=0;i<hits;i++){m.x=0;m.z=-1;c.remaining=0;assert.ok(beginSwing(c,kind));assert.equal(advanceSwing(c,player,[m],.4,true),1);}assert.equal(m.health,0);assert.equal(m.state,'dead');assert.equal(c.lastResult,'KILLED');assert.deepEqual(updateEnemy(m,player,{visible:true},7),[]);assert.equal(m.deathRemaining,0);c.remaining=0;beginSwing(c);assert.equal(advanceSwing(c,player,[m],.3),0);}
});
test('pursuit ends after lost sight or after a prolonged chase',()=>{
 const m=createEnemy({id:'m',x:30,z:0});m.state='chase';m.lastX=0;m.lastZ=0;let events=[];for(let i=0;i<26;i++)events.push(...updateEnemy(m,player,{visible:false},.1));assert.equal(m.state,'retreat');assert.ok(events.some(e=>e.type==='lost'));
 m.state='chase';m.x=30;m.z=0;m.pursuitTime=44.95;events=updateEnemy(m,player,{visible:true,canLeapTo:()=>false},.1);assert.equal(m.state,'retreat');assert.ok(events.some(e=>e.type==='gave_up'));
});
test('creature can hunt and consume a cow independently of a distant player',()=>{
 const m=createEnemy({id:'m',x:20,z:0}),cow={id:'cow',kind:'npc',x:21,z:0},world={victims:[]};const env={findPrey:e=>choosePrey(e,player,[cow],world),getPrey:id=>id===cow.id?cow:null,visible:true};
 let events=updateEnemy(m,player,env,.1);assert.equal(m.state,'prey_hunt');assert.equal(events[0].id,'cow');events=updateEnemy(m,player,env,.1);assert.equal(m.state,'prey_feed');assert.equal(events[0].type,'prey_attacked');events=updateEnemy(m,player,env,6.1);assert.equal(events[0].type,'prey_eaten');assert.equal(m.state,'retreat');
 assert.equal(canBePrey({id:'nino',kind:'npc'},world),false);assert.equal(canBePrey({id:'trail_horse',kind:'npc'},world),true);assert.equal(canBePrey(cow,{victims:['cow']}),false);
});
test('only an actively chasing creature behind the player is indicated',()=>{
 const m=createEnemy({id:'m',x:0,z:10});m.state='chase';assert.equal(chasingBehind(m,player),true);m.z=-10;assert.equal(chasingBehind(m,player),false);m.z=10;m.state='emerging';assert.equal(chasingBehind(m,player),false);m.state='prey_feed';assert.equal(chasingBehind(m,player),false);m.state='dead';assert.equal(chasingBehind(m,player),false);
});
test('ground fog rises before the creature emerges and clears after it dies or leaves',()=>{
 const m=createEnemy({id:'m',x:0,z:0});m.state='emerging';assert.ok(updateGroundMist(m,1)>0);updateGroundMist(m,4);assert.equal(m.groundFog,1);m.state='dead';updateGroundMist(m,3);assert.equal(m.groundFog,0);m.state='emerging';updateGroundMist(m,2);m.state='retreat';updateGroundMist(m,3);assert.equal(m.groundFog,0);
});
test('victims and defeated creature persist; older saves stay compatible',()=>{
 const make=()=>({objects:makeObjects(),checkpoint:{...START},camera:'third',clues:[],survival:createSurvival(),missions:createMissionState(),pins:[],story:{},victims:[],monsters:[createEnemy({id:'m',x:0,z:0})],horrorDirector:{remaining:2}});const a=make();a.victims=['cow','trail_horse'];a.monsters[0].state='dead';const raw=snapshotGame(a),saved=validateSnapshot(raw,a.objects),b=make();applySnapshot(b,saved,groundHeightAt);assert.deepEqual(b.victims,a.victims);assert.equal(b.monsters[0].state,'dead');assert.equal(b.horrorDirector.remaining,120);assert.equal(validateSnapshot({...raw,victims:['nino']},a.objects),null);delete raw.victims;delete raw.primaryDefeated;assert.deepEqual(validateSnapshot(raw,a.objects).victims,[]);
});
