// Essential story characters and disguised impostors are not selected as prey.
export const PROTECTED_PREY=new Set(['nino','elene','hiker','horse','vakho','tamar','other_elene']);
export function canBePrey(n,game){return n?.kind==='npc'&&!PROTECTED_PREY.has(n.id)&&!(n.id==='trail_horse'&&game.bonds&&game.bonds.stage.trail_horse!=='known')&&!(game.victims||[]).includes(n.id)&&!n.predatorId;}
export function choosePrey(enemy,player,objects,game,isVisible=()=>true){
 if(Math.hypot(enemy.x-player.x,enemy.z-player.z)<6)return null;
 let best=null,range=42;for(const n of objects){if(!canBePrey(n,game))continue;const d=Math.hypot(enemy.x-n.x,enemy.z-n.z);if(d<range&&isVisible(enemy,n)){range=d;best=n;}}
 return best;
}
export function chasingBehind(monster,player){if(!['chase','windup','lunge','leap_prepare','leap_air'].includes(monster.state))return false;const dx=monster.x-player.x,dz=monster.z-player.z;return dx*Math.sin(player.yaw||0)-dz*Math.cos(player.yaw||0)<0;}
export function updateGroundMist(monster,dt){const active=['emerging','mimic','revealing','watch','chase','windup','lunge','leap_prepare','leap_air','recovery','stunned','prey_hunt','prey_feed','transforming'].includes(monster.state);monster.groundFog=Math.max(0,Math.min(1,(monster.groundFog||0)+(active?.8:-.45)*Math.max(0,dt)));return monster.groundFog;}
