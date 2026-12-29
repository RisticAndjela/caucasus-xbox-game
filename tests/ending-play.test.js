// Plays what the earlier Filips left, and the end of the game, through the real game loop.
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
// The way in opens only once the models are here.
{const {loading}=await import('../src/loading.js');for(let i=0;i<400&&!loading.ready;i++){await new Promise(r=>setTimeout(r,5));time+=10;}assert.ok(loading.ready);}
await new Promise(resolve=>setImmediate(resolve));
function tick(n=1){for(let i=0;i<n;i++){time+=16;const fn=scheduled;assert.ok(fn);fn(time);}}
function key(code){fire('keydown',{code});tick();fire('keyup',{code});tick();}
const g=()=>__caucasus;
const put=(x,z,yaw=0)=>{const s=g();Object.assign(s,{x,z,yaw,pitch:0,vy:0,grounded:true,climb:null,grab:null});s.y=groundHeightAt(x,z)+1.75;};
const quiet=()=>{const s=g();s.monsters.length=0;s.horrorDirector.active=null;s.horrorDirector.remaining=1000;s.watcher.cooldown=1000;s.watcher.figure=null;};
const at=id=>{const o=g().objects.find(o=>o.id===id);put(o.x,o.z);return o;};
const text=id=>nodes.get(id).textContent;
import {YEARS,YEAR_NEEDS} from '../src/years.js';import {DOORS,ROOMS} from '../src/doors.js';import {WARNINGS} from '../src/ending.js';import {LINES} from '../src/film.js';
const flags=()=>g().missions.flags,until=(done,n=4000)=>{for(let i=0;i<n;i++){if(done())return true;tick();}return false;};
const hold=(code,done,n)=>{fire('keydown',{code});const ok=until(done,n);fire('keyup',{code});return ok;};
test('starting the game, the first call comes once, from something that does not attack',()=>{
 tick();key('Enter');hold('Enter',()=>false,60);tick(60);quiet();const s=g();s.lessons.queue=[];s.horrorDirector.remaining=1000;put(40,540,1.2);const health=s.survival.health;
 assert.ok(until(()=>s.call.figure),'it comes');assert.ok(Math.hypot(s.call.figure.x-s.x,s.call.figure.z-s.z)>25);assert.ok(until(()=>flags().includes('first_call')),'and goes');assert.equal(s.survival.health,health);assert.equal(s.call.figure,null);});
test('what the earlier ones left is found, and a creature that lies there can be looked at',()=>{const s=g();
 for(const y of YEARS){quiet();at(y.id);key('KeyE');assert.equal(s.mode,'inspect',y.id);assert.equal(text('inspect-title'),y.title);key('KeyE');assert.ok(flags().includes(y.id));}
 assert.ok(flags().includes('years'));quiet();put(40,540);const m=createEnemy({id:'x',x:s.x,z:s.z-2.5});Object.assign(m,{state:'stunned',stunRemaining:9,down:true});s.monsters.push(m);tick(12);assert.match(text('action-hint'),/face/);
 key('KeyE');assert.match(text('caption'),/zip/);tick(230);key('KeyE');assert.match(text('caption'),/knot/);tick(60);m.stunRemaining=9;m.state='stunned';m.down=true;tick(180);key('KeyE');assert.match(text('caption'),/wire/);assert.ok(flags().includes('year_face'));quiet();tick(300);});
test('the empty houses open for whoever counts, and follow whoever does not',()=>{const s=g(),d=s.doors;
 for(const [i,room] of ROOMS.entries()){quiet();const door=DOORS[i+4];d.cooldown=0;d.phase='idle';put(door.x,door.z+.8);assert.ok(until(()=>d.phase==='waiting',2000),'it knocks '+i);
  if(!i){key('KeyE');assert.ok(until(()=>d.phase==='idle'));assert.equal(d.wronged,true);assert.equal(flags().includes(room.flag),false);d.cooldown=0;assert.ok(until(()=>d.phase==='waiting',3000));}
  for(let k=0;k<room.knocks;k++)key('KeyE');assert.ok(until(()=>s.mode==='inspect',300),'it opens');assert.equal(text('inspect-title'),room.title);assert.ok(flags().includes(room.flag));key('KeyE');assert.equal(s.mode,'playing');}
 assert.ok(!YEAR_NEEDS.slice(0,5).some(f=>!flags().includes(f)));});
test('the bed is made from the second visit on, and has been slept in every time',()=>{const s=g(),b=BUNKERS[3],bed=s.objects.find(o=>o.id==='bed_'+b.id),seen=[];quiet();s.knock.timer=1e6;
 for(let i=0;i<5;i++){put(b.x,b.z+14);tick(3);put(bed.x+.4,bed.z+.3);tick(3);s.knock.timer=1e6;if(!i){assert.equal(bed.hidden,true);continue;}s.survival.health=40;key('KeyE');assert.equal(s.mode,'inspect');seen.push(text('inspect-text'));key('Digit1');assert.equal(s.survival.health,100);key('KeyE');assert.equal(s.mode,'playing');}
 assert.equal(new Set(seen).size,4);assert.ok(flags().includes('ate'));});
test('somebody is already in the wardrobe, and holds his breath for him',()=>{const s=g(),o=s.objects.find(o=>o.id==='wardrobe_15');quiet();s.hiding.entered=1;put(o.x,o.z);const m=createEnemy({id:'y',x:o.x+30,z:o.z+20});m.state='chase';s.monsters.push(m);key('KeyE');assert.match(text('message'),/Quiet/);assert.ok(flags().includes('wardrobe_shared'));
 Object.assign(m,{state:'search',search:{step:2,wait:0,leg:0,angle:0},suspicion:0,sawEnter:false,x:o.x+3,z:o.z+2});assert.ok(until(()=>/hand closes/.test(text('message')),900));tick(120);assert.equal(m.suspicion,0);quiet();key('KeyE');assert.match(text('message'),/only coats/);});
