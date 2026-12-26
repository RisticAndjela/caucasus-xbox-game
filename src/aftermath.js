import {Geometry,groundHeightAt,rng} from './world.js';
import {RAVE,FALLEN_SPEAKER} from './dread-world.js';
// What the last night left at the stage: who lies there, the blood, what was lost in the run.
// The people and their pools are made by tools/dead/. The film on the phone ends with the DJ
// lying where he lies here. Nothing explains the trails that lead away or up the wall.
/** Above the ground here, or on the boards of the stage. */
const DECK=groundHeightAt(RAVE.x,RAVE.z)+.05;
export const floorAt=(x,z)=>{const y=groundHeightAt(x,z);return Math.abs(x-RAVE.x)<29&&Math.abs(z-RAVE.z)<11?Math.max(y,DECK):y;};
/** Places are counted from the middle of the stage, z toward the crowd. turn: which way the head points. */
export const FALLEN=[
 {name:'dj',x:8,z:8,turn:.55},{name:'cover',x:-6.4,z:15.2,turn:2.9},{name:'trod',x:1.6,z:17.6,turn:-1.2},{name:'reach',x:-16.2,z:23.5,turn:-1.95},
 {name:'prone',x:12.6,z:20.8,turn:1.15},{name:'camera',x:4.6,z:27.5,turn:.4},{name:'curled',x:-19.6,z:3.4,turn:1.6},
 // Further out the same clothes lie the other way round, seen only as shapes.
 {name:'trod',x:-11.8,z:28.6,turn:2.2,mirror:true,tint:.7},{name:'cover',x:20.4,z:24.6,turn:-.6,mirror:true,tint:.55},{name:'prone',x:-4.2,z:21.6,turn:-2.2,mirror:true,tint:.6},{name:'reach',x:25.8,z:17.2,turn:1.7,mirror:true,tint:.6}];
// Cells of blood.webp, in pixels of 4096 by 2048: x, y, width, height.
export const CELLS={pool0:[0,0,1024,1024],pool1:[1024,0,1024,1024],pool2:[2048,0,1024,1024],splash:[3072,0,1024,1024],drag:[0,1024,2048,512],clawed:[0,1536,2048,512],
 hand0:[2048,1024,512,512],hand1:[2560,1024,512,512],hand2:[3072,1024,512,512],hand3:[3584,1024,512,512],sole0:[2048,1536,256,512],sole1:[2304,1536,256,512],sole2:[2560,1536,256,512],drops:[2816,1536,1024,512]};
/** A thin beam between two points; r is its half thickness, or two of them: up and across. */
export function beam(g,a,b,r,color){const [ru,rs]=Array.isArray(r)?r:[r,r],d=b.map((v,i)=>v-a[i]),L=Math.hypot(...d)||1,u=d.map(v=>v/L),up=Math.abs(u[1])>.9?[1,0,0]:[0,1,0];let s=[u[1]*up[2]-u[2]*up[1],u[2]*up[0]-u[0]*up[2],u[0]*up[1]-u[1]*up[0]];const m=Math.hypot(...s);s=s.map(v=>v/m*rs);const t=[s[1]*u[2]-s[2]*u[1],s[2]*u[0]-s[0]*u[2],s[0]*u[1]-s[1]*u[0]].map(v=>v/rs*ru),c=(p,i,k)=>p.map((v,n)=>v+s[n]*i+t[n]*k),ring=[[-1,-1],[1,-1],[1,1],[-1,1]];
 for(let i=0;i<4;i++){const [p,q]=[ring[i],ring[(i+1)%4]];g.quad(c(a,...p),c(a,...q),c(b,...q),c(b,...p),color);}g.quad(c(a,...ring[3]),c(a,...ring[2]),c(a,...ring[1]),c(a,...ring[0]),color);g.quad(...ring.map(q=>c(b,...q)),color);}
