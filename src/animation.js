// Timing parameters for the simple articulated 3D figures.
// Movement yaw turns toward +X, while model() rotates the mesh toward -X.
export function modelHeadingForMovement(yaw){return -yaw;}
export function playerPose(player,time){
 const climbing=!!player.climb&&!player.grab;
 const moving=!!player.moving&&!player.grab&&!player.climb,rate=climbing?4.5:player.sprinting?11:player.crouched?5:7;
 const phase=time*rate,motion=climbing?.65:moving?1:0;
 return {phase,motion,bob:moving?Math.abs(Math.sin(phase))*(player.sprinting?.035:.018):0,heightScale:player.crouched?.82:1};
}
export function creaturePose(enemy){
 const moving=(['roam','investigate','chase','lunge'].includes(enemy.state)||(enemy.state==='search'&&!(enemy.search?.wait>0))),rate=enemy.state==='lunge'?12:enemy.state==='chase'?8:4;
 return {phase:(enemy.phase||0)*rate,motion:moving?1:0,bob:moving?Math.abs(Math.sin((enemy.phase||0)*rate))*.022:0,heightScale:1};
}
