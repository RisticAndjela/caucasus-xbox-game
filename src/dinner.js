// The house with the table. A light burns in the last house of the village; whoever goes
// in finds a table laid for five, and the door stays shut until everybody has a place.
//
// A family of four lived here, and the man from the plane lay in the grandmother's bed
// while Tamar came to nurse him. The fifth place was laid so that he would not ask. It is
// told only by what they left behind, and nobody says who he is.
//
// Pure state: the game supplies input, draws the room and plays what happens. Everything
// is measured from the middle of the room: x east, z south, y up. The door is to the south.
import {HOUSES} from './buildings.js';
export const HOUSE_INDEX=3,HOME={x:HOUSES[HOUSE_INDEX].x,z:HOUSES[HOUSE_INDEX].z,door:'door_'+HOUSE_INDEX};
export const STEP={x:HOME.x,z:HOME.z+7.9};
export const DINNER_FLAGS=['dinner_seen','dinner_out'];
export const DINNER={id:'dinner_house',kind:'dinner',x:STEP.x,z:STEP.z,title:'OPEN THE DOOR',visual:'none'};
export const DINNER_MISSION={id:'dinner',title:'ONE PLACE TOO MANY',opens:'dinner_seen',description:'In the westernmost house of the village the table is laid for five, and the door will not let me out until everybody has a place. I do not think that five people lived there. What they left lying around should tell me who sat where.',needs:['dinner_out'],reward:{medkit:1,water:1}};
/** What he writes down afterwards. */
export const DINNER_NOTE={title:'THE HOUSE WITH THE TABLE',text:'Four people lived here, and five places were laid.\n\nThe man from the plane lay in the grandmother’s bed. He was alive for nine days. Tamar came to nurse him, and the boy liked him. On the Sunday they laid a place for him as well, so that he would not ask.\n\nHe was never going to sit there. I had to put the card with his name on the dish before they would let me go. It is my name, too.'};
export const ROOM={halfX:4.3,halfZ:3.3,high:2.55,eye:1.64},TABLE={x:0,z:-.35,halfX:1.35,halfZ:.62,top:.77};
export const PEOPLE=['ZAZA','MZIA','ETERI','SANDRO','FILIP'];
/** Where a card can stand. chair: where the chair is, and which way it looks. */
export const PLACES=[
 {id:'fire',who:'ZAZA',x:-1.02,z:-.35,card:[-.80,-.14],chair:[-1.72,-.35,Math.PI/2],text:'The knife is on the left. The chair stands with its back to the stove, and the wood is still warm.'},
 {id:'books',who:'SANDRO',x:-.62,z:-.76,card:[-.36,-.70],chair:[-.62,-1.36,0],text:'The knife is on the left here, too. It is a small one, and it is blunt.\n\nTwo thick books lie on the chair.'},
 {id:'spoon',who:'ETERI',x:.62,z:-.76,card:[.36,-.70],chair:[.62,-1.36,0],text:'There is no knife, only a spoon. The bread beside the plate has been cut into cubes, each as big as a thumbnail.'},
 {id:'shelf',who:'MZIA',x:1.02,z:-.35,card:[.80,-.14],chair:[1.86,-.27,-Math.PI/2+.3],text:'The knife is on the right. The chair has been pushed back, as if somebody had just got up.\n\nA pencil hangs from it on a string.'},
 {id:'best',who:null,x:0,z:.05,card:[.26,.02],chair:[0,.68,Math.PI],text:'The best plate in the house, and the only glass. A napkin has been folded into a bird.\n\nThere is no knife here, no fork and no spoon.'},
 {id:'dish',who:'FILIP',x:0,z:-.38,card:[0,-.17],text:'The dish in the middle is empty. It has been polished until you can see yourself in it. You can see nearly all of yourself.\n\nOn the rim there is a holder for a name card, like those beside the plates.'},
];
export const LIFT={label:'Lift the plate',text:'There is a note under the plate, in an old woman’s handwriting.\n\n“Lay a place for him as well. Then he will not ask.”'};
/** What can be looked at. key: needed to work it out, so the house itself points to it. */
export const CLUES=[
 {id:'cards',x:-.62,y:.80,z:.14,label:'Look at the cards',title:'FIVE NAME CARDS',text:'Five cards in a box, written slowly, by somebody who has only just learned how.\n\nZAZA. MZIA. ETERI. SANDRO. FILIP.\n\nInside the lid: EVERYBODY HAS TO HAVE A PLACE. THEN WE CAN START.\n\nYou take the cards.'},
 {id:'book',key:true,x:2.75,y:.42,z:2.72,label:'Read the exercise book',title:'MY FAMILY, BY SANDRO',text:'“We are four. Papa can only think when he has the fire at his back. Grandmother cannot bite any more, so I cut up her bread. Mama is always getting up.\n\nThere is a man in Grandmother’s bed. He fell out of the sky. He is called Filip, and he can whistle. Tamar comes every evening to nurse him.\n\nOn Sunday there will be a big dinner. I asked where Filip was going to sit. Nobody said anything, and then Mama dropped a plate.”\n\nThe teacher has given him full marks.'},
 {id:'photo',key:true,x:-.1,y:1.55,z:-3.2,label:'Look at the photograph',title:'THE WOODPILE',text:'A father and his son in front of a woodpile. Each of them has an axe, and each is holding it in his left hand.\n\nOn the back: “Zaza and Sandro. Still twenty fingers.”'},
 {id:'teeth',key:true,x:-2.55,y:.62,z:-2.95,label:'Look at the glass',title:'A GLASS OF WATER',text:'There is a set of teeth in it. A strip of tape on the glass says ETERI.\n\nSomebody still changes the water every day. The teeth have not been worn for a long time.'},
 {id:'list',key:true,x:3.80,y:1.45,z:.55,label:'Read the list on the shelf',title:'THE LIST',text:'A list in a quick hand, signed as if it were a letter: Mzia.\n\nSheep. Goat. The dog. L., 31 kilos. G., 84 kilos. Everything so far has been crossed out, very neatly.\n\nOne line has not. SUNDAY. F., 71 KILOS. OUR SHARE IS ENOUGH FOR FOUR, UNTIL MARCH.\n\nShe wrote it in pencil. The pencil is not here. She must keep it where she sits.'},
 {id:'bed',key:true,x:3.55,y:.60,z:-2.15,label:'Look at the bed',title:'GRANDMOTHER’S BED',text:'The best sheets in the house. Two belts out of an aeroplane have been sewn to the frame, so that whoever lay here would not fall out.\n\nNine short lines have been scratched into the wall beside the pillow.\n\nUnder the pillow there is a card. GET WELL SOON, FILIP. All four of them have signed it. The boy has added a drawing of a plate.'},
 {id:'hooks',x:-2.1,y:1.55,z:3.15,label:'Look at the coats',title:'FIVE HOOKS',text:'Four coats, and a name burnt into the wood above each. ZAZA. MZIA. ETERI. SANDRO, much lower than the others.\n\nThe fifth hook is in the beam. It is new, it has no name, and it would hold a great deal more than a coat.'},
];
const KEYS=CLUES.filter(c=>c.key),clue=id=>CLUES.find(c=>c.id===id),placeOf=id=>PLACES.find(p=>p.id===id);
export const DOOR={x:0,y:1.15,z:3.3};
const DOOR_LINES=['It is not locked. Somebody is holding the handle on the other side.','“Everybody has to have a place first,” says a child, very low down, through the keyhole.','The handle is warm, and it does not move.'];
const WHISPERS={
 SANDRO:['“I cannot see over the table,” whispers a boy. “Not without my books.”','“I sit on the books,” whispers the boy. “Put me on the books.”'],
 ETERI:['“Cut it small,” says an old woman, somewhere behind you.','“I only need a spoon,” says the old woman. “I sit where there is only a spoon.”'],
 ZAZA:['Behind the stove a man clears his throat. Something is put down on the left of a plate.','“Let me sit by the fire,” says the man.'],
 MZIA:['Somewhere a pencil is writing. It stops when you listen.','“I sit by the shelf,” says a woman. “Somebody has to get up.”'],
 FILIP:['“Count us again,” whispers the boy. “There are only four of us.”','“He does not need a chair,” whispers the boy.'],
};
export const LEAVING=[[.9,3.4,'“Now everybody has a place.”'],[5.4,3.2,'“He is getting up,” says the boy.'],[9.2,4.2,'“Let him,” says the old woman. “He is always back in time for dinner.”']];
export const OPENS_AT=3;
const WALK=2.3,RUN=3.7,PAD=.24,REACH=2.35;

