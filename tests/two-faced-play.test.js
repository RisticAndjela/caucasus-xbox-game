// Plays the two-faced encounters through the real game loop with simulated input.
import test from 'node:test';
import {readFileSync,existsSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');const validIds=new Set([...html.matchAll(/id="([^"]+)"/g)].map(m=>m[1]));
import assert from 'node:assert/strict';
import {groundHeightAt} from '../src/world.js';
import {BUNKERS} from '../src/bunkers.js';
import {createMissionState} from '../src/missions.js';
import {createEnemy} from '../src/enemy.js';
import {makeEnvironmentProps} from '../src/environment.js';
import {createRockCollision,surfaceHeightAt} from '../src/climbing.js';
const listeners=new Map();let time=0,scheduled=null;
const on=(type,cb)=>{if(!listeners.has(type))listeners.set(type,[]);listeners.get(type).push(cb);};
const fire=(type,event={})=>{for(const fn of listeners.get(type)||[])fn({code:'',preventDefault(){},...event});};
const noop=()=>{};
const context2d=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(t,k)=>k in t?t[k]:noop,set:(t,k,v)=>(t[k]=v,true)});
let shaderId=0;
const fakeGl=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:()=>0,createShader:()=>({id:shaderId++}),createProgram:()=>({}),createBuffer:()=>({}),getUniformLocation:()=>({})},{get:(t,k)=>k in t?t[k]:noop});
function element(id){return {id,value:'',focus:noop,blur:noop,getBoundingClientRect:()=>({left:0,top:0,width:1000,height:720}),width:id==='full-map'?1000:160,height:id==='full-map'?720:160,clientWidth:1280,clientHeight:720,textContent:'',style:{},classList:{toggle:noop,add:noop,remove:noop},getContext:(type)=>type==='webgl'?fakeGl:context2d,addEventListener:(type,cb)=>on(`${id}:${type}`,cb),requestPointerLock:noop};}
const nodes=new Map();globalThis.document={getElementById(id){if(!validIds.has(id))throw new Error('Missing real HTML element: '+id);if(!nodes.has(id))nodes.set(id,element(id));return nodes.get(id);},createElement:()=>element('generated'),addEventListener:on,body:{focus:noop},exitPointerLock:noop,pointerLockElement:null};
globalThis.window=globalThis;window.addEventListener=on;window.devicePixelRatio=1;globalThis.requestAnimationFrame=fn=>{scheduled=fn;};Object.defineProperty(globalThis,'performance',{configurable:true,value:{now:()=>time}});
const pad={connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false}))};let plugged=false;
Object.defineProperty(globalThis,'navigator',{configurable:true,value:{getGamepads:()=>plugged?[pad]:[]}});
const stored=new Map();globalThis.localStorage={getItem:k=>stored.get(k)||null,setItem:(k,v)=>stored.set(k,v),removeItem:k=>stored.delete(k)};
const loadedImages=[];globalThis.Image=class{set src(url){loadedImages.push(url);this.onload?.();}};
// Load the real packaged meshes so controller tests exercise actual collision.
globalThis.fetch=async url=>{try{const b=readFileSync(new URL('../'+url.replace(/^\.\//,''),import.meta.url));return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};}catch{return {ok:false};}};
await import('../src/game.js');
await new Promise(resolve=>setImmediate(resolve));
function tick(n=1){for(let i=0;i<n;i++){time+=16;const fn=scheduled;assert.ok(fn);fn(time);}}
function key(code){fire('keydown',{code});tick();fire('keyup',{code});tick();}
const g=()=>__caucasus;
const put=(x,z,yaw=0)=>{const s=g();Object.assign(s,{x,z,yaw,pitch:0,vy:0,grounded:true,climb:null,grab:null});s.y=groundHeightAt(x,z)+1.75;};
const quiet=()=>{const s=g();s.monsters.length=0;s.horrorDirector.active=null;s.horrorDirector.remaining=1000;s.watcher.cooldown=1000;s.watcher.figure=null;};
const at=id=>{const o=g().objects.find(o=>o.id===id);put(o.x,o.z);return o;};
const text=id=>nodes.get(id).textContent;
test('Vakho, the lane and Tamar can be played through with real controls and are saved',()=>{
 tick();key('Enter');fire('keydown',{code:'Enter'});tick(60);fire('keyup',{code:'Enter'});tick(60);quiet();at('vakho');key('KeyE');assert.equal(g().mode,'inspect');assert.match(text('inspect-text'),/says your name/);key('Digit1');assert.equal(g().bonds.bell,true);key('KeyE');assert.equal(g().mode,'playing');
 at('vakho');key('KeyE');assert.match(text('inspect-text'),/closed at the far end/);key('Digit2');key('KeyE');
 put(-500,232,0);tick(3);assert.equal(g().walk.phase,'back');g().yaw=Math.PI;fire('keydown',{code:'KeyW'});let n=0;while(!g().missions.flags.includes('walk_out')&&n++<1500)tick();fire('keyup',{code:'KeyW'});assert.equal(g().bonds.walk,'kept',`stopped at ${g().x},${g().z}`);assert.ok(g().missions.completed.includes('walk'));
 quiet();at('vakho');key('KeyE');key('Digit1');key('KeyE');at('tamar');g().survival.health=20;const hour=g().weather.hour;key('KeyE');key('Digit1');assert.equal(g().survival.health,100);assert.ok(Math.abs((g().weather.hour-hour+24)%24-5)<.1);key('KeyE');
 at('vakho');key('KeyE');key('Digit1');assert.ok(g().missions.completed.includes('debt'));key('KeyE');tick(2);assert.equal(g().objects.find(o=>o.id==='tamar').hidden,true);
 assert.equal(JSON.parse(stored.get('caucasus-incident-save-v1')).bonds.stage.vakho,'named');key('KeyJ');assert.match(text('journal-text'),/Tamar’s fire is out/);key('KeyJ');
});
test('turning around in the lane reveals a figure standing behind Filip',()=>{const s=g();quiet();s.missions=createMissionState();s.bonds.stage.vakho='walking';s.bonds.walk='';put(-500,232,0);tick(3);s.yaw=Math.PI;tick(3);put(-500,255,Math.PI);tick(3);s.yaw=0;tick(2);assert.equal(s.bonds.walk,'looked');const f=s.watcher.figure;assert.ok(f);assert.ok(f.z<s.z&&s.z-f.z<10);const hp=s.survival.health;tick(200);assert.equal(s.watcher.figure,null);assert.equal(s.survival.health,hp);});
test('knocking at a real bunker can be answered with E and never attacks',()=>{const s=g(),b=BUNKERS[0];quiet();s.missions=createMissionState();s.weather.hour=23;put(b.x,b.z);let n=0;while(s.knock.phase!=='waiting'&&n++<3000)tick();assert.equal(s.knock.kind,'three');const hp=s.survival.health;key('KeyE');assert.equal(s.mode,'inspect');assert.match(text('inspect-text'),/boots are yours/);assert.ok(s.missions.flags.includes('knock_three'));assert.equal(s.survival.health,hp);key('KeyE');assert.equal(s.mode,'playing');});
test('the cow takes one fatal blow in Filip’s place without returning him to a checkpoint',()=>{const s=g();quiet();s.weather.hour=12;s.victims=[];s.bonds.stage.cow='bonded';put(0,520);const m=createEnemy({id:'fatal',x:2,z:520});Object.assign(m,{state:'windup',timer:.01,attackType:'swipe'});s.monsters.push(m);s.survival.health=5;s.checkpoint={x:550,z:725};tick(4);assert.equal(s.survival.health>=30,true);assert.ok(Math.abs(s.x)<5);assert.equal(m.state,'retreat');assert.deepEqual(s.victims,['cow']);quiet();});
test('the horse leads through the real game loop to its shelter',()=>{const s=g();quiet();s.missions=createMissionState();delete s.bonds.stage.trail_horse;const h=at('trail_horse');key('KeyE');key('Digit1');key('KeyE');let n=0;while(!s.missions.flags.includes('horse_led')&&n++<4000){put(h.x+3,h.z);tick();}assert.ok(s.missions.flags.includes('horse_led'));quiet();at('trail_horse');key('KeyE');key('Digit2');assert.ok(s.missions.completed.includes('horse'));key('KeyE');});
test('photograph sites appear after the camera and complete the last frame',()=>{const s=g();quiet();s.missions=createMissionState();tick();assert.equal(s.objects.find(o=>o.id==='frame_1').hidden,true);s.missions.flags.push('camera');tick();for(const id of ['frame_1','frame_2','frame_3']){at(id);key('KeyE');assert.equal(s.mode,'inspect');assert.match(text('inspect-title'),/PHOTOGRAPH/,id);key('KeyE');quiet();}assert.ok(s.missions.completed.includes('frames'));});
test('the watcher appears in ordinary play without a message, outside the view',()=>{const s=g();quiet();s.missions.pendingScenes=[];put(0,520,0);nodes.get('message').textContent='';s.watcher.cooldown=.01;let n=0;while(!s.watcher.figure&&n++<600)tick();assert.ok(s.watcher.figure,'an open place near the start should offer a spot');assert.equal(nodes.get('message').textContent,'');});

test('questions can be asked by keyboard and controller while the decision stays open',()=>{const s=g();quiet();s.story={};s.talk={heard:[]};s.pins=[];s.missions=createMissionState();s.missions.pendingScenes=[];plugged=false;at('dato');key('KeyE');assert.equal(s.mode,'inspect');assert.match(text('story-choice-a-text'),/Sit and listen/);assert.match(text('story-topic-0-text'),/third time/);assert.equal(text('story-topic-0-key'),'3');key('Digit3');assert.deepEqual(s.talk.heard,['dato.bell']);assert.match(text('inspect-text'),/burned them/);assert.equal(s.mode,'inspect');
 key('Digit4');assert.match(text('inspect-text'),/Irakli/);assert.ok(s.pins.some(p=>p.name==='Irakli’s backpack'));key('Digit1');assert.equal(s.story.dato,'listen');assert.equal(text('story-topic-0-key'),'1');const kit=s.survival.inventory.medkit;key('Digit1');assert.equal(s.survival.inventory.medkit,kit);assert.ok(s.talk.heard.includes('dato.gio'));
 plugged=true;tick();const press=i=>{pad.buttons[i].pressed=true;tick();pad.buttons[i].pressed=false;tick();};press(1);assert.equal(s.mode,'playing');at('luka');press(5);assert.equal(s.mode,'inspect');press(13);press(13);press(0);assert.deepEqual(s.talk.heard.at(-1),'luka.count');assert.equal(s.story.luka,undefined);press(2);assert.equal(s.story.luka,'ask');press(1);plugged=false;tick();if(s.mode==='pause')key('Escape');
 assert.deepEqual(JSON.parse(stored.get('caucasus-incident-save-v1')).talk,s.talk);key('KeyJ');assert.match(text('journal-text'),/Luka: three of the twelve/);key('KeyJ');});

test('a low door in a shelter leads to a place that is a long walk away, and can be taken back',()=>{const s=g();quiet();s.mode='playing';s.climb=null;s.grab=null;s.missions=createMissionState();plugged=false;const b=BUNKERS[3];put(b.x,b.z-1);tick(2);assert.ok(s.missions.flags.includes('way_3'));const hour=s.weather.hour;key('KeyE');assert.equal(s.mode,'inspect');assert.equal(text('inspect-title'),'A LOW DOOR');assert.match(text('story-choice-a-text'),/do not know/);key('Digit1');assert.equal(s.mode,'playing');assert.ok(Math.hypot(s.x-b.x,s.z-b.z)>900);assert.ok(Math.abs((s.weather.hour-hour+24)%24-.6)<.05);assert.deepEqual(s.missions.flags.filter(f=>/way|passage/.test(f)),['way_3','passage_0','way_7']);
 tick(500);quiet();key('KeyE');assert.match(text('inspect-text'),/SO KIND/);assert.match(text('story-choice-b-text'),/middle of the valley/);key('Digit2');assert.ok(Math.hypot(s.x-b.x,s.z-b.z)<1);assert.equal(s.mode,'playing');put(b.x,b.z-6.5);tick();key('KeyE');assert.equal(s.mode,'playing','the door cannot be reached through the wall');});
test('leaving the weather station with both things brings the voice, and what it does is never drawn as a creature',()=>{const s=g();quiet();s.mode='playing';s.missions=createMissionState();s.missions.flags.push('map','gear');s.survival.mapFragment=s.survival.climbingGear=true;put(930,-535);tick(2);assert.equal(s.blackness.visit?.id,'voice');assert.ok(s.monsters.length===0);let n=0;while(s.blackness.visit&&n++<2200)tick();assert.ok(s.missions.completed.includes('route'));});
test('the clues along the trails open the story of the winter and are kept in the journal',()=>{const s=g();quiet();s.mode='playing';s.missions=createMissionState();for(const id of ['winter_table','winter_scale','winter_letter','winter_seat']){at(id);tick();key('KeyE');assert.equal(s.mode,'inspect',id);key('KeyE');quiet();}assert.ok(s.missions.completed.includes('winter'));key('KeyJ');assert.match(text('journal-text'),/THE SHEEP SCALE/);key('KeyJ');});
