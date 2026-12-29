import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {askedFor,freshen,isOlder} from '../src/boot.js';
const root=new URL('../src/game.js',import.meta.url).href;
test('every source file the game uses is asked about once, workers included',async()=>{
 const asked=[];const seen=await freshen(root,async(url,options)=>{asked.push(url);assert.equal(options.cache,'no-cache');assert.ok(existsSync(fileURLToPath(url)),url);return {ok:true,text:async()=>readFileSync(fileURLToPath(url),'utf8')};});
 assert.equal(asked.length,seen.size);const names=[...seen].map(u=>u.split('/').pop());
 for(const name of readdirSync(new URL('../src/',import.meta.url)))if(name!=='boot.js'&&readFileSync(new URL('../src/game.js',import.meta.url),'utf8').includes(`'./${name}'`))assert.ok(names.includes(name),name);
 for(const name of ['arrival.js','close-worker.js','peaks-worker.js'])assert.ok(names.includes(name),name);
});
test('both ways of asking for a file are read',()=>{assert.deepEqual(askedFor("import {a} from './a.js';import './b.js';export * from \"../c.js\";new Worker(new URL('./d.js',import.meta.url));'./e.js'",'https://x.test/src/g.js'),['https://x.test/src/a.js','https://x.test/src/b.js','https://x.test/c.js','https://x.test/src/d.js']);});
test('only a really newer page counts',()=>{assert.equal(isOlder('12/29/2026 18:00:00','Tue, 29 Dec 2030 18:00:00 GMT'),true);assert.equal(isOlder('12/29/2026 18:00:00',null),false);const now=new Date(2026,11,29,18);assert.equal(isOlder('12/29/2026 18:00:00',now.toUTCString()),false);});
