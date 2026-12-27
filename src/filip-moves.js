// How Filip moves, seen from outside: which recorded movement plays, how one runs
// into the next, and what is worked out on the spot (feet on the slope, hands on the
// rock, leaning into a turn, looking where the player looks). The recordings and
// their sources: ASSET_SOURCES.md; made ready by tools/motion/build_filip.py.
import {createPose,copyPose,readClip,mixPose,stand,bend,reach,about,joined,placeOf,turned,whole} from './skeleton.js';
const TAU=Math.PI*2,EYES=1.75;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);},wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const towards=(v,to,step)=>v+clamp(to-v,-step,step);
// How far one full stride (both feet) carries him at a given speed. The faster paces are
// a little longer than recorded: the game is faster than a man, and hurrying legs look worse.
const PACES=[[0,1.2],[2.4,2.0],[4.6,3.1],[6.6,3.75],[12.6,5.5]];
export function strideAt(speed){for(let i=1;i<PACES.length;i++)if(speed<=PACES[i][0]){const [a,s]=PACES[i-1],[b,l]=PACES[i];return s+(l-s)*(speed-a)/(b-a);}return PACES.at(-1)[1];}
const CREEP=2.25,CLIMB_REACH=.8,MANTLE=1.25;
// from, hit, to: which part of the recording. legs, body: how much of it he throws himself into; he is no fencer.
export const SWING_CLIPS={light:[{clip:'heavy',from:.10,hit:.37,to:.75,legs:.30,body:.72},{clip:'slashA',from:.02,hit:.17,to:.66,legs:.20,body:.62}],heavy:[{clip:'heavy',from:.02,hit:.37,to:.92,legs:.85,body:1}]};
const UPPER=['spine_02','spine_03','neck_01','clavicle_l','upperarm_l','lowerarm_l','hand_l','fingers_l','tips_l','clavicle_r','upperarm_r','lowerarm_r','hand_r'];
export function createFilipMoves(skeleton){
 const upper=new Float32Array(skeleton.count),arms=new Float32Array(skeleton.count);upper[skeleton.index.spine_01]=.5;for(const n of UPPER)upper[skeleton.index[n]]=1;for(const n of UPPER)if(/arm|hand|clav/.test(n))arms[skeleton.index[n]]=1;
 const lower=upper.map(v=>1-v);
 const armed=new Float32Array(skeleton.count);for(const n of ['upperarm_r','lowerarm_r','hand_r'])armed[skeleton.index[n]]=1;
 return {skeleton,armed,pose:createPose(skeleton),a:createPose(skeleton),b:createPose(skeleton),c:createPose(skeleton),upper,arms,lower,
  time:0,phase:0,creep:0,speed:0,pace:0,crouch:0,air:0,leap:0,fall:0,land:0,landTime:1,wasGrounded:true,lastFall:0,tend:0,hit:1,health:null,swing:0,heading:null,bank:0,push:0,look:[0,0],feet:[0,0],sink:0,climb:0,climbing:null,x:null,z:null,place:{x:0,y:0,z:0,turn:0},sheath:0,over:0,steps:0,old:createPose(skeleton),fade:0};}