export function createHouse(){return {active:false,stage:'idle'};}
export function beginHouse(h){return Object.assign(h,{active:true,stage:'look',time:0,x:0,z:2.55,step:0,moving:false,light:1,hand:null,at:{},seated:[],seen:[],lifted:false,idle:0,signs:0,sign:null,whispered:{},tried:0,dark:null,settle:0,turn:PLACES.map(()=>0),above:34,meal:0,line:0,open:false});}
export function endHouse(h){Object.assign(h,{active:false,stage:'idle',hand:null});}

// --- Walking --------------------------------------------------------------------
const box=(x,z,halfX,halfZ)=>({minX:x-halfX,maxX:x+halfX,minZ:z-halfZ,maxZ:z+halfZ});
export const FURNITURE=[box(TABLE.x,TABLE.z,TABLE.halfX,TABLE.halfZ),box(-3.85,-.35,.42,.42),box(3.75,-2.15,.5,1.08),box(4.02,.55,.32,.5),box(-2.7,-3.0,.64,.28),box(2.75,2.86,.44,.30),box(-3.75,2.7,.40,.40)];
/** Everything he cannot walk through. A chair whose owner has sat down stands closer to the table. */
export function solids(h){return [...FURNITURE,...PLACES.map((p,i)=>i).filter(i=>PLACES[i].chair&&!gone(h,i)).map(i=>{const c=chairAt(h,i);return box(c.x,c.z,.21,.21);})];}
const gone=(h,i)=>PLACES[i].id==='best'&&h.open;
/** Where a chair stands now: place, heading, and whether it is still there. */
export function chairAt(h,i){const p=PLACES[i],[x,z,turn]=p.chair,home=Math.atan2(p.x-x,p.z-z),near=h.seated.includes(p.id)?.17:0;return {x:x+Math.sin(home)*near,z:z+Math.cos(home)*near,turn:(near?home:turn)+(h.turn[i]||0),gone:gone(h,i)};}
function free(list,x,z,fromX,fromZ){
 if(Math.abs(x)>ROOM.halfX-PAD||Math.abs(z)>ROOM.halfZ-PAD)return false;
 const depth=(b,a,c)=>Math.min(a-b.minX,b.maxX-a,c-b.minZ,b.maxZ-c)+PAD;
 return list.every(b=>{const next=depth(b,x,z);return next<=0||next<=depth(b,fromX,fromZ)+1e-9;});}
