// The end. A place has been laid for Filip where he fell. He sits down, turns on his
// light and understands. A year later a plane passes over, and somebody else wakes up
// there with a flashlight; now the player is what stands between him and the lamp. Then a
// film (film.js) tells everything, from the first of them to him, and the plane comes again.
// Pure state: the game supplies input, moves everybody and draws the result.
import {START} from './world.js';
import {HIDEOUTS} from './hiding.js';
const LAMP={x:550,z:725},away=Math.hypot(LAMP.x-START.x,LAMP.z-START.z),TO_LAMP=[(LAMP.x-START.x)/away,(LAMP.z-START.z)/away];
/** Where the creature waits: on the way to the lamp, as at the start of the game. */
export const WAITS={x:START.x+TO_LAMP[0]*62,z:START.z+TO_LAMP[1]*62};
export const REFUGE=HIDEOUTS.find(h=>h.id==='wardrobe_15');
export const WELCOME=[
 [1.4,4.2,'“We are so glad that you came.”'],
 [6.6,6.4,'“There was a hungry winter. A man fell out of the sky, and he was kind, and we ate him.”'],
 [14,7,'“We wanted to tell him that we were sorry. So we called his name from the tower, every evening, all that summer.”'],
 [22,3.4,'“And in the autumn, somebody fell.”'],
 [26.4,4,'“But by then it was winter again.”'],
];
export const FED='“And you have been eating with us for days.”';
export const SEEN=[
 [.9,4.4,'Seven of them are standing round the table. They have their best jackets on.'],
 [6,5,'They are all smiling, to be polite. They all have a wire across their teeth.'],
 [12,3,'“Filip,” says the first one. That is how one begins.'],
 [15.6,2.2,'“Filip,” says the next.'],
 [18.2,3,'“Filip.” “Filip.” “Filip.” “Filip.”'],
 [21.6,3.4,'“Filip,” says the one beside you. Then they wait.'],
];
export const WINTER=['It was a long winter.','They were kind about it.','You forgot the word for bread, and then the word for mother.','You did not forget the sound of the plane.'];
export const WARNINGS=['“Do not go to the lamp.”','“They will be so kind to you.”','“Filip. Wait.”'];
export const LAST={opened:['He screamed. It was your voice.','The next one may stand still.'],left:['He waited until you had gone.','Then he went to the lamp.']};
export const TITLE=['The Caucasus Incident','One every autumn'];
const LESSON={
 light:{key:'R',pad:'RT',text:'Turn on the flashlight'},name:{key:'E',pad:'RB',text:'Say your name'},
 walk:{key:'W A S D',pad:'Left stick',text:'Go to him'},warn:{key:'E',pad:'RB',text:'Warn him'},follow:{key:'W A S D',pad:'Left stick',text:'Go after him'},door:{key:'E',pad:'RB',text:'Open the door, or walk away'},
};
export function createEnding(){return {active:false,stage:'idle'};}
export function beginEnding(e,{ate=false}={}){return Object.assign(e,{active:true,stage:'table',time:0,step:'welcome',ate,line:0,light:0,calls:0,wait:0,filip:null,me:null,near:false,choice:'',told:false});}
export function endEnding(e){Object.assign(e,{active:false,stage:'idle',filip:null,me:null});}
export function endingLesson(e){
 if(!e.active)return null;
 if(e.stage==='table')return e.step==='light'&&e.time>.8?LESSON.light:e.step==='name'&&e.time>.4?LESSON.name:null;
 if(e.stage==='woods')return e.time<3?null:e.reach<48&&e.wait<=0&&e.calls<WARNINGS.length?LESSON.warn:!e.calls&&e.moved<5?LESSON.walk:null;
 if(e.stage==='chase')return e.time>1&&e.reach>7?LESSON.follow:null;
 if(e.stage==='wardrobe')return e.near&&e.time>3?LESSON.door:null;
 return null;
}
const between=(e,dt,at)=>e.time>=at&&e.time-dt<at;
function to(e,stage,step=''){e.stage=stage;e.step=step;e.time=0;e.line=0;}
/** Puts everybody in the woods, one year on. */
function dawnless(e){to(e,'woods');e.moved=0;e.reach=62;e.wait=0;e.me={id:'me',x:WAITS.x,z:WAITS.z,heading:Math.atan2(START.x-WAITS.x,-(START.z-WAITS.z)),phase:0,state:'chase',health:100};
 e.filip={x:START.x,z:START.z,heading:Math.atan2(TO_LAMP[0],-TO_LAMP[1]),light:0,speed:0,moving:false,sprinting:false,hidden:false};}
