import test from 'node:test';import assert from 'node:assert/strict';
import {FINDS,PHOTOS,WAYS,WINTER_OBJECTS,WINTER_FLAGS,PASSAGES,waysFrom,passageLine,wayOut,KNOWN_PASSAGE} from '../src/winter.js';
import {VISITS,VISIT_IDS,createBlackness,beginVisit,advanceVisit,nextVisit,createClaps,advanceClaps,answerClaps} from '../src/blackness.js';
import {MISSION_FLAGS,MISSIONS,createMissionState} from '../src/missions.js';
import {WINTER_VISUALS} from '../src/winter-geometry.js';import {RAVE} from '../src/dread-world.js';
import {makeScenery,groundHeightAt,distanceToTrail} from '../src/world.js';import {makeEnvironmentProps,makeScannedSceneryRocks} from '../src/environment.js';
import {createRockCollision,surfaceHeightAt} from '../src/climbing.js';import {makeFoliage} from '../src/foliage.js';import {insideLandmark} from '../src/landmarks.js';
import {insideBunker} from '../src/bunkers.js';
const player=o=>({mode:'playing',x:0,z:0,yaw:0,inBunker:false,climb:null,grab:null,survival:{lightMode:0},missions:createMissionState(),...o});
/** Plays one visit; move changes the player before each step. */
function play(kind,move=()=>{}){const b=createBlackness(),g=player(),events=[];beginVisit(b,g,{kind,random:()=>.1});for(let i=0;i<4000&&b.visit;i++){move(g,b.visit,i*.05);events.push(...advanceVisit(b,g,.05));}assert.equal(b.visit,null,kind+' ends');return events;}
const touched=e=>e.some(x=>x.type==='touch');
test('every clue can be stood at, is out of rocks and trees, and has something to look at',()=>{const sc={rocks:[],trees:[]};makeScenery(sc);const collision=createRockCollision([...makeEnvironmentProps(),...makeScannedSceneryRocks(sc.rocks)]),trees=[...makeFoliage(),...sc.trees];
 for(const o of WINTER_OBJECTS){if(o.inside)continue;assert.ok(surfaceHeightAt(o.x,o.z,groundHeightAt,collision)-groundHeightAt(o.x,o.z)<.5,o.id+' in rock');assert.ok(!trees.some(t=>Math.hypot(t.x-o.x,t.z-o.z)<4),o.id+' in tree');assert.equal(insideLandmark(o.x,o.z),false,o.id);assert.ok(o.visual==='photo'||WINTER_VISUALS[o.visual]().data.length>100,o.id);}
 for(const f of FINDS)if(f.id!=='winter_seat')assert.ok(distanceToTrail(f.x,f.z)<8,f.id+' should be seen from the trail');});
test('flags are known to the saves, ids are unique, and no text settles what Filip is',()=>{assert.ok(WINTER_FLAGS.every(f=>MISSION_FLAGS.includes(f)));assert.equal(new Set(MISSION_FLAGS).size,MISSION_FLAGS.length);assert.ok(MISSIONS.every(m=>m.needs.every(f=>MISSION_FLAGS.includes(f))));for(const o of [...FINDS,...PHOTOS])assert.doesNotMatch(o.text,/you are dead|you died|you are not Filip|you were eaten/i);});
test('unknown passages come out somewhere new until every one is known',()=>{const flags=['way_0'],seen=new Set(['way_0']);let here='way_0';for(let i=0;i<WAYS.length-1;i++){const way=waysFrom(flags,here)[0].way;assert.ok(!seen.has(way.id));seen.add(way.id);flags.push(way.id);here=way.id;}assert.equal(seen.size,WAYS.length);assert.equal(waysFrom(flags,here).length,WAYS.length-1);
 for(const w of WAYS){const p=wayOut(w);assert.equal(!!insideBunker(p.x,p.z),!!w.inside);assert.equal(insideLandmark(p.x,p.z),false,w.id);}
 const heard=[];for(let i=0;i<PASSAGES.length;i++){const l=passageLine(heard);assert.equal(l.text,PASSAGES[i]);heard.push(l.flag);}assert.equal(passageLine(heard).text,KNOWN_PASSAGE);});
test('no visit in the black fog comes back before all the others have been',()=>{const b=createBlackness(),ids=[];for(let i=0;i<VISIT_IDS.length*2;i++){const id=nextVisit(b);b.used.push(id);ids.push(id);}assert.equal(new Set(ids.slice(0,VISIT_IDS.length)).size,VISIT_IDS.length);for(let i=1;i<ids.length;i++)assert.notEqual(ids[i],ids[i-1]);});
test('each thing in the fog leaves whoever does as the post says, and touches whoever does not',()=>{
 for(const id of VISIT_IDS){const e=play(id);assert.equal(touched(e),false,id);assert.equal(e.at(-1).text,VISITS[id].after);assert.ok(e.some(x=>x.type==='sound'),id+' is heard');for(const x of e)if(x.type==='sound')assert.ok(Math.abs(x.pan)<=1.0001&&x.volume>0&&x.volume<=1.6,id);}
 assert.ok(touched(play('circle',g=>{g.z-=.3;})));
 assert.ok(touched(play('voice',(g,v)=>{const d=Math.hypot(v.x-g.x,v.z-g.z);g.x+=(v.x-g.x)/d*.2;g.z+=(v.z-g.z)/d*.2;})));
 assert.ok(touched(play('breath',(g,v,t)=>{if(t>8)g.yaw=Math.PI;})));
 assert.ok(touched(play('child',g=>{g.survival.lightMode=1;})));
 assert.ok(touched(play('feeding',(g,v)=>{const d=Math.hypot(v.x-g.x,v.z-g.z);g.x+=(v.x-g.x)/d*.2;g.z+=(v.z-g.z)/d*.2;})));
 assert.equal(touched(play('breath',g=>{g.z-=.3;})),false,'walking on is safe while it breathes');
 const b=createBlackness(),g=player();beginVisit(b,g,{kind:'circle'});g.inBunker=true;assert.equal(advanceVisit(b,g,.05)[0].type,'end','a shelter always ends it');
});
test('the stage waits for an answer, comes closer with each one, and takes silence politely',()=>{const g=player({x:RAVE.x,z:RAVE.z});g.missions.flags.push('rave');const run=c=>{const e=[];for(let i=0;i<600&&c.phase!=='waiting'&&c.phase!=='done';i++)e.push(...advanceClaps(c,g,.05));return e;};
 const c=createClaps(),volumes=[];for(let r=0;r<3;r++){const e=run(c).filter(x=>x.type==='clap');assert.equal(e.length,3);volumes.push(e[0].volume);const a=answerClaps(c);assert.equal(!!a.scene,r===2);}assert.ok(volumes[0]<volumes[1]&&volumes[1]<volumes[2]);
 const quiet=createClaps();run(quiet);let e=[];for(let i=0;i<300&&!e.length;i++)e=advanceClaps(quiet,g,.05);assert.equal(e[0].type,'refused');assert.equal(answerClaps(quiet),null);});