export function walkInside(h,dx,dz){const list=solids(h),n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.08)),x0=h.x,z0=h.z;
 for(let i=0;i<n;i++){const x=h.x+dx/n,z=h.z+dz/n;if(free(list,x,z,h.x,h.z)){h.x=x;h.z=z;}else if(free(list,x,h.z,h.x,h.z))h.x=x;else if(free(list,h.x,z,h.x,h.z))h.z=z;}
 return Math.hypot(h.x-x0,h.z-z0);}

// --- Looking --------------------------------------------------------------------
/** What he is looking at, the one nearest the middle of his view. Returns {kind,id,label}. */
export function lookedAt(h,yaw,pitch){
 if(!h.active||h.stage==='dark'||h.settle>0)return null;
 const dir=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)],list=[];
 const add=(kind,o,x,y,z,reach,label,wide=.36)=>{const d=[x-h.x,y-ROOM.eye,z-h.z],far=Math.hypot(...d);if(Math.hypot(d[0],d[2])>reach)return;const off=Math.acos(Math.max(-1,Math.min(1,(d[0]*dir[0]+d[1]*dir[1]+d[2]*dir[2])/far)));if(off<wide)list.push({kind,id:o.id,label,score:off});};
 add('door',{id:'door'},DOOR.x,DOOR.y,DOOR.z,1.9,h.open?'Go out':'Try the door',.62);
 if(h.stage==='look'){
  for(const c of CLUES)if(c.id!=='cards'||!h.hand)add('clue',c,c.x,c.y,c.z,c.id==='cards'?REACH:1.95,c.label,c.id==='cards'?.3:.5);
  for(const p of PLACES)if(!h.seated.includes(p.id))add('place',p,p.x,TABLE.top,p.z,REACH,p.id==='dish'?'Look at the dish':h.at[p.id]?h.at[p.id][0]+h.at[p.id].slice(1).toLowerCase():'Look at this place');
 }
 return list.sort((a,b)=>a.score-b.score)[0]||null;}
