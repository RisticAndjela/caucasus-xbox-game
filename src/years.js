// The secret of the game: one Filip falls every autumn, and every creature is one
// who fell before. Nobody says so before the end (ending.js). Until then there are
// only the things here: what the earlier ones left, what a creature still wears,
// and the way it stops when he does not run.
export const YEARS=[
 {id:'year_bag',x:230,z:620,visual:'packs',title:'YOUR BACKPACK',text:'You are wearing your backpack. This is also your backpack.\n\nThe strap has been mended with the same red thread, by the same impatient hand. A mouse has raised a family in the jumper that you have on.\n\nBehind it, deeper in the grass, there is another one. That one is mostly buckles.'},
 {id:'year_jackets',x:-857.5,z:231.5,visual:'washing',title:'THE WASHING LINE',text:'Seven black jackets, washed and mended and hung out in a row. The first still has its zip. The last is hardly more than a collar.\n\nThey have all been torn at the left elbow, and somebody has darned every one of them, better each time.\n\nAt the end of the line there is an eighth hanger. It is waiting for something.'},
 {id:'year_stone',x:-111,z:384,visual:'slab',title:'SCRATCHED INTO A STONE',text:'DO NOT RUN. I RAN.\n\nIt is your handwriting. The N is the wrong way round, as it is when you are tired.\n\nUnderneath there is an older line, cut with something that was not a knife, four scratches to every stroke. It took somebody a very long time.\n\nSTAND STILL. LET HIM LOOK.'},
 {id:'year_teeth',x:700,z:690,visual:'jar',title:'A JAM JAR',text:'A clean jam jar, with cotton wool in the bottom. Seven pieces of wire have been laid on it, each bent to the shape of a row of teeth.\n\nOn the lid, in patient, old-fashioned handwriting: He said that they hurt him. We did what we could.\n\nYour tongue goes to the place where yours is bent. So is every one of these.'},
];
export const YEAR_IDS=YEARS.map(y=>y.id);
export const SUPPER={id:'supper',kind:'supper',requires:'table_laid',hidden:true,x:-20.5,z:537,title:'SIT DOWN',visual:'feast'};
export const YEAR_FLAGS=['years',...YEAR_IDS,'face_1','face_2','year_face','year_marks','year_drawings','year_book','first_call','table_laid','ended'];
export const YEAR_OBJECTS=[...YEARS.map(y=>({...y,kind:'trace'})),SUPPER];
export const YEAR_NEEDS=['year_bag','year_jackets','year_stone','year_marks','year_face','year_book'];
const has=(game,id)=>game.missions.flags.includes(id);
/** Enough has been found for somebody to open the book. */
export function readyForBook(flag){return YEAR_NEEDS.slice(0,5).filter(flag).length>=4;}

// --- Its face ---------------------------------------------------------------
// It can be looked at while it lies there, or while it stands and looks at him.
export const FACE=[
 ['face_1','There is cloth in its shoulder. The skin has grown over the hem. It is black, and it has a zip.'],
 ['face_2','A cord is tied round its wrist. You know the knot. Your father invented it.'],
 ['year_face','There is a wire across its teeth. It is bent in the same place as yours.'],
];
export const FACE_AGAIN='It looks at you the way that you look at old photographs.';
export const LOOK_SECONDS=3.4;
export function nextFace(game){return FACE.find(([flag])=>!has(game,flag))||null;}
export function canLookAt(m,game){return (m.state==='knows'||(m.state==='stunned'&&m.down))&&Math.hypot(m.x-game.x,m.z-game.z)<(m.state==='knows'?9:4.2);}

// --- When it knows him ------------------------------------------------------
// The second hunt, and every third one after it, stops short: it stands up and looks.
export function meetsHim(hunts){return hunts%3===2;}
export const KNOW_SECONDS=6,STARTLED=.8;
/** Advances a creature that has stopped in front of Filip. Whoever runs is chased; whoever stands is let go. */
export function advanceKnowing(m,player,dt){
 m.timer-=dt;m.heading=Math.atan2(player.x-m.x,-(player.z-m.z));
 if(player.moving&&!player.crouched)m.startled=(m.startled||0)+dt;
 if(m.startled>STARTLED){m.state='chase';m.chaseTime=0;m.pursuitTime=0;m.leapCooldown=3;return [{type:'forgets'}];}
 if(m.timer>0)return [];
 const dx=m.x-player.x||1,dz=m.z-player.z||1,n=Math.hypot(dx,dz);
 m.state='retreat';m.timer=16;m.targetX=m.x+dx/n*90;m.targetZ=m.z+dz/n*90;return [{type:'lets_go'}];
}

// --- The first call ---------------------------------------------------------
// Soon after the start one of them stands between him and the lamp and roars three
// times. The end of the game plays the same moment from the other side.
export const CALLS_AT=[1.6,4.9,8.6],CALL_END=11.5;
export function createCall(){return {figure:null,age:0,next:0,retry:0};}
export function advanceCall(c,game,dt,{findSpot,start,busy=false}){
 const events=[];if(has(game,'first_call'))return events;
 if(!c.figure){
  const d=Math.hypot(game.x-start.x,game.z-start.z);
  if(d>260){events.push({type:'over'});return events;}        // He has gone another way; it is too late.
  c.retry-=dt;if(busy||d<38||c.retry>0||game.inBunker||game.hidden)return events;
  c.retry=1;const spot=findSpot();if(!spot)return events;
  c.figure={id:'caller',x:spot.x,z:spot.z,heading:0,phase:0,state:'watch',health:100};c.age=0;c.next=0;return events;
 }
 const f=c.figure;c.age+=dt;f.phase+=dt;const dx=f.x-game.x,dz=f.z-game.z,d=Math.hypot(dx,dz)||1;
 if(f.state==='watch'){
  f.heading=Math.atan2(-dx,dz);
  if(c.next<CALLS_AT.length&&c.age>=CALLS_AT[c.next]){c.next++;events.push({type:'call',x:f.x,z:f.z});}
  if(c.age>CALL_END||d<10)f.state='retreat';
 }else{f.x+=dx/d*8.5*dt;f.z+=dz/d*8.5*dt;f.heading=Math.atan2(dx,-dz);if(d>85||c.age>CALL_END+14){c.figure=null;events.push({type:'over'});}}
 return events;
}
