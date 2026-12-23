import {groundHeightAt} from './world.js';
import {createMotion,advanceMotion} from './actor-motion.js';
import {isSeen} from './watcher.js';
// Ordinary animals. They come and go out of view, keep their distance, and all
// of them are gone when something is near. Nothing in the game mentions them.
export const FOLD={x:-334,z:140,count:5};
const STRIDE={sheep:.8,deer:1,fox:.62,crow:.34},PACE={sheep:.45,deer:3.2,fox:2.2};
const turn=(a,b,step)=>{const d=Math.atan2(Math.sin(b-a),Math.cos(b-a));return a+Math.max(-step,Math.min(step,d));};
const animal=(kind,x,z,heading=0)=>({kind,x,z,y:0,heading,motion:createMotion(),wait:0,targetX:x,targetZ:z,fly:0});
export function createWildlife(){
 return {sheep:Array.from({length:FOLD.count},(_,i)=>{const a=i*2.4,r=2.5+(i%3)*2.2,s=animal('sheep',FOLD.x+Math.sin(a)*r,FOLD.z+Math.cos(a)*r,a*3);s.wait=i*3;s.motion.cycle=i*.21%1;return s;}),visitors:[],kind:'',age:0,next:45};
}
export function visitorFor(hour,random=Math.random){const night=hour>=19.2||hour<5.2,r=random();return night?'fox':r<.45?'crow':r<.8?'deer':'fox';}
function walk(a,x,z,pace,dt,resolve){const dx=x-a.x,dz=z-a.z,d=Math.hypot(dx,dz);if(d<.3)return false;
 a.heading=turn(a.heading,Math.atan2(dx,dz),dt*2.6);const step=Math.min(d,pace*dt),to=resolve(a.x,a.z,Math.sin(a.heading)*step,Math.cos(a.heading)*step),moved=Math.hypot(to.x-a.x,to.z-a.z);a.x=to.x;a.z=to.z;
 advanceMotion(a.motion,{walking:moved>step*.2,cycles:moved/STRIDE[a.kind]},dt);return moved>step*.2;}
const stand=(a,dt)=>advanceMotion(a.motion,{walking:false},dt);
export function advanceWildlife(w,game,dt,{findSpot,resolve,threat=false,random=Math.random}){
 for(const s of w.sheep){const d=Math.hypot(s.x-game.x,s.z-game.z);if(d>160)continue;
  if(d<2.6){const away=Math.atan2(s.x-game.x,s.z-game.z);s.targetX=s.x+Math.sin(away)*3;s.targetZ=s.z+Math.cos(away)*3;s.wait=0;}
  if((s.wait-=dt)>0){stand(s,dt);if(d<14&&(threat||d<6))s.heading=turn(s.heading,Math.atan2(game.x-s.x,game.z-s.z),dt*.5);continue;}
  if(!walk(s,s.targetX,s.targetZ,PACE.sheep*(d<4?2:1),dt,resolve)){stand(s,dt);s.wait=5+random()*12;const a=random()*6.283,r=2+random()*6;s.targetX=FOLD.x+Math.sin(a)*r;s.targetZ=FOLD.z+Math.cos(a)*r;}
 }
 if(!w.visitors.length){if(threat||game.inBunker||(w.next-=dt)>0)return w;const spot=findSpot();if(!spot){w.next=10;return w;}
  w.kind=visitorFor(game.weather.hour,random);w.age=0;const count=w.kind==='crow'?5:w.kind==='deer'?2:1,face=Math.atan2(game.x-spot.x,game.z-spot.z);
  w.visitors=Array.from({length:count},(_,i)=>{const a=i*2.4,r=i?1.1+i*.45:0,v=animal(w.kind,spot.x+Math.sin(a)*r*(w.kind==='deer'?3:1),spot.z+Math.cos(a)*r*(w.kind==='deer'?3:1),random()*6.283);v.wait=i*.35;v.away=face+Math.PI+(random()-.5);v.motion.cycle=random();return v;});return w;}
 w.age+=dt;const nearest=Math.min(...w.visitors.map(v=>Math.hypot(v.x-game.x,v.z-game.z))),seen=w.visitors.some(v=>isSeen(game,v.x,v.z)),limit=w.kind==='crow'?9:w.kind==='deer'?24:17;
 if(nearest<limit||threat||w.age>80)if(!w.leaving){w.leaving=true;w.visitors.forEach((v,i)=>{v.wait=i*.3;});}
 for(const v of w.visitors){const toward=Math.atan2(game.x-v.x,game.z-v.z);
  if(!w.leaving){stand(v,dt);
   // Crows stop what they are doing and look, one after another.
   if(nearest<(w.kind==='crow'?24:32)&&(v.wait-=dt)<0)v.heading=turn(v.heading,toward,dt*(w.kind==='crow'?3:1.2));continue;}
  if(w.kind!=='crow'){walk(v,v.x+Math.sin(v.away)*6,v.z+Math.cos(v.away)*6,PACE[w.kind],dt,resolve);continue;}
  if((v.wait-=dt)>0){stand(v,dt);continue;}
  v.fly+=dt;const speed=Math.min(9,2+v.fly*4);v.heading=turn(v.heading,v.away,dt*3);v.x+=Math.sin(v.heading)*speed*dt;v.z+=Math.cos(v.heading)*speed*dt;v.y+=Math.min(3.4,v.fly*2.5)*dt;advanceMotion(v.motion,{walking:true,cycles:dt*3.1},dt);
 }
 const gone=nearest>130||(w.leaving&&(nearest>75||(!seen&&nearest>limit+6)));if(gone){w.visitors=[];w.leaving=false;w.next=70+random()*110;}
 return w;
}
export function wildlifeNear(w,game,range){return [...w.sheep,...w.visitors].filter(a=>Math.hypot(a.x-game.x,a.z-game.z)<range);}
export const animalHeight=a=>groundHeightAt(a.x,a.z)+a.y;
