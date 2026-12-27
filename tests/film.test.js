// The film at the end: its clock, its words and the file itself.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {FILM,FPS,SCENES,FILM_SECONDS,LINES,lineAt,sceneAt} from '../src/film.js';
import {createEnding,beginEnding,advanceEnding} from '../src/ending.js';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('every line can be read, inside its scene, one after another',()=>{let last=0;
 for(const l of LINES){assert.ok(l.from>=last,l.text);last=l.to;const words=l.text.split(' ').length;assert.ok(l.to-l.from>=Math.max(.7,words*.24),l.text+' stands long enough');
  let at=0;for(const [,seconds] of SCENES){if(l.from<at+seconds){assert.ok(l.to<=at+seconds,l.text);break;}at+=seconds;}}
 assert.ok(last<FILM_SECONDS);assert.equal(lineAt(LINES[0].from),LINES[0].text);assert.equal(lineAt(LINES[0].to),'');assert.equal(lineAt(FILM_SECONDS+1),'');assert.throws(()=>sceneAt('nowhere'));});
test('the scenes are whole frames, and the tool films every one of them',()=>{const shots=read('tools/ending_shots.js');
 for(const [name,seconds] of SCENES){assert.equal(seconds*FPS%1,0,name);assert.match(shots,new RegExp('\\b'+name+':t=>'));}assert.equal(new Set(SCENES.map(s=>s[0])).size,SCENES.length);});
test('the film tells the whole story',()=>{const all=LINES.map(l=>l.text).join(' ');
 for(const part of [/plane/,/hungry winter/,/eaten our own dead/,/nine days/,/called his name from this tower/,/what we eat/,/Every autumn/,/black fog is our hunger/,/trying to tell you/,/eighth time/])assert.match(all,part);});
test('the file is there, and is as long as its words',()=>{const file=new URL('../'+FILM.replace('./',''),import.meta.url);assert.ok(statSync(file).size<95e6);
 // The length of a WebM stands near its beginning: the element 0x4489, then a number of 8 bytes, in milliseconds.
 const b=readFileSync(file),i=b.subarray(0,4096).indexOf(Buffer.from([0x44,0x89,0x88]));assert.ok(i>0);assert.ok(Math.abs(b.readDoubleBE(i+3)/1000-FILM_SECONDS)<.2);});
test('the film waits for nobody else, and the plane comes only after it',()=>{const e=beginEnding(createEnding());e.stage='film';e.time=0;for(let i=0;i<100;i++)assert.deepEqual(advanceEnding(e,{},.05),[]);assert.equal(advanceEnding(e,{filmOver:true},.05)[0].type,'plane');assert.equal(e.stage,'plane');});
