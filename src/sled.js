// A ride down the mountain on the child's sledge, with the black fog behind it.
// Only what happens is decided here; game.js draws it and lets it be heard.
//
// Whatever is in the fog is never drawn and never named. It is heard running, and it
// is never announced. Falling behind means being taken back up to the ridge.
import {RUN_LENGTH,runAt,placeOnRun,rampAt,acrossOf,LOGS,RUN_HALF} from './sled-run.js';
export const SLED_FLAGS=['sled_down'];
const GRAVITY=17,TOP=28,CREST=.19;
const LOOK=2.9,SWING=.9; // He looks back first; then the runners come loose.
const REACH=44; // The fog is never further behind than this.
export const STOPS=RUN_LENGTH-48;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=t=>t*t*(3-2*t),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const TAKEN=['You are on the ridge again. The belts are done up.','Somebody has pulled you all the way back up. The cushion is under your head.','It waited until you were sitting comfortably.','You are on the ridge again. Your hands have been folded for you.'];
export const DOWN='The belts are done up across your knees. You did not do them up.';
export const AGAIN='The runners are still warm.';
export function createSled(){return {active:false,phase:'none',rides:0,taken:0,parked:null};}
/** Sits him down at the top. */
export function beginSled(s,env){
 const p=runAt(0);Object.assign(s,{active:true,phase:'look',time:0,x:p.x,z:p.z,heading:p.heading,course:p.heading,speed:0,turn:0,s:0,off:0,ground:env.height(p.x,p.z),y:0,vy:0,grounded:true,air:0,pitch:0,roll:0,shake:0,hurt:0,brake:0,tuck:0,fog:-95,caught:0,stepIn:0,breathIn:3,hops:0,crashes:0,passed:new Set(),parked:null});
 s.y=s.ground;tilt(s,env,1);return s;}
export function endSled(s){s.active=false;s.phase='none';return s;}
/** How near the fog is, 0 far away to 1 around him. */
export const fogNear=s=>s.active&&s.phase!=='down'?clamp(1-(s.s-s.fog-4)/46):0;
function tilt(s,env,share){
 const f=[Math.sin(s.heading),-Math.cos(s.heading)],h=(a,b)=>env.height(s.x+f[0]*a-f[1]*b,s.z+f[1]*a+f[0]*b);
 const pitch=s.grounded?Math.atan2(h(.75,0)-h(-.75,0),1.5):clamp(Math.atan2(s.vy,Math.max(6,s.speed)),-.5,.4),roll=s.grounded?Math.atan2(h(0,-.45)-h(0,.45),.9):0;
 s.pitch+=(clamp(pitch,-.9,.6)-s.pitch)*share;s.roll+=(clamp(roll,-.6,.6)*.8+s.turn*.20*clamp(s.speed/14)-s.roll)*share;}
/** input: steer -1..1, lean -1 (heels in the snow) to 1 (lying low), hop.
 *  env: height(x,z) of the ground, hit(x,z,y) a trunk or rock in the way {x,z} or null, random. */
