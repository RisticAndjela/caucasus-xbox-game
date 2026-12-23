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
Object.defineProperty(globalThis,'location',{configurable:true,value:{search:'?scare=transformation'}});stored.set('caucasus-incident-save-v1','existing-save-untouched');
await import('../src/game.js');
await new Promise(resolve=>setImmediate(resolve));
function tick(n=1){for(let i=0;i<n;i++){time+=16;const fn=scheduled;assert.ok(fn);fn(time);}}
test('isolated scare preview starts the real transformation and cannot overwrite existing progress',()=>{const g=__caucasus;assert.equal(g.mode,'start');assert.equal(nodes.get('play').textContent,'START SCARE PREVIEW');fire('keydown',{code:'Enter'});tick();fire('keyup',{code:'Enter'});tick();assert.equal(g.mode,'playing');assert.equal(g.camera,'first');assert.equal(g.monsters[0].state,'transforming');assert.ok(g.monsters[0].timer<4);tick(300);assert.notEqual(g.monsters[0].state,'transforming');assert.equal(stored.get('caucasus-incident-save-v1'),'existing-save-untouched');});
