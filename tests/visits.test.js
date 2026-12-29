import test from 'node:test';
import assert from 'node:assert/strict';
import {createVisits,PING,STEPS} from '../src/visits.js';
import {MISSION_FLAGS} from '../src/missions.js';
import {LANDMARKS} from '../src/world.js';
const HOST='risticandjela.github.io';
function setup(more={}){const sent=[];const visits=createVisits({host:HOST,account:'test',send:url=>sent.push(new URL(url)),...more});return {visits,sent,names:()=>sent.map(u=>u.searchParams.get('p'))};}
const game=(mode='playing',flags=[],x=0,z=520)=>({mode,x,z,missions:{flags}});
const play=(v,g,seconds)=>{for(let i=0;i<seconds;i++)v.update(g,1);};
test('nothing is counted without an account, away from the public address, in a preview or by a robot',()=>{
 for(const more of [{account:''},{host:'localhost'},{host:undefined},{preview:true},{robot:true}]){const {visits,sent}=setup(more);visits.arrive();play(visits,game(),700);assert.equal(sent.length,0);assert.equal(visits.on,false);}});
test('a visit says where nothing of the address',()=>{const {visits,sent}=setup({search:'?location=nino&word=abc&weather=night',onConsole:true});visits.arrive();play(visits,game('intro'),3);
 assert.deepEqual(sent.map(u=>u.searchParams.get('p')),['/game','on an Xbox','reached the plane']);assert.equal(sent[0].origin+sent[0].pathname,'https://test.goatcounter.com/count');
 for(const u of sent){assert.ok(!/nino|abc|night|location|word/.test(u.href));for(const k of u.searchParams.keys())assert.ok(['p','e','ns','rnd'].includes(k),k);}});
test('the link for one person is counted apart',()=>{const {visits,names}=setup({search:'?gift'});visits.arrive();play(visits,game('intro'),1);assert.deepEqual(names(),['/gift','gift: reached the plane']);});
test('time is told every five minutes of play, and menus do not count',()=>{const {visits,sent,names}=setup();play(visits,game('pause'),PING*2);play(visits,game('start'),PING*2);assert.equal(sent.length,0);
 play(visits,game(),PING*3);assert.equal(names().filter(n=>n==='5 more minutes').length,3);assert.ok(sent.filter(u=>u.searchParams.get('p')==='5 more minutes').every(u=>u.searchParams.get('ns')==='true'));
 assert.equal(names().filter(n=>n==='stayed 15 minutes').length,1);const before=sent.length;visits.update(game(),86400);assert.equal(sent.length,before,'a sleeping computer is not playing');});
test('progress is told once, and what was saved earlier is not told again',()=>{const {visits,names}=setup();const g=game('playing',['camp']);play(visits,g,5);assert.deepEqual(names(),[]);
 g.missions.flags.push('rave');play(visits,g,5);assert.deepEqual(names(),['reached the stage']);const v=LANDMARKS.find(l=>l.id==='village');Object.assign(g,{x:v.x,z:v.z});play(visits,g,5);assert.deepEqual(names(),['reached the stage','reached the village']);});
test('a new game tells every step from the plane on',()=>{const {visits,names}=setup();play(visits,game('intro'),5);play(visits,game('playing',['camp','bunker','ridge','rave','sled_down'],-1000,260),5);play(visits,game('ending'),5);play(visits,game('playing',['ended']),5);
 assert.equal(names().length,STEPS.length);for(const f of ['camp','bunker','ridge','rave','sled_down','ended'])assert.ok(MISSION_FLAGS.includes(f));});
test('a counter that is blocked or missing never reaches the game',async()=>{const kept=globalThis.fetch;try{
 for(const broken of [()=>Promise.reject(Error('blocked')),()=>{throw Error('no');},undefined]){globalThis.fetch=broken;const v=createVisits({host:HOST,account:'test'});v.arrive();play(v,game(),400);await new Promise(r=>setImmediate(r));}
}finally{globalThis.fetch=kept;}});
