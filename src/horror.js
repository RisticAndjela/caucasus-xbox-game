import {createEnemy} from './enemy.js';
import {clampWorld} from './world.js';
// Director chooses a fog scare or a dangerous encounter; injectable RNG makes it testable.
export function createHorrorDirector(random=Math.random){return {remaining:45,fogRemaining:0,lastKind:'',serial:0,encounters:0,active:null,random};}
export function advanceHorrorDirector(d,game,dt,{findSpot,canSpawn}){
 const events=[];d.fogRemaining=Math.max(0,d.fogRemaining-dt);
 if(d.active){
  d.active.age+=dt;
  if(d.active.horn&&d.active.age>=5){
   const yaw=game.yaw+2.3,targetX=clampWorld(game.x+Math.sin(yaw)*190),targetZ=clampWorld(game.z-Math.cos(yaw)*190);
   for(const m of game.monsters){if(m.state==='dead')continue;m.state='called';m.stunRemaining=0;m.timer=22;m.targetX=targetX;m.targetZ=targetZ;}
   game.grab=null;events.push({type:'horn'});d.active=null;
  }else if(d.active.age>35)d.active=null;
 }
 d.remaining-=dt;
 if(d.remaining>0||game.inBunker||game.hidden||game.climb||game.grab||!game.monsters.length)return events;
 const m=game.monsters[0];
 if(game.monsters.some(e=>e.state!=='dead'&&(!['roam','investigate'].includes(e.state)||Math.hypot(e.x-game.x,e.z-game.z)<90))){d.remaining=8;return events;}
 // After every creature that shows itself comes one that does not: the game turns
 // a fog scare into the black fog (blackness.js). Neither kind comes twice running.
 if(d.lastKind!=='fog'&&(d.lastKind==='danger'||d.random()<.3)){d.lastKind='fog';d.fogRemaining=9;d.remaining=95;events.push({type:'fog'});return events;}
 const spot=findSpot();if(!spot){d.remaining=12;return events;}
 const pack=d.random()<.48,count=pack?(d.random()<.45?3:2):1;
 // Only old companions that are far away may be removed; never erase a nearby threat.
 game.monsters.splice(1,game.monsters.length-1);
 const position=(e,x,z)=>{e.x=x;e.z=z;e.health=100;e.pursuitTime=0;e.preyId=null;e.preyCooldown=0;e.groundFog=0;e.state='emerging';e.emergeAs='watch';e.timer=4;e.seenByPlayer=false;e.vanishCooldown=7;e.stunRemaining=0;e.heading=Math.atan2(game.x-x,-(game.z-z));};
 position(m,spot.x,spot.z);
 for(let i=1;i<count;i++){
  let pos=null;for(const [dx,dz] of [[i*5,3],[-i*5,3],[i*7,-2],[-i*7,-2]]){const x=clampWorld(spot.x+dx),z=clampWorld(spot.z+dz);if(canSpawn(x,z)){pos={x,z};break;}}
  if(pos){const extra=createEnemy({id:`encounter_${++d.serial}`,x:pos.x,z:pos.z});extra.temporary=true;position(extra,pos.x,pos.z);game.monsters.push(extra);}
 }
 d.encounters=(d.encounters||0)+1;// Three ways to meet one, in turn: it comes, it waits looking like a man, or it
 // crosses in front of Filip on its way somewhere else and does not look at him.
 const way=d.encounters%3,disguised=way===2,crossing=way===0;if(disguised)m.emergeAs='mimic';
 if(crossing){game.monsters.splice(1,game.monsters.length-1);const s=d.encounters%2?1:-1,ahead=[Math.sin(game.yaw)*34,-Math.cos(game.yaw)*34],across=[Math.cos(game.yaw)*s,Math.sin(game.yaw)*s];
  Object.assign(m,{state:'called',emergeAs:null,timer:14,targetX:clampWorld(game.x+ahead[0]-across[0]*120),targetZ:clampWorld(game.z+ahead[1]-across[1]*120)});}
 d.lastKind='danger';d.active={age:0,horn:!crossing&&d.random()<.1};d.remaining=135;
 events.push({type:'ambush',count:game.monsters.length,disguised,crossing});return events;
}

// Mission ambushes use the same horn-rescue chance and respect nearby threats.
export function beginMissionAmbush(d,game,spot){
 if(!spot||game.inBunker||game.hidden||game.grab||game.climb||!game.monsters.length||d.active)return false;
 if(game.monsters.some(m=>m.state!=='dead'&&(!['roam','investigate'].includes(m.state)||Math.hypot(m.x-game.x,m.z-game.z)<90)))return false;
 const m=game.monsters[0];m.x=spot.x;m.z=spot.z;m.health=100;m.pursuitTime=0;m.groundFog=0;m.state='emerging';m.emergeAs='watch';m.timer=4;m.seenByPlayer=false;m.vanishCooldown=7;m.stunRemaining=0;m.heading=Math.atan2(game.x-m.x,-(game.z-m.z));
 d.lastKind='danger';d.active={age:0,horn:d.random()<.1};d.remaining=120;return true;
}