/** Everybody in one mesh, each lying along the ground under him. `parts` is assets/dead/fallen.bin unpacked. */
export function layFallen(parts,light=false){const out=[];
 const put=(data,x,z,turn,lift=0,tint=1,roll=0,flip=1)=>{const c=Math.cos(turn),s=Math.sin(turn),cr=Math.cos(roll),sr=Math.sin(roll);for(let v=0;v<data.length/11;v++){const i=(flip<0?v-v%3+(3-v%3)%3:v)*11,lx=flip*data[i]*cr-data[i+1]*sr,ly=flip*data[i]*sr+data[i+1]*cr,lz=data[i+2],nx0=flip*data[i+3]*cr-data[i+4]*sr,ny=flip*data[i+3]*sr+data[i+4]*cr,nz0=data[i+5],px=x+lx*c+lz*s,pz=z-lx*s+lz*c;out.push(px,floorAt(px,pz)+ly+lift,pz,nx0*c+nz0*s,ny,-nx0*s+nz0*c,data[i+6],data[i+7],tint,tint,tint);}};
 for(const f of FALLEN)put(parts[f.name+(light||f.mirror?'_lite':'')].data,RAVE.x+f.x,RAVE.z+f.z,f.turn,0,f.tint,0,f.mirror?-1:1);
 for(const s of SHOES)put(parts['shoe_'+s.kind].data,s.x,s.z,s.turn,s.roll?.05:0,s.tint,s.roll);
 return {data:new Float32Array(out)};}
