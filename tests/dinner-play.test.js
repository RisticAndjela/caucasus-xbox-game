// Plays the house with the table through the real game loop, with the keyboard and with a controller.
import test from 'node:test';
import {readFileSync,existsSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');const validIds=new Set([...html.matchAll(/id="([^"]+)"/g)].map(m=>m[1]));
import assert from 'node:assert/strict';
import {groundHeightAt} from '../src/world.js';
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
import {CLUES,PLACES,ROOM,TABLE,DINNER,STEP} from '../src/dinner.js';
const flags=()=>g().missions.flags,until=(done,n=4000)=>{for(let i=0;i<n;i++){if(done())return true;tick();}return false;};
const press=i=>{pad.buttons[i]={pressed:true};tick(2);pad.buttons[i]={pressed:false};tick(2);};
// Stands him beside something in the room and turns his eyes to it.
const face=(x,z,o)=>{const h=g().house;h.x=x;h.z=z;g().yaw=Math.atan2(o.x-x,z-o.z);g().pitch=Math.atan2((o.y??TABLE.top)-ROOM.eye,Math.hypot(o.x-x,o.z-z));tick();};
const spots={fire:[-1.3,.75],books:[-1.25,-1.6],spoon:[1.25,-1.6],shelf:[1.3,.75],best:[.55,.85],dish:[-.45,.75]},seat=id=>face(...spots[id],PLACES.find(p=>p.id===id));
const choose=(id,name)=>{seat(id);key('KeyE');assert.equal(g().mode,'inspect',id);const rows=['story-choice-a','story-choice-b','story-topic-0','story-topic-1','story-topic-2','story-topic-3'],n=rows.findIndex(r=>text(r+'-text')==='Put '+name+' here');assert.ok(n>=0,name);key('Digit'+(n+1));assert.equal(g().mode,'house');assert.equal(g().house.at[id],name);};
const enter=()=>{put(DINNER.x,DINNER.z);tick(2);};
test('the door lets him in, and not out',()=>{
 tick();key('Enter');fire('keydown',{code:'Enter'});tick(80);fire('keyup',{code:'Enter'});quiet();g().lessons.queue=[];enter();key('KeyE');const s=g();assert.equal(s.mode,'house');assert.ok(flags().includes('dinner_seen'));tick(260);
 const {x,z}=s;fire('keydown',{code:'KeyW'});tick(60);fire('keyup',{code:'KeyW'});assert.ok(s.house.z<2.4,'he walks in the room');assert.deepEqual([s.x,s.z],[x,z],'and the world waits');
 face(0,2.4,{x:0,y:1.15,z:3.3});assert.match(text('lesson-text'),/door/);key('KeyE');assert.equal(s.mode,'house');assert.match(text('caption'),/locked|place/);
 key('Escape');assert.equal(s.mode,'pause');key('Escape');assert.equal(s.mode,'house');});
test('everything can be read, and a wrong table gives the cards back',()=>{const s=g(),h=s.house;
 const cards=CLUES[0];face(-.5,.8,cards);key('KeyE');assert.equal(text('inspect-title'),cards.title);key('KeyE');assert.equal(s.mode,'house');assert.equal(h.hand.length,5);
 choose('fire','ZAZA');choose('books','ETERI');choose('spoon','SANDRO');choose('shelf','MZIA');choose('best','FILIP');assert.ok(until(()=>h.stage==='dark',200));assert.ok(until(()=>h.stage==='look',800));
 assert.deepEqual(h.seated,['fire','shelf']);assert.deepEqual(h.hand,['ETERI','SANDRO','FILIP']);});
test('with a controller: the right table opens the door, once',()=>{const s=g(),h=s.house;plugged=true;tick(2);
 const put_=(id,name)=>{seat(id);press(5);assert.equal(s.mode,'inspect');const rows=['story-choice-a','story-choice-b','story-topic-0','story-topic-1','story-topic-2'],n=rows.findIndex(r=>text(r+'-text')==='Put '+name+' here');for(let i=0;i<n;i++)press(13);press(0);assert.equal(h.at[id],name);assert.equal(s.mode,'house');};
 put_('books','SANDRO');put_('spoon','ETERI');put_('dish','FILIP');assert.ok(until(()=>h.stage==='leave',900));assert.ok(until(()=>h.open,400));tick(400);
 face(0,2.4,{x:0,y:1.15,z:3.3});assert.equal(text('lesson-text'),'Go out');press(5);assert.equal(s.mode,'playing');assert.equal(h.active,false);assert.ok(flags().includes('dinner_out')&&s.missions.completed.includes('dinner'));assert.ok(Math.hypot(s.x-STEP.x,s.z-STEP.z)<1.5);
 const saved=JSON.stringify([...stored.values()]);assert.match(saved,/dinner_out/);quiet();tick(20);plugged=false;tick(2);assert.equal(s.mode,'pause');key('Escape');enter();key('KeyE');assert.equal(s.mode,'playing');assert.match(text('message'),/clearing/);
 key('KeyJ');assert.match(text('journal-text'),/THE HOUSE WITH THE TABLE/);});