const news=h=>{h.idle=0;h.signs=0;h.sign=null;};
/** Opens a clue. Returns what to show. */
export function readClue(h,id){const c=clue(id);if(id==='cards'&&!h.hand)h.hand=[...PEOPLE];if(!h.seen.includes(id)){h.seen.push(id);news(h);}return {title:c.title,text:c.text};}
/** What can be done at a place: put a card there, change it, take it away, or lift the best plate. */
export function placeChoices(h,id){
 const p=placeOf(id),here=h.at[id],out=[];
 if(id==='best'&&!h.lifted)out.push({label:LIFT.label,lift:true});
 for(const name of h.hand||[])out.push({label:(here?'Put '+name+' here instead':'Put '+name+' here'),name});
 if(here)out.push({label:'Take the card away',name:null});
 return {title:here||(p.id==='dish'?'THE DISH':'NOBODY’S PLACE'),text:p.text+(h.hand||here?'':'\n\nThere is a holder for a name card. It is empty.'),choices:out};}
export function liftPlate(h){h.lifted=true;news(h);return LIFT.text;}
export function putCard(h,id,name){
 const here=h.at[id];if(here)h.hand.push(here);delete h.at[id];
 if(name){h.hand.splice(h.hand.indexOf(name),1);h.at[id]=name;}
 h.hand.sort((a,b)=>PEOPLE.indexOf(a)-PEOPLE.indexOf(b));h.settle=h.hand.length?0:1.3;}
export function tryDoor(h){return DOOR_LINES[h.tried++%DOOR_LINES.length];}

// --- What the house does --------------------------------------------------------
const right=(h,p)=>!!p.who&&h.at[p.id]===p.who;
/** A small sign when he is stuck: first a glimmer and a sound at what he has missed, then a voice. */
const FIRST_SIGN=70,NEXT_SIGN=38;
function giveSign(h){
 h.signs++;const at=(o,text)=>{h.sign={x:o.x,y:o.y,z:o.z,left:9};const out=[{type:'sound',name:'house_tap',x:o.x,z:o.z}];if(text)out.push({type:'say',text,hold:4});return out;};
 if(!h.hand)return at(clue('cards'),h.signs>1?'Somebody pushes the box of cards a little nearer to you.':'');
 const missed=KEYS.filter(c=>!h.seen.includes(c.id)).sort((a,b)=>Math.hypot(a.x-h.x,a.z-h.z)-Math.hypot(b.x-h.x,b.z-h.z))[0];
 if(missed&&h.signs%3)return at(missed);
 const next=['SANDRO','ETERI','ZAZA','MZIA','FILIP'].map(who=>PLACES.find(p=>p.who===who)).find(p=>!h.seated.includes(p.id));if(!next)return [];
 const said=h.whispered[next.who]||0;h.whispered[next.who]=said+1;const c=next.chair||[next.x,next.z];
 return [{type:'sound',name:'breath_near',x:c[0],z:c[1],volume:.8},{type:'say',text:WHISPERS[next.who][Math.min(1,said)],hold:4.6}];}
/** Chairs turn after him, but only those that he cannot see. Nothing ever says so. */
function turnChairs(h,yaw,dt){PLACES.forEach((p,i)=>{if(!p.chair)return;const [x,z,turn]=p.chair,dx=x-h.x,dz=z-h.z,d=Math.hypot(dx,dz)||1;
 if((dx*Math.sin(yaw)-dz*Math.cos(yaw))/d>.45)return;
 const want=h.seated.includes(p.id)||h.time<20?0:Math.max(-.55,Math.min(.55,Math.atan2(Math.sin(Math.atan2(-dx,-dz)-turn),Math.cos(Math.atan2(-dx,-dz)-turn))));h.turn[i]+=(want-h.turn[i])*Math.min(1,dt*1.5);});}
/** The lights go out, and whoever has the right place sits down. */
function goDark(h){h.stage='dark';h.time=0;h.settle=0;
 const good=PLACES.filter(p=>!h.seated.includes(p.id)&&right(h,p)),all=h.seated.length+good.length===PEOPLE.length;
 h.dark={good,all,next:0,back:1.7+good.length*.95+(all?1.6:1.5),said:false,wrongFilip:Object.entries(h.at).some(([id,name])=>name==='FILIP'&&id!=='dish')};}
