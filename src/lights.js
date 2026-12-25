import {groundHeightAt} from './world.js';
import {HOUSES,PANE} from './buildings.js';
import {BUNKERS} from './bunkers.js';
// What burns on this mountain. Every one of these throws real light on what stands around
// it (renderer.js) and is seen as a flame (particles.js). Nobody is ever seen lighting them.
const fract=n=>n-Math.floor(n),wave=(t,s)=>Math.sin(t*7.3+s)*.5+Math.sin(t*12.9+s*2.7)*.3+Math.sin(t*23.7+s*5.1)*.2;
/** A living flame: never dark, never still. draught 0 is calm, 1 a storm. */
export const flicker=(time,seed,draught=0)=>Math.max(.35,1+wave(time,seed)*(.10+.16*draught)-.12*draught*Math.max(0,Math.sin(time*.9+seed)));
export const FIRE=[1,.43,.13],WICK=[1,.55,.22],COLD=[.55,.74,1];
/** The lamp at the camp, which Filip sees from where he wakes. */
export const CAMP_LAMP={x:546.8,z:722.6};
const room=b=>[b.x,b.z,1];
// In a third of the shelters a lantern, in a third a candle, in the rest a stove that is not yet cold.
const SHELTERS=BUNKERS.map((b,i)=>{const at=(x,z,up)=>({x:b.x+x,z:b.z+z,y:groundHeightAt(b.x+x,b.z+z)+up,room:room(b),shelter:b,seed:i*3.1});
 return i%3===0?{...at(2.8,.6,1.02),kind:'lantern',color:WICK,power:1.5,reach:9,flame:.050}:i%3===1?{...at(-3.05,1.4,.70),kind:'candle',color:WICK,power:.95,reach:8,flame:.030}:{...at(2.62,2.62,.42),kind:'stove',color:FIRE,power:.55,reach:6,flame:0};});
export const LAMPS=[{...CAMP_LAMP,y:groundHeightAt(CAMP_LAMP.x,CAMP_LAMP.z)+1.18,kind:'lantern',color:WICK,power:3.2,reach:15,flame:.075,seed:9},...SHELTERS];
/** Everything alight within reach. state: tamar's fire, a lit window, the phone, nino. */
export function burning(x,z,{fire=null,hand=null,window=null,phone=null,far=420}={}){const out=[];
 for(const l of LAMPS)if(Math.hypot(l.x-x,l.z-z)<far)out.push(l);
 if(fire)out.push({...fire,y:fire.y+.42,kind:'fire',color:FIRE,power:3.3,reach:15,flame:0,seed:2});
 if(hand)out.push({...hand,kind:'lantern',color:WICK,power:2.0,reach:10,flame:.045,seed:5});
 if(window&&window.level>0)for(const s of [-1,1])out.push({x:window.x+5.6,y:groundHeightAt(window.x,window.z)+PANE.y+.6,z:window.z+s*7.1,kind:'pane',color:WICK,power:2.4*window.level,reach:13,flame:0,seed:7});
 if(phone)out.push({...phone,kind:'phone',color:COLD,power:.30*phone.glow,reach:3.5,flame:0,seed:0,steady:true});
 return out;}
/** The few that matter most from where the eye is, fading in and out at the end of the list. */
export function brightest(list,eye,count,time,{draught=0,sink=1,inside=null}={}){
 const ranked=list.map(l=>{const d=Math.hypot(l.x-eye[0],l.y-eye[1],l.z-eye[2]);return {l,d,score:l.power/(4+d*d)};}).filter(o=>o.d<170).sort((a,b)=>b.score-a.score),next=ranked[count]?.score||0;
 return ranked.slice(0,count).map(({l,d,score})=>{const share=Math.min(1,(score-next)/(score*.25+1e-9)),own=!!l.shelter&&l.shelter===inside,power=l.power*share*sink*(l.steady?1:flicker(time,l.seed,l.room?draught*.25:draught));
  return {at:[l.x,l.y,l.z,l.reach],tint:[...l.color.map(v=>v*power),l.room&&!own?0:l.kind==='pane'?.35:l.kind==='fire'?.40:.8],room:l.room||[0,0,0]};});}
