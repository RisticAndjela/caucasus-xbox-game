// Irakli's camera. It lies broken in the village, but it still works, and in a few
// places it shows who was standing there. Never needed to go on; it only helps.
import {FINDS} from './winter.js';
const at=id=>FINDS.find(f=>f.id===id),table=at('winter_table'),cross=at('winter_cross');
export const HOLD=4.6;
// cast: who is seen, and only through the camera. who: an NPC, or null for one of the creatures.
export const SHOTS=[
 {id:'shot_table',after:'winter_table',x:table.x,z:table.z,look:[0,-2.6],title:'WHO SAT AT THE TABLE',
  cast:[['nino',-1.1,-3.9],['tamar',1.1,-3.9],['vakho',-2.5,-2.6],['elene',0,-3.9],['dato',2.4,-2.2]],
  text:'You look at the small bright screen, and then at the empty chairs, and then at the screen again.\n\nThey are all there. Nino, Vakho, Tamar, and a child with her hands folded. They are looking at the floor.\n\nOnly Dato is standing. He has rolled up his sleeves. There is a knife in his hand, and with the other hand he is holding somebody’s collar, very gently, out of the way.'},
 {id:'shot_cross',after:'winter_cross',x:cross.x,z:cross.z,look:[0,-9],title:'THE ONES BEHIND THE CROSS',flag:'year_face',
  cast:[-6,-4,-2,0,2,4,6].map((x,i)=>[null,x,-9-Math.abs(x)*.25]),
  text:'Seven of them are standing in a row behind the cross, with their long hands folded in front of them, the way people stand at a grave. They have combed what hair they have.\n\nYou make the picture larger, until it is only squares.\n\nAcross the teeth of every one of them there is a wire. It is bent in the same place as yours.'},
 {id:'shot_tower',after:'tower_log',x:-600,z:-735,look:[-13,-6],pitch:-.2,lanterns:true,title:'WHO CALLS FROM THE TOWER',
  cast:[['tamar',-12.4,-7.6],['nino',-10.4,-6.2],['dato',-8.8,-4.4],['vakho',-7.4,-2.4]],
  text:'There is a queue at the foot of the tower. Half of the village is standing in it, in their Sunday clothes, with lanterns.\n\nThey go up one at a time. You can see the next one moving her lips, practicing. It is only one word.\n\nThe woman who is coming down has a handkerchief pressed to her mouth. Next to the door hangs a list, so that there is somebody here every evening. The oldest page is seven years old.'},
];
export const SHOT_FLAGS=SHOTS.map(s=>s.id);
const has=(game,id)=>game.missions.flags.includes(id);
/** A place that would look different through the camera, and he is standing in it. */
export function canShoot(game){if(!has(game,'camera')||game.inBunker||game.grab||game.climb)return null;return SHOTS.find(s=>!has(game,s.id)&&has(game,s.after)&&Math.hypot(s.x-game.x,s.z-game.z)<6.5)||null;}
/** Raises the camera: who is in the picture, and which way to look. */
export function takeShot(shot,game){return {shot,time:0,yaw:Math.atan2(shot.x+shot.look[0]-game.x,-(shot.z+shot.look[1]-game.z)),figures:shot.cast.map(([who,x,z],i)=>({who,id:'seen_'+i,x:shot.x+x,z:shot.z+z}))};}
