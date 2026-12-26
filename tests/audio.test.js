import test from 'node:test';import assert from 'node:assert/strict';import {existsSync,readdirSync,readFileSync} from 'node:fs';import {createAudio,EVENT_SOUNDS} from '../src/audio.js';import {SOUND_LIST} from '../src/sound-list.js';
const sources=()=>['game','prologue','mission-horror','watcher','blackness','bonds'].map(n=>readFileSync(new URL(`../src/${n}.js`,import.meta.url),'utf8')).join('\n');
function fakeWindow(){
 const seen={played:[],loops:[],targets:[],oscillators:0};const param=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},cancelScheduledValues(){},setTargetAtTime(v){seen.targets.push(v);}});
 class Node{connect(n){return n;}start(...at){(this.loop?seen.loops:seen.played).push({name:this.buffer?.name,at});}stop(){}constructor(){this.gain=param();this.frequency=param();this.playbackRate=param();this.pan=param();}}
 class FakeAudio{constructor(){this.sampleRate=1000;this.currentTime=0;this.destination=new Node();}createBufferSource(){return new Node();}createBiquadFilter(){return new Node();}createGain(){return new Node();}createStereoPanner(){return new Node();}createOscillator(){seen.oscillators++;const n=new Node();n.start=()=>{};return n;}resume(){return Promise.resolve();}decodeAudioData(a){return Promise.resolve({name:new TextDecoder().decode(a).match(/(\w+)\.mp3/)[1]});}}
 globalThis.window={AudioContext:FakeAudio};globalThis.fetch=async url=>({ok:true,arrayBuffer:async()=>new TextEncoder().encode(url).buffer});return seen;
}
async function ready(){const seen=fakeWindow(),audio=createAudio();audio.init();await new Promise(r=>setTimeout(r,5));return {seen,audio};}
test('every listed recording ships with the game, and nothing else does',()=>{
 const files=readdirSync(new URL('../assets/sounds/',import.meta.url)).map(f=>f.replace('.mp3','')).sort();assert.deepEqual(files,Object.keys(SOUND_LIST).sort());
 for(const [event,parts] of Object.entries(EVENT_SOUNDS))for(const [name,db] of parts){assert.ok(SOUND_LIST[name],`${event} asks for ${name}`);assert.ok(existsSync(new URL(`../assets/sounds/${name}.mp3`,import.meta.url)));assert.ok(db<=-18&&db>=-45,`${event} is too loud or lost`);}
});
test('every event the game names has a sound',()=>{
 const named=new Set([...sources().matchAll(/sounds\.event\('(\w+)'/g),...sources().matchAll(/type:'sound',name:'(\w+)'/g),...sources().matchAll(/\bsound:'(\w+)'/g),...sources().matchAll(/\bsound\('(\w+)'/g)].map(m=>m[1]));assert.ok(named.size>25);
 for(const name of named)assert.ok(EVENT_SOUNDS[name]||['phone_ring','phone_dead'].includes(name),name);
 for(const kind of ['walk_','run_'])for(const ground of ['dirt','snow','stone'])assert.ok(EVENT_SOUNDS[kind+ground]);
});
test('the creature is recorded, steps never repeat a take, and only the telephone line is made of tones',async()=>{
 const {seen,audio}=await ready();audio.event('transform_break');assert.deepEqual(seen.played.map(p=>p.name),['roar','bones']);
 seen.played.length=0;for(let i=0;i<30;i++)audio.step('snow',false);assert.equal(seen.played.length,30);for(let i=1;i<30;i++)assert.notEqual(seen.played[i].at[1],seen.played[i-1].at[1]);
 for(const name of Object.keys(EVENT_SOUNDS))audio.event(name);assert.equal(seen.oscillators,0);audio.event('phone_dead');assert.equal(seen.oscillators,3);
});
test('one breath is not laid over another',async()=>{const {seen,audio}=await ready();audio.event('breath_near');audio.event('breath_near');assert.equal(seen.played.length,1);});
test('weather loops start once, and the night animals stop when something is near',async()=>{
 const {seen,audio}=await ready();audio.update(1,100,100,Infinity,.8,.9,{night:1});audio.update(2,100,100,Infinity,.8,.9,{night:1});assert.deepEqual(seen.loops.map(l=>l.name).sort(),['night','rain','wind']);assert.ok(!seen.targets.includes(0));
 audio.update(3,100,100,30,.8,.9,{night:1});assert.ok(seen.targets.includes(0));
});
test('the volume reaches everything, and the weather has its own',async()=>{
 const gains=[];const {audio}=await(async()=>{const seen=fakeWindow(),Base=globalThis.window.AudioContext;globalThis.window.AudioContext=class extends Base{createGain(){const n=super.createGain();gains.push(n);return n;}};const audio=createAudio();audio.setLevels(.25,.5);audio.init();await new Promise(r=>setTimeout(r,5));return {seen,audio};})();
 assert.deepEqual(gains.map(g=>g.gain.value).filter(v=>v).sort(),[.25,.5]);audio.setLevels(0,1);assert.ok(gains.some(g=>g.gain.value===0));assert.ok(!gains.some(g=>g.gain.value===.25));
});
