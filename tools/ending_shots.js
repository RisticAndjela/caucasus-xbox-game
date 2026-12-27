// The film at the end, scene by scene (24 frames a second). What is said over it is in
// src/film.js, and both follow the same clock. Nothing is ever shown being done: a scene
// stops before it, or comes after it.
import {SCENES as LENGTHS} from '/src/film.js';
const PEOPLE=window.PEOPLE=['vakho','nino','dato','tamar','luka','maia','ana'];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=(a,b,t)=>{const k=clamp((t-a)/(b-a));return k*k*(3-2*k);},mix=(a,b,k)=>a+(b-a)*k,mix3=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
const sway=(t,n,k=1)=>(Math.sin(t*.9+n)*.6+Math.sin(t*2.1+n*2.3)*.3+Math.sin(t*4.3+n*4.1)*.1)*k;
const inOut=(t,length,a=.8,b=.8)=>Math.max(1-ease(0,a,t),ease(length-b,length,t));
const SNOW={type:'snow',snow:.75,cloud:.75,wind:.35},COLD=[.62,.70,.80];
const candle=(x,z,up,more={})=>({x,z,y:__ground(x,z)+up,kind:'candle',color:[1,.55,.22],power:.8,reach:7,flame:.034,seed:x*3+z,...more});
const lantern=(x,z,up,more={})=>candle(x,z,up,{kind:'lantern',power:2.2,reach:12,flame:.045,...more});
/** Somebody who walks along a straight line, and his place in his stride. */
const along=(a,b,t,seconds,stride=.85)=>{const k=clamp(t/seconds),d=Math.hypot(b[0]-a[0],b[1]-a[1]);return {x:mix(a[0],b[0],k),z:mix(a[1],b[1],k),heading:Math.atan2(b[0]-a[0],-(b[1]-a[1])),phase:k*d/stride};};
const facing=(x,z,tx,tz)=>Math.atan2(tx-x,-(tz-z));
const held=(p,up=.62)=>{const x=p.x+Math.cos(p.heading)*.42+Math.sin(p.heading)*.12,z=p.z+Math.sin(p.heading)*.42-Math.cos(p.heading)*.12;return {thing:{is:'thing',name:'lantern',key:'held'+(p.name||''),x,z,up,scale:.9,metal:.7},light:lantern(x,z,up+.17)};};

// --- The table ----------------------------------------------------------------
const PLACE={x:-265,z:221},CHAIRS=[[-1.1,-.92,0],[0,-.92,0],[1.1,-.92,0],[-1.1,.92,Math.PI],[0,.92,Math.PI],[1.1,.92,Math.PI]];
const table=(x,z,more=[])=>[{is:'prop',visual:'tableAlone',x,z},...[...CHAIRS,...more].map(([dx,dz,turn],i)=>({is:'thing',name:'chair',key:'chair'+i,scale:.98,x:x+dx,z:z+dz,y:__ground(x,z)-.02,turn}))];
const wicks=(x,z,power=.8)=>power<=.01?[]:[-.75,.75].map(dx=>candle(x+dx,z,1.03,{power,flame:.034*Math.min(1,power*1.4),y:__ground(x,z)+1.03}));
const VILLAGE=[['nino',-1.15,-1.45],['dato',0,-1.5],['vakho',1.15,-1.45],['tamar',-1.15,1.45],['luka',0,1.5],['maia',1.15,1.45]];

// --- Where the plane came down for the first time, and where they fall ---------
const FALL={x:0,z:520},WRECK={x:-55.9,z:-1249.3};
const CHILDREN=[[-3.5,.3,.92],[-2.7,-.2,1.05],[-1.85,.2,.84],[-1,-.1,1],[-.1,.25,.9],[.75,-.15,1.1],[1.6,.2,.8],[2.4,-.05,1.02],[3.25,.25,.93]];
const children=(x,z,t,tint)=>CHILDREN.map(([dx,dz,size],i)=>({is:'person',name:'elene',x:x+dx,z:z+dz,size,heading:Math.PI+(i%3-1)*.12,t:t+i*1.3,tint:tint.map((v,k)=>v*(.62+.10*((i*5+k*2)%5)))}));

