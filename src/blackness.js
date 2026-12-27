// What happens inside the black fog. Something is in there with Filip and it is
// never drawn, never named and never attacks outright: he hears it, and it wants
// one thing. Each visit is a different thing, and none returns until all have been.
// Where the rules can be learned: the post near the start (winter_rules).
import {RAVE} from './dread-world.js';
const ARRIVE=3.2,TAU=Math.PI*2;
export const VISITS={
 circle:{seconds:25,after:'When it lifts, there is a ring of footprints around you. They are bare.'},
 voice:{seconds:27,after:'Where the voice was, somebody has spread out a blanket for you.'},
 breath:{seconds:24,after:'It thins. The back of your jacket is wet.'},
 many:{seconds:22,after:'When it lifts, your boots have been tied again. With your father’s knot.'},
 feeding:{seconds:25,after:'Where it was sitting there is a plate. It has left you half.'},
 hand:{seconds:26,after:'The hand opens. There is nobody there. In the mud there is one line of footprints, and it is yours.'},
 child:{seconds:26,after:'It goes on humming as it leaves. It knows the second verse.'},
};
export const VISIT_IDS=Object.keys(VISITS);
export const CALLS={
 any:['“Filip. Over here. I have the light.”','“You are going the wrong way. Come to me.”','“Please. It is standing right behind you.”'],
 station:['“Filip? It is Maia. I came back for the map.”','“I cannot see you. Say my name, and I will come.”','“Say anybody’s name.”'],
};
export const HAND=['Somebody takes your hand. It knows the way.','It waits for you. It is squeezing your fingers, one after the other.','“You always let go,” somebody says.'];
const HAND_PACE=5.2,HAND_FAR=62;
export const TOUCHES=['Something takes your hand, turns it over, and finds the scar.','Fingers close around your wrist, quite gently, and begin to count.','Something does up the top button of your jacket for you.','A cheek is laid against yours. It is trying to find out how that feels.'];
export function createBlackness(){return {visit:null,used:[],touches:0};}
const unit=(x,z)=>{const m=Math.hypot(x,z)||1;return [x/m,z/m];};
/** Which ear something at x,z is in: -1 left, 1 right. */
export function panOf(game,x,z){const [dx,dz]=unit(x-game.x,z-game.z);return dx*Math.cos(game.yaw)+dz*Math.sin(game.yaw);}
export function nextVisit(b,random=Math.random){
 let left=VISIT_IDS.filter(id=>!b.used.includes(id));
 if(!left.length){const last=b.used.at(-1);b.used=[last];left=VISIT_IDS.filter(id=>id!==last);}
 // After the first fright comes the kind one.
 if(b.used.length===1&&left.includes('hand')&&b.used[0]!=='child')return 'hand';
 return left[Math.floor(random()*left.length)];
}
export function beginVisit(b,game,{kind,calls='any',flag=null,lead=null,random=Math.random}={}){
 if(b.visit||game.inBunker||game.climb||game.grab)return null;
 const id=kind||nextVisit(b,random),angle=random()*TAU;if(!b.used.includes(id))b.used.push(id);
 const far=id==='voice'?17:id==='feeding'?14:9;
 b.visit={id,flag,calls,age:0,angle,distance:far,x:game.x+Math.sin(angle)*far,z:game.z-Math.cos(angle)*far,yaw:null,beat:0,line:0,moved:0,lit:0,lastX:game.x,lastZ:game.z,touched:false};
 if(id==='hand'){const to=lead||{x:game.x+Math.sin(game.yaw)*100,z:game.z-Math.cos(game.yaw)*100},[dx,dz]=unit(to.x-game.x,to.z-game.z);Object.assign(b.visit,{x:game.x+dx*1.2,z:game.z+dz*1.2,dx,dz,far:Math.min(HAND_FAR,Math.max(12,Math.hypot(to.x-game.x,to.z-game.z)-4)),gone:0});}
 return b.visit;
}
/** Moves a visit on. Returns sounds, lines, a touch, and its end, for the game to perform. */
export function advanceVisit(b,game,dt){
 const v=b.visit,events=[];if(!v)return events;
 if(game.inBunker){b.visit=null;events.push({type:'end',id:v.id,flag:v.flag,text:''});return events;}
 v.age+=dt;const walked=Math.hypot(game.x-v.lastX,game.z-v.lastZ);v.lastX=game.x;v.lastZ=game.z;
 const sound=(name,x,z,volume=1)=>events.push({type:'sound',name,pan:panOf(game,x,z),volume});
 const finish=text=>{b.visit=null;events.push({type:'end',id:v.id,flag:v.flag,text});};
 const touch=()=>{v.touched=true;events.push({type:'touch',text:TOUCHES[b.touches++%TOUCHES.length]});finish('');};
 if(v.age<ARRIVE)return events;                   // First it is only dark, and quiet.
 const t=v.age-ARRIVE;v.beat-=dt;const beat=every=>{if(v.beat>0)return false;v.beat=every;return true;};
 if(v.id==='circle'){
  // Every step Filip takes brings it closer; standing still, it loses interest.
  v.moved=Math.max(0,v.moved+walked-dt*.25);v.angle+=dt*.85;v.distance=Math.max(1.5,8-v.moved*.75);
  if(beat(.62))sound('bare_step',game.x+Math.sin(v.angle)*v.distance,game.z-Math.cos(v.angle)*v.distance,Math.min(1.6,6/v.distance));
  if(v.moved>8.5)touch();
 }else if(v.id==='voice'){
  if(v.line<3&&t>v.line*7+.4)events.push({type:'line',text:CALLS[v.calls][v.line++]});
  if(beat(3.4))sound('bare_step',v.x,v.z,.7);
  if(Math.hypot(v.x-game.x,v.z-game.z)<6)touch();
 }else if(v.id==='breath'){
  if(v.yaw===null)v.yaw=game.yaw;
  if(beat(3.6))events.push({type:'sound',name:'breath_near',pan:0,volume:Math.min(1.5,.7+t*.04)});
  // Behind him means behind where he was looking when it came.
  if(t>1.5&&Math.cos(game.yaw-v.yaw)<-.45)touch();
 }else if(v.id==='many'){
  // A great many people walk past, in step with nobody, and one of them stops.
  if(t<13){if(beat(.19)){const s=Math.sin(v.age*7.3);sound('bare_step',game.x+s*5,game.z+Math.cos(v.age*3.1)*5,.55);}}
  else if(beat(2.4))events.push({type:'sound',name:'breath_near',pan:.5,volume:.6});
 }else if(v.id==='feeding'){
  const d=Math.hypot(v.x-game.x,v.z-game.z);if(d>7.5&&beat(1.15))sound('chew',v.x,v.z,Math.min(1.3,10/d));
  if(d<=7.5&&!v.line){v.line=1;events.push({type:'line',text:'“There is some left,” it says, with its mouth full.'});}
  if(d<3.6)touch();
 }else if(v.id==='hand'){
  // He is led out. Whoever leads him stops when he stops, and does not mind.
  if(!v.line){v.line=1;v.x=game.x+v.dx*1.2;v.z=game.z+v.dz*1.2;events.push({type:'line',text:HAND[0]});}
  const d=Math.hypot(v.x-game.x,v.z-game.z),goes=d<3;v.moved=goes&&walked>0?0:v.moved+dt;
  if(goes&&(d<1.6||walked>0)){const step=HAND_PACE*dt;v.x+=v.dx*step;v.z+=v.dz*step;v.gone+=step;if(beat(.52))sound('bare_step',v.x,v.z,.8);}
  events.push({type:'lead',x:v.x+v.dx*6,z:v.z+v.dz*6});
  if(v.line===1&&v.moved>5){v.line=2;events.push({type:'line',text:HAND[1]});sound('breath_near',v.x,v.z,.6);}
  if(d>8)finish(HAND[2]);else if(v.gone>v.far)finish(VISITS.hand.after);
 }else{
  if(beat(6.2))events.push({type:'sound',name:'hum',pan:Math.sin(v.age*.4)*.8,volume:1});
  if(game.survival.lightMode===1)v.lit+=dt;
  if(v.lit>11)touch();
 }
 if(b.visit&&v.age>=VISITS[v.id].seconds)finish(VISITS[v.id].after);
 return events;
}
// --- The stage --------------------------------------------------------------
// The thing in the trees was taught to clap in threes, and it has been waiting
// for somebody to do it back.
const has=(game,id)=>game.missions.flags.includes(id);
export const CLAP_ROUNDS=[{pan:-.8,volume:.5},{pan:.7,volume:.9},{pan:0,volume:1.5}];
export const CLAP_SCENE={title:'IN TIME WITH YOU',text:'You clap three times.\n\nThis time it does not wait until you have finished. It claps with you. On the third clap your right hand does not meet your left.\n\nIt meets another palm, held up very exactly in the right place. It is cold, and it is trembling with excitement.\n\n“Again,” says a boy’s voice, out of breath. “The others could not keep it up. They got so tired. Again.”\n\nBehind him, in the dark, the whole front row begins to clap.'};
export function createClaps(){return {phase:'idle',round:0,timer:3,left:0};}
export function advanceClaps(c,game,dt){
 const events=[],near=Math.hypot(game.x-RAVE.x,game.z-RAVE.z)<48;
 if(!has(game,'rave')||has(game,'rave_out')){c.phase='idle';return events;}
 const refuse=()=>{c.phase='done';events.push({type:'refused',text:c.round?'“Oh,” says somebody in the trees. “I thought that you were one of us.”':'“No?” says somebody in the trees, politely.'});};
 if(c.phase==='idle'){if(!near)return events;c.phase='clapping';c.round=0;c.timer=3;c.left=3;}
 if(c.phase==='done')return events;
 if(!near){refuse();return events;}
 c.timer-=dt;if(c.timer>0)return events;
 if(c.phase==='clapping'){if(c.left>0){c.left--;c.timer=c.left?.52:.5;events.push({type:'clap',...CLAP_ROUNDS[c.round]});}else{c.phase='waiting';c.timer=11;}}
 else if(c.phase==='waiting')refuse();
 return events;
}
/** Filip claps back. Returns the scene once it has come all the way to him. */
export function answerClaps(c){if(c.phase!=='waiting')return null;c.round++;if(c.round>=CLAP_ROUNDS.length){c.phase='done';return {scene:CLAP_SCENE};}c.phase='clapping';c.left=3;c.timer=1.9;return {scene:null};}
