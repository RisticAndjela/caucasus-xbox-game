// Something that only watches. It never attacks, never makes a sound when it
// appears and is never announced. It arrives and leaves while Filip is not
// looking at it, and stands a little closer each time.
export function createWatcher(){return {figure:null,cooldown:75,follow:0,walked:0,still:0,echo:[],stare:0};}
const facing=(game,x,z)=>{const dx=x-game.x,dz=z-game.z,d=Math.hypot(dx,dz)||1;return (dx*Math.sin(game.yaw)-dz*Math.cos(game.yaw))/d;};
export function watcherDistance(watched){return Math.max(24,64-watched*7);}
export function watcherDelay(watched,night,random=Math.random){return (night?60:120)*(1-.08*watched)*(.75+random()*.6);}
export function isSeen(game,x,z){return facing(game,x,z)>.62;}
// Candidate places just outside the current view, never in front of the camera.
export function findWatcherSpot(game,{isClear,hasSight}){
 const base=watcherDistance(game.bonds.watched);
 for(const extra of [0,6,-5,14])for(const angle of [2.7,-2.7,1.9,-1.9,3.1,1.45,-1.45]){
  const a=game.yaw+angle,d=base+extra,x=game.x+Math.sin(a)*d,z=game.z-Math.cos(a)*d;
  if(isSeen(game,x,z)||!isClear(x,z)||!hasSight(x,z))continue;return {x,z};
 }
 return null;
}
export function placeWatcher(w,game,spot,role='man'){w.figure={...spot,role,age:0,stare:0,fade:1,leaving:false,heading:Math.atan2(game.x-spot.x,game.z-spot.z)};return w.figure;}
export function advanceWatcher(w,game,dt,{findSpot,threat=false,random=Math.random}){
 const night=game.weather.hour>=19||game.weather.hour<5.5,f=w.figure;
 if(f){
  f.age+=dt;const seen=isSeen(game,f.x,f.z),d=Math.hypot(f.x-game.x,f.z-game.z);
  if(seen)f.stare+=dt;else f.heading=Math.atan2(game.x-f.x,game.z-f.z);
  if(d<15||threat||game.inBunker)f.leaving=true;
  if(f.leaving)f.fade-=dt/2.2;
  if((f.fade<=0)||(!seen&&(f.leaving||f.stare>1.2||f.age>70))||d>130){
   w.figure=null;w.cooldown=watcherDelay(game.bonds.watched,night,random);
  }
  return;
 }
 if(threat||game.inBunker||game.climb||game.grab)return;
 w.cooldown-=dt;if(w.cooldown>0)return;
 const spot=findSpot();if(!spot){w.cooldown=6;return;}
 const cow=game.bonds.stage.cow==='taken'&&random()<.5,child=game.bonds.stage.other_elene==='named'&&random()<.4;
 placeWatcher(w,game,spot,cow?'cow':child?'child':'man');
}
// Steps behind Filip that stop just after his own do.
export function startFollowing(w,seconds){w.follow=Math.max(w.follow,seconds);}
export function advanceFollower(w,game,dt,random=Math.random){
 const sounds=[];
 for(const e of w.echo)e.in-=dt;
 for(const e of w.echo.filter(e=>e.in<=0))sounds.push({type:'step_behind',pan:e.pan,volume:e.volume});
 w.echo=w.echo.filter(e=>e.in>0);
 const night=game.weather.hour>=20||game.weather.hour<5,active=w.follow>0||(night&&game.bonds.watched>=3);
 if(w.follow>0)w.follow=Math.max(0,w.follow-dt);
 if(game.moving&&game.grounded){w.walked+=dt;w.still=0;return sounds;}
 if(w.walked>2.2&&active&&!game.inBunker&&!game.climb){
  const pan=(random()-.5)*1.4,count=1+Math.floor(random()*3);
  for(let i=0;i<count;i++)w.echo.push({in:.38+i*.52,pan,volume:.9-i*.18});
 }
 w.walked=0;w.still+=dt;return sounds;
}
// The bell: a true warning, whose rate follows the nearest living creature.
export function bellInterval(distance){return distance>120?Infinity:distance>70?7:distance>35?3.5:1.6;}