/** height(x,z): the ground under a foot. */
export function advanceFilipMoves(g,player,dt,height=null){
 g.time+=dt;const moved=g.x===null?0:Math.hypot(player.x-g.x,player.z-g.z);g.x=player.x;g.z=player.z;
 const jumped=moved>4||g.heading===null,measured=dt>0&&!jumped&&!player.climb?moved/dt:0,before=g.speed,ease=k=>1-Math.exp(-dt*k);
 g.speed+=(Math.min(measured,14)-g.speed)*ease(player.moving?12:15);if(!player.moving&&g.speed<.05)g.speed=0;
 g.pace=g.speed>.01?clamp(g.pace+dt*7):clamp(g.pace-dt*7);
 const low=player.crouched,foot=()=>Math.floor(((low?g.creep:g.phase)+.94)*2)%2,was=foot();
 g.phase=(g.phase+g.speed*dt/strideAt(g.speed))%1;g.creep=(g.creep+g.speed*dt/CREEP)%1;
 // Counted for the sound: a sole has just come down.
 if(player.grounded&&player.moving&&foot()!==was)g.steps++;
 // He turns round instead of being turned, and leans into it.
 const want=player.climb?climbHeading(player.climb,player.playerHeading):player.playerHeading;
 if(jumped)g.heading=want;const turn=wrap(want-g.heading),step=turn*ease(player.climb?9:player.grounded?11:5);g.heading=wrap(g.heading+step);
 const rate=dt>0?step/dt:0;g.bank+=(clamp(rate*g.speed*.0065,-.26,.26)-g.bank)*ease(8);g.push+=(clamp((g.speed-before)/Math.max(dt,.001)*.010,-.16,.18)-g.push)*ease(7);
 g.crouch=towards(g.crouch,player.crouched&&player.grounded&&!player.climb?1:0,dt/.26);
 // In the air, and what the landing does to the knees.
 const flying=!player.grounded&&!player.climb;if(flying){if(g.wasGrounded){g.leap=smooth(2.5,6,g.speed);g.fall=0;}g.lastFall=player.vy;g.fall=towards(g.fall,player.vy<-7.5?1:0,dt/.35);}
 else if(!g.wasGrounded&&!player.climb&&g.climbing===null&&g.lastFall<-2.5){g.landTime=0;g.steps++;g.land=clamp(-g.lastFall/9,.3,1);}
 g.wasGrounded=!flying;g.air=towards(g.air,flying?1:0,dt/(flying?.09:.13));g.landTime=Math.min(1,g.landTime+dt/(.42+.25*g.land));
 g.tend=towards(g.tend,player.survival.healing>0?1:0,dt/.35);
 if(g.health!==null&&player.survival.health<g.health-4)g.hit=0;g.health=player.survival.health;g.hit=Math.min(1,g.hit+dt/.42);
 const busy=player.combat?.remaining>0;g.swing=towards(g.swing,busy?1:0,dt/(busy?.06:.24));
 const idle=player.moving||g.tend>0||player.climb?0:1,view=wrap((player.yaw||0)-g.heading),seen=Math.abs(view)<2.1?clamp(view,-1.05,1.05):0;
 g.look[0]+=(seen*(idle?1:.45)-g.look[0])*ease(4);g.look[1]+=(clamp(player.pitch||0,-.6,.5)*.7-g.look[1])*ease(4);
 if(player.climb){if(!g.climbing||g.climbing.climb!==player.climb)g.climbing=beginClimb(player,height);g.climb=towards(g.climb,1,dt/.2);}
 else{g.fade=towards(g.fade,0,dt/.24);if(g.climbing){copyPose(g.old,g.pose);g.old.at[1]+=g.place.y-(player.y-EYES);g.fade=1;g.climbing=null;g.landTime=.35;g.land=.5;g.lastFall=0;}g.climb=towards(g.climb,0,dt/.18);}
 const stowed=!!player.climb||g.tend>.3;g.sheath=stowed?1:0;
 compose(g,player,dt,height);return g;}
function climbHeading(c,fallback){const dx=c.to.x-c.from.x,dz=c.to.z-c.from.z;return Math.hypot(dx,dz)>.2?Math.atan2(dx,-dz):fallback;}
// Where the wall is between where he stands and the ledge.
function beginClimb(player,height){
 const c=player.climb,feet=c.from.y-EYES,dx=c.to.x-c.from.x,dz=c.to.z-c.from.z,away=Math.hypot(dx,dz)||1,rise=c.type==='rock'?c.to.y-c.from.y:0;let wall=away;
 if(c.type==='rock'&&height)for(let d=.1;d<away;d+=.08)if(height(c.from.x+dx/away*d,c.from.z+dz/away*d)>feet+Math.max(.5,rise*.55)){wall=d;break;}
 return {climb:c,rise,away,wall,dir:[dx/away,dz/away]};}
