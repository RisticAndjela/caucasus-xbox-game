import test from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../src/dinner.js';
import * as G from '../src/dinner-geometry.js';
import {MISSION_FLAGS,MISSIONS} from '../src/missions.js';
import {DOORS,createDoors,advanceDoors} from '../src/doors.js';
import {insideLandmark} from '../src/landmarks.js';
import {TALK} from '../src/talk.js';
import {EVENT_SOUNDS} from '../src/audio.js';
const still={forward:0,side:0,yaw:0},run=(h,seconds,input=still)=>{const out=[];for(let t=0;t<seconds;t+=.05)out.push(...D.advanceHouse(h,input,.05));return out;};
const RIGHT=Object.fromEntries(D.PLACES.filter(p=>p.who).map(p=>[p.id,p.who]));
const lay=(h,table)=>{for(const [id,name] of Object.entries(table))D.putCard(h,id,name);};
test('there is exactly one table that is right, and it opens the door',()=>{
 assert.deepEqual(Object.values(RIGHT).sort(),[...D.PEOPLE].sort());assert.equal(D.PLACES.find(p=>p.id==='best').who,null);
 const h=D.beginHouse(D.createHouse());D.readClue(h,'cards');lay(h,RIGHT);const heard=run(h,20);assert.equal(h.stage,'leave');assert.ok(h.open);assert.equal(heard.filter(e=>e.name==='chair').length,4,'four chairs, and none for him');assert.equal(D.chairAt(h,4).gone,true);assert.ok(heard.filter(e=>e.type==='say').length>=3);});
test('a wrong table keeps whoever sits right and gives the rest back',()=>{
 const h=D.beginHouse(D.createHouse());D.readClue(h,'cards');lay(h,{fire:'ZAZA',books:'MZIA',spoon:'ETERI',shelf:'SANDRO',best:'FILIP'});run(h,8);assert.equal(h.stage,'look');assert.deepEqual(h.seated,['fire','spoon']);assert.deepEqual(h.hand,['MZIA','SANDRO','FILIP']);assert.equal(h.open,false);
 lay(h,{books:'SANDRO',shelf:'MZIA',dish:'FILIP'});run(h,20);assert.ok(h.open);});
test('a card can be changed or taken away, and there are never more than six choices',()=>{
 const h=D.beginHouse(D.createHouse());assert.equal(D.placeChoices(h,'fire').choices.length,0);D.readClue(h,'cards');for(const p of D.PLACES)assert.ok(D.placeChoices(h,p.id).choices.length<=6);
 D.putCard(h,'best','FILIP');assert.ok(D.placeChoices(h,'best').choices.length<=6);D.putCard(h,'best','ZAZA');assert.ok(h.hand.includes('FILIP'));D.putCard(h,'best',null);assert.equal(h.hand.length,5);assert.match(D.liftPlate(h),/will not ask/);});
test('whoever is stuck gets signs, until the answer is all but said',()=>{
 const h=D.beginHouse(D.createHouse());let heard=run(h,69);assert.equal(heard.filter(e=>e.type==='say').length,0);heard=run(h,5);assert.ok(h.sign&&heard.some(e=>e.name==='house_tap'));
 D.readClue(h,'cards');for(const c of D.CLUES)D.readClue(h,c.id);const said=run(h,900).filter(e=>e.type==='say').map(e=>e.text).join(' ');assert.match(said,/on the books/);
 lay(h,{books:'SANDRO',spoon:'ETERI',fire:'ZAZA',shelf:'MZIA',best:'FILIP'});run(h,8);const last=run(h,300).filter(e=>e.type==='say').map(e=>e.text).join(' ');assert.match(last,/only four of us/);assert.match(last,/does not need a chair/);});
test('he can walk to everything and see it, and never through the furniture',()=>{
 const h=D.beginHouse(D.createHouse()),step=.15,seen=new Map([['0,0',[h.x,h.z]]]),queue=[[0,0]],spots=[];
 while(queue.length){const [i,k]=queue.shift(),[x,z]=seen.get(i+','+k);spots.push([x,z]);for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const id=(i+a)+','+(k+b);if(seen.has(id))continue;h.x=x;h.z=z;if(D.walkInside(h,a*step,b*step)>step*.98){seen.set(id,[h.x,h.z]);queue.push([i+a,k+b]);}}}
 assert.ok(spots.length>400,'room to walk: '+spots.length);for(const [x,z] of spots)for(const b of D.FURNITURE)assert.ok(!(x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ));
 const things=[...D.CLUES.map(c=>[c.id,c]),...D.PLACES.map(p=>[p.id,{x:p.x,y:D.TABLE.top,z:p.z}]),['door',D.DOOR]];
 for(const [id,o] of things){const good=spots.filter(([x,z])=>{h.x=x;h.z=z;return D.lookedAt(h,Math.atan2(o.x-x,z-o.z),Math.atan2(o.y-D.ROOM.eye,Math.hypot(o.x-x,o.z-z)))?.id===id;});assert.ok(good.length>=12,id+' '+good.length);}});
test('chairs turn only while he does not look at them',()=>{
 const h=D.beginHouse(D.createHouse());h.x=0;h.z=1.6;run(h,40);assert.equal(h.turn[1],0);assert.equal(h.turn[2],0);run(h,10,{...still,yaw:Math.PI});assert.ok(h.turn.some(v=>Math.abs(v)>.05));});
test('the house is where he can stand, has its own hint, and nobody knocks there',()=>{
 assert.equal(insideLandmark(D.STEP.x,D.STEP.z,.35),false);assert.ok(D.DINNER_FLAGS.every(f=>MISSION_FLAGS.includes(f)));assert.ok(MISSIONS.includes(D.DINNER_MISSION));
 const open=f=>({flag:id=>id===f,heard:()=>false,stage:()=>null});assert.ok(TALK.dato.next.some(([when,line])=>when(open('x'))&&!when(open('dinner_out'))&&/last house/.test(line)));
 const door=DOORS.find(o=>o.id===D.HOME.door),d=createDoors(),game={x:door.x,z:door.z,missions:{flags:[]}};for(let t=0;t<30;t+=.05)advanceDoors(d,game,.05);assert.notEqual(d.door?.id,D.HOME.door);});
test('nothing written in the house says the secret',()=>{
 const all=JSON.stringify([D.CLUES,D.PLACES,D.LIFT,D.LEAVING,D.DINNER_NOTE,D.DINNER_MISSION]);assert.doesNotMatch(all,/creature|every autumn|every year|we ate him|we killed|you are the/i);});
test('every shape is whole and every sound exists',()=>{
 for(const [name,make] of Object.entries(G).filter(([k])=>k.startsWith('make'))){const made=make('FILIP');for(const g of made.data?[made]:Object.values(made)){const n=/Papers|Card/.test(name)?33:27;assert.ok(g.data.length&&g.data.length%n===0,name);assert.ok(g.data.every(Number.isFinite),name);}}
 for(const e of ['chair','cutlery','match','candles_out','house_tap','house_step','hatch','low','chew','breath_near','steps_above'])assert.ok(EVENT_SOUNDS[e],e);});
