// The ride down the mountain: the way itself, the ride, and all of it through the real game loop.
import test from 'node:test';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');const validIds=new Set([...html.matchAll(/id="([^"]+)"/g)].map(m=>m[1]));
import assert from 'node:assert/strict';
import {groundHeightAt,START} from '../src/world.js';
import {RUN,RUN_LENGTH,RUN_HALF,RUN_FIRS,RAMPS,LOGS,runAt,runDistance} from '../src/sled-run.js';
import {createSled,beginSled,advanceSled,TAKEN,DOWN,AGAIN} from '../src/sled.js';
import {makeFoliage,treesIn} from '../src/foliage.js';
import {makeObjects} from '../src/objects.js';
import {nearBunker} from '../src/bunkers.js';
import {insideLandmark} from '../src/landmarks.js';
import {MISSIONS} from '../src/missions.js';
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
const text=id=>nodes.get(id).textContent;
const env={height:groundHeightAt,random:()=>.5,hit:(x,z)=>{const t=treesIn(trees,x-1,z-1,x+1,z+1).find(t=>Math.hypot(t.x-x,t.z-z)<.95);return t?{x:t.x,z:t.z,radius:.95}:null;}},trees=makeFoliage();
/** Somebody who sees the firs coming, steers round them and jumps the trunks. */
function rider(s){
 const look=14+s.speed*.5;let target=0,best=Infinity;
 for(const off of [-7,-5,-3,-1,0,1,3,5,7]){let cost=Math.abs(off)*.3+Math.abs(off-s.off)*.12;for(const f of RUN_FIRS)if(f.s>s.s-1&&f.s<s.s+look+6&&Math.abs(f.off-off)<2.3)cost+=20*(2.4-Math.abs(f.off-off))/2.4;if(cost<best){best=cost;target=off;}}
 const p=runAt(s.s+7+s.speed*.35,target),turn=Math.atan2(p.x-s.x,s.z-p.z)-s.heading;
 return {steer:Math.max(-1,Math.min(1,Math.atan2(Math.sin(turn),Math.cos(turn))*3)),hop:LOGS.some(l=>l.s-s.s>1&&l.s-s.s<s.speed*.25)};}
