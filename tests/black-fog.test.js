import test from 'node:test';import assert from 'node:assert/strict';
import {createBlackFog,callBlackFog,releaseBlackFog,advanceBlackFog,blackFogAt,blackFogLook} from '../src/black-fog.js';import {BUNKERS} from '../src/bunkers.js';
const run=(fog,player,seconds)=>{for(let t=0;t<seconds;t+=.05)advanceBlackFog(fog,player,.05);};
test('the black fog rolls in fast, reaches towards the player, moves with its source and drains away',()=>{
 const fog=createBlackFog(),player={x:0,z:0},source={x:60,z:0};assert.equal(blackFogAt(fog,60,0),0);callBlackFog(fog,source,{seconds:20});run(fog,player,2.7);
 assert.equal(fog.level,1);assert.ok(blackFogAt(fog,60,0)>.8);assert.ok(fog.x<60&&fog.x>30);assert.ok(blackFogAt(fog,-20,0)<.05);
 source.x=-40;run(fog,player,12);assert.ok(blackFogAt(fog,-40,0)>.8);const level=fog.level;callBlackFog(fog,player,{seconds:5});assert.equal(fog.level,level);run(fog,player,4);assert.ok(blackFogAt(fog,0,0)>.9);
 releaseBlackFog(fog);run(fog,player,6);assert.equal(fog.level,0);assert.equal(blackFogLook(fog,0).thick,0);
});
test('the black fog stays out of the bunkers',()=>{const b=BUNKERS[0],fog=createBlackFog();callBlackFog(fog,b);run(fog,b,5);assert.equal(blackFogAt(fog,b.x,b.z),0);assert.ok(blackFogAt(fog,b.x+14,b.z)>.5);});
