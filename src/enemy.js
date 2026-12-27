import {clampWorld} from './world.js';
import {ENEMY_CHASE_SPEED} from './movement.js';
import {beginSearch,advanceSearch} from './hiding.js';
import {advanceKnowing,KNOW_SECONDS} from './years.js';
const DETOUR_PATIENCE=6;
const ATTACKS=['swipe','lunge','grab'];
export function createEnemy(spawn){return {id:spawn.id,health:100,groundFog:0,pursuitTime:0,preyCooldown:0,x:spawn.x,z:spawn.z,spawnX:spawn.x,spawnZ:spawn.z,heading:0,state:'roam',phase:0,stunRemaining:0,timer:0,attackIndex:0,attackType:'',lungeHit:false,noiseId:null,seenByPlayer:false,vanishCooldown:0,lastX:spawn.x,lastZ:spawn.z,lostSight:0,chaseTime:0,leapCooldown:0,leapHeight:0};}
function distance(a,b){return Math.hypot(a.x-b.x,a.z-b.z);}
// env.steer, when supplied, turns a destination into the next point on a clear route.
function travel(m,tx,tz,speed,dt,env){const next=env.steer?.(m,tx,tz,dt);m.detour=!!next?.detour;move(m,next?next.x:tx,next?next.z:tz,speed,dt);}
function move(m,tx,tz,speed,dt){const dx=tx-m.x,dz=tz-m.z,d=Math.hypot(dx,dz);if(d>.001){m.x=clampWorld(m.x+dx/d*Math.min(speed*dt,d));m.z=clampWorld(m.z+dz/d*Math.min(speed*dt,d));m.heading=Math.atan2(dx,-dz);}}
export function resetEnemy(m){if(m.state==='dead')return;m.health=100;m.groundFog=0;m.pursuitTime=0;m.preyCooldown=0;m.preyId=null;m.x=m.spawnX;m.z=m.spawnZ;m.state='roam';m.timer=0;m.stunRemaining=0;m.noiseId=null;m.seenByPlayer=false;m.vanishCooldown=0;m.lostSight=0;m.chaseTime=0;m.leapCooldown=0;m.leapHeight=0;}
// Visibility is supplied by the game; callers that omit it retain clear sight.
export function updateEnemy(m,player,env,dt){
 const events=[];m.phase+=dt;m.preyCooldown=Math.max(0,(m.preyCooldown||0)-dt);m.vanishCooldown=Math.max(0,(m.vanishCooldown||0)-dt);m.leapCooldown=Math.max(0,(m.leapCooldown||0)-dt);const d=distance(m,player);
 if(m.state==='dead'){m.deathRemaining=Math.max(0,(m.deathRemaining||0)-dt);return events;}
 if(m.state==='emerging'){if(player.inBunker){m.state='retreat';m.timer=12;m.targetX=m.x+30;m.targetZ=m.z+30;return events;}m.timer-=dt;if(m.timer<=0){m.state=m.emergeAs||'watch';m.timer=.8;m.emergeAs=null;events.push({type:'emerged'});}return events;}
 m.searchCooldown=Math.max(0,(m.searchCooldown||0)-dt);
 if(m.state==='search')return advanceSearch(m,player,dt,(x,z,speed)=>travel(m,x,z,speed,dt,env));
 if(player.hiding?.spot&&!player.inBunker){
  // It saw the door close, and it opens the door.
  if(m.sawEnter&&['chase','windup','lunge','leap_prepare','recovery','watch'].includes(m.state)){m.state='chase';m.leapHeight=0;if(d<2.9){m.sawEnter=false;m.state='recovery';m.timer=1.2;events.push({type:'dragged_out'});}else travel(m,player.x,player.z,ENEMY_CHASE_SPEED*.7,dt,env);return events;}
  if(['chase','windup','leap_prepare','recovery','watch'].includes(m.state)||(['roam','investigate'].includes(m.state)&&d<55&&!m.searchCooldown)){beginSearch(m,player);return events;}
 }
 if(m.state==='knows'&&!player.inBunker)return advanceKnowing(m,player,dt);
 if(m.state==='retreat'){m.timer-=dt;travel(m,m.targetX,m.targetZ,5,dt,env);if(m.timer<=0){m.state='roam';m.pursuitTime=0;m.preyCooldown=Math.max(m.preyCooldown,8);}return events;}
 if(['chase','windup','lunge','leap_prepare','leap_air','recovery'].includes(m.state)){m.pursuitTime=(m.pursuitTime||0)+dt;if(m.pursuitTime>=45){m.state='retreat';m.timer=25;const dx=m.x-player.x||1,dz=m.z-player.z||1,n=Math.hypot(dx,dz);m.targetX=clampWorld(m.x+dx/n*100);m.targetZ=clampWorld(m.z+dz/n*100);m.leapHeight=0;events.push({type:'gave_up'});return events;}}
 if(m.state==='prey_hunt'||m.state==='prey_feed'){const prey=env.getPrey?.(m.preyId);if(!prey){m.state='roam';m.preyId=null;m.preyCooldown=30;return events;}m.timer-=dt;if(m.state==='prey_hunt'){if(distance(m,prey)<2.6){m.state='prey_feed';m.timer=6;events.push({type:'prey_attacked',id:prey.id});}else if(m.timer<=0){m.state='roam';m.preyId=null;m.preyCooldown=30;}else travel(m,prey.x,prey.z,ENEMY_CHASE_SPEED,dt,env);}else if(m.timer<=0){events.push({type:'prey_eaten',id:prey.id});m.preyId=null;m.preyCooldown=90;m.state='retreat';m.timer=14;const dx=m.x-player.x||1,dz=m.z-player.z||1,n=Math.hypot(dx,dz);m.targetX=clampWorld(m.x+dx/n*70);m.targetZ=clampWorld(m.z+dz/n*70);}return events;}
 if(m.state==='transforming'){const before=m.timer;m.timer=Math.max(0,m.timer-dt);if(before>1.55&&m.timer<=1.55)events.push({type:'transform_break'});if(m.timer===0){m.state='chase';m.chaseTime=0;m.lastX=player.x;m.lastZ=player.z;m.leapCooldown=4;events.push({type:'pursuit'});}return events;}
 if(m.state==='called'){m.leapHeight=0;m.timer-=dt;travel(m,m.targetX,m.targetZ,11,dt,env);if(m.timer<=0||Math.hypot(m.x-m.targetX,m.z-m.targetZ)<3){if(distance(m,player)<90){const dx=m.x-player.x||1,dz=m.z-player.z||1,n=Math.hypot(dx,dz);m.targetX=clampWorld(m.x+dx/n*150);m.targetZ=clampWorld(m.z+dz/n*150);m.timer=5;}else{m.state='roam';m.timer=0;}}return events;}
 if(player.inBunker){m.leapHeight=0;if(m.state==='mimic'||m.state==='revealing')return events;m.state='investigate';m.timer=4;m.targetX=m.x+(m.x-player.x||1)*3;m.targetZ=m.z+(m.z-player.z||1)*3;travel(m,m.targetX,m.targetZ,2.6,dt,env);return events;}
 if(m.stunRemaining>0){m.leapHeight=0;m.stunRemaining=Math.max(0,m.stunRemaining-dt);m.state='stunned';if(m.stunRemaining===0){m.down=false;m.state='recovery';m.timer=.6;}return events;}
 if(m.state==='mimic'){
  if(d>180){m.state='roam';return events;}
  const soundClose=env.noise&&env.noise.id!==m.noiseId&&distance(m,env.noise)<12;
  if(d<12||soundClose){if(soundClose)m.noiseId=env.noise.id;m.state='revealing';m.timer=.8;m.revealDecoy=soundClose&&d>9?{x:env.noise.x,z:env.noise.z}:null;events.push({type:'reveal'});}return events;
 }
 if(m.state==='revealing'){m.timer-=dt;if(m.timer<=0){if(m.revealDecoy){m.state='distracted';m.timer=5.5;m.targetX=m.revealDecoy.x;m.targetZ=m.revealDecoy.z;}else{m.state='chase';m.lastX=player.x;m.lastZ=player.z;m.chaseTime=0;}m.revealDecoy=null;m.leapCooldown=8;}return events;}
 if(m.state==='windup'){
  m.timer-=dt;if(m.timer>0)return events;
  if(m.attackType==='lunge'){m.state='lunge';m.timer=.62;m.lungeHit=false;m.targetX=player.x;m.targetZ=player.z;events.push({type:'lunge'});return events;}
  if(m.attackType==='grab'&&d<3.1&&env.visible!==false)events.push({type:'grab'});else if(m.attackType==='swipe'&&d<4.0&&env.visible!==false)events.push({type:'damage',amount:22,attack:'swipe'});
  m.state='recovery';m.timer=1.15;return events;
 }
 if(m.state==='lunge'){
  m.timer-=dt;move(m,m.targetX,m.targetZ,17,dt);
  if(!m.lungeHit&&env.visible!==false&&distance(m,player)<2.5){m.lungeHit=true;events.push({type:'damage',amount:28,attack:'lunge'});m.state='recovery';m.timer=1.3;}
  else if(m.timer<=0){m.state='recovery';m.timer=1.0;}return events;
 }
 if(m.state==='leap_air'){
  m.leapElapsed=Math.min(m.leapDuration,m.leapElapsed+dt);const t=m.leapElapsed/m.leapDuration;
  m.x=clampWorld(m.leapFromX+(m.targetX-m.leapFromX)*t);m.z=clampWorld(m.leapFromZ+(m.targetZ-m.leapFromZ)*t);m.leapHeight=4*5.0*t*(1-t);
  if(t>=1){m.leapHeight=0;m.state='recovery';m.timer=1.0;events.push({type:'leap_land'});}return events;
 }
 if(m.state==='recovery'){m.timer-=dt;if(m.timer<=0){m.state='chase';m.chaseTime=0;}return events;}
 // Stones pull attention even during a chase, but cannot distract at arm's reach.
 if(env.noise&&env.noise.id!==m.noiseId&&distance(m,env.noise)<90&&d>9){m.noiseId=env.noise.id;m.state='distracted';m.timer=5.5;m.targetX=env.noise.x;m.targetZ=env.noise.z;m.leapHeight=0;events.push({type:'distracted'});}
 if(m.state==='distracted'){
  if(d<8){m.state='chase';m.chaseTime=0;events.push({type:'spotted'});return events;}
  m.timer-=dt;travel(m,m.targetX,m.targetZ,5.0,dt,env);if(m.timer<=0){m.state='investigate';m.timer=4;}return events;
 }
 if(m.state==='leap_prepare'){
  m.timer-=dt;if(m.timer<=0){m.state='leap_air';m.leapFromX=m.x;m.leapFromZ=m.z;m.leapElapsed=0;m.leapDuration=1.3;m.leapCooldown=18;events.push({type:'leap'});}return events;
 }
 const lit=player.lightMode?(player.lightUpgraded?24:16):0,noise=player.sprinting?110:player.crouched?24:65;
 const detection=noise+lit-(env.fogStrength||0)*10,clear=env.visible!==false,heard=!!player.sprinting&&d<20;
 const detected=!player.hidden&&d<detection&&(clear||heard);
 if((m.state==='roam'||m.state==='investigate')&&m.preyCooldown<=0&&env.findPrey){const prey=env.findPrey(m);if(prey){m.preyId=prey.id;m.state='prey_hunt';m.timer=18;events.push({type:'prey_sighted',id:prey.id});return events;}}
 if(m.state==='roam'||m.state==='investigate'){
  if(detected){m.state='watch';m.timer=1.3;m.lastX=player.x;m.lastZ=player.z;m.lostSight=0;events.push({type:'spotted'});}
  else if(m.state==='investigate'){m.timer-=dt;travel(m,m.targetX,m.targetZ,3.4,dt,env);if(m.timer<=0||Math.hypot(m.x-m.targetX,m.z-m.targetZ)<2)m.state='roam';return events;}
  else{const dx=Math.cos(m.phase*.20),dz=Math.sin(m.phase*.15);move(m,m.x+dx,m.z+dz,1.2,dt);return events;}
 }
 if(m.state==='watch'){
  if(!detected){m.state='investigate';m.timer=4;m.targetX=m.lastX;m.targetZ=m.lastZ;m.seenByPlayer=false;return events;}
  m.lastX=player.x;m.lastZ=player.z;const dx=m.x-player.x,dz=m.z-player.z,looking=(dx*Math.sin(player.yaw||0)-dz*Math.cos(player.yaw||0))/(d||1)>.65;
  if(looking)m.seenByPlayer=true;else if(m.seenByPlayer&&d>18&&!m.vanishCooldown){m.x=clampWorld(m.x+22);m.z=clampWorld(m.z+18);m.state='investigate';m.targetX=m.x;m.targetZ=m.z;m.timer=2;m.seenByPlayer=false;m.vanishCooldown=30;events.push({type:'vanished'});return events;}
  m.timer-=dt;if(m.timer<=0){m.state='chase';m.pursuitTime=0;m.chaseTime=0;m.lostSight=0;m.leapCooldown=Math.max(m.leapCooldown,4);events.push({type:'pursuit'});}return events;
 }
 if(m.state==='chase'){
  if(d>140){m.state='roam';m.chaseTime=0;return events;}
  const canTrack=!player.hidden&&(clear||heard);
  if(canTrack){m.lastX=player.x;m.lastZ=player.z;m.lostSight=0;}else m.lostSight=(m.lostSight||0)+dt;
  // Give a creature time to round the obstacle, unless Filip is hiding in cover.
  const patience=m.detour&&!player.hidden?DETOUR_PATIENCE:1.8;
  if(m.lostSight>patience){m.state='retreat';m.timer=20;const dx=m.x-player.x||1,dz=m.z-player.z||1,n=Math.hypot(dx,dz);m.targetX=clampWorld(m.x+dx/n*80);m.targetZ=clampWorld(m.z+dz/n*80);m.chaseTime=0;events.push({type:'lost'});return events;}
  m.chaseTime=(m.chaseTime||0)+dt;
  if(env.knows&&!m.knew&&canTrack&&d<8.5){m.knew=true;m.startled=0;m.state='knows';m.timer=KNOW_SECONDS;events.push({type:'knows'});return events;}
  if(d<7.5&&canTrack){m.attackType=ATTACKS[m.attackIndex++%ATTACKS.length];m.state='windup';m.timer=m.attackType==='lunge'?.9:.7;events.push({type:'windup',attack:m.attackType});return events;}
  if(canTrack&&player.moving&&d>=14&&d<=30&&m.chaseTime>3&&m.leapCooldown<=0){const heading=Number.isFinite(player.playerHeading)?player.playerHeading:(player.yaw||0),lead=player.sprinting?31:18,tx=clampWorld(player.x+Math.sin(heading)*lead),tz=clampWorld(player.z-Math.cos(heading)*lead);
   if(!env.canLeapTo||env.canLeapTo(tx,tz)){m.state='leap_prepare';m.timer=.9;m.targetX=tx;m.targetZ=tz;events.push({type:'leap_warning'});return events;}
  }
  travel(m,canTrack?player.x:m.lastX,canTrack?player.z:m.lastZ,ENEMY_CHASE_SPEED,dt,env);
 }
 return events;
}

export function advanceEncounterDirector(director,player,monsters,dt,findSpot){
 director.remaining-=Math.max(0,dt);if(director.remaining>0||player.hidden||player.climb||player.grab)return false;
 const m=monsters[0];if(!m||!['roam','investigate'].includes(m.state)||m.stunRemaining>0||Math.hypot(m.x-player.x,m.z-player.z)<180)return false;
 const spot=findSpot();if(!spot){director.remaining=12;return false;}m.x=spot.x;m.z=spot.z;m.state='watch';m.timer=3;m.seenByPlayer=false;m.vanishCooldown=8;m.noiseId=null;director.remaining=180;return true;
}