function compose(g,player,dt,height){
 const {skeleton:k,pose,a,b}=g,s=g.speed;
 readClip(k,'idle',g.time/k.clips.idle.seconds,pose);
 if(g.pace>0){readClip(k,'walk',g.phase,a);const jog=smooth(2.6,5.4,s),run=smooth(8.2,11.6,s);if(jog>0)mixPose(a,readClip(k,'jog',g.phase,b),jog);if(run>0)mixPose(a,readClip(k,'run',g.phase,b),run);
  // The arm with the sabre swings less than the free one, and the blade stays away from his face.
  mixPose(a,readClip(k,'walk',g.phase,b),.62*jog,g.armed);
  mixPose(pose,a,smooth(0,1,g.pace)*smooth(0,1.1,s));}
 if(g.crouch>0){readClip(k,'crouch',g.time/k.clips.crouch.seconds,a);mixPose(a,readClip(k,'creep',g.creep,b),smooth(0,1,g.pace)*smooth(0,.8,s));stand(k,a);bend(k,a,'spine_01',about(1,0,0,-.26));stand(k,a);bend(k,a,'spine_03',about(1,0,0,-.16));mixPose(pose,a,smooth(0,1,g.crouch));}
 if(g.landTime<1&&g.land>0){readClip(k,'land',g.landTime,a);const w=g.land*(1-smooth(.35,1,g.landTime))*(1-.55*smooth(1,6,s))*smooth(0,.12,g.landTime);mixPose(pose,a,w);}
 if(g.air>0){
  const t=clamp((6.1-player.vy)/12.2);readClip(k,'hop',t,a);if(g.leap>0){readClip(k,'leap',t,b);readClip(k,'jog',g.phase,g.c);mixPose(b,g.c,.30);mixPose(b,g.c,.70,g.arms);mixPose(a,b,g.leap);}
  if(g.fall>0)mixPose(a,flail(g,readClip(k,'fall',(g.time/2)%1,b),1),g.fall);
  mixPose(pose,a,smooth(0,1,g.air));}
 if(g.tend>0){const t=clamp(1-player.survival.healing/2.5),at=t<.2?t/.2*.16:t>.8?.80+(t-.8)/.2*.2:.16+(t-.2)/.6*.64;readClip(k,'tend',player.survival.healing>0?at*.999:.999,a);mixPose(pose,a,smooth(0,1,g.tend));}
 if(g.swing>0&&player.combat)swing(g,player);
 if(g.hit<1){readClip(k,'hit',g.hit,a);mixPose(pose,a,.8*Math.sin(Math.PI*Math.min(1,g.hit*1.15+.02))**.7*(1-g.climb),g.upper);}
 const root=g.place;root.x=player.x;root.z=player.z;root.y=player.y-EYES;root.turn=-g.heading+Math.PI;
 if(player.sled?.active){sledPose(g,player.sled);return pose;}
 if(g.climbing)climbPose(g,player);else if(g.fade>0)mixPose(pose,g.old,smooth(0,1,g.fade));
 stand(k,pose);
 if(g.climb<1)body(g,player);
 if(height&&player.grounded&&!player.climb)settleFeet(g,height,dt);else{g.feet[0]*=1-Math.min(1,dt*8);g.feet[1]*=1-Math.min(1,dt*8);g.sink*=1-Math.min(1,dt*8);}
 return pose;}
/** Sitting on the sledge, feet against the front, hands on the rails. Where it stands and how it tilts is added when he is drawn. */
function sledPose(g,sled){
 const {skeleton:k,pose,a}=g,back=.30,low=sled.tuck||0,dig=sled.brake||0,lean=sled.turn||0,jolt=(sled.shake||0)*Math.sin(g.time*31)*.05,air=sled.grounded?0:1;g.sit=(g.sit??0)+(air-(g.sit??0))*.2;
 readClip(k,'idle',g.time/k.clips.idle.seconds,a);copyPose(pose,a);
 pose.at[0]=lean*-.06;pose.at[1]=.46+Math.abs(jolt)+g.sit*.05;pose.at[2]=-back;stand(k,pose);
 bend(k,pose,'pelvis',about(1,0,0,-.42+.50*low+.10*dig));stand(k,pose);bend(k,pose,'spine_01',joined(about(1,0,0,.30+.22*low),about(0,0,1,lean*.20)));stand(k,pose);bend(k,pose,'spine_03',joined(about(1,0,0,.22+.15*low+jolt),about(0,0,1,lean*.14)));stand(k,pose);
 bend(k,pose,'head',joined(about(1,0,0,-.22-.45*low),about(0,1,0,-clamp(wrap(sled.look||0),-1.1,1.1)*.7)));stand(k,pose);
 for(const [s,x] of [['l',1],['r',-1]]){
  // Heels go down beside the runners when he brakes, more on the side he turns to.
  const heel=clamp(dig+Math.max(0,-lean*x)*.35);
  reach(k,pose,'thigh_'+s,'calf_'+s,'foot_'+s,[x*(.17+.24*heel),.40-.30*heel+g.sit*.05,.46+.16*heel],{pole:[x*.35,1,.25]});bend(k,pose,'foot_'+s,about(1,0,0,-.35-.25*heel));stand(k,pose);
  reach(k,pose,'upperarm_'+s,'lowerarm_'+s,'hand_'+s,[x*.34,.40,-back+.24+.10*low],{pole:[x,.1,-.6]});}
}
// The blow follows the clock of the fight: the blade arrives when the hit counts.
function swing(g,player){
 const {skeleton:k,pose,a}=g,c=player.combat,list=SWING_CLIPS[c.kind]||SWING_CLIPS.light,spec=list[(c.combo||0)%list.length],hit=c.kind==='heavy'?.32:.18,t=c.duration-c.remaining,now=t<hit?spec.from+(spec.hit-spec.from)*(t/hit):spec.hit+(spec.to-spec.hit)*((t-hit)/Math.max(.01,c.duration-hit));
 readClip(k,spec.clip,now,a);const w=smooth(0,1,g.swing),legs=(1-smooth(.5,3,g.speed))*(1-g.crouch)*(1-g.air);mixPose(pose,a,w*spec.body,g.upper);mixPose(pose,a,w,g.arms);if(legs*spec.legs>0)mixPose(pose,a,w*legs*spec.legs,g.lower);}