export function advanceSled(s,input,env,dt){
 const events=[],say=(type,more)=>events.push({type,...more});if(!s.active)return events;
 s.time+=dt;s.shake=Math.max(0,s.shake-dt*2.2);s.hurt=Math.max(0,s.hurt-dt);
 if(s.phase==='look'){
  // It pours over the ridge towards him while he looks.
  s.fog+=(-34-s.fog)*Math.min(1,dt*.75);s.turn*=.9;
  if(s.time>LOOK-SWING&&!s.pushed){s.pushed=true;say('push');}
  if(s.time>=LOOK){s.phase='ride';s.pushed=false;s.speed=4;say('go');}
  return events;}
 if(s.phase==='caught'){s.speed*=Math.exp(-dt*2);s.caught+=dt;move(s,env,dt);tilt(s,env,Math.min(1,dt*8));if(s.caught>1.5){s.taken++;s.phase='taken';say('taken',{text:TAKEN[(s.taken-1)%TAKEN.length]});}return events;}
 if(s.phase==='taken')return events;
 const ending=s.s>STOPS;if(ending&&s.phase==='ride'){s.phase='down';say('clear');}
 // Steering: the runners bite, the sledge slides a little after them.
 const steer=clamp(input.steer||0,-1,1);s.turn+=(steer-s.turn)*(1-Math.exp(-dt*(steer?8:11)));
 const lean=ending?-.55:clamp(input.lean||0,-1,1);s.brake+=(Math.max(0,-lean)-s.brake)*Math.min(1,dt*9);s.tuck+=(Math.max(0,lean)-s.tuck)*Math.min(1,dt*5);
 const grip=s.grounded?1:.45,way=runAt(s.s+14),inward=clamp((Math.abs(s.off)-RUN_HALF-3)/8);
 s.heading=wrap(s.heading+s.turn*(1.75-.026*s.speed)*(1+.35*s.brake)*clamp(s.speed/5)*grip*dt);
 // Left alone it follows the worn way a little; far outside the deep snow turns it back.
 s.heading=wrap(s.heading+wrap(Math.atan2(way.x-s.x,s.z-way.z)-s.heading)*(1-Math.exp(-dt*((1-Math.abs(steer))*.55+inward*2.4)))*grip);
 const slip=wrap(s.heading-s.course);s.course=wrap(s.course+slip*(1-Math.exp(-dt*(s.grounded?8.5:1.4))));s.slip=slip;
 if(s.grounded){
  const f=[Math.sin(s.course),-Math.cos(s.course)],fall=(env.height(s.x-f[0]*1.5,s.z-f[1]*1.5)-env.height(s.x+f[0]*1.5,s.z+f[1]*1.5))/3;
  const pull=9.8*clamp(fall+(ending?-.05:CREST),-.12,.62),drag=.0052*(1-.28*s.tuck)*s.speed*s.speed+7.5*s.brake+Math.abs(slip)*s.speed*.22+clamp((Math.abs(s.off)-RUN_HALF+1)/6)*s.speed*.35;
  s.speed=Math.max(ending?0:3,Math.min(TOP,s.speed+(pull-drag)*dt));}
 if(input.hop&&s.grounded&&s.phase==='ride'){s.vy=Math.max(s.vy,0)+5.4;s.grounded=false;s.air=0;s.hops++;say('hop');}
 const landed=move(s,env,dt);if(landed>3.5){s.shake=Math.min(1,landed/11);s.speed*=1-Math.min(.14,landed*.008);say('land',{force:landed});}
 tilt(s,env,1-Math.exp(-dt*(s.grounded?13:3)));
 // What stands and what lies in the way.
 const hit=s.hurt<=0&&env.hit(s.x,s.z,s.y);
 if(hit){const f=[Math.sin(s.course),-Math.cos(s.course)],rx=s.x-hit.x,rz=s.z-hit.z,m=Math.hypot(rx,rz)||1,front=-(rx*f[0]+rz*f[1])/m,side=(-rx*f[1]+rz*f[0])>=0?1:-1,full=front>.72&&s.speed>9;
  s.hurt=.7;s.shake=1;s.crashes++;const out=hit.radius+.25;s.x=hit.x+rx/m*Math.max(m,out);s.z=hit.z+rz/m*Math.max(m,out);
  // It comes away beside the trunk, never into it.
  s.course=s.heading=wrap(s.course+side*(full?.75:.32));const before=s.speed;s.speed*=full?.24:.62;say(full?'crash':'graze',{force:before});}
 for(const l of LOGS){const {along,side}=acrossOf(l,s.x,s.z);if(Math.abs(side)<l.half+.3&&Math.abs(along)<l.radius+.5&&!s.passed.has(l)){s.passed.add(l);if(s.y-env.height(s.x,s.z)<l.radius*1.6){const before=s.speed;s.speed*=.42;s.vy=2.6;s.grounded=false;s.shake=1;s.crashes++;say('log',{force:before});}else say('over');}}
 const at=placeOnRun(s.x,s.z,s.s);s.s=at.s;s.off=at.off;
 if(s.phase==='ride'){
  // It gives a little to whoever is nearly caught, and more each time he has been taken.
  const gap=s.s-s.fog,ease=Math.max(.72,1-.07*s.taken),pace=(gap<14?13.6:17)*ease*clamp((s.time-LOOK)/6+.35);s.fog=Math.max(s.fog+pace*dt,s.s-REACH);
  if(s.s-s.fog<2.5){s.phase='caught';s.caught=0;say('caught');}
  const near=fogNear(s);if(near>.12&&(s.stepIn-=dt)<=0){s.stepIn=.23+.05*(env.random?.()??Math.random());say('steps',{near});}
  if(near>.55&&(s.breathIn-=dt)<=0){s.breathIn=2.8;say('breath',{near});}
 }else if(s.speed<.6){s.phase='stopped';say('stopped',{first:!s.rides});s.rides++;s.parked={x:s.x,z:s.z,heading:s.heading,pitch:s.pitch,roll:s.roll};}
 return events;}
// Along the ground or through the air. Returns how hard it came down.
function move(s,env,dt){
 s.x+=Math.sin(s.course)*s.speed*dt;s.z-=Math.cos(s.course)*s.speed*dt;const before=s.ground,on=rampAt(s.x,s.z),ground=s.ground=env.height(s.x,s.z)+on;
 if(s.grounded){const rise=dt>0?(ground-before)/dt:0,falls=s.vy-GRAVITY*dt;
  // It stays down over small unevenness and leaves the ground where that drops away.
  if(s.y+falls*dt>ground+(on?1:.10)&&s.speed>10&&s.vy>rise+4.2){s.grounded=false;s.air=0;}else{s.y=ground;s.vy=clamp(rise,-14,on||rise>0?8:0);return 0;}}
 s.air+=dt;s.vy-=GRAVITY*dt;s.y+=s.vy*dt;
 if(s.y<=ground){const slope=dt>0?(ground-before)/dt:0,force=Math.max(0,slope-s.vy);s.y=ground;s.vy=0;s.grounded=true;return force;}return 0;}
/** What the controls of the first ride are called, one after another. */
export function sledLesson(s){if(!s.active||s.taken>1||s.rides)return null;
 if(s.phase!=='ride')return null;
 if(s.s<62)return {key:'A / D',pad:'Left stick',text:'Steer'};if(s.s<136)return {key:'Space',pad:'A',text:'Jump over what lies in the way'};if(s.s>160&&s.s<230)return {key:'W / S',pad:'Left stick up / down',text:'Lie low, or put your heels down'};return null;}
/** The eyes: how far he has turned round to look back, from pi to 0. */
export function lookBack(s){return s.phase==='look'?Math.PI*.93*(1-smooth(clamp((s.time-(LOOK-SWING))/SWING))):0;}
