import {groundHeightAt} from './world.js';
// Small things at the edge of attention. None of them attack, make a sound, or
// are ever mentioned by the game; each has gone by the time Filip gets close.
const fract=n=>n-Math.floor(n),noise=(a,b=0)=>fract(Math.sin(a*127.1+b*311.7)*43758.5453);
export const isDark=hour=>hour>=19.2||hour<5.2;
export function createUnease(){return {eyes:null,eyesIn:35,window:null,windowIn:20,birds:1,stillness:0};}

// Eyes that return the torchlight from between the trees.
export function eyesLit(eyes,game){const dx=eyes.x-game.x,dz=eyes.z-game.z,d=Math.hypot(dx,dz)||1;return game.survival.lightMode===1&&(dx*Math.sin(game.yaw)-dz*Math.cos(game.yaw))/d>.93;}
export function findEyes(game,trees,random=Math.random){
 const spots=trees.filter(t=>{const d=Math.hypot(t.x-game.x,t.z-game.z);return d>24&&d<46;});if(!spots.length)return null;
 const t=spots[Math.floor(random()*spots.length)],a=Math.atan2(game.x-t.x,game.z-t.z)+(random()<.5?1:-1),r=(t.height||18)*.2,x=t.x+Math.sin(a)*r,z=t.z+Math.cos(a)*r,tall=random()<.22;
 return {x,z,y:groundHeightAt(x,z)+(tall?2.35:.55+random()*.5),gap:tall?.13:.10,open:0,seen:0,age:0,blink:2+random()*4,patience:2.2+random()*3};
}
export function advanceUnease(u,game,dt,{trees,cabins,random=Math.random,calm=true}){
 const dark=isDark(game.weather.hour);
 if(u.eyes){const e=u.eyes,d=Math.hypot(e.x-game.x,e.z-game.z),lit=eyesLit(e,game);e.age+=dt;if(lit)e.seen+=dt;e.blink-=dt;if(e.blink<-.13)e.blink=1.6+random()*5;
  const leave=d<17||d>62||e.seen>e.patience||e.age>50||!dark||game.inBunker||!calm;e.open=Math.max(0,Math.min(1,e.open+(leave?-dt*7:dt*4)));if(leave&&e.open<=0){u.eyes=null;u.eyesIn=30+random()*70;}
 }else if(dark&&calm&&!game.inBunker&&game.survival.lightMode===1&&(u.eyesIn-=dt)<=0){u.eyes=findEyes(game,trees,random);if(!u.eyes)u.eyesIn=8;}
 // A lamp in a cabin nobody lives in. It goes out as Filip comes near.
 if(u.window){const w=u.window,d=Math.hypot(w.x-game.x,w.z-game.z);w.level=Math.max(0,Math.min(1,w.level+(w.leaving?-dt/.35:dt/2)));if(d<62||d>520||!dark)w.leaving=true;if(w.leaving&&w.level<=0){u.window=null;u.windowIn=200+random()*160;}}
 else if(dark&&(u.windowIn-=dt)<=0){const far=cabins.filter(c=>{const d=Math.hypot(c.x-game.x,c.z-game.z);return d>95&&d<420;});if(far.length)u.window={...far[Math.floor(random()*far.length)],level:0,leaving:false};else u.windowIn=10;}
 // Crows leave, and the trees stop moving, while something stands nearby.
 const near=!!game.watcher?.figure||game.monsters.some(m=>m.state!=='dead'&&Math.hypot(m.x-game.x,m.z-game.z)<75),ease=(a,b,s)=>a+(b-a)*(1-Math.exp(-dt/s));
 u.birds=ease(u.birds,near||dark||game.weather.rain>.3?0:1,near?5:14);u.stillness=ease(u.stillness,near?1:0,4);
 return u;
}
/** Wing triangles of a loose flock turning high over the valley. */
export function flockTriangles(game,time,presence,count=9){const out=[];if(presence<.03)return out;
 const cx=Math.round(game.x/260)*260+40,cz=Math.round(game.z/260)*260-50,base=groundHeightAt(cx,cz)+34+(1-presence)*120;
 for(let i=0;i<count;i++){const r=34+noise(i,1)*48+(1-presence)*160,speed=(.10+noise(i,2)*.05)*(i%4===3?-1:1),a=time*speed+i*2.4+noise(i,3),x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,y=base+noise(i,4)*16+Math.sin(time*.4+i)*2,dir=speed>0?1:-1,fx=-Math.sin(a)*dir,fz=Math.cos(a)*dir,sx=-fz,sz=fx,glide=Math.sin(time*.37+i*1.9)>.35,flap=glide?.12:Math.sin(time*9+i*1.3)*.55,span=.95;
  for(const side of [-1,1]){const ex=x+sx*side*span*.55,ez=z+sz*side*span*.55,ey=y+flap*.35,tx=x+sx*side*span-fx*.28,tz=z+sz*side*span-fz*.28,ty=y+flap*.8;
   out.push(x+fx*.30,y,z+fz*.30, x-fx*.25,y,z-fz*.25, ex,ey,ez, ex,ey,ez, x-fx*.25,y,z-fz*.25, tx,ty,tz);}
  out.push(x+fx*.55,y-.02,z+fz*.55, x+sx*.09,y,z+sz*.09, x-fx*.62,y,z-fz*.62, x+fx*.55,y-.02,z+fz*.55, x-fx*.62,y,z-fz*.62, x-sx*.09,y,z-sz*.09);}
 return out;}
/** Banks of low mist that drift with the wind and wrap around the player. */
export function mistCards(x,z,time,strength,count,span=130){const cards=[];if(strength<.02)return cards;for(let i=0;i<count;i++){const wrap=(v,c)=>c+((((v-c)/span+.5)%1+1)%1-.5)*span,cx=wrap(noise(i,1)*span+time*(.35+noise(i,5)*.4),x),cz=wrap(noise(i,2)*span-time*.22,z),height=2.6+noise(i,3)*4.6;cards.push({x:cx,z:cz,y:groundHeightAt(cx,cz)-.9,width:11+noise(i,4)*15,height,seed:noise(i,6),strength:strength*(.55+.45*noise(i,7)),d:Math.hypot(cx-x,cz-z)});}return cards.sort((a,b)=>b.d-a.d);}
