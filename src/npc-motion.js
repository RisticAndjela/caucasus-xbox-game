// Brief, bounded patrols keep interaction positions synchronized with visible characters.
export function advanceNpcMotion(n,dt,resolve){
 if(!n.motion){let hash=0;for(const c of n.id)hash=(hash*31+c.charCodeAt(0))>>>0;n.motion={homeX:n.x,homeZ:n.z,phase:hash%628/100,seq:0,wait:(hash%200)/100,targetX:n.x,targetZ:n.z,walking:false,heading:0};}
 const m=n.motion;m.phase+=dt;
 if(m.wait>0){m.wait=Math.max(0,m.wait-dt);m.walking=false;return;}
 let dx=m.targetX-n.x,dz=m.targetZ-n.z,dist=Math.hypot(dx,dz);
 if(dist<.25){m.seq++;const angle=m.phase*.31+m.seq*2.4,radius=n.role==='child'?2.3:4.0;m.targetX=m.homeX+Math.sin(angle)*radius;m.targetZ=m.homeZ+Math.cos(angle)*radius;m.wait=n.role==='cow'||n.role==='horse'?4+(m.seq%4)*3:9+(m.seq%4)*6;m.walking=false;return;}
 const speed=(n.role==='cow'?.55:n.role==='horse'?.8:n.role==='child'?.65:.8),step=Math.min(dist,speed*dt);dx=dx/dist*step;dz=dz/dist*step;
 const p=resolve?resolve(n.x,n.z,dx,dz):{x:n.x+dx,z:n.z+dz},mx=p.x-n.x,mz=p.z-n.z;
 n.x=p.x;n.z=p.z;m.walking=Math.hypot(mx,mz)>.0001;if(m.walking)m.heading=Math.atan2(mx,mz);else{m.targetX=n.x;m.targetZ=n.z;m.wait=1.5;}
}
const turnTo=(from,to)=>Math.atan2(Math.sin(to-from),Math.cos(to-from));
// People notice Filip: the head turns first, and only then, slowly, the rest.
export function attend(n,filip,dt,{range=16,close=6}={}){
 const m=n.motion;if(!m)return;const dx=filip.x-n.x,dz=filip.z-n.z,d=Math.hypot(dx,dz),off=turnTo(m.heading,Math.atan2(dx,dz)),sees=d<range&&!n.predatorId;
 if(d<close&&!m.walking)m.wait=Math.max(m.wait||0,1.5);
 if(sees&&!m.walking&&d<Math.max(close,range*.6)){if(Math.abs(off)>.75)m.turning=true;if(m.turning){m.heading+=Math.sign(off)*Math.min(Math.abs(off),dt*.9);if(Math.abs(off)<.06)m.turning=false;}}else m.turning=false;
 const want=sees?Math.max(-1.15,Math.min(1.15,off)):0;m.gaze=(m.gaze||0)+(want-(m.gaze||0))*Math.min(1,dt*(sees?2.4:.9));
}
