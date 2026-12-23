// Which baked poses to show. Each actor has 8 walking poses followed by 4 idle
// ones; the creature has a second set of 12, on all fours, over the same surface,
// so changing pose or posture is a blend and never a cut.
const SETTLE={walk:.18,posture:.55},IDLE_SECONDS=5;
export function createMotion(){return {base:0,walking:false,cycle:0,from:null,settle:0,settleTime:1};}
const clip=m=>({start:m.base+(m.walking?0:8),length:m.walking?8:4});
/** cycles: how much of a full stride was covered in this step. */
export function advanceMotion(m,{base=0,walking=false,cycles=0},dt){
 if(base!==m.base||walking!==m.walking){
  const now=motionPose(m);m.from=now.blend<.5?now.frame:now.nextFrame;m.settle=0;m.settleTime=base!==m.base?SETTLE.posture:SETTLE.walk;m.base=base;m.walking=walking;
  const {length}=clip(m);m.cycle=Math.round((m.cycle%1)*length)%length/length;
 }
 if(m.from!==null){m.settle+=dt/m.settleTime;if(m.settle>=1)m.from=null;return m;}
 m.cycle=(m.cycle+(walking?cycles:dt/IDLE_SECONDS))%1;return m;
}
export function motionPose(m){
 const {start,length}=clip(m),t=m.cycle*length,i=Math.floor(t+1e-6)%length;
 if(m.from!==null){const s=Math.min(1,m.settle);return {frame:m.from,nextFrame:start+i,blend:s*s*(3-2*s)};}
 return {frame:start+i,nextFrame:start+(i+1)%length,blend:Math.max(0,t-Math.floor(t+1e-6))};
}
// It stands to wander and to look. To come closer it goes down on its hands.
const STANDING=new Set(['roam','watch','transforming','emerging','mimic','revealing','dead']);
export const CREATURE_STRIDE=1.3,CREATURE_CRAWL=12;
export function creatureStands(state){return STANDING.has(state);}
export function advanceCreature(m,dt){
 const g=m.motion||(m.motion={...createMotion(),x:m.x,z:m.z,fall:0}),moved=Math.hypot(m.x-g.x,m.z-g.z),standing=creatureStands(m.state);g.x=m.x;g.z=m.z;
 // The strides stay below a blur when it runs; a jump across the map is not a step.
 const speed=dt>0&&moved<2?moved/dt:0,rate=Math.min(speed/CREATURE_STRIDE,standing?1.7:2.7);
 g.fall=m.state==='dead'?Math.min(1,g.fall+dt*1.8):0;
 return advanceMotion(g,{base:standing?0:CREATURE_CRAWL,walking:speed>.25&&m.state!=='dead'&&m.state!=='leap_air',cycles:rate*dt},dt);
}
const FILIP_STRIDE={walk:4.4,run:4.8,crouch:2.6};
export function advanceFilip(g,player,dt){
 const walked=Math.max(0,player.distanceWalked-(g.walked??player.distanceWalked));g.walked=player.distanceWalked;
 return advanceMotion(g,{walking:!!player.moving&&!!player.grounded,cycles:walked/FILIP_STRIDE[player.crouched?'crouch':player.sprinting?'run':'walk']},dt);
}
