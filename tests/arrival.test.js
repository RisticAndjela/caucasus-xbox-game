import test from 'node:test';
import assert from 'node:assert/strict';
import {getLocationPreview,withoutLocation,wordFingerprint,findLocation,standAt,namedPlaces,ASIDE} from '../src/arrival.js';
import {makeObjects} from '../src/objects.js';
import {insideLandmark} from '../src/landmarks.js';
import {BUNKERS} from '../src/bunkers.js';
import {START} from '../src/world.js';
const objects=makeObjects(),pins=[{id:'p1',x:120,z:-340,name:'Čudna šuma'}];
test('the address names a place under either spelling, and nothing else does',async()=>{
 assert.equal(await getLocationPreview('?location=120,-340','localhost'),'120,-340');assert.equal(await getLocationPreview('?weather=night&exact-location=nino','127.0.0.1'),'nino');
 assert.equal(await getLocationPreview('?weather=night','localhost'),null);assert.equal(await getLocationPreview('?location=','localhost'),null);assert.equal(await getLocationPreview('','localhost'),null);
});
test('a public address does not listen, and the place does not stay in the address',async()=>{
 for(const host of ['risticandjela.github.io','localhost.example.com','',undefined])assert.equal(await getLocationPreview('?location=nino',host),null);
 assert.equal(withoutLocation('http://localhost:8000/?weather=night&location=43,-109&quality=low'),'/?weather=night&quality=low');assert.equal(withoutLocation('http://localhost:8000/?exact-location=nino'),'/');
});
test('elsewhere the place needs the right word, however it is typed',async()=>{
 const salt='00112233445566778899aabbccddeeff',known={salt,hash:await wordFingerprint('only for this test',salt)},at=word=>getLocationPreview('?location=nino&word='+word,'example.com',known);
 assert.equal(await at('only+for+this+test'),'nino');assert.equal(await at('OnlyForThisTest'),'nino');
 for(const wrong of ['','only','only+for+this+tes'])assert.equal(await at(wrong),null);
 assert.equal(await getLocationPreview('?location=nino&word=only+for+this+test','example.com'),null);
 assert.equal(withoutLocation('https://example.com/game/?word=abc&location=nino&weather=night'),'/game/?weather=night');
});
test('coordinates, pins, places, people and things are all found',()=>{
 const at=text=>{const p=findLocation(text,objects,pins);return p&&[p.x,p.z];};
 assert.deepEqual(at('120,-340'),[120,-340]);assert.deepEqual(at('120.5 -340'),[120.5,-340]);
 assert.deepEqual(at('cudna suma'),[120,-340]);assert.deepEqual(at('The old tower'),[-620,-760]);assert.deepEqual(at('watchtower'),[-620,-760]);
 assert.deepEqual(at('bunker_3'),[43,-109]);assert.deepEqual(at('Nino'),[-970,280]);assert.deepEqual(at('plane door'),[5,506]);assert.deepEqual(at('start'),[START.x,START.z]);
 assert.equal(at('nowhere at all'),null);assert.equal(at('???'),null);
 const far=findLocation('99999,-99999',objects,pins);assert.ok(Math.abs(far.x)<=1500&&Math.abs(far.z)<=1500);
});
test('a free point is kept exactly and a solid one gives way',()=>{
 assert.deepEqual(standAt(findLocation('120,-340')),{x:120,z:-340,yaw:0});
 const b=BUNKERS[3];assert.deepEqual(standAt({x:b.x,z:b.z,back:0}),{x:b.x,z:b.z,yaw:0});
 const wall=standAt({x:b.x-3.8,z:b.z,back:0});assert.ok(Math.hypot(wall.x-b.x+3.8,wall.z-b.z)>.3);
 for(const p of namedPlaces(objects,pins)){const s=standAt(p);assert.ok(!insideLandmark(s.x,s.z,.3),p.id);assert.ok(Math.hypot(s.x-p.x,s.z-p.z)<p.back+12,p.id);}
});
test('Filip looks at the place he was put in front of',()=>{const p=findLocation('nino',objects),s=standAt(p),d=Math.hypot(p.x-s.x,p.z-s.z);assert.ok(Math.abs(Math.sin(s.yaw+ASIDE)-(p.x-s.x)/d)<1e-9&&Math.abs(-Math.cos(s.yaw+ASIDE)-(p.z-s.z)/d)<1e-9);});