// Arms and legs that find nothing to hold.
export function flail(g,pose,wild){
 const k=g.skeleton,t=g.time;stand(k,pose);
 bend(k,pose,'upperarm_l',about(0,.3,1,(.35+.45*Math.sin(t*5.1))*wild));bend(k,pose,'upperarm_r',about(0,.3,1,-(.35+.45*Math.sin(t*4.3+1.7))*wild));
 bend(k,pose,'thigh_l',about(1,0,0,.38*Math.sin(t*3.7)*wild));bend(k,pose,'thigh_r',about(1,0,0,.38*Math.sin(t*4.1+2.1)*wild));stand(k,pose);
 bend(k,pose,'lowerarm_l',about(1,0,0,.45*Math.sin(t*6.3)*wild));bend(k,pose,'lowerarm_r',about(1,0,0,.45*Math.sin(t*5.7+.8)*wild));bend(k,pose,'calf_l',about(1,0,0,(.35+.3*Math.sin(t*3.9+.6))*wild));bend(k,pose,'calf_r',about(1,0,0,(.35+.3*Math.sin(t*4.4+3))*wild));
 return pose;}
// Leaning, breathing, looking about, and dragging what hurts.
function body(g,player){
 const {skeleton:k,pose}=g,free=(1-g.climb)*(1-g.tend),hurt=smooth(55,20,player.survival.health)*free,tired=smooth(45,8,player.survival.stamina)*free;
 const roll=-g.bank*free,lean=(g.push+(player.sprinting?.05:0))*free*(1-g.air*.5);
 // Everything above the ankles leans, so the hips have to travel.
 if(Math.abs(roll)+Math.abs(lean)>.001){const h=pose.at[1];pose.at[0]-=Math.sin(roll)*h;pose.at[2]+=Math.sin(lean)*h*.55;bend(k,pose,'pelvis',joined(about(0,0,1,roll),about(1,0,0,lean)));stand(k,pose);}
 if(hurt>0){const limp=Math.max(0,Math.sin((g.phase+.02)*TAU))*smooth(.3,2,g.speed);pose.at[1]-=.055*hurt*limp+.02*hurt;bend(k,pose,'spine_01',joined(about(1,0,0,.16*hurt),about(0,0,1,.07*hurt+.06*hurt*limp)));stand(k,pose);if(!player.combat?.remaining&&!player.survival.armLost){const side=placeOf(k,'spine_01');reach(k,pose,'upperarm_l','lowerarm_l','hand_l',[side[0]+.16,side[1]+.06,side[2]+.20],{pole:[.8,-.2,-.5],share:.8*hurt*(1-g.crouch)*(1-g.air)});}}
 const breath=Math.sin(g.time*(1.5+3.2*tired))*(.010+.030*tired)*(1-smooth(1,5,g.speed)*.6);bend(k,pose,'spine_03',about(1,0,0,-breath));bend(k,pose,'clavicle_l',about(0,0,1,breath*.9));bend(k,pose,'clavicle_r',about(0,0,1,-breath*.9));
 const [yaw,pitch]=g.look,w=free*(1-g.swing);if(w>0){stand(k,pose);bend(k,pose,'spine_03',about(0,1,0,-yaw*.18*w));stand(k,pose);bend(k,pose,'neck_01',about(0,1,0,-yaw*.32*w));stand(k,pose);bend(k,pose,'head',joined(about(0,1,0,-yaw*.42*w),about(1,0,0,(-pitch*.6-.32*g.crouch)*w)));}
 stand(k,pose);}