function ride(hands,limit=120){const s=beginSled(createSled(),env),seen=[];for(let t=0;t<limit;t+=1/60){for(const e of advanceSled(s,{steer:0,lean:0,hop:false,...hands(s)},env,1/60))seen.push(e.type);if(seen.includes('stopped')||seen.includes('taken'))break;}return {s,seen};}
test('the way down is open, goes downhill, and what stands on it is meant to stand there',()=>{
 assert.ok(RUN_LENGTH>650);assert.ok(groundHeightAt(RUN[0].x,RUN[0].z)-groundHeightAt(RUN.at(-1).x,RUN.at(-1).z)>110);
 const inside=trees.filter(t=>runDistance(t.x,t.z)<RUN_HALF);assert.equal(inside.length,RUN_FIRS.length);assert.ok(inside.every(t=>Number.isFinite(t.y)));
 for(const p of RUN.filter((_,i)=>i%4===0)){assert.ok(!nearBunker(p.x,p.z)&&!insideLandmark(p.x,p.z,.5)||RAMPS.some(r=>Math.hypot(r.x-p.x,r.z-p.z)<6),`${p.x},${p.z}`);}
 for(const o of makeObjects())if(o.id!=='winter_sledge')assert.ok(runDistance(o.x,o.z)>3,o.id);
 // Beside every trunk that stands in the way there is room to pass.
 for(const f of RUN_FIRS)assert.ok([-7,-5,-3,-1,0,1,3,5,7].some(off=>RUN_FIRS.every(o=>Math.abs(o.s-f.s)>6||Math.abs(o.off-off)>2)),`${f.s}`);
 assert.equal(runDistance(START.x,START.z),Infinity);
});
test('whoever steers and jumps gets down; whoever does nothing is taken back up',()=>{
 const good=ride(rider);assert.ok(good.seen.includes('stopped'),good.seen.filter(e=>e!=='steps').join());assert.ok(good.s.time>30&&good.s.time<75,`${good.s.time}`);assert.ok(good.seen.filter(e=>e==='over').length>=2);assert.ok(good.s.parked);
 const idle=ride(()=>({}));assert.ok(idle.seen.includes('caught')&&idle.seen.includes('taken'));assert.equal(idle.s.taken,1);
 // Heels in the snow slow it down.
 const s=beginSled(createSled(),env);while(s.phase!=='ride'||s.speed<12)advanceSled(s,rider(s),env,1/60);const fast=s.speed;for(let i=0;i<30;i++)advanceSled(s,{...rider(s),lean:-1},env,1/60);assert.ok(s.speed<fast);
});
test('a ride is the same in small and in large steps, and never leaves numbers',()=>{for(const dt of [1/120,1/30,.05]){const s=beginSled(createSled(),env);let done=false;for(let t=0;t<120&&!done;t+=dt){for(const e of advanceSled(s,rider(s),env,dt))done||=e.type==='stopped'||e.type==='taken';assert.ok([s.x,s.y,s.z,s.speed,s.heading,s.pitch,s.roll].every(Number.isFinite));}assert.ok(done&&s.phase==='stopped',`${dt}`);}});
test('nothing said on the way settles what is behind him, or who he is',()=>{const ana=JSON.stringify(readFileSync(new URL('../src/talk.js',import.meta.url),'utf8').match(/id:'sledge'.*/)[0]);for(const t of [...TAKEN,DOWN,AGAIN,ana,MISSIONS.find(m=>m.id==='sledge').description])assert.doesNotMatch(t,/creature|monster|used to be|every year|you will become|ate|eaten|alive/i);});
test('the sledge can be sat on, left again, ridden into the valley and is then back on the ridge',()=>{
 tick();key('Enter');fire('keydown',{code:'Enter'});tick(60);fire('keyup',{code:'Enter'});tick(60);quiet();const o=g().objects.find(o=>o.id==='winter_sledge');put(o.x+1,o.z+1);
 key('KeyE');assert.equal(g().mode,'inspect');key('Digit2');assert.equal(g().mode,'playing');assert.ok(!g().sled.active);
 key('KeyE');key('Digit1');assert.equal(g().sled.phase,'look');assert.equal(g().weather.type,'snow');key('KeyE');assert.ok(!g().sled.active,'he can still get off');
 put(o.x+1,o.z+1);tick(2);key('KeyE');key('Digit1');assert.ok(g().sled.active);tick(200);assert.equal(g().sled.phase,'ride');assert.ok(g().blackFog.level>.9);
 // A map or a pause holds the ride still.
 key('KeyM');const s0=g().sled.s;tick(60);assert.equal(g().sled.s,s0);key('KeyM');
 const down={};const hold=(code,on)=>{if(!!down[code]!==on){down[code]=on;fire(on?'keydown':'keyup',{code});}};
 let n=0;while(g().sled.active&&g().sled.taken<4&&n++<9000){const r=rider(g().sled);hold('KeyD',r.steer>.12);hold('KeyA',r.steer<-.12);hold('Space',r.hop);tick();}
 hold('KeyD',false);hold('KeyA',false);hold('Space',false);assert.ok(!g().sled.active,`${g().sled.s} ${g().sled.taken}`);
 assert.ok(g().missions.flags.includes('sled_down')&&g().missions.completed.includes('sledge'));assert.ok(g().sled.parked);assert.ok(g().grounded&&Math.abs(g().y-1.75-groundHeightAt(g().x,g().z))<.6);assert.ok(g().z>-560);
 assert.ok(JSON.parse(stored.get('caucasus-incident-save-v1')).missions.flags.includes('sled_down'));
 const from=[g().x,g().z];fire('keydown',{code:'KeyS'});tick(40);fire('keyup',{code:'KeyS'});assert.ok(Math.hypot(g().x-from[0],g().z-from[1])>.5,'he can walk away');
 put(0,520);tick(2);assert.equal(g().sled.parked,null);
});
test('falling behind ends on the ridge again, hurt but never dead, with a controller',()=>{
 quiet();const o=g().objects.find(o=>o.id==='winter_sledge');put(o.x+1,o.z+1);g().survival.health=30;plugged=true;tick();const press=i=>{pad.buttons[i].pressed=true;tick();pad.buttons[i].pressed=false;tick();};
 press(5);assert.equal(g().mode,'inspect');press(0);assert.ok(g().sled.active);const before=g().sled.taken;let n=0;pad.axes[1]=1;while(g().sled.taken===before&&n++<4000)tick();pad.axes[1]=0;
 assert.equal(g().sled.taken,before+1);assert.equal(g().sled.phase,'look');assert.ok(g().survival.health>=20&&g().survival.health<30.5);assert.ok(Math.hypot(g().x-o.x,g().z-o.z)<12);
 tick(500);press(5);if(g().sled.active){n=0;while(g().sled.phase!=='look'&&n++<4000)tick();tick(500);}
 plugged=false;tick();
});
