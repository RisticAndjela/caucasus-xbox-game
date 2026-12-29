import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createTrailer,TRAILER} from '../src/trailer.js';
function setup({silent=false}={}){let time=0;const on={},marks=new Set(),closed=[];
 const video={paused:true,muted:false,addEventListener:(t,fn)=>{on[t]=fn;},removeAttribute(){this.src='';},load(){},pause(){this.paused=true;},play(){if(silent&&!this.muted)return Promise.reject(Error('sound refused'));this.paused=false;return Promise.resolve();}};
 const t=createTrailer({video,root:{classList:{toggle:(n,v)=>v?marks.add(n):marks.delete(n)}},onClose:f=>closed.push(f),now:()=>time});
 return {t,video,on,marks,closed,wait:s=>{time+=s*1000;t.update();}};}
test('the trailer is in the game and is not loaded with the page',()=>{assert.ok(existsSync(new URL('../'+TRAILER.slice(2),import.meta.url)));
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');assert.match(html,/<video id="trailer"[^>]*preload="none"/);assert.ok(!html.includes('trailer.webm'));});
test('it plays, stands still, goes on, and closes once at its end',()=>{const s=setup();s.t.start(.5);assert.equal(s.video.src,TRAILER);assert.equal(s.video.volume,.5);assert.ok(s.marks.has('loading'));s.on.playing();assert.ok(!s.marks.has('loading'));
 s.wait(1);assert.ok(s.marks.has('keys'));s.wait(5);assert.ok(!s.marks.has('keys'),'nothing lies over the picture');s.t.toggle();assert.ok(s.video.paused);s.wait(9);assert.ok(s.marks.has('keys'));s.t.toggle();assert.ok(!s.video.paused);
 s.on.ended();s.t.close();assert.deepEqual(s.closed,[false]);assert.equal(s.video.src,'');s.t.start(1);assert.ok(s.t.open,'it can be watched again');});
test('a missing file leads back to the title, and refused sound comes with the next press',async()=>{const s=setup({silent:true});s.t.start(1);await new Promise(r=>setImmediate(r));assert.ok(s.video.muted&&!s.video.paused);s.t.toggle();assert.ok(!s.video.muted&&!s.video.paused);s.on.error();assert.deepEqual(s.closed,[true]);});
