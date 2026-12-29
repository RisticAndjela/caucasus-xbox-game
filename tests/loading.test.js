import test from 'node:test';
import assert from 'node:assert/strict';
import {createLoading,updatedOn,PATIENCE,STALL,SETTLE} from '../src/loading.js';
const later=()=>{let ok,no;const promise=new Promise((a,b)=>{ok=a;no=b;});return {promise,ok,no};},settle=()=>new Promise(r=>setTimeout(r,0));
test('with nothing to fetch the game can be entered at once',()=>{const l=createLoading(()=>0);assert.ok(l.ready&&l.mayEnter);assert.equal(l.percent,100);});
test('the way in opens when everything has arrived, and a failed file counts too',async()=>{
 let t=0;const l=createLoading(()=>t),a=later(),b=later();assert.equal(l.track(a.promise),a.promise);l.track(b.promise).catch(()=>{});
 assert.ok(!l.mayEnter);assert.equal(l.percent,0);a.ok();await settle();assert.equal(l.percent,50);b.no(Error('gone'));await settle();
 assert.ok(!l.ready,'one file may still ask for the next');t=SETTLE;assert.ok(l.ready&&l.mayEnter);assert.equal(l.percent,100);
 l.track(later().promise);assert.ok(l.ready,'what is fetched during play never closes it again');
});
test('the percentage never goes back',async()=>{const l=createLoading(()=>0),a=later();l.track(a.promise);l.track(later().promise);a.ok();await settle();assert.equal(l.percent,50);l.track(later().promise);assert.equal(l.percent,50);});
test('a connection that stops or crawls never keeps the player out',async()=>{
 let t=0;const l=createLoading(()=>t);l.track(later().promise);t=STALL-1;assert.ok(!l.mayEnter);t=STALL;assert.ok(l.mayEnter&&!l.ready);
 let s=0;const slow=createLoading(()=>s);slow.track(later().promise);for(;s<PATIENCE-10;s+=10){const f=later();slow.track(f.promise);f.ok();await settle();}s=PATIENCE-1;assert.ok(!slow.mayEnter);s=PATIENCE;assert.ok(slow.mayEnter);
});
test('the published game says when it was updated, a copy on this computer does not',()=>{
 assert.equal(updatedOn('risticandjela.github.io','12/29/2026 19:36:07'),'Updated 29 Dec 2026, 19:36');
 for(const [host,date] of [['localhost','12/29/2026 19:36:07'],['127.0.0.1','12/29/2026 19:36:07'],['a.example',''],['a.example','soon'],[undefined,undefined]])assert.equal(updatedOn(host,date),'');
});