/** Feet stand on the ground that is there, not on a level floor. */
function settleFeet(g,height,dt){
 const {skeleton:k,pose,place:r}=g,cos=Math.cos(r.turn),sin=Math.sin(r.turn),at=(x,z)=>height(r.x+cos*x+sin*z,r.z-sin*x+cos*z)-r.y,ease=1-Math.exp(-dt*18);
 const feet=['l','r'].map((s,i)=>{const ankle=placeOf(k,'foot_'+s),toe=placeOf(k,'ball_'+s),heel=at(ankle[0],ankle[2]),front=at(toe[0],toe[2]);g.feet[i]+=(clamp((heel+front)/2,-.5,.5)-g.feet[i])*ease;const run=Math.hypot(toe[0]-ankle[0],toe[2]-ankle[2])||1;return {s,ankle,dir:[(toe[0]-ankle[0])/run,(toe[2]-ankle[2])/run],slope:clamp(Math.atan2(front-heel,Math.max(run,.12)),-.6,.6),up:g.feet[i],low:1-smooth(.14,.34,ankle[1])};});
 // The lower foot decides how far the hips come down.
 g.sink+=(clamp(Math.min(feet[0].up,feet[1].up),-.42,.12)*(1-.45*smooth(2,6,g.speed))-g.sink)*ease;pose.at[1]+=g.sink;stand(k,pose);
 for(const f of feet){const now=placeOf(k,'foot_'+f.s);reach(k,pose,'thigh_'+f.s,'calf_'+f.s,'foot_'+f.s,[now[0],f.ankle[1]+f.up,now[2]]);if(f.low>0&&Math.abs(f.slope)>.01){bend(k,pose,'foot_'+f.s,about(f.dir[1],0,-f.dir[0],-f.slope*f.low));stand(k,pose);}}}
/** One hold after another: a hand or a foot rests where it is until the body has passed it. */
export function holdAbove(climbed,offset){const u=climbed/CLIMB_REACH+offset,n=Math.floor(u),f=u-n,go=smooth(0,.38,f);return {height:(n+go-offset)*CLIMB_REACH-climbed,off:Math.sin(Math.PI*clamp(f/.38))};}
function climbPose(g,player){
 const {skeleton:k,pose,a,climbing:c}=g,climb=c.climb,root=g.place,t=clamp(climb.elapsed/climb.duration);
 const rock=climb.type==='rock',start=c.rise>1.45?.60:.22,over=rock?smooth(start,1,t):0,wall=Math.max(0,c.wall-.40),near=rock?smooth(0,.12,t):1;
 let climbed=player.y-climb.from.y;
 if(rock){const low=Math.max(0,c.rise-MANTLE);climbed=low*clamp(t/start);root.y=climb.from.y-EYES+climbed;const go=wall*near;root.x=climb.from.x+c.dir[0]*go;root.z=climb.from.z+c.dir[1]*go;}
 readClip(k,'wall',0,a);a.at[0]=0;a.at[1]-=.03;a.at[2]=.02;stand(k,a);bend(k,a,'neck_01',about(1,0,0,-.25));stand(k,a);
 // No hold is above the edge he is climbing to.
 const edge=rock?Math.max(.8,c.rise-climbed+.06):9,reachTo=rock?.44:.34,wide=rock?1:.45;
 for(const [s,x,o] of [['l',1,0],['r',-1,.5]]){
  const foot=holdAbove(climbed,o+.55),hand=holdAbove(climbed,o);
  // Hands swing out from the rock while they change holds.
  reach(k,a,'thigh_'+s,'calf_'+s,'foot_'+s,[x*(.19*wide+.03),.08+foot.height,reachTo-.24-foot.off*.12],{pole:[x*.75,.25,.7]});
  bend(k,a,'foot_'+s,about(1,0,0,-.25));stand(k,a);
  reach(k,a,'upperarm_'+s,'lowerarm_'+s,'hand_'+s,[x*(.27*wide+.02),Math.min(1.72+hand.height,edge),reachTo-.06-hand.off*.13],{pole:[x*.8,-.65,-.15]});
  aim(k,a,s);}
 a.at[0]=.035*Math.sin(climbed/CLIMB_REACH*TAU);
 mixPose(pose,a,smooth(0,1,g.climb)*(rock?smooth(0,.10,Math.max(t,g.climb*.1)):1));
 g.over=over;if(over>0){const m=clamp((t-start)/(1-start)),b=g.b,clip=k.clips.mantle;readClip(k,'mantle',m,b);const first=readClip(k,'mantle',0,g.c).at.slice(),last=readClip(k,'mantle',1,g.c).at,up=clamp((b.at[1]-first[1])/(last[1]-first[1])),rise=Math.min(c.rise,MANTLE);
  b.at[1]=b.at[1]-(last[1]-first[1])*up+rise*up;b.at[0]=0;b.at[2]-=last[2]*clamp((b.at[2]-first[2])/(last[2]-first[2]));
  mixPose(pose,b,smooth(0,.22,m));const go=smooth(.12,1,m),rest=c.away-wall;root.x+=c.dir[0]*rest*go;root.z+=c.dir[1]*rest*go;
  if(m>=1){root.y+=rise;pose.at[1]-=rise;}}
}
// The palm turns to the rock: half of the roll in the forearm, half in the wrist, as in a real arm.
function aim(k,pose,s){
 const hand=k.index['hand_'+s],[px,py,pz]=k.grip[2],inward=s==='l'?[-px,py,pz]:[px,py,pz];pose.turn.set([0,0,0,1],hand*4);stand(k,pose);
 const a=placeOf(k,'lowerarm_'+s),b=placeOf(k,'hand_'+s),l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])||1,axis=[(b[0]-a[0])/l,(b[1]-a[1])/l,(b[2]-a[2])/l];
 const flat=v=>{const d=v[0]*axis[0]+v[1]*axis[1]+v[2]*axis[2];return v.map((c,i)=>c-axis[i]*d);},palm=flat(turned(whole(k,hand),inward)),rock=flat([0,-.25,1]),cross=[palm[1]*rock[2]-palm[2]*rock[1],palm[2]*rock[0]-palm[0]*rock[2],palm[0]*rock[1]-palm[1]*rock[0]];
 const roll=clamp(Math.atan2(cross[0]*axis[0]+cross[1]*axis[1]+cross[2]*axis[2],palm[0]*rock[0]+palm[1]*rock[1]+palm[2]*rock[2]),-2,2);
 bend(k,pose,'lowerarm_'+s,about(...axis,roll*.55));stand(k,pose);bend(k,pose,'hand_'+s,about(...axis,roll*.45));stand(k,pose);
 bend(k,pose,'hand_'+s,about(1,0,0,-.22));stand(k,pose);if(s==='l'){bend(k,pose,'fingers_l',about(1,0,0,.35));stand(k,pose);bend(k,pose,'tips_l',about(1,0,0,.6));stand(k,pose);}}