const scenes={
 // One plane, one night. The engine stops.
 sky:t=>({eye:[8,1.5,548],to:[2,17,470],fov:42,weather:{hour:1.2,cloud:.35,wind:.5},yaw:sway(t,1,.004),pitch:sway(t,2,.003),exposure:1.1,
  cast:[{is:'plane',x:-34+t*9.5,y:__ground(0,470)+31-t*t*.16,z:482-t*1.2,heading:Math.PI/2-.12,roll:.06+t*.014,nose:-.03-t*.014,lights:t>4.9&&(t<5.1||t>5.3&&t<5.4||t>5.8)?0:1}],blink:t%1.3<.14,dark:inOut(t,8,1.6,.5)}),
 // They come up with a lantern. He is sitting beside the plane, belted in.
 wreck:t=>{const a={...along([-54.0,-1241.2],[-52.4,-1247.9],t,8),name:'vakho'},b={...along([-52.3,-1240.4],[-50.6,-1247.2],t,8),name:'nino'},l=held(b);
  return {eye:[-45.6-t*.05,1.5,-1252.8],to:[-52.4,1.25,-1247.9],fov:46,weather:{...SNOW,hour:17.9},yaw:sway(t,3,.006),
   cast:[{is:'prop',visual:'wreck',x:-50.5,z:-1250.5},{is:'plane',x:-55.9,y:__ground(-55.9,-1249.3)+.25,z:-1249.3,heading:0,roll:-.09,nose:.06,lights:0},{is:'filip',pose:'sit',x:-51.7,z:-1250.2,up:-.05,heading:Math.PI/2+.1,t,look:[.75*ease(2.2,4,t),-.25+.25*ease(2,4,t)]},{is:'person',...a,gaze:.2},{is:'person',...b},l.thing],lights:[l.light],dark:inOut(t,8,.7,.5)};},
 sledge:t=>{const pull=along([-181,-1050],[-176,-1040.5],t,7),tail={...along([-183.6,-1054],[-178.6,-1044.4],t,7),name:'nino'},bed=along([-182.4,-1052.6],[-177.4,-1043.1],t,7),l=held(tail),slope=(__ground(bed.x+Math.sin(bed.heading)*.6,bed.z-Math.cos(bed.heading)*.6)-__ground(bed.x-Math.sin(bed.heading)*.6,bed.z+Math.cos(bed.heading)*.6))/1.2;
  return {eye:[-173.5,1.25,-1046.5+t*.35],to:[bed.x,.75,bed.z],fov:40,weather:{...SNOW,hour:18.1},yaw:sway(t,4,.005),
   cast:[{is:'prop',visual:'sledge',x:bed.x,z:bed.z,up:.02,turn:Math.PI-bed.heading,bow:-slope},{is:'filip',pose:'still',lie:true,slope,x:bed.x-Math.sin(bed.heading)*.95,z:bed.z+Math.cos(bed.heading)*.95,up:.40,heading:bed.heading+Math.PI,t},{is:'person',name:'vakho',...pull,bow:.12},{is:'person',...tail},l.thing],lights:[l.light],dark:inOut(t,7,.5,.5)};},
 // Nine of them, in the snow.
 nine:t=>({eye:[-1000.6,1.2,280.2-t*.10],to:[-1000.2,.95,274.5],fov:44,weather:{...SNOW,snow:1,hour:16.6},exposure:1.3,cast:children(-1000,274.5,t,[.8,.86,.95]),dark:inOut(t,6.5,.5,.35)}),
 scale:t=>{const x=-425,z=139.4;return {eye:[x+3.1-t*.10,1.55,z+4.6-t*.16],to:[x+.35,1.45,z],fov:40,weather:{...SNOW,hour:17.95,snow:.5},yaw:sway(t,5,.004),
   cast:[{is:'prop',visual:'scale',x,z,turn:0},{is:'filip',pose:'idle',x:x+.95,z:z+.35,heading:Math.PI-.55,t,look:[.45*ease(1.5,3.2,t),-.05]},{is:'person',name:'vakho',x:x-.75,z:z+.55,heading:facing(-.75,.55,.95,.35),t,gaze:.1},{is:'person',name:'dato',x:x+1.9,z:z-1.3,heading:Math.PI-.5,t:t+1.4},{is:'thing',name:'lantern',x:x-1.25,z:z+1.15,up:0,scale:1,metal:.7}],lights:[lantern(x-1.25,z+1.15,.22)],dark:inOut(t,6.5,.5,.5)};},
 // They cannot look at him. The scene stops here.
 supper:t=>{const {x,z}=PLACE,down=.16*ease(1.5,4,t),out=ease(7.6,8.0,t),out2=ease(8.6,9.0,t);
  return {eye:[x+mix(4.4,2.2,ease(0,9.5,t)),mix(1.85,1.55,ease(0,9.5,t)),z+mix(1.0,.18,ease(0,9.5,t))],to:[x-.2,1.0,z],fov:44,weather:{...SNOW,hour:21,snow:.35,wind:.1},
   cast:[...table(x,z),...VILLAGE.map(([name,dx,dz],i)=>({is:'person',name,x:x+dx,z:z+dz,heading:facing(dx,dz,dx*.5,0),t:t+i,bow:down,shade:0}))],
   lights:[...wicks(x,z,1).map((l,i)=>({...l,power:.62*(1-(i?out:out2)),flame:.034*(1-(i?out:out2))})).filter(l=>l.power>.02)],dark:Math.max(1-ease(0,.6,t),ease(9.2,10,t))};},
 // The same nine, the same place, in the spring.
 spring:t=>({eye:[-1000.6,1.2,279.55-t*.05],to:[-1000.2,.95,274.5],fov:44,weather:{hour:10.5,type:'clear',cloud:.25,wind:.2},cast:children(-1000,274.5,t+20,[.95,.95,.92]),dark:inOut(t,5,.2,.6)}),
 // Every evening, all that summer.
 tower:t=>({eye:[-612+t*.18,1.7,-712],to:[-620,17+t*.25,-760],fov:52,weather:{hour:18.35,type:'clear',cloud:.4,wind:.2},crows:true,cast:[{is:'person',name:'vakho',x:-619.2,z:-741.5,heading:Math.PI+.1,t,gaze:0},{is:'person',name:'nino',x:-616.6,z:-738.2,heading:Math.PI-.5,t:t+2},{is:'thing',name:'lantern',x:-618.2,z:-740.6,up:0,scale:1.1,metal:.7}],lights:[lantern(-618.2,-740.6,.25,{power:3})],dark:inOut(t,9,.8,.5)}),
 fall:t=>{const y=__ground(0,520)+150-t*9;return {high:true,eye:[2.2+sway(t,1,.25),y+3.4-t*.25,524.5],to:[0,y,520],fov:58,weather:{hour:23.8,cloud:.6,wind:.8},cast:[{is:'filip',pose:'fall',x:0,y:y-1,z:520,heading:.4+t*.22,t,tip:[1.22+Math.sin(t*1.9)*.2,Math.sin(t*1.37)*.35]}],exposure:1.35,dark:inOut(t,6,.4,.15)};},
};
/** The same place every autumn, the same light, and one more of them between the trees. */
const STANDS=[[-4.4,-8.5],[4.9,-10],[-8.4,-12.5],[2.0,-14],[9.6,-14.5],[-2.6,-16],[13.4,-12]];
const autumn=(t,before,length,more={})=>{const {x,z}=FALL,on=t>.45&&!(t>.62&&t<.70),h=.35-.5*ease(.6,length,t);
 return {eye:[x+.9,1.5,z+5.6],to:[x-.2,1.45,z-8],fov:46,weather:{hour:23.7,cloud:.34+.03*before,wind:.3},boost:1.7,
  cast:[{is:'filip',pose:'torch',x,z,heading:h,t:t+before,look:[-.1,0]},...STANDS.slice(0,before).map(([dx,dz],i)=>({is:'creature',x:x+dx,z:z+dz,heading:facing(dx,dz,0,0),t:t+i*1.7,low:(i+before)%3===1}))],
  lamp:on?{power:1.35,at:[x+Math.sin(h)*.65+Math.cos(h)*.30,__ground(x,z)+1.34,z-Math.cos(h)*.65+Math.sin(h)*.30],to:[x+Math.sin(h)*20,__ground(x,z)+1.1,z-Math.cos(h)*20]}:null,...more};};
