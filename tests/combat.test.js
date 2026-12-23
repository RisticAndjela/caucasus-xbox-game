import test from 'node:test';
import assert from 'node:assert/strict';
import {createCombat,beginSwing,advanceSwing,SWING_DURATION,STUN_SECONDS} from '../src/combat.js';

test('a swing lands once on a nearby creature in front, not behind or outside reach',()=>{
 const combat=createCombat(),player={x:0,z:0,yaw:0};
 const front={x:0,z:-3},behind={x:0,z:3},far={x:0,z:-10},side={x:3,z:0};
 assert.equal(beginSwing(combat),true);assert.equal(beginSwing(combat),false);
 assert.equal(advanceSwing(combat,player,[front,behind,far,side],.17),0);
 assert.equal(advanceSwing(combat,player,[front,behind,far,side],.02),1);
 assert.equal(front.stunRemaining,STUN_SECONDS);assert.equal(front.state,'stunned');assert.ok(front.z<-3);
 assert.equal(behind.stunRemaining,undefined);assert.equal(far.stunRemaining,undefined);assert.equal(side.stunRemaining,undefined);
 assert.equal(advanceSwing(combat,player,[front],.1),0);assert.equal(combat.totalHits,1);
 advanceSwing(combat,player,[front],SWING_DURATION);assert.equal(beginSwing(combat),true);
});
test('turning changes the direction of the attack',()=>{
 const combat=createCombat(),player={x:5,z:5,yaw:Math.PI/2},monster={x:8,z:5};
 beginSwing(combat);assert.equal(advanceSwing(combat,player,[monster],.2),1);
});
