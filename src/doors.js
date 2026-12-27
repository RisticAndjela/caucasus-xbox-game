// Empty houses. When Filip walks up to one, somebody knocks on the door from the
// inside. The same number of knocks opens it; any other number, and the knocking
// goes with him from house to house until he has counted properly.
import {HOUSES} from './buildings.js';
import {HOME} from './dinner.js';
export const DOORS=HOUSES.map((h,i)=>({id:'door_'+i,x:h.x,z:h.z+7.9}));
// The house with the table (dinner.js) is never empty, so nobody knocks there.
export const COMES=10,REACH=4.6,PAUSE=1.5,WAIT=15;
// In the order they open, whichever house he stands at.
export const ROOMS=[
 {flag:'door_1',knocks:2,title:'SOMEBODY COUNTED',text:'The door opens as far as its chain. The room behind it is dark, and very warm. There is nobody there.\n\nThen the chain comes off.\n\nJust inside, a first-aid kit and a battery have been set down side by side, the way you would put out a bowl for a cat.\n\n“You counted,” says a man’s voice from under the floor. He sounds as if he might cry. “The others never counted.”',effects:{give:{medkit:1,battery:1}}},
 {flag:'year_drawings',knocks:4,title:'THE CHILDREN’S ROOM',text:'It opens by itself. There are crayon drawings on every wall, from the floor to as high as a child can reach. They are all of you.\n\nIn the first ones you are standing in the snow, and waving. In the next ones you are thinner. In the ones after that you are on your hands and knees, and somebody has rubbed out the arms and drawn them again, longer.\n\nUnder the last one it says: FILIP IS OUTSIDE AGAIN. BE NICE.\n\nThere is bread on the little table, and two bottles of water. You take them.',effects:{give:{energy:1,water:2},watched:1}},
 {flag:'year_marks',knocks:3,title:'THE DOORPOST',text:'Nobody opens this one. It was never locked.\n\nThere are pencil lines on the doorpost, the way parents mark how a child has grown. One for every autumn, and a name next to each.\n\nFilip. Filip. Filip. Filip. Filip. Filip. Filip.\n\nThey are all at exactly the same height. You stand against the post, to see. You do not really need to look.',effects:{give:{battery:1},watched:1}},
];
export const DOOR_FLAGS=['door_1'];
export function createDoors(){return {phase:'idle',door:null,left:0,timer:0,said:0,since:0,opened:[],cooldown:3,wronged:false};}
const has=(game,id)=>game.missions.flags.includes(id);
export function nextRoom(game){return ROOMS.find(r=>!has(game,r.flag))||null;}
const nearest=(d,game,skip=true)=>DOORS.filter(o=>o.id!==HOME.door&&(!skip||!d.opened.includes(o.id))).map(o=>({o,d:Math.hypot(o.x-game.x,o.z-game.z)})).sort((a,b)=>a.d-b.d)[0];
/** quiet: false while something hunts him; whoever is inside knows it too. */
export function advanceDoors(d,game,dt,{quiet=true}={}){
 const events=[],room=nextRoom(game);if(!room||game.inBunker){d.phase='idle';return events;}
 d.cooldown=Math.max(0,d.cooldown-dt);const near=nearest(d,game);if(!near)return events;
 const knock=volume=>events.push({type:'knock',x:d.door.x,z:d.door.z,volume});
 if(d.phase==='idle'){
  const reach=d.wronged?55:COMES;if(!quiet||d.cooldown>0||near.d>reach)return events;
  d.door=near.o;d.phase='knocking';d.left=room.knocks;d.timer=.6;d.said=0;d.followed=near.d>COMES;return events;
 }
 const away=Math.hypot(d.door.x-game.x,d.door.z-game.z);
 if(!quiet){d.phase='idle';d.cooldown=12;return events;}
 d.timer-=dt;
 if(d.phase==='knocking'){if(d.timer<=0){if(d.left>0){d.left--;d.timer=d.left?.72:.7;knock(d.followed?Math.max(.5,1.3-away/60):1.1);}else if(d.followed){d.phase='idle';d.cooldown=away<COMES?1:11;}else{d.phase='waiting';d.timer=WAIT;}}}
 else if(d.phase==='waiting'){
  if(away>COMES+5){d.phase='idle';d.cooldown=9;return events;}
  if(d.said){d.since+=dt;if(d.since>=PAUSE)return events.concat(settle(d,room));}
  else if(d.timer<=0){d.phase='idle';d.cooldown=20;events.push({type:'gave_up',text:'Inside, somebody sits down again.'});}
 }
 return events;
}
export function canKnock(d,game){return d.phase==='waiting'&&Math.hypot(d.door.x-game.x,d.door.z-game.z)<REACH;}
/** Filip knocks once. He is answered when he has stopped. */
export function knockBack(d){d.said++;d.since=0;return d.said;}
function settle(d,room){
 const right=d.said===room.knocks;d.phase='idle';
 if(right){d.opened.push(d.door.id);d.wronged=false;d.cooldown=25;return [{type:'open',room}];}
 d.wronged=true;d.cooldown=8;return [{type:'wrong',text:'It goes quiet. On the other side of the door, somebody shakes their head.'}];
}