Object.assign(scenes,{
 second:t=>({...autumn(t-1.2,0,6),dark:inOut(t,7,.8,.5)}),
 // The best chair, and what they eat themselves.
 welcome:t=>{const {x,z}=PLACE;return {eye:[x-.35+t*.03,1.62,z+.62],to:[x+2.1,1.22,z-.05],fov:48,weather:{...SNOW,hour:20,snow:.3,wind:.1},
   cast:[...table(x,z,[[2.2,0,-Math.PI/2]]),{is:'filip',pose:'sit',x:x+2.12,z,heading:-Math.PI/2,t,hands:[.24,.86,.45],look:[.1*Math.sin(t*.7),-.18+.1*Math.sin(t*.5)]},...VILLAGE.map(([name,dx,dz],i)=>({is:'person',name,x:x+dx+.35,z:z+dz*.95,heading:facing(dx+.35,dz,2.1,0),t:t+i*1.1,gaze:.1}))],
   lights:wicks(x,z,.5),dark:inOut(t,9,.6,.5)};},
 // One window, one winter.
 window:t=>{const at=t<3.4?0:t<6.4?1:t<9.2?2:3,cast=[{is:'pane',x:-1009.4,z:290.56,y:__ground(-1015,284)+1.53,w:.98,h:1.28,glow:.42}];
  const px=-1008.6,pz=293.4,back=[{is:'filip',pose:'idle',x:px,z:pz,heading:.25,t,look:[-.1,-.1]},{is:'filip',pose:'bent',share:.42,x:px-.1,z:pz,heading:.15,t,tall:1.04,wide:.92},{is:'filip',pose:'bent',share:.8,x:px-.1,z:pz+.2,heading:.1,t,tall:1.08,wide:.86},{is:'creature',low:true,x:px-.1,z:pz+.3,heading:.1+.0*t,t}][at];
  const cut=[3.4,6.4,9.2].map(c=>Math.abs(t-c)<.13?1:0).reduce((a,b)=>a+b);
  return {bare:true,eye:[-1005.7,1.35,298.6],to:[-1008.9,1.3,291.5],fov:37,weather:{...SNOW,hour:22,snow:.45+.1*at},cast:[...cast,back],lights:[{x:-1009.4,z:291.4,y:__ground(-1015,284)+2.0,kind:'pane',color:[1,.55,.22],power:2.6,reach:13,flame:0,seed:7}],dark:Math.max(inOut(t,13,.6,.5),cut)};},
 graves:t=>({eye:[72.9+t*.12,1.6,-687.0],to:[69.9,.2,-692.2],fov:48,weather:{hour:5.8,cloud:.6,wind:.3},cast:[{is:'prop',visual:'graves',x:70.5,z:-690},{is:'thing',name:'lantern',x:68.6,z:-689.3,up:0,scale:1.1,metal:.7},{is:'creature',low:true,x:66.5-t*.35,z:-706-t*1.0,heading:-.33,phase:t*.8}],lights:[lantern(68.6,-689.3,.22,{power:3.2,reach:14})],dark:inOut(t,6,.5,.4)}),
 // Six more autumns, faster and faster.
 autumns:t=>{const cuts=[0,3.6,6.4,8.5,10.1,11.3,12.3,13.5];let i=0;while(t>=cuts[i+1]&&i<5)i++;const u=t-cuts[i],length=cuts[i+1]-cuts[i];return {...autumn(u+(i?.35:0),i+1,length),dark:Math.max(i===0?1-ease(0,.5,t):0,u<.09?1:0,ease(13.2,13.5,t))};},
 jackets:t=>({eye:[-861.2+t*.7,1.45,232.9],to:[-859.9+t*.7,1.72,230.3],fov:42,weather:{hour:18.05,cloud:.5,wind:.5},cast:[{is:'prop',visual:'washing',x:-857.5,z:231.5}],dark:inOut(t,5.5,.4,.4)}),
 fog:t=>{const x=30,z=470;return {eye:[x,1.6,z+12],to:[x-2,1.8,z-6],fov:50,weather:{hour:23.5,cloud:.5,wind:.1},black:{bank:[x-3,__ground(x,z)+3,z-16+t*2.6,24],thick:.24*ease(.3,5,t)},lights:[],cast:[{is:'filip',pose:'torch',x:x+.9,z:z+7.2,heading:-.1,t}],boost:2.4,exposure:1.5,lamp:{power:1.9,at:[x+1.2,__ground(x,z+7)+1.35,z+6.6],to:[x-1,__ground(x,z)+1.4,z-14]},dark:inOut(t,6,.4,.3)};},
 // The first night, seen from the other side.
 warning:t=>{const x=16,z=508,hx=11.4,hz=516.6,q=facing(hx,hz,x,z);return {eye:[x-1.55,1.75,z-3.3],to:[mix(x,hx,.42),1.55,mix(z,hz,.42)],fov:38,weather:{hour:23.6,cloud:.34,wind:.3},flare:{at:[hx+Math.sin(q)*.65,__ground(hx,hz)+1.35,hz-Math.cos(q)*.65],size:.2},boost:1.4,yaw:sway(t,6,.005),
   cast:[{is:'creature',x,z,heading:facing(x,z,hx,hz),t},{is:'filip',pose:'torch',x:hx,z:hz,heading:q,t}],lamp:{power:1.2,at:[hx+Math.sin(q)*.65,__ground(hx,hz)+1.35,hz-Math.cos(q)*.65],to:[x-1.2,__ground(x,z)+1.5,z]},dark:inOut(t,8.5,.4,.4)};},
 remembers:t=>{const x=-20,z=560;return {eye:[x+2.9,1.75,z+.6-t*.05],to:[x,1.72,z-.2],fov:40,weather:{hour:23.6,cloud:.3,wind:.15},boost:1.5,
   cast:[{is:'filip',pose:'idle',x,z:z+1.25,heading:0,t,look:[0,.3]},{is:'creature',x,z:z-1.2,heading:Math.PI,t,bow:.10}],lights:[candle(x+1.1,z+.1,1.5,{color:[.75,.85,1],power:.35,flame:0,reach:4,steady:true})],lamp:{power:.7,at:[x+.3,__ground(x,z)+1.35,z+.7],to:[x,__ground(x,z)+1.9,z-1.4]},dark:inOut(t,6.5,.4,.4)};},
 eighth:t=>{const x=-4,z=533;return {eye:[x+.55-t*.02,1.74,z-1.55+t*.03],to:[x+.10,1.76,z],fov:30,weather:{hour:23.7,cloud:.3,wind:.2},boost:1.3,cast:[{is:'filip',pose:'idle',x,z,heading:0,t,look:[.05*Math.sin(t*.6),-.12+.16*ease(3,5,t)]},...[[-3.1,5],[2.7,6.5],[-6.2,9],[6.1,10.5]].map(([dx,dz],i)=>({is:'creature',x:x+dx,z:z+dz,heading:0,t:t+i}))],lights:[candle(x+1.0,z-.55,1.9,{color:[.70,.82,1],power:.08,flame:0,reach:5,steady:true}),candle(x-1.1,z+.3,1.6,{power:.35,flame:0,reach:4})],dark:inOut(t,8,.5,.4)};},
 // Everybody is here. The last chair is his.
 everybody:t=>{const x=-20.5,z=537,g=__ground(x,z);return {eye:[x+mix(4.3,5.6,t/9.5),mix(1.75,3.3,ease(0,9.5,t)),z+mix(.9,1.9,t/9.5)],to:[x-.6,1.3,z],fov:46,weather:{hour:23.6,cloud:.34,wind:.2},
   cast:[...table(x,z,[[-2.1,0,Math.PI/2],[2.2,0,-Math.PI/2]]),{is:'filip',pose:'sit',x:x+2.12,z,heading:-Math.PI/2,t,hands:[.24,.86,.45]},...[[-1.15,-1.62],[0,-1.7],[1.15,-1.62],[-2.95,0],[-1.15,1.62],[0,1.7],[1.15,1.62]].map(([dx,dz],i)=>({is:'creature',x:x+dx,z:z+dz,heading:facing(dx,dz,2.35,0),t:t+i*1.7}))],lights:wicks(x,z,.8),dark:inOut(t,9.5,.6,.5)};},
 again:t=>({eye:[-616.6,1.55,-735.6+t*.05],to:[-618.8,1.75,-741.5],fov:40,weather:{hour:18.6,cloud:.6,wind:.5,snow:.18,type:'snow'},cast:[{is:'person',name:'vakho',x:-619.2,z:-741.5,heading:Math.PI-.35,t,gaze:.35*ease(3.6,5,t)},{is:'thing',name:'lantern',x:-618.2,z:-740.6,up:0,scale:1.1,metal:.7}],lights:[lantern(-618.2,-740.6,.25,{power:1.6})],dark:inOut(t,7,.5,.4)}),
 // They hear it before he does.
 listen:t=>{const {x,z}=FALL,up=ease(2.5,4.2,t);return {eye:[x+1.2,1.0,z-8.5],to:[x+.4,mix(2.4,4.6,ease(3.2,6,t)),z+4],fov:54,weather:{hour:23.7,cloud:.35,wind:.15},
   blink:t%1.3<.14,cast:[{is:'plane',x:x-34+t*6.6,y:__ground(x,z)+27-t*.5,z:z+46,heading:Math.PI/2,roll:.05,nose:-.03,lights:1},...[[-4.6,2],[-2.6,.2],[-.6,1.6],[1.4,.1],[3.4,1.5],[5.3,.3],[-6.6,4.4],[7.2,3.6]].map(([dx,dz],i)=>({is:'creature',x:x+dx,z:z+dz,heading:.1*(i%3-1),t:t*.5+i*1.7,bow:-.20*ease(2.4+i*.13,3.8+i*.13,t)}))],dark:Math.max(1-ease(0,.6,t),t>8.55?1:0)};},
});
window.shotAt=(name,t)=>({dark:0,...scenes[name](t)});
window.SCENES=LENGTHS.map(([name,seconds])=>{if(!scenes[name])throw Error('Not filmed: '+name);return {name,seconds};});