const random=rng(612),between=(a,b)=>a+(b-a)*random(),pick=l=>l[Math.floor(random()*l.length)];
// Nobody stops for a shoe. They lie the way the crowd went, thinner further out.
export const SHOES=Array.from({length:26},()=>{const out=random()**.7,side=random()<.5?-1:1;return {kind:pick(['dj','camera','prone','prone','camera']),x:RAVE.x+side*(2+out*24)+between(-3,3),z:RAVE.z+13+out*15+between(-2,3),turn:random()*6.28,roll:random()<.4?1.5*(random()<.5?-1:1):0,tint:between(.35,.95)};}).filter(s=>Math.hypot(s.x-FALLEN_SPEAKER.x,s.z-FALLEN_SPEAKER.z)>2.6);
const NEAR=(x,z)=>FALLEN.some(f=>Math.hypot(RAVE.x+f.x-x,RAVE.z+f.z-z)<.5);
/** Every mark: which cell, where, how large, which way, how much is left of it. */
export function makeStains(){const list=[],put=(cell,x,z,w,h,turn,strength=1)=>list.push({cell,x:RAVE.x+x,z:RAVE.z+z,w,h,turn,strength}),wall=(cell,at,right,up,strength=1)=>list.push({cell,at,right,up,strength});
 const under={dj:['pool0',2.9,.1,-.3],cover:['pool1',2.5,.2,0],trod:['pool2',2.3,-.2,.2],reach:['pool1',1.9,.1,.2],prone:['pool0',2.4,-.1,.1],camera:['pool2',2.2,.3,-.1],curled:['pool1',2.1,.2,0]};
 for(const f of FALLEN){const [cell,size,dx,dz]=under[f.name];put(cell,f.x+dx,f.z+dz,size*1.15,size*1.15,f.turn+1,1);put('splash',f.x+Math.sin(f.turn*3)*.9,f.z+Math.cos(f.turn*3)*.9,2.3,2.3,f.turn*3-1.57,.95);}
 // Other pools, where nobody lies any more.
 for(const [cell,x,z,s,t] of [['pool0',-1.8,20.6,1.9,.4],['pool2',7.4,16.6,1.7,2.1],['pool1',-10.5,19,2.2,1.1],['pool0',17.8,25.6,1.5,2.7],['pool1',21.6,13.9,1.8,.2],['pool2',2.9,-8.4,2.0,1.3]]){put(cell,x,z,s,s,t,.95);put('drops',x+.8,z+.5,2.4,1.2,t*2,.9);}
 for(let i=0;i<34;i++)put(i%3?'drops':'splash',between(-22,20),between(12.4,27),between(1.8,3.2),between(1.2,2.4),random()*6.28,between(.5,.95));
 // Pulled across the ground: the DJ back from the wall, one who crawled, and two of whom only this is left.
 const pull=(cell,ax,az,bx,bz,w,k=1)=>{const L=Math.hypot(bx-ax,bz-az);put(cell,(ax+bx)/2,(az+bz)/2,L,w,Math.atan2(-(bz-az),bx-ax),k);};
 pull('drag',2.9,-8.6,5.4,-1.2,1.3);pull('drag',5.4,-1.2,7.8,7.0,1.35);pull('clawed',2.6,-8.8,3.6,-4.4,1.4);pull('drag',-10.5,19,-15.6,23,1.05);pull('clawed',7.6,16.8,12,20.6,1.1,.9);
 pull('drag',21.6,13.9,30.5,9.5,1.2);pull('clawed',30,9.8,39,3.6,1.3,.95);pull('drag',-1.8,20.6,-4.6,29,1.2);pull('clawed',-4.5,28.6,-8.4,37.6,1.3,.9);
 // Feet: they ran from the front of the stage to both sides, through what was already on the ground.
 for(let k=0;k<30;k++){const side=k%2?1:-1,kind='sole'+k%3,sx=between(-9,9),sz=between(13,20),ex=side*between(20,33),ez=between(16,40);let far=0;const L=Math.hypot(ex-sx,ez-sz),turn=Math.atan2(ex-sx,ez-sz),stride=between(.95,1.35);
  for(let i=0;far<Math.min(L,15);i++,far+=stride*.5){const s=i%2?1:-1,t=far/L,x=sx+(ex-sx)*t+Math.cos(turn)*s*.13+between(-.05,.05),z=sz+(ez-sz)*t-Math.sin(turn)*s*.13+between(-.05,.05);put(kind,x,z,.16,.32,turn+Math.PI+s*.12+between(-.12,.12),Math.max(.25,1-far/17)*between(.75,1));}}
 // The front edge of the stage: hands from below, side by side, where the crowd stood.
 for(let i=0;i<34;i++){const x=-24.5+i*1.47+between(-.35,.35);if(Math.abs(x)>27)continue;put('hand'+i%2,x,between(10.35,10.82),.27*(i%7===3?1.5:1),.27*(i%7===3?1.5:1),between(-.28,.28),between(.65,1));if(i%3===0)put('hand'+(i+1)%2,x+.24,between(10.2,10.75),.26,.26,between(-.3,.3),.8);}
 // On what stands upright: the wall, the decks, the stacks.
 const y=DECK-.05,X=RAVE.x,Z=RAVE.z,flat=(cell,x,h,z,s,lean=0,k=1)=>wall(cell,[X+x,y+h,Z+z],[Math.cos(lean)*s,Math.sin(lean)*s,0],[-Math.sin(lean)*s,Math.cos(lean)*s,0],k);
 wall('drag',[X+2.9,y+2.95,Z-9.70],[0,5.8,0],[1.25,0,0],1);wall('clawed',[X+3.1,y+7.2,Z-9.70],[.35,4.6,0],[1.35,0,0],.95);
 for(const [x,h,s] of [[1.9,1.5,.27],[2.2,1.95,.27],[4.0,2.4,.27],[1.7,3.2,.28],[3.9,4.4,.27],[2.2,5.6,.28],[3.8,6.7,.28],[2.4,8.5,.28]])flat('hand'+(x*10%4|0),x,h,-9.69,s,Math.sin(h*4)*.5,.95);
 for(const [x,h] of [[-3.6,.95],[-3.25,1.05],[-.6,.8],[1.3,1.08],[1.62,1.0],[3.7,.85]])flat(x<0?'hand2':'hand3',x,h,2.262,.27,Math.sin(x*7)*.3,1);flat('splash',3.0,.75,2.262,1.3,.6,1);
 for(const side of [-1,1])for(const [dx,h] of [[-1.7,1.2],[-1.35,1.45],[1.75,.9],[.05,1.55],[.3,2.25]])flat('hand'+(2+(dx>0)),side*23+dx,h,2.526,.27,Math.sin(dx*9+side)*.4,.95);
 {const f=FALLEN_SPEAKER,gy=groundHeightAt(f.x,f.z)-.12;for(const [dx,h] of [[-1.2,.9],[-.8,1.05],[.4,.8],[1.1,1.0]])wall('hand2',[f.x+dx,gy+h,f.z+.855],[.27,0,0],[0,.27,0],1);}
 return list;}