/** input: use, light (presses), moved (meters walked this step). go(filip,x,z,speed): walks him. Returns events. */
export function advanceEnding(e,input,dt,go=()=>{}){
 const events=[];if(!e.active)return events;e.time+=dt;
 const say=(text,hold)=>events.push({type:'say',text,hold}),sound=(name,options)=>events.push({type:'sound',name,...options});
 const lines=list=>{while(e.line<list.length&&e.time>=list[e.line][0]){const [,hold,text]=list[e.line++];say(text,hold);if(text.startsWith('“Filip'))sound('breath_near',{pan:Math.sin(e.line*2.1)*.8});}};
 if(e.stage==='table'){
  if(e.step==='welcome'){const list=e.ate?[...WELCOME,[31.2,4,FED]]:WELCOME;lines(list);if(e.time>(e.ate?36:31.5)){to(e,'table','light');sound('low');}}
  else if(e.step==='light'){if(input.light||e.time>25){to(e,'table','seen');e.light=1;events.push({type:'torch'});}}
  else if(e.step==='seen'){lines(SEEN);if(e.time>25.4)to(e,'table','name');}
  else if(e.step==='name'){if(input.use||e.time>30){to(e,'table','said');say('“Filip,” you say.',3);sound('low');}}
  else if(e.step==='said'){if(e.time>2.6)e.light=0;if(between(e,dt,2.6))events.push({type:'dark'});if(e.time>4.2){to(e,'winter');events.push({type:'cards',lines:WINTER,hold:3.6});}}
 }else if(e.stage==='winter'){if(!input.veiled&&e.time>1){dawnless(e);events.push({type:'become'});sound('thunder');}}
 else if(e.stage==='woods'){
  const f=e.filip,me=e.me;e.moved+=input.moved||0;e.wait=Math.max(0,e.wait-dt);e.reach=Math.hypot(f.x-me.x,f.z-me.z);
  if(between(e,dt,1.2))say('Somebody has fallen.',3.4);
  if(between(e,dt,3.4))f.light=1;
  if(between(e,dt,8)&&!e.calls)say('He has seen the lamp. You remember the lamp.',4.5);
  const face=()=>{f.heading=Math.atan2(me.x-f.x,-(me.z-f.z));f.moving=false;};
  if(input.use&&e.time>=3&&e.reach<48&&e.wait<=0&&e.calls<WARNINGS.length){say(WARNINGS[e.calls++],2.8);e.wait=3.1;events.push({type:'roar'});}
  if(!e.calls){f.moving=e.time>5.5;if(f.moving)go(f,LAMP.x,LAMP.z,2.6);}
  else if(e.calls===1)face();
  else{const back=e.calls===2&&e.wait>1.2;if(back)go(f,f.x*2-me.x,f.z*2-me.z,2);const at=e.calls;face();f.moving=back;if(at===2&&e.wait<=0&&!e.told){e.told=true;say('He does not understand. You did not, either.',3.6);}}
  if((e.calls>=WARNINGS.length&&e.wait<1.6)||e.reach<11||e.time>75){to(e,'chase');sound('gasp');events.push({type:'chase'});}
 }else if(e.stage==='chase'){
  const f=e.filip,me=e.me;e.reach=Math.hypot(f.x-me.x,f.z-me.z);
  if(between(e,dt,2.2)){say('“Do not run.”',2.4);events.push({type:'roar'});}
  const left=Math.hypot(REFUGE.x-f.x,REFUGE.z-f.z);
  if(left<1.8||e.time>45){f.hidden=true;f.moving=false;f.light=0;f.x=REFUGE.inX;f.z=REFUGE.inZ;to(e,'wardrobe');sound('door_soft');}
  else{f.moving=f.sprinting=true;go(f,REFUGE.x,REFUGE.z,11.4);}
 }else if(e.stage==='wardrobe'){
  const d=Math.hypot(REFUGE.x-e.me.x,REFUGE.z-e.me.z);
  if(!e.near){e.reach=d;if(d<5.5){e.near=true;e.time=0;say('He is holding his breath.',3.6);}else if(e.time>70)leave();}
  else{
   if(between(e,dt,4.4))say('You remember holding it.',3.6);
   if((e.heart=(e.heart||0)-dt)<=0&&d<9){e.heart=.72;sound('heart',{volume:.9});}
   if(input.use&&e.time>1&&d<6){e.choice='opened';to(e,'opened');say('“It is only me.”',2);sound('door_torn');events.push({type:'roar'});e.filip.light=1;e.filip.hidden=false;}
   else if(d>15||e.time>60)leave();
  }
 }else if(e.stage==='opened'){if(between(e,dt,.5))sound('gasp');if(e.time>1.8)close();}
 else if(e.stage==='after'){if(!input.veiled&&e.time>1){to(e,'film');events.push({type:'film'});}}
 else if(e.stage==='film'){if(input.filmOver){to(e,'plane');events.push({type:'plane'});}}
 else if(e.stage==='plane'){if(e.time>10.6){to(e,'title');events.push({type:'cards',lines:TITLE,hold:4.4});}}
 else if(e.stage==='title'&&!input.veiled&&e.time>1){e.stage='done';events.push({type:'done'});}
 return events;
 function leave(){e.choice='left';close();}
 function close(){to(e,'after');events.push({type:'cards',lines:LAST[e.choice],hold:4});}
}
/** Who stands round the table, and where the empty chair is. The long side runs along x. */
export const SEAT={x:2.35,z:0};
export const GUESTS=[[-1.15,-1.62],[0,-1.7],[1.15,-1.62],[-2.95,0],[-1.15,1.62],[0,1.7],[1.15,1.62]];
