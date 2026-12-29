import test from 'node:test';
import assert from 'node:assert/strict';
import {createLoading,updatedOn,STALL,SETTLE,HEAD_START,ATTEMPT} from '../src/loading.js';
const later=()=>{let ok,no;const promise=new Promise((a,b)=>{ok=a;no=b;});return {promise,ok,no};},settle=()=>new Promise(r=>setTimeout(r,0));
test('with nothing to fetch the game can be entered at once',()=>{const l=createLoading(()=>0);assert.ok(l.ready&&l.mayEnter);assert.equal(l.percent,100);});
test('the way in opens when everything has arrived, and a failed file counts too',async()=>{
 let t=0;const l=createLoading(()=>t),a=later(),b=later();assert.equal(l.track(a.promise),a.promise);l.track(b.promise).catch(()=>{});
 assert.ok(!l.mayEnter);assert.equal(l.percent,0);a.ok();await settle();assert.equal(l.percent,50);b.no(Error('gone'));await settle();
 assert.ok(!l.ready,'one file may still ask for the next');t=SETTLE;assert.ok(l.ready&&l.mayEnter);assert.equal(l.percent,100);
 l.track(later().promise);assert.ok(l.ready,'what is fetched during play never closes it again');
});
test('the percentage never goes back',async()=>{const l=createLoading(()=>0),a=later();l.track(a.promise);l.track(later().promise);a.ok();await settle();assert.equal(l.percent,50);l.track(later().promise);assert.equal(l.percent,50);});
// A clock of its own: the waits run when the test lets time pass.
function staged(){let t=0;const waits=[];const after=(s,fn)=>{const w={at:t+s,fn};waits.push(w);return ()=>{w.fn=null;};};
 return {l:createLoading(()=>t,after),async pass(s){const end=t+s;for(;;){await settle();const next=waits.filter(w=>w.fn&&w.at<=end).sort((a,b)=>a.at-b.at)[0];if(!next)break;t=Math.max(t,next.at);const fn=next.fn;next.fn=null;fn();}t=end;await settle();}};}
test('no wait, however long, lets anybody in before what is needed has arrived',async()=>{
 const {l,pass}=staged(),filip=later();l.need(()=>filip.promise);l.track(later().promise);await pass(3600);assert.ok(!l.mayEnter);
 filip.ok('Filip');await settle();assert.ok(!l.mayEnter,'the rest may still be on its way');await pass(STALL-1);assert.ok(!l.mayEnter);await pass(1);assert.ok(l.mayEnter&&!l.ready,'only a connection that has stopped opens the way');
});
test('a slow connection that still brings something is waited for',async()=>{const {l,pass}=staged();l.track(later().promise);for(let i=0;i<20;i++){const f=later();l.track(f.promise);await pass(STALL/2);f.ok();await settle();assert.ok(!l.mayEnter);}});
test('what is needed is asked for until it comes, and the player is told meanwhile',async()=>{
 const {l,pass}=staged();let asked=0;const got=l.need(async()=>{if(++asked<4)throw Error('no connection');return 'Filip';});await settle();assert.ok(l.failing);
 await pass(30);assert.equal(asked,4);assert.equal(await got,'Filip');assert.ok(!l.failing);await pass(1);l.ready;await pass(1);assert.ok(l.ready);
});
test('an attempt that never answers is followed by another, and either may succeed',async()=>{
 const {l,pass}=staged(),first=later();let asked=0;const got=l.need(()=>++asked===1?first.promise:later().promise);await pass(ATTEMPT+1);assert.equal(asked,2);first.ok('late');assert.equal(await got,'late');assert.ok(!l.failing);await pass(ATTEMPT*3);assert.equal(asked,2);
});
test('the others wait for the first one, but not for ever',async()=>{
 for(const [act,waits] of [[f=>f.ok(),0],[f=>f.no(Error('gone')),0],[()=>{},HEAD_START]]){const {l,pass}=staged(),f=later();let open=false;l.opened.then(()=>{open=true;});l.first(f.promise).catch(()=>{});await settle();assert.ok(!open);act(f);await pass(waits);assert.ok(open);}
});
test('the published game says when it was updated, a copy on this computer does not',()=>{
 assert.equal(updatedOn('risticandjela.github.io','12/29/2026 19:36:07'),'Updated 29 Dec 2026, 19:36');
 for(const [host,date] of [['localhost','12/29/2026 19:36:07'],['127.0.0.1','12/29/2026 19:36:07'],['a.example',''],['a.example','soon'],[undefined,undefined]])assert.equal(updatedOn(host,date),'');
});