/** What stays where somebody was taken: a pool, what was thrown about, and a trail that stops. */
export function makeRemains(x,z){const turn=(x*.37+z*.11)%6.283,c=Math.cos(turn),s=Math.sin(turn),at=(cell,along,across,w,h,q,strength)=>({cell,x:x+c*along+s*across,z:z-s*along+c*across,w,h,turn:turn+q,strength});
 return [at('pool'+Math.abs(Math.round(x+z))%3,0,0,2.1,2.1,1,1),at('splash',-.9,.5,2.4,2.4,2.6,.95),at('drops',.4,-1.1,2.6,1.3,.8,.9),at('drag',2.6,.1,4.2,1.15,0,1),at('clawed',6.6,.2,4.6,1.25,.05,.95),at('hand0',1.2,1.0,.27,.27,1.4,.9),at('hand1',2.3,-.9,.27,.27,1.9,.8),at('drops',9.4,.4,2.2,1.1,.3,.6)];}
/** The marks as one mesh that lies on the ground, cut fine enough to follow it. Same layout as leaves; the color carries strength. */
export function stainMesh(list=makeStains()){const out=[];
 for(const m of list){const [cx,cy,cw,ch]=CELLS[m.cell],uv=(a,b)=>[(cx+2+a*(cw-4))/4096,(cy+2+b*(ch-4))/2048];
  if(m.at){const n=[m.right[1]*m.up[2]-m.right[2]*m.up[1],m.right[2]*m.up[0]-m.right[0]*m.up[2],m.right[0]*m.up[1]-m.right[1]*m.up[0]],l=Math.hypot(...n),face=n.map(v=>v/l*(n[2]<0?-1:1)),p=(a,b)=>[...m.at.map((v,i)=>v+m.right[i]*(a-.5)+m.up[i]*(.5-b)),...face,...uv(a,b),m.strength,0,0];for(const q of [[0,1],[1,1],[1,0],[0,1],[1,0],[0,0]])out.push(...p(...q));continue;}
  const c=Math.cos(m.turn),s=Math.sin(m.turn),nx=Math.max(1,Math.ceil(m.w/.45)),nz=Math.max(1,Math.ceil(m.h/.45)),p=(i,j)=>{const a=i/nx,b=j/nz,lx=(a-.5)*m.w,lz=(b-.5)*m.h,x=m.x+lx*c+lz*s,z=m.z-lx*s+lz*c,y=floorAt(x,z),e=.3,gx=floorAt(x-e,z)-floorAt(x+e,z),gz=floorAt(x,z-e)-floorAt(x,z+e),l=Math.hypot(gx,2*e,gz);return [x,y+.012,z,gx/l,2*e/l,gz/l,...uv(a,b),m.strength,0,0];};
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const A=p(i,j),B=p(i,j+1),C=p(i+1,j+1),D=p(i+1,j);out.push(...A,...B,...C,...A,...C,...D);}}
 return {data:new Float32Array(out)};}
