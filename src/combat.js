// The sabre stuns and damages creatures; repeated hits can kill them.
// As in the games this one looks up to, a blade only buys time: whatever falls
// gets up again. Set this to true and enough hits kill for good.
export const SABRE_KILLS=false,DOWN_SECONDS=9;
export const SABER_REACH=3.7,SWING_DURATION=.55,HIT_MOMENT=.18,STUN_SECONDS=2.5;
export const ATTACKS={light:{duration:.55,hit:.18,reach:3.7,stun:2.5,damage:40,knockback:1.1,cost:8},heavy:{duration:.85,hit:.32,reach:4.0,stun:4.5,damage:70,knockback:2.2,cost:20}};
export function createCombat(){return {remaining:0,duration:SWING_DURATION,kind:'light',combo:0,comboWindow:0,hitResolved:false,totalHits:0,lastResult:''};}
export function beginSwing(combat,kind='light'){
 if(combat.remaining>0||!ATTACKS[kind])return false;
 combat.combo=kind==='heavy'?2:(combat.comboWindow>0?(combat.combo+1)%3:0);combat.comboWindow=1.6;combat.kind=kind;combat.duration=ATTACKS[kind].duration;combat.remaining=combat.duration;combat.hitResolved=false;combat.lastResult='';return true;
}
export function advanceSwing(combat,player,monsters,dt,kills=SABRE_KILLS){
 combat.comboWindow=Math.max(0,(combat.comboWindow||0)-dt);if(combat.remaining<=0)return 0;
 const spec=ATTACKS[combat.kind];combat.remaining=Math.max(0,combat.remaining-dt);
 if(combat.hitResolved||combat.duration-combat.remaining<spec.hit)return 0;
 combat.hitResolved=true;let hits=0;
 for(const m of monsters){
  if(m.state==='called'||m.state==='dead'||m.state==='emerging')continue;
  const dx=m.x-player.x,dz=m.z-player.z,dist=Math.hypot(dx,dz);
  if(dist>spec.reach)continue;
  const forward=(dx*Math.sin(player.yaw)-dz*Math.cos(player.yaw))/(dist||1);
  if(dist>.001&&forward<.5)continue;
  const parry=m.state==='windup'&&m.timer>0;
  const enemyFacingPlayer=((-dx)*Math.sin(m.heading||0)-(-dz)*Math.cos(m.heading||0))/(dist||1);
  const surprise=!!player.crouched&&['roam','investigate','watch'].includes(m.state)&&enemyFacingPlayer<-.2;
  m.health=Math.max(0,(Number.isFinite(m.health)?m.health:100)-spec.damage);m.stunRemaining=surprise?7:parry?4.5:spec.stun;const down=m.health<=0;m.state=down&&kills?'dead':'stunned';m.down=down&&!kills;if(down&&!kills){m.health=100;m.stunRemaining=DOWN_SECONDS;}if(m.state==='dead'){m.deathRemaining=6;m.stunRemaining=0;}
  if(dist>.001){m.x+=dx/dist*spec.knockback;m.z+=dz/dist*spec.knockback;}
  combat.lastResult=m.state==='dead'?'KILLED':down?'DOWN':surprise?'SURPRISE':parry?'PARRY':combat.kind==='heavy'?'HEAVY HIT':'HIT';hits++;
 }
 combat.totalHits+=hits;return hits;
}

export function sabreMotion(c){if(!c||c.remaining<=0)return {x:0,y:0,z:0,roll:0,pitch:0};const t=1-c.remaining/c.duration,s=Math.sin(Math.PI*t),side=c.combo===1?-1:1;if(c.combo===2)return {x:-.10*s,y:.20*s,z:.28*s,roll:.55*s,pitch:-1.05*s};return {x:-side*.40*s,y:.06*s,z:.10*s,roll:-side*1.35*s,pitch:.20*s};}
