// Try an unobstructed spot behind or to the side of the player, with no invisible teleport through a wall.
export function findRearScareSpot(player,{ground,isClear,hasSight}){
 const fx=Math.sin(player.yaw||0),fz=-Math.cos(player.yaw||0),rx=Math.cos(player.yaw||0),rz=Math.sin(player.yaw||0),base=ground(player.x,player.z);
 for(const dist of [24,30,36])for(const side of [0,-8,8]){
  const x=player.x-fx*dist+rx*side,z=player.z-fz*dist+rz*side,y=ground(x,z);
  if(!Number.isFinite(y)||Math.abs(y-base)>6||!isClear(x,z))continue;
  if(hasSight({x,y:y+2,z},{x:player.x,y:player.y-.15,z:player.z}))return {x,z};
 }
 return null;
}