const STEEL=[.16,.17,.17],CUP=[[.30,.29,.27],[.22,.035,.03],[.27,.27,.26]],GLASS=[.018,.035,.024],BLACK=[.010,.010,.012];
/** What they knocked over and dropped: the rail that held the crowd back, cups, bottles, records, dead phones. */
export function makeDebris(){const g=new Geometry(),r=rng(77),R=(a,b)=>a+(b-a)*r();
 // One length of rail: standing, leaning (how far it has gone over), or flat.
 const rail=(x,z,turn,over)=>{const c=Math.cos(turn),s=Math.sin(turn),ux=Math.cos(over),uy=Math.sin(over),at=(a,h,out=0)=>{const b=h*uy+out*ux,px=RAVE.x+x+a*c+b*s,pz=RAVE.z+z-a*s+b*c;return [px,floorAt(px,pz)+h*ux-out*uy+.03,pz];};
  beam(g,at(-1.2,.12),at(1.2,.12),.022,STEEL);beam(g,at(-1.2,1.08),at(1.2,1.08),.024,STEEL);for(const e of [-1.2,1.2]){beam(g,at(e,.02),at(e,1.08),.024,STEEL);beam(g,at(e*.8,.03,-.33),at(e*.8,.03,.33),.022,STEEL);}for(let i=1;i<16;i++){const bent=over>.2&&i>6&&i<11?.10*Math.sin((i-6)/5*3.14):0;beam(g,at(-1.2+i*.15,.12),at(-1.2+i*.15,.6,bent),.009,STEEL);beam(g,at(-1.2+i*.15,.6,bent),at(-1.2+i*.15,1.08),.009,STEEL);}};
 for(const [x,z,t,o] of RAILS)rail(x,z,t,o);
 for(let i=0;i<70;i++){const x=RAVE.x+R(-26,26),z=RAVE.z+R(8,33),y=floorAt(x,z),t=r()*6.28,h=.12,c=Math.cos(t),s=Math.sin(t),col=CUP[i%3];if(NEAR(x,z))continue;if(i%4===3){beam(g,[x-c*.12,y+.035,z-s*.12],[x+c*.06,y+.035,z+s*.06],.033,GLASS);beam(g,[x+c*.06,y+.035,z+s*.06],[x+c*.14,y+.035,z+s*.14],.013,GLASS);}else if(i%4===2)beam(g,[x-.045,y+.008,z],[x+.045,y+.008,z],[.006,.055],col);else{const n=8,ring=(q,d,w)=>[x+c*d-s*Math.cos(q)*w,y+.04+Math.sin(q)*w*(i%2?.55:1),z+s*d+c*Math.cos(q)*w];for(let k=0;k<n;k++){const a=k/n*6.283,b=(k+1)/n*6.283;g.quad(ring(a,0,.028),ring(b,0,.028),ring(b,h,.04),ring(a,h,.04),col);g.quad(ring(b,0,.027),ring(a,0,.027),ring(a,h,.039),ring(b,h,.039),col.map(v=>v*.5));}}}
 for(const [x,z] of [[-3.4,3.6],[-2.4,4.6],[1.7,3.9],[4.9,2.6],[-5.6,2.2],[6.6,4.2],[2.6,5.7],[-1.2,6.6]]){const px=RAVE.x+x,pz=RAVE.z+z,y=floorAt(px,pz)+.02,a=r()*6.28,p=(q,k)=>[px+Math.cos(q)*k,y+.02*Math.cos(q-a),pz+Math.sin(q)*k],broken=x*3%2>1;for(let i=0;i<20;i++){if(broken&&i>12&&i<17)continue;const q=i/20*6.283,w=(i+1)/20*6.283;g.quad(p(w,.05),p(q,.05),p(q,.152),p(w,.152),BLACK);g.triangle([px,y,pz],p(w,.05),p(q,.05),[.17,.13,.05]);}}
 for(let i=0;i<9;i++){const x=RAVE.x+R(-16,16),z=RAVE.z+R(13,28),y=floorAt(x,z),t=r()*3.1;beam(g,[x-Math.cos(t)*.075,y+.012,z-Math.sin(t)*.075],[x+Math.cos(t)*.075,y+.012,z+Math.sin(t)*.075],[.005,.037],BLACK);}
 // The front board of the stage, over the edge of which the hands came.
 for(let x=-29;x<29;x+=1){const p=a=>[RAVE.x+a,floorAt(RAVE.x+a,RAVE.z+10.99)+.02,RAVE.z+11.03];beam(g,p(x),p(x+1),[.09,.045],[.060,.046,.032]);}
 // The cables that fed it all, trodden into the ground.
 for(const [ax,az,bx,bz] of [[-21,2.6,-4.6,1.8],[21,2.6,4.6,2.2],[4,3,16,9],[-4,2.6,-17,11]]){let last=null;for(let i=0;i<=26;i++){const t=i/26,x=RAVE.x+ax+(bx-ax)*t+Math.sin(t*9+ax)*.5,z=RAVE.z+az+(bz-az)*t+Math.sin(t*7+bx)*.8,p=[x,floorAt(x,z)+.02,z];if(last)beam(g,last,p,.014,BLACK);last=p;}}
 return g;}
/** x, z, turn and how far over. The two that still stand are solid in src/landmarks.js. */
export const RAILS=[[-20.5,13.6,.05,0],[-17.9,13.9,-.16,.0],[-9.8,14.4,.35,1.45],[-7.2,16.7,-.6,1.52],[-1.6,14.6,.12,1.5],[3.2,14.9,-.22,1.48],[6.6,13.3,1.1,1.5],[10.8,15.6,-.5,1.2],[15.2,14.1,.25,1.5],[24.4,18.6,.9,1.5]];