/** What his body does to the view through his eyes: down is how much lower they are, side how far to the right. */
export function eyeMotion(g){
 const s=g.speed*g.pace*(1-g.air),way=.014*smooth(.3,3,s)+.020*smooth(3,7,s)+.016*smooth(7,12,s),dip=g.landTime<1?g.land*.20*Math.sin(Math.PI*Math.min(1,g.landTime*1.25))*(1-g.landTime*.5):0;
 return {down:.5*smooth(0,1,g.crouch)+way*Math.cos(g.phase*TAU*2)+dip,side:way*.55*Math.sin(g.phase*TAU),breath:.004*Math.sin(g.time*1.5)};}
/** Where his eyes are while he climbs, in the world: the way up is seen from his own head. */
export function climbingEyes(g){const [x,y,z]=placeOf(g.skeleton,'head'),r=g.place,c=Math.cos(r.turn),s=Math.sin(r.turn);return {x:r.x+c*x+s*z,y:r.y+y+.10,z:r.z-s*x+c*z,share:smooth(0,1,g.climb)};}
/** The sabre: where the fist holds it, or hanging at the belt while he needs his hands. */
export function sabreHold(g){const k=g.skeleton,name=g.sheath?'pelvis':'hand_r',j=k.index[name],m=k.bones,o=j*12,to=v=>[0,4,8].map(r=>m[o+r]*v[0]+m[o+r+1]*v[1]+m[o+r+2]*v[2]+m[o+r+3]),dir=v=>[0,4,8].map(r=>m[o+r]*v[0]+m[o+r+1]*v[1]+m[o+r+2]*v[2]);
 const [p,b,f]=g.sheath?[[.235,1.10,.03],[.06,-.95,-.30],[1,.06,0]]:k.grip;return [to(p),dir(b),dir(f)];}
/** For a fall through empty air, belly down: the pose alone. */
export function skyFall(g,time){g.time=time;readClip(g.skeleton,'fall',(time/2)%1,g.pose);flail(g,g.pose,1.25);stand(g.skeleton,g.pose);return g.pose;}
