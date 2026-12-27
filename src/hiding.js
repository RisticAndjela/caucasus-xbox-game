// Hiding. The village carries its wardrobes out beside the trails and leaves them
// there, so that whoever comes walking has somewhere to be. Filip can stand in
// one, look out through the gap and hold his breath while something searches.
// It is never safe for certain: whatever saw him go in will take him out again.
import {ROUTES} from './world.js';
const SPOTS=[[-975,300],[545,745],[911,-560],[-602,-715],[290,630],[-61,604],[-171,779],[-124,864],[69,821],[261,793],[454,766],[659,707],[884,612],[136,591],[403,691],[-64,457],[-181,324],[-298,191],[-458,135],[-675,182],[-892,229],[-467,-236],[-531,-442],[-572,-630],[-558,-810],[-383,-904],[-250,-990],[-79,-1096],[-271,57],[-104,-56],[63,-169],[244,-271],[457,-371],[658,-463],[143,-318],[97,-502],[85,-690],[37,-878],[23,-1066],[569,657],[617,470],[667,277],[721,85],[778,-105],[834,-289],[887,-467]];
export const HALF_WIDTH=.62;
// Each one stands with its doors toward the nearest trail, in quarter turns.
function facing(x,z){let best=Infinity,to=0;for(const line of ROUTES)for(let i=1;i<line.length;i++){const [ax,az]=line[i-1],[bx,bz]=line[i],dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz))),px=ax+dx*t-x,pz=az+dz*t-z,d=Math.hypot(px,pz);if(d<best){best=d;to=Math.abs(px)>Math.abs(pz)?(px>0?1:3):(pz>0?0:2);}}return to;}
const OUT=[[0,1],[1,0],[0,-1],[-1,0]];
/** x,z is where Filip stands in front of it; the wardrobe itself is at inX,inZ. */
export const HIDEOUTS=SPOTS.map(([inX,inZ],i)=>{const side=facing(inX,inZ),[ox,oz]=OUT[side];return {id:'wardrobe_'+i,kind:'hideout',inX,inZ,side,turn:side*Math.PI/2,x:inX+ox*1.6,z:inZ+oz*1.6,title:'HIDE IN THE WARDROBE',visual:'wardrobe'};});
export const HIDEOUT_SOLIDS=HIDEOUTS.map(h=>({x:h.inX,z:h.inZ,halfX:HALF_WIDTH,halfZ:HALF_WIDTH,height:2.25}));
export const lookOut=h=>Math.atan2(OUT[h.side][0],-OUT[h.side][1]);
export const BREATH_SECONDS=9,NEAR=13;
export const INSIDE_LINES=['There are coats in here. One of them is warm.','There are fingernail marks on the inside of the door. They have been painted over, neatly.','Somebody has cut a gap in the boards, at the height of a child’s eyes, and then another at yours.','It smells of soap. A name has been sewn into the coat beside your face. It is yours.'];
export const LONG_LINE='The coats behind you move over a little, to make room.';
// Sometimes somebody is already in there. He means well, and he knows how it is done.
export const GUEST={enter:'“Quiet,” somebody whispers, right beside you. “They will hear us.”',listen:'A hand closes over your mouth. It is careful not to hurt you.',over:'“I ran, the first time,” he whispers. “You must not run from them. They only want to tell you something.”',calm:'“Is it still autumn?” he whispers. “I have been meaning to go home.”',out:'You hold the door open for him. There are only coats in there. One of them is yours.'};
/** The first time something hunts him into a wardrobe he has been in before, and now and then after that. */
export function isShared(h,hunted,known){return known?h.entered>0&&h.entered%5===0:hunted&&h.entered>0;}
export function createHiding(){return {spot:null,guest:null,breath:1,holding:false,spent:false,age:0,entered:0,moved:false};}
const HUNTING=new Set(['chase','windup','lunge','leap_prepare','leap_air','recovery','watch']);
export function enterHideout(h,game,spot,sees=()=>false,known=true){
 const hunted=game.monsters.some(m=>(HUNTING.has(m.state)||m.state==='search')&&Math.hypot(m.x-game.x,m.z-game.z)<70);h.guest=isShared(h,hunted,known)?{help:2,said:false}:null;
 Object.assign(h,{spot,breath:1,holding:false,spent:false,age:0,moved:false});
 for(const m of game.monsters){const d=Math.hypot(m.x-game.x,m.z-game.z);m.sawEnter=HUNTING.has(m.state)&&d<22&&sees(m,d);m.suspicion=0;}
 const line=INSIDE_LINES[h.entered++%INSIDE_LINES.length];return h.guest?GUEST.enter:line;
}
export function leaveHideout(h,game){h.spot=null;h.guest=null;h.holding=false;for(const m of game.monsters){m.sawEnter=false;m.suspicion=0;}}
/** hold: the player is holding the sneak button. Returns 'gasp' when the air runs out. */
export function advanceBreath(h,dt,hold){
 if(!h.spot)return null;h.age+=dt;
 if(h.spent&&h.breath>.45)h.spent=false;
 h.holding=hold&&!h.spent&&h.breath>0;
 h.breath=Math.max(0,Math.min(1,h.breath+(h.holding?-dt/BREATH_SECONDS:dt/7)));
 if(h.holding&&h.breath<=0){h.holding=false;h.spent=true;return 'gasp';}
 if(h.guest&&!h.guest.said&&h.age>9){h.guest.said=true;return 'guest';}
 if(h.age>38&&!h.moved){h.moved=true;return 'coats';}
 return null;
}
export function breathDots(h){const n=Math.ceil(h.breath*5);return '●'.repeat(n)+'○'.repeat(5-n);}
// --- The search -------------------------------------------------------------
// It comes near, stops, listens, and comes nearer. Distances from the wardrobe.
const ROUND=[9,5.5,3.4,2.6,4.5,8];
export const LISTEN_SECONDS=2.6;
export function beginSearch(m,player){m.state='search';m.suspicion=m.suspicion||0;m.search={step:0,wait:0,leg:0,angle:Math.atan2(m.x-player.x,m.z-player.z)};}
export function searchPoint(m,player){const s=m.search,a=s.angle+s.step*.75,r=ROUND[Math.min(s.step,ROUND.length-1)];return {x:player.x+Math.sin(a)*r,z:player.z+Math.cos(a)*r};}
/** Advances one searching creature; go moves it. Returns events for the game. */
export function advanceSearch(m,player,dt,go){
 const events=[],s=m.search,h=player.hiding,d=Math.hypot(m.x-player.x,m.z-player.z);
 if(!h?.spot){m.state='investigate';m.timer=5;m.targetX=player.x;m.targetZ=player.z;m.search=null;return events;}
 // While it walks, its own steps cover him. When it stops, it listens for breath.
 const heard=h.guest?.help>0||h.holding||s.wait<=0||d>7.5?0:(d<4.2?.55:.30)*(player.lightMode?1.6:1);
 m.suspicion=Math.max(0,Math.min(1,(m.suspicion||0)+(heard?heard:-.05)*dt));
 if(m.suspicion>=1){m.sawEnter=true;m.state='chase';m.search=null;m.lastX=player.x;m.lastZ=player.z;events.push({type:'found'});return events;}
 if(s.wait>0){s.wait-=dt;if(s.wait<=0){if(h.guest?.help>0)h.guest.help--;s.step++;s.leg=0;if(s.step>=ROUND.length){m.state='retreat';m.timer=18;m.search=null;m.searchCooldown=70;const n=d||1;m.targetX=m.x+(m.x-player.x)/n*90;m.targetZ=m.z+(m.z-player.z)/n*90;events.push({type:'search_over'});}}return events;}
 const to=searchPoint(m,player);s.leg+=dt;
 if(Math.hypot(to.x-m.x,to.z-m.z)<.7||s.leg>6){s.wait=LISTEN_SECONDS;m.heading=Math.atan2(player.x-m.x,-(player.z-m.z));events.push({type:'listen',distance:d});}
 else go(to.x,to.z,s.step<1?4.2:2.1);
 return events;
}
