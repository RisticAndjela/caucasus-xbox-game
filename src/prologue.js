// The night Filip falls out of the plane. Each thing the story asks for is one
// of the controls. Pure state: the game supplies input and draws the result.
// Local space: the nose points to -z, the floor is y=0, the open door is on +x.
export const CABIN={half:.72,front:-4.4,back:4.05,door:{x:1.25,z:2.9,half:.62},bulkhead:-4.5};
export const ALTITUDE=655,FALL_SECONDS=14.5;
const EYE=1.62,SETTLE=9;
const LESSONS={
 look:{key:'Mouse',pad:'Right stick',text:'Look around'},
 walk:{key:'W A S D',pad:'Left stick',text:'Walk to the cockpit'},
 light:{key:'R',pad:'RT',text:'Turn on the flashlight'},
 back:{key:'W A S D',pad:'Left stick',text:'Go to the open door'},
 hold:{key:'E',pad:'RB',text:'Hold on'},
};
export function createPrologue(){return {active:false,stage:'idle'};}
export function beginPrologue(p){return Object.assign(p,{active:true,stage:'cabin',step:'look',time:0,stepTime:0,turned:0,x:0,z:1.6,lights:1,engine:1,open:0,shake:.12,flash:0,flashAge:9,drop:0,fallen:0,speed:0,driftX:0,driftZ:0,plane:0,figure:null,hurry:0});}
export function endPrologue(p){p.active=false;p.stage='idle';p.figure=null;p.flash=0;}
/** How far Filip has fallen after t seconds: slow at first, then a steady rush. */
export function fallenAfter(t){return 56*(t-3*(1-Math.exp(-t/3)));}
/** Thickness of cloud around him, by height above the ground. */
export function cloudAt(height){const inside=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};return inside(170,260,height)*(1-inside(430,560,height));}
export function currentLesson(p){
 if(!p.active||p.stage!=='cabin')return null;
 if(p.step==='empty'||p.step==='dying')return null;
 if(p.step==='door')return nearDoor(p)?LESSONS.hold:p.stepTime>2.5?LESSONS.back:null;
 return p.stepTime>.6?LESSONS[p.step]:null;
}
export function nearDoor(p){return Math.hypot(p.x-CABIN.door.x,p.z-CABIN.door.z)<1.75;}
function lightning(p){p.flashAge=0;}
function next(p,step){p.step=step;p.stepTime=0;}
/** input: forward, side, yaw, turned (radians this step), light, use. Returns events. */
export function advancePrologue(p,input,dt){
 const events=[];if(!p.active)return events;
 p.time+=dt;p.stepTime+=dt;p.flashAge+=dt;
 p.flash=p.flashAge<.12?1:p.flashAge<.2?.15:p.flashAge<.32?.6:Math.max(0,.6*(1-(p.flashAge-.32)/.5));
 if(p.stage==='cabin'){
  walk(p,input,dt);p.turned+=Math.abs(input.turned||0);
  const waited=p.stepTime>40;
  if(p.step==='look'&&(p.turned>1.1||waited))next(p,'walk');
  else if(p.step==='walk'&&(p.z<-3.1||waited)){next(p,'empty');}
  // Nobody is flying. It is left to him to notice.
  else if(p.step==='empty'&&p.stepTime>2.6){next(p,'dying');events.push({type:'sound',name:'engine_dies'});p.shake=.5;}
  else if(p.step==='dying'){p.engine=Math.max(0,1-p.stepTime/1.8);p.lights=p.stepTime>1.7?0:Math.sin(p.stepTime*31)*Math.sin(p.stepTime*13)>-.1?1:.25;if(p.stepTime>2.4){next(p,'light');}}
  else if(p.step==='light'&&(input.light||waited)){next(p,'door');p.open=1;p.shake=.75;lightning(p);events.push({type:'torch'},{type:'sound',name:'door'},{type:'sound',name:'thunder'});}
  else if(p.step==='door'&&((nearDoor(p)&&(input.use||p.stepTime>14))||waited)){p.stage='slip';next(p,'slip');p.shake=1.3;p.fromX=p.x;p.fromZ=p.z;events.push({type:'sound',name:'grip'});}
  if(!['dying'].includes(p.step))p.shake+=((p.open?.7:p.engine?.12:.4)-p.shake)*Math.min(1,dt*.8);
 }else if(p.stage==='slip'){
  // He has the rail. Then the plane rolls and he does not.
  const t=Math.min(1,p.stepTime/1.9),hold=Math.min(1,t/.55),go=Math.max(0,(t-.62)/.38),eased=go*go;
  p.x=p.fromX+(CABIN.door.x-.45-p.fromX)*hold+eased*3.2;p.z=p.fromZ+(CABIN.door.z-p.fromZ)*hold+eased*1.2;p.drop=eased*.8;
  if(t>=1){p.stage='fall';next(p,'fall');lightning(p);events.push({type:'fall'},{type:'sound',name:'thunder'});}
 }else if(p.stage==='fall'){
  const t=p.stepTime,before=p.fallen;p.fallen=fallenAfter(t);p.speed=(p.fallen-before)/Math.max(dt,1e-6);p.plane+=dt*Math.min(48,6+t*14);
  const c=Math.cos(input.yaw||0),s=Math.sin(input.yaw||0);p.driftX+=(s*input.forward+c*input.side)*7*dt;p.driftZ+=(-c*input.forward+s*input.side)*7*dt;
  for(const at of [4.6,8.2,11])if(t-dt<at&&t>=at){lightning(p);events.push({type:'sound',name:'thunder'});}
  // Something falls beside him for a while. It is upright and quite still.
  if(!p.figure&&t>3.4&&t<8){const a=(input.yaw||0)+.42;p.figure={x:p.driftX+Math.sin(a)*19,z:p.driftZ-Math.cos(a)*19};}
  if(p.figure){const f=p.figure;f.fade=Math.min(1,(t-3.4)/1.2)*Math.max(0,Math.min(1,(9.1-t)/.9));const dx=f.x-p.driftX,dz=f.z-p.driftZ,d=Math.hypot(dx,dz)||1;if(d<15){f.x=p.driftX+dx/d*15;f.z=p.driftZ+dz/d*15;}if(t>9.1)p.figure=null;}
  if(t>=FALL_SECONDS||input.height<7){p.stage='dark';next(p,'dark');events.push({type:'land'});}
 }
 return events;
}
function walk(p,input,dt){
 const c=Math.cos(input.yaw||0),s=Math.sin(input.yaw||0),n=Math.max(1,Math.hypot(input.forward,input.side)),v=2.5*dt/n;
 const x=p.x+(s*input.forward+c*input.side)*v,z=p.z+(-c*input.forward+s*input.side)*v;
 p.z=Math.max(CABIN.front,Math.min(CABIN.back,z));
 // The way into the cockpit is narrower than the cabin.
 const narrow=p.z<CABIN.bulkhead+.35;if(narrow&&Math.abs(p.x)>.3&&Math.abs(x)>=Math.abs(p.x)-1e-6){p.z=Math.max(p.z,CABIN.bulkhead+.35);}
 const half=p.z<CABIN.bulkhead+.35?.3:CABIN.half;p.x=Math.max(-half,Math.min(half,x));
 p.moving=Math.hypot(input.forward,input.side)>.1;
}
/** Where the eye is, relative to the plane, with the shaking of the hull. */
export function cabinEye(p){const t=p.time,k=p.shake*.035;return {x:p.x+Math.sin(t*13.1)*k*.5,y:EYE-p.drop+(p.moving?Math.abs(Math.sin(t*5.5))*.025:0)+Math.sin(t*17.3)*k+Math.sin(t*2.1)*k,z:p.z+Math.sin(t*11.7)*k*.4};}
export function cabinRoll(p){const t=p.time;if(p.stage==='fall')return Math.sin(t*1.3)*.16*Math.min(1,p.stepTime)+Math.max(0,1-p.stepTime/1.6)*.75;const tilt=p.stage==='slip'?-.12+.87*Math.min(1,p.stepTime/1.9):p.open?-.12:p.engine?0:-.06;return tilt+Math.sin(t*1.1)*.035*p.shake+Math.sin(t*23)*.006*p.shake;}
/** The lines of air that show how fast he is going. */
export function airStreaks(eye,speed,count=90){const out=[],h=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v);},length=speed*.022,wrap=(v,c,span)=>c+((((v-c)/span+.5)%1+1)%1-.5)*span;
 for(let i=0;i<count;i++){const x=wrap(h(i)*30,eye[0],30),y=wrap(h(i+.3)*40,eye[1],40),z=wrap(h(i+.7)*30,eye[2],30);if(Math.hypot(x-eye[0],z-eye[2])>1.6)out.push(x,y,z,x,y+length,z);}return out;}
/** Torn cloud standing in the air; it rushes upwards because the eye falls. */
export function cloudCards(eye,strength,count=18){const cards=[],h=n=>{const v=Math.sin(n*91.7)*43758.5453;return v-Math.floor(v);},wrap=(v,c,span)=>c+((((v-c)/span+.5)%1+1)%1-.5)*span;if(strength<.02)return cards;
 for(let i=0;i<count;i++){const x=wrap(h(i)*110,eye[0],110),z=wrap(h(i+.4)*110,eye[2],110),height=16+h(i+.6)*26,y=wrap(h(i+.2)*120,eye[1],120)-height/2;cards.push({x,z,y,width:16+h(i+.8)*22,height,seed:h(i+.9),strength:strength*(.5+.5*h(i+.1)),d:Math.hypot(x-eye[0],y+height/2-eye[1],z-eye[2])});}
 return cards.sort((a,b)=>b.d-a.d);}