test('the book is opened, the table is laid, and the end can be played to the title',()=>{const s=g();quiet();flags().push('heard_book');s.talk.heard.push('nino.name');at('nino');key('KeyE');
 const row=['story-topic-0','story-topic-1','story-topic-2'].find(r=>/autumn before/.test(text(r+'-text')));assert.ok(row);fire(row+':click');assert.match(text('inspect-text'),/laid a place/);key('KeyE');assert.ok(flags().includes('table_laid')&&s.missions.completed.includes('years'));
 quiet();tick(2);const table=at('supper');put(table.x,table.z+2.5);s.objects.find(o=>o.id==='supper');const items=JSON.stringify(s.survival.inventory);key('KeyE');assert.equal(s.mode,'ending');const e=s.ending;
 key('Escape');assert.equal(s.mode,'pause');key('Escape');assert.equal(s.mode,'ending');
 assert.ok(until(()=>e.step==='light',3000));tick(70);assert.match(text('lesson-text'),/flashlight/);key('KeyR');assert.equal(e.step,'seen');assert.ok(until(()=>e.step==='name',2500));tick(40);key('KeyE');assert.equal(e.step,'said');
 assert.ok(until(()=>e.stage==='woods',3000));assert.equal(s.camera,'third');const before=e.me.x;hold('KeyW',()=>e.reach<44,900);assert.ok(e.me.x<before-5,'he can walk');
 for(let i=0;i<WARNINGS.length;i++){assert.ok(until(()=>e.wait<=0&&e.time>3,600));assert.equal(e.stage,'woods');key('KeyE');assert.equal(e.calls,i+1);assert.equal(text('caption'),WARNINGS[i]);}
 assert.ok(until(()=>e.stage==='chase',400));assert.ok(until(()=>e.stage==='wardrobe',3000),'he hides');assert.ok(e.time<1);
 assert.ok(until(()=>{const o=s.objects.find(o=>o.id==='wardrobe_15');s.yaw=Math.atan2(o.x-e.me.x,-(o.z-e.me.z));if(!e.near)fire('keydown',{code:'KeyW'});return e.near;},2500),'he is found');fire('keyup',{code:'KeyW'});
 tick(200);key('KeyE');assert.equal(e.choice,'opened');assert.ok(until(()=>e.stage==='film',2500),'the film begins');assert.equal(s.mode,'ending');
 // Here nothing can be shown, so its words come over black, wait while the game is paused, and can be left.
 assert.ok(until(()=>text('caption')===LINES[0].text,2500),'it is told');key('Escape');assert.equal(s.mode,'pause');assert.equal(text('skip-intro'),'Skip the film');tick(600);key('Escape');assert.equal(s.mode,'ending');tick();assert.equal(text('caption'),LINES[0].text);
 assert.ok(until(()=>text('caption')===LINES[2].text,1500));assert.ok(hold('Enter',()=>e.stage==='plane',90),'and can be skipped');assert.equal(s.prologue.active,true);assert.ok(until(()=>s.mode==='start',3000));
 assert.equal(e.active,false);assert.equal(s.prologue.active,false);assert.ok(flags().includes('ended')&&s.missions.completed.includes('supper'));assert.ok(JSON.parse(stored.get('caucasus-incident-save-v1')).missions.flags.includes('ended'));
 key('Enter');assert.equal(s.mode,'playing');tick(20);});
test('somebody who lies is shown the photograph, and Luka hears whom Filip believes',()=>{const s=g();s.lessons.queue=[];quiet();s.mode='playing';s.missions.flags=['camera','winter_table','winter_letter','heard_plane'];s.talk.heard=[];s.victims.length=0;s.doors.cooldown=1e6;
 const pick=label=>{const row=['story-choice-a','story-choice-b','story-topic-0','story-topic-1','story-topic-2','story-topic-3'].find(r=>text(r+'-text').includes(label)&&s.mode==='inspect');assert.ok(row,label);fire(row+':click');};
 at('winter_table');tick(12);assert.match(text('action-hint'),/camera/);key('KeyE');assert.ok(s.shot);assert.equal(s.shot.figures.length,5);assert.ok(until(()=>s.mode==='inspect',600));assert.match(text('inspect-text'),/Dato is standing/);assert.equal(s.shot,null);key('KeyE');
 for(const [who,proof,flag] of [['dato','The photograph','lie_dato'],['nino','The letter','lie_nino']]){quiet();at(who);key('KeyE');assert.equal(s.mode,'inspect',who);pick('What happened to the man');pick('not what happened');pick(proof);assert.ok(flags().includes(flag),flag);key('KeyE');assert.equal(s.mode,'playing');}
 quiet();at('luka');key('KeyE');pick('Tell him what they told you');assert.match(text('inspect-title'),/BELIEVE/);pick('Dato');assert.ok(flags().includes('trust_dato')&&s.missions.completed.includes('liars'));key('KeyE');
 key('KeyJ');assert.equal(s.mode,'journal');assert.match(text('journal-text'),/WHAT I HAVE WORKED OUT[\s\S]*nine days/);key('KeyJ');
 quiet();put(40,540);const m=createEnemy({id:'z',x:s.x+30,z:s.z+20});m.state='chase';s.monsters.push(m);s.help.hunted=6.9;s.help.rest=0;tick(12);assert.match(text('message'),/pulls the rope/);assert.equal(m.state,'called');quiet();});