/** input: forward, side (-1 to 1), run, yaw. Returns events for the game. */
export function advanceHouse(h,input,dt){
 const events=[];if(!h.active)return events;h.time+=dt;const say=(text,hold)=>events.push({type:'say',text,hold}),sound=(name,o={})=>events.push({type:'sound',name,...o});
 const mag=Math.hypot(input.forward||0,input.side||0),can=h.stage!=='dark',k=mag>1?1/mag:1,s=Math.sin(input.yaw),c=Math.cos(input.yaw),speed=(input.run?RUN:WALK)*dt*k;
 const walked=can&&mag>.05?walkInside(h,(s*input.forward+c*input.side)*speed,(-c*input.forward+s*input.side)*speed):0;h.moving=walked>.0005;
 h.step+=walked;if(h.step>.78){h.step=0;events.push({type:'step',run:!!input.run});}
 turnChairs(h,input.yaw,dt);if(h.sign&&(h.sign.left-=dt)<=0)h.sign=null;
 if(h.stage==='look'){
  h.light+=(1-h.light)*Math.min(1,dt*2.2);
  if((h.above-=dt)<=0){h.above=55+(h.seated.length*13)%30;sound('steps_above',{volume:.8});}
  if(h.settle>0){h.settle-=dt;if(h.settle<=0)goDark(h);}
  else{h.idle+=dt;if(h.idle>(h.signs?NEXT_SIGN:FIRST_SIGN)){h.idle=0;events.push(...giveSign(h));}}
  if(h.stage==='dark'){sound('candles_out');sound('low',{volume:.6});}
 }else if(h.stage==='dark'){
  const d=h.dark;h.light+=(0-h.light)*Math.min(1,dt*11);
  while(d.next<d.good.length&&h.time>=1.7+d.next*.95){const p=d.good[d.next++];h.seated.push(p.id);news(h);if(p.chair)sound('chair',{x:p.chair[0],z:p.chair[1]});else sound('cutlery',{x:p.x,z:p.z});}
  if(!d.said&&h.time>1.7+d.good.length*.95){d.said=true;if(d.all);else if(d.wrongFilip)say('“That is not where you go,” whispers a boy.',3.6);else if(!d.good.length)say('Nobody sits down.',3);}
  if(h.time>=d.back){
   if(d.all){h.stage='leave';h.time=0;h.line=0;h.meal=1.2;}
   else{h.stage='look';h.time=Math.max(h.time,21);h.idle=0;for(const p of PLACES)if(h.at[p.id]&&!h.seated.includes(p.id)){h.hand.push(h.at[p.id]);delete h.at[p.id];}h.hand.sort((a,b)=>PEOPLE.indexOf(a)-PEOPLE.indexOf(b));
    const n=h.hand.length;say(d.good.length?(n===1?'One card is':n+' cards are')+' back in your hand. The others have stayed.':'All the cards are back in your hand.',4.2);}
   sound('match');}
 }else if(h.stage==='leave'){
  h.light+=(.42-h.light)*Math.min(1,dt*1.6);
  while(h.line<LEAVING.length&&h.time>=LEAVING[h.line][0]){const [,hold,text]=LEAVING[h.line++];say(text,hold);}
  if(!h.open&&h.time>=OPENS_AT){h.open=true;sound('hatch',{x:DOOR.x,z:DOOR.z,volume:.8});}
  if((h.meal-=dt)<=0){h.meal=2.1+(h.line*.7)%1.3;sound('cutlery',{x:0,z:-.4,volume:.8});if(h.line>1)sound('chew',{x:-.6,z:-1.3,volume:.6});}
 }
 return events;}
/** The prompt under the picture. */
export function houseLesson(h,yaw,pitch){const o=lookedAt(h,yaw,pitch);return o?{key:'E',pad:'RB',text:o.label}:null;}
/** The flames themselves: two on the table and one on the barrel by the coats. */
export const WICKS=[[-.58,TABLE.top+.295,-.38],[.58,TABLE.top+.295,-.38],[-3.75,1.14,2.70]];
/** What burns in the room, the most important first; the lighter levels draw only two. */
export function houseLamps(h,time){const flick=s=>1+.08*Math.sin(time*7.3+s)+.05*Math.sin(time*17.9+s*3),out=[];
 out.push({x:0,y:TABLE.top+.80,z:-.38,color:[1,.55,.22],power:1.4*h.light*flick(1),reach:8});
 if(h.sign){const k=Math.min(1,h.sign.left/2,(9-h.sign.left)*1.2);out.push({x:h.sign.x*.93,y:h.sign.y+.30,z:h.sign.z*.93,color:[1,.62,.30],power:.55*Math.max(0,k)*flick(5),reach:2.6});}
 if(h.open)out.push({x:0,y:1.5,z:3.15,color:[.40,.55,.75],power:.9,reach:4.5});
 out.push({x:-3.45,y:.42,z:-.35,color:[1,.43,.13],power:.75*h.light*flick(3),reach:5},{x:-3.55,y:1.25,z:2.55,color:[1,.55,.22],power:.55*h.light*flick(6),reach:4.5},{x:2.42,y:.66,z:2.66,color:[1,.55,.22],power:.42*h.light*flick(8),reach:4});
 return out;}
