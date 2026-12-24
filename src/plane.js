import {Geometry} from './world.js';
import {CABIN} from './prologue.js';
// A small, worn cargo plane: the hull from inside with real window holes, so
// moonlight comes through them, and a plain outside that is only seen at night.
const SIDES=48,RADIUS=1.3,MIDDLE=1.05,STEP=.1,FRONT=-4.5,BACK=4.5,TURN=2*Math.PI/SIDES;
const BULBS=[-2.6,.4,3.2].map(z=>[0,2.24,z]);
// A window sits in the middle of three strips of the hull, on both sides, every metre and a half.
const PANE={angle:Math.PI/8,reach:1.5*TURN,half:.25,radius:.165,first:-4.25,every:1.5};
const angleOf=i=>PANE.angle+(i-1.5)*TURN,onHull=(a,r,z)=>[Math.cos(a)*r,MIDDLE+Math.sin(a)*r,z],point=(i,r)=>onHull(angleOf(i),r,0);
// Light of the ceiling bulbs, baked into the surfaces they reach.
function lit(at,color){let light=.34;for(const b of BULBS){const d=Math.hypot(at[0]-b[0],at[1]-b[1],at[2]-b[2]);light+=1.5/(1+1.3*d*d);}const corner=Math.min(1,.55+at[1]*.35);return color.map(v=>v*Math.min(2.1,light)*corner);}
function panel(g,a,b,c,d,color){g.quad(a,b,c,d,lit(a.map((v,i)=>(v+b[i]+c[i]+d[i])/4),color));}
function block(g,x,y,z,w,h,d,color){g.box(x,y,z,w,h,d,lit([x,y+h,z],color));}
const minus=(a,b)=>a.map((v,i)=>v-b[i]),times=(a,k)=>a.map(v=>v*k),plus=(a,b)=>a.map((v,i)=>v+b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const m=Math.hypot(...v)||1;return v.map(x=>x/m);};
/** Four corners with their own normals, so a round thing looks round. */
function soft(g,corners,normals,color){for(const k of [0,1,2,0,2,3])g.data.push(...corners[k],...normals[k],...lit(corners[k],color));}
/** A bent tube through the given points. */
function pipe(g,path,r,color,sides=8){const rings=path.map((p,i)=>{const d=unit(minus(path[Math.min(i+1,path.length-1)],path[Math.max(i-1,0)])),s=unit(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),t=cross(d,s);return Array.from({length:sides+1},(_,k)=>{const a=k*2*Math.PI/sides,n=plus(times(s,Math.cos(a)),times(t,Math.sin(a)));return {p:plus(p,times(n,r)),n};});});
 for(let i=0;i<rings.length-1;i++)for(let k=0;k<sides;k++){const q=[rings[i][k],rings[i][k+1],rings[i+1][k+1],rings[i+1][k]];soft(g,q.map(v=>v.p),q.map(v=>v.n),color);}}
/** Cloth or webbing: a surface bent by a rule, seen from both sides. */
function sheet(g,at,nu,nv,color){const e=.002,normal=(u,v)=>unit(cross(minus(at(u+e,v),at(u-e,v)),minus(at(u,v+e),at(u,v-e))));
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const uv=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>[a/nu,b/nv]),p=uv.map(q=>at(...q)),n=uv.map(q=>normal(...q));soft(g,p,n,color);const back=[3,2,1,0];soft(g,back.map(k=>plus(p[k],times(n[k],-.006))),back.map(k=>times(n[k],-1)),times(color,.8));}}
const inDoor=(y,z)=>y<1.95&&Math.abs(z-CABIN.door.z)<CABIN.door.half+.01;
const windows=[];for(let z=PANE.first;z<BACK-.3;z+=PANE.every)for(const side of [1,-1]){if(side>0&&Math.abs(z-CABIN.door.z)<CABIN.door.half+PANE.half)continue;windows.push({z,side});}
const middle=i=>(angleOf(i)+angleOf(i+1))/2;
function hole(i,z){const a=middle(i),x=Math.cos(a),y=MIDDLE+Math.sin(a)*RADIUS;
 if(x>0&&y>0&&inDoor(y,z))return 'door';
 return windows.some(w=>w.side*x>0&&Math.abs(z-w.z)<PANE.half&&Math.abs(Math.asin(Math.sin(a))-PANE.angle)<PANE.reach)?'window':'';}
function shell(g,r,inside,color,step=STEP){
 const skin=(a,b,z0,z1)=>{const c=[onHull(a,r,z0),onHull(b,r,z0),onHull(b,r,z1),onHull(a,r,z1)],n=[a,b,b,a].map(q=>[Math.cos(q)*(inside?-1:1),Math.sin(q)*(inside?-1:1),0]);if(inside)soft(g,c,n,color);else for(const k of [0,2,1,0,3,2])g.data.push(...c[k],...n[k],...color);};
 for(let k=0,n=Math.round((BACK-FRONT)/step);k<n;k++)for(let i=0;i<SIDES;i++){const z=FRONT+k*step;if(hole(i,z+step/2)||(inside&&point(i,r)[1]<0&&point(i+1,r)[1]<0))continue;skin(angleOf(i),angleOf(i+1),z,z+step);}
 // Round panes: from the round edge out to the square left open in the hull.
 for(const w of windows){const mid=w.side>0?PANE.angle:Math.PI-PANE.angle,around=32,edge=(k,size)=>{const t=k*2*Math.PI/around,c=Math.cos(t),s=Math.sin(t),far=size||1/Math.max(Math.abs(c)/PANE.half,Math.abs(s)/(PANE.reach*RADIUS));return [mid+s*far/RADIUS,w.z+c*far];};
  for(let k=0;k<around;k++){const q=[edge(k),edge(k+1),edge(k+1,PANE.radius),edge(k,PANE.radius)],out=(a,b,c)=>{const flat=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);return (flat>0)===inside?[a,b,c]:[a,c,b];};
   for(const t of [[q[0],q[1],q[2]],[q[0],q[2],q[3]]])for(const [a,z] of out(...t)){const p=onHull(a,r,z);g.data.push(...p,...[Math.cos(a),Math.sin(a),0].map(v=>inside?-v:v),...(inside?lit(p,color):color));}
   if(inside){const ring=(r0,s0,r1,s1,tone)=>{const c=[[k,r0,s0],[k+1,r0,s0],[k+1,r1,s1],[k,r1,s1]].map(([i,rr,ss])=>{const [a,z]=edge(i,ss);return onHull(a,rr,z);});g.quad(...c,lit(c[0],tone));g.quad(...[...c].reverse(),lit(c[0],tone));};
    ring(r+.07,PANE.radius,r-.022,PANE.radius,[.20,.21,.20]);ring(r-.022,PANE.radius,r-.022,PANE.radius+.035,[.30,.31,.29]);ring(r-.022,PANE.radius+.035,r,PANE.radius+.042,[.30,.31,.29]);}}
 }}
const PRIMER=[.50,.54,.485],DARK=[.17,.18,.165],STEEL=[.40,.41,.40];
/** Bare metal and paint: the hull, ribs, floor and pipes. */
export function makeCabinGeometry(){
 const g=new Geometry(),deck=[.38,.385,.37];
 shell(g,RADIUS,true,PRIMER);
 for(let z=FRONT;z<BACK-.01;z+=.25)for(let x=-.9;x<.89;x+=.15)panel(g,[x,0,z],[x,0,z+.25],[x+.15,0,z+.25],[x+.15,0,z],deck);
 // Ribs with a lip, every half metre, lightened by round holes the shader paints; long stringers between.
 const rib=(z,i)=>{const a=angleOf(i),b=angleOf(i+1),r0=RADIUS,r1=RADIUS-.075,w=.022,at=(q,r,dz)=>onHull(q,r,z+dz);
  soft(g,[at(a,r1,-w),at(b,r1,-w),at(b,r1,w),at(a,r1,w)],[a,b,b,a].map(q=>[-Math.cos(q),-Math.sin(q),0]),times(PRIMER,.95));
  for(const s of [-1,1]){const c=[at(a,r0,s*w*.5),at(b,r0,s*w*.5),at(b,r1,s*w),at(a,r1,s*w)];soft(g,s>0?c:[...c].reverse(),c.map(()=>[0,0,s]),times(PRIMER,.95));}};
 for(let z=FRONT+.5;z<BACK-.1;z+=.5)for(let i=0;i<SIDES;i++){const [,ay]=point(i,RADIUS),[,by]=point(i+1,RADIUS);if((ay<0&&by<0)||hole(i,z)==='door')continue;rib(z,i);}
 for(let i=1;i<SIDES;i+=3){const a=angleOf(i);if(onHull(a,RADIUS,0)[1]<.1)continue;for(let z=FRONT;z<BACK-.01;z+=.5){if(hole(i,z+.25)||hole(i-1,z+.25)||hole(i,z+.05)||hole(i,z+.45)||hole(i-1,z+.05)||hole(i-1,z+.45))continue;const d=.012/RADIUS,c=[onHull(a-d,RADIUS-.02,z),onHull(a+d,RADIUS-.02,z),onHull(a+d,RADIUS-.02,z+.5),onHull(a-d,RADIUS-.02,z+.5)],n=[-Math.cos(a),-Math.sin(a),0];soft(g,c,[n,n,n,n],PRIMER);
  for(const s of [-1,1]){const e=[onHull(a+s*d,RADIUS,z),onHull(a+s*d,RADIUS,z+.5),onHull(a+s*d,RADIUS-.02,z+.5),onHull(a+s*d,RADIUS-.02,z)],m=[-Math.sin(a)*s,Math.cos(a)*s,0];soft(g,s>0?e:[...e].reverse(),[m,m,m,m],times(PRIMER,.7));}}}
 // The wall behind, and the one with the way to the cockpit.
 const inside=(x,y)=>Math.hypot(x,y-MIDDLE)<RADIUS+.12;
 for(let x=-1.3;x<1.29;x+=.1)for(let y=0;y<2.4;y+=.1){if(!inside(x+.05,y+.05))continue;panel(g,[x,y,BACK],[x,y+.1,BACK],[x+.1,y+.1,BACK],[x+.1,y,BACK],times(PRIMER,.7));if(Math.abs(x+.05)>.42||y>1.85)panel(g,[x,y,FRONT],[x+.1,y,FRONT],[x+.1,y+.1,FRONT],[x,y+.1,FRONT],times(PRIMER,.8));}
 pipe(g,[[-.43,0,FRONT+.03],[-.43,1.80,FRONT+.03],[-.40,1.875,FRONT+.03],[.40,1.875,FRONT+.03],[.43,1.80,FRONT+.03],[.43,0,FRONT+.03]],.03,DARK);
 // Tubes that carry the benches, the rail beside the door, cables and pipes along the roof.
 for(const [side,from,to] of BENCHES){const x=side*.70;pipe(g,[[x,.43,from],[x,.43,to]],.019,STEEL);pipe(g,[[side*1.12,.45,from],[side*1.12,.45,to]],.016,STEEL);pipe(g,[[side*1.13,1.06,from],[side*1.13,1.06,to]],.016,STEEL);
  for(let z=from+.02;z<=to+.01;z+=(to-from-.04)/4)pipe(g,[[x,.43,z],[x-side*.02,.02,z]],.015,STEEL,6),pipe(g,[[x,.42,z],[side*1.14,.12,z]],.011,STEEL,6),block(g,x-side*.02,0,z,.07,.012,.07,DARK);}
 for(const s of [-1,1]){const z=CABIN.door.z+s*(CABIN.door.half+.07),bar=[.42,.36,.10];pipe(g,[[1.16,.30,z],[1.02,.36,z],[1.0,1.5,z],[1.02,1.74,z],[.98,1.86,z]],.018,bar);}
 for(const [x,y,r,c] of [[.34,2.20,.016,DARK],[.40,2.17,.010,[.30,.10,.07]],[-.36,2.19,.022,STEEL],[-.44,2.15,.009,DARK],[-.47,2.13,.009,[.30,.27,.12]]]){const path=[];for(let z=FRONT;z<=BACK+.01;z+=.25)path.push([x+Math.sin(z*2.1+x*9)*.004,y-.012*Math.abs(Math.sin(z*Math.PI)),z]);pipe(g,path,r,c,6);}
 pipe(g,[[.22,2.02,FRONT],[.22,2.02,2.1]],.006,STEEL,5);
 for(const [x,y,z] of BULBS){block(g,x,y+.008,z,.24,.03,.17,DARK);for(const k of [-1,0,1])pipe(g,[[x-.10,y,z+k*.05],[x-.10,y-.075,z+k*.05],[x+.10,y-.075,z+k*.05],[x+.10,y,z+k*.05]],.004,STEEL,5);}
 cockpit(g,PRIMER,DARK);return g;
}
const BENCHES=[[-1,-3.95,1.35],[1,-3.95,1.75]];
/** Canvas and webbing: benches that sag, belts nobody wears, the net over the cargo. */
export function makeClothGeometry(){
 const g=new Geometry(),canvas=[.47,.43,.31],web=[.50,.46,.34];
 for(const [side,from,to] of BENCHES){const seats=Math.round((to-from)/.52),w=(to-from)/seats;
  for(let k=0;k<seats;k++){const z=from+k*w,sag=.045+.03*Math.abs(Math.sin(k*2.3+side));
   sheet(g,(u,v)=>[side*(1.12-.43*(side>0?u:1-u)),.452+.015*(side>0?1-u:u)-sag*Math.sin(Math.PI*u)*(.45+.55*Math.sin(Math.PI*v))-.006*Math.sin(v*24+u*5),z+.012+(w-.024)*v],8,8,canvas);
   for(let j=0;j<4;j++){const at=z+w*(j+.5)/4;sheet(g,(u,v)=>[side*(1.135-.055*Math.sin(Math.PI*v)*(side>0?1:1)),.47+.58*v,at+(side>0?-1:1)*(u-.5)*.055],1,5,web);}
   if(k<seats)sheet(g,(u,v)=>[side*(1.135-.04*Math.sin(Math.PI*u)),.60+.055*v+.008*Math.sin(u*9+k),side>0?z+w*u:z+w*(1-u)],6,1,web);
   // A belt, hanging over the edge.
   if((k*7+(side>0?2:0))%3!==1)sheet(g,(u,v)=>{const t=v*1.25,x=1.08-.42*Math.min(1,t),y=t<1?.462-sag*Math.sin(Math.PI*Math.min(1,t))*.9+.008:.462-(t-1)*1.3;return [side*(x-(t>1?.022:0)),y,z+w*.3+(side>0?1:-1)*(.5-u)*.042+.03*Math.sin(t*4+k)];},1,12,times(web,.8));}}
 // Net over the cargo: ropes that follow what lies under them.
 const top=z=>z<2.72?.76:.99,knot=(x,z)=>{const y=top(z);return [x,x>-.50?y*Math.max(0,1-(x+.50)/.05):y+.015,z];};
 for(let k=0;k<=9;k++){const z=1.80+k*.20,path=[[-1.12,top(z)+.06,z],[-.95,top(z)+.03,z],[-.72,top(z)+.035,z+.02],[-.50,top(z)+.01,z],[-.455,top(z)*.72,z+.01],[-.44,top(z)*.36,z-.01],[-.45,.02,z]];pipe(g,path,.009,web,5);}
 for(const [x,k] of [[-1.0,1],[-.72,1],[-.485,1],[-.452,.72],[-.442,.36]]){const path=[];for(let z=1.80;z<=3.61;z+=.1)path.push([x,top(z)*k+(k===1?.03:0),z]);pipe(g,path,.009,web,5);}
 // Hand loops from the wire under the roof.
 for(const z of [-3.2,-2.0,-1.1,.1,1.3]){const h=.24+.03*Math.sin(z*3);sheet(g,(u,v)=>{const a=v*2*Math.PI;return [.22+.045*Math.sin(a)*(1-.3*Math.cos(a)),2.02-h/2+Math.cos(a)*h/2,z+(u-.5)*.028+.02*Math.sin(z*7)*(1-Math.cos(a))];},1,16,times(web,.8));}
 return g;
}
/** Scanned things that travel with him: model, place in the plane, turn, size. */
export const CARGO=[['crate',-.83,0,2.25,Math.PI/2,1.12],['crate',-.82,.385,2.27,Math.PI/2+.06,1.05],['barrel',-.80,0,3.14,.4,1.05],['bag',-.98,.44,.62,Math.PI/2+.1,.82],['ammo',.93,.02,-2.9,-Math.PI/2+.1,.9],['lantern',-.55,.0,-4.2,.3,1.1],['bucket',.95,.0,.9,.7,.9],['axe',-1.12,.55,1.62,Math.PI/2,1]];
function cockpit(g,metal,dark){
 const near=-4.5,far=-6.3,tip=-6.9,blue=metal.map(v=>v*.7);
 // Lower half is hull, upper half is glass between thin posts.
 for(let i=0;i<SIDES;i++){const [ax,ay]=point(i,RADIUS),[bx,by]=point(i+1,RADIUS),k=.74,m=y=>.85+(y-MIDDLE)*k;const y=MIDDLE+Math.sin(middle(i))*RADIUS,glass=y>1.05;
  if(!glass)panel(g,[ax,ay,near],[bx,by,near],[bx*k,m(by),far],[ax*k,m(ay),far],blue);
  else{g.quad([ax,ay,near],[bx,by,near],[bx*.97,MIDDLE+(by-MIDDLE)*.97,near-.55],[ax*.97,MIDDLE+(ay-MIDDLE)*.97,near-.55],blue.map(v=>v*.5));
   const p=(q,u)=>{const x0=q[0]*.97,y0=MIDDLE+(q[1]-MIDDLE)*.97,x1=q[0]*k,y1=m(q[1]);return [x0+(x1-x0)*u,y0+(y1-y0)*u,near-.55+(far-near+.55)*u];},a=[ax,ay],w=.32,mix=(q,r,t)=>[q[0]+(r[0]-q[0])*t,q[1]+(r[1]-q[1])*t],c=mix(a,[bx,by],w);if(i%6===0)g.quad(p(a,0),p(c,0),p(c,1),p(a,1),dark.map(v=>v*.6));}
  if(glass){const q=(px,py)=>[px*k,m(py),far],e=.94;g.quad(q(ax,ay),q(bx,by),[bx*k*e,m(by)-.05,far],[ax*k*e,m(ay)-.05,far],dark.map(v=>v*.6));}
  if(y<1.15)g.triangle([ax*k,m(ay),far],[bx*k,m(by),far],[0,.75,tip],blue.map(v=>v*.6));}
 for(let x=-.9;x<.89;x+=.6)g.quad([x,0,near],[x,0,far],[x+.6,0,far],[x+.6,0,near],[.10,.10,.095]);
 g.box(0,.72,-6.0,1.7,.42,.22,[.06,.065,.06]);
 // The flight list on its cord, between the seats.
 g.box(0,0,-5.62,.20,.70,.34,[.07,.075,.07]);g.box(0,.70,-5.60,.17,.012,.24,[.20,.14,.08]);g.box(.004,.712,-5.59,.148,.004,.205,[.80,.78,.70]);
 for(let k=0;k<6;k++)g.box(-.012,.717,-5.665+k*.028,.10,.001,.005,[.16,.16,.17]);for(let k=0;k<2;k++)g.box(.062,.717,-5.655+k*.006,.014,.001,.012,[.45,.08,.06]);
 g.box(-.10,.70,-5.70,.012,.012,.16,[.55,.50,.38]);g.box(-.095,.708,-5.70,.035,.025,.035,[.58,.53,.40]);
 for(const s of [-1,1]){
  // Two seats and nobody in either. The belts are fastened, and hold the shape of someone.
  // Worn leather over a tube frame, pressed in where somebody sat.
  const hide=[.34,.22,.14],puff=(u,v)=>Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,u))),.35)*Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,v))),.35);
  sheet(g,(u,v)=>[s*.46+(.5-u)*.48,.375+.075*puff(u,v)-.03*Math.sin(Math.PI*u)*Math.sin(Math.PI*v),-5.47+v*.44],12,12,hide);
  for(const f of [1,-1])sheet(g,(u,v)=>[s*.46+f*(u-.5)*.48*(1-.10*v*v),.42+v*.70,-5.045+.03*v-f*(.055*puff(u,v)-(f>0?.02*Math.sin(Math.PI*u)*Math.sin(Math.PI*v):0))],12,14,hide);
  for(const f of [1,-1])sheet(g,(u,v)=>[s*.46+f*(u-.5)*.27,1.14+v*.17,-5.02-f*.05*puff(u,v)],8,7,times(hide,.9));
  for(const k of [-1,1]){pipe(g,[[s*.46+k*.09,1.05,-5.02],[s*.46+k*.09,1.18,-5.02]],.008,STEEL,6);pipe(g,[[s*.46+k*.23,.02,-5.45],[s*.46+k*.235,.36,-5.46],[s*.46+k*.235,.38,-5.05],[s*.46+k*.22,1.08,-5.0]],.014,STEEL,6);}
  block(g,s*.46,0,-5.25,.34,.03,.42,DARK);
  const strap=[.40,.37,.27],band=(a,b,w,axis)=>{const o=axis==='x'?[w,0,0]:[0,0,w];g.quad(a,a.map((v,i)=>v+o[i]),b.map((v,i)=>v+o[i]),b,strap);g.quad(b,b.map((v,i)=>v+o[i]),a.map((v,i)=>v+o[i]),a,strap);};
  const lap=[[-.23,.44],[-.17,.60],[-.06,.67],[.06,.67],[.17,.60],[.23,.44]];for(let k=0;k<5;k++)band([s*.46+lap[k][0],lap[k][1],-5.36],[s*.46+lap[k+1][0],lap[k+1][1],-5.36],.05,'z');
  for(const k of [-1,1]){const x=s*.46+k*.12-.02,run=[[1.12,-5.09],[1.06,-5.24],[.86,-5.32],[.67,-5.34]];for(let j=0;j<3;j++)band([x-k*j*.02,...run[j]],[x-k*(j+1)*.02,...run[j+1]],.04,'x');}
  g.box(s*.46,.65,-5.335,.075,.05,.06,[.62,.62,.58]);
 }
}
/** The two yokes, drawn apart because they keep moving. */
export function makeYokeGeometry(){const g=new Geometry(),c=[.12,.12,.11];g.box(0,-.42,.02,.05,.42,.05,c);g.box(0,0,0,.30,.045,.045,c);for(const s of [-1,1])g.box(s*.15,-.02,0,.045,.17,.045,c);return g;}
/** What is left of the door on the ground: rust, moss on the handle, a young birch through it. */
export function makeOldDoorGeometry(){
 const g=new Geometry(),h=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v);},paint=[.27,.30,.28],rust=[.21,.125,.08],moss=[.11,.14,.055];
 const W=1.5,H=1.95,nx=44,ny=56,bow=u=>.17*(1-(u*2-1)**2),at=(u,v,k=0)=>[(u-.5)*W,v*H,bow(u)+k],mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*Math.max(0,Math.min(1,t)));
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const u=i/nx,v=j/ny,du=1/nx,dv=1/ny;
  // The window, on the right, above the middle, with rounded corners.
  if(((u-.70)/.15)**4+((v-.72)/.12)**4<1)continue;
  const blot=Math.sin(u*7+Math.sin(v*4)*1.3)*Math.sin(v*6+u*3),run=Math.sin(u*37+Math.sin(v*3)*.6),ragged=Math.sin(u*9+1)*.09+Math.sin(u*23)*.045+Math.sin(u*51+v*9)*.02;
  let c=mix(paint,rust,.35+blot*.45+run*.22);c=mix(c,rust,1-Math.min(u,1-u,1-v)*12);c=mix(c,moss,(.33+ragged-v)*7);const q=c.map(x=>x*(.94+.12*h(i+j*31)));
  g.quad(at(u,v),at(u+du,v),at(u+du,v+dv),at(u,v+dv),q);g.quad(at(u,v+dv,-.05),at(u+du,v+dv,-.05),at(u+du,v,-.05),at(u,v,-.05),q.map(x=>x*.6));}
 for(const x of [-.77,.77])g.box(x,0,-.02,.04,H,.09,rust);g.box(0,H-.02,-.02,W,.04,.09,rust);
 const bar=[.30,.26,.09];g.box(-.40,.98,.20,.32,.045,.05,bar);for(const x of [-.53,-.27])g.box(x,.98,.13,.04,.045,.12,bar);
 for(let k=0;k<9;k++)g.box(-.54+k*.035,1.018,.20,.035,.012+h(k)*.025,.062,moss.map(x=>x*(1+h(k+3)*.5)));
 // The birch grew behind the door, found the window and came out through it.
 const limb=(a,b,w,c)=>{const n=Math.max(2,Math.ceil(Math.hypot(...a.map((v,i)=>v-b[i]))/.045));for(let k=0;k<n;k++){const p=a.map((v,i)=>v+(b[i]-v)*k/n);const s=i=>Math.max(w*(1-k/n*.5),Math.abs(b[i]-a[i])/n*1.15);g.box(p[0],p[1],p[2],s(0),Math.max(w,Math.abs(b[1]-a[1])/n*1.15),s(2),c(k));}},bark=k=>h(k*3)>.72?[.10,.095,.09]:[.52,.51,.47],twig=()=>[.12,.085,.07];
 const stem=[[.18,0,-.42],[.24,.7,-.36],[.30,1.38,-.02],[.34,1.7,.22],[.30,2.35,.30],[.36,2.95,.26]];for(let k=0;k<5;k++)limb(stem[k],stem[k+1],.055-k*.008,bark);
 for(let k=0;k<11;k++){const t=k/11,y=1.75+t*1.05,x=.33+Math.sin(k)*.02,a=k*2.4,r=.42*(1-t*.6),end=[x+Math.cos(a)*r,y+.28,.25+Math.sin(a)*r];limb([x,y,.25],end,.014,twig);
  for(let q=0;q<4;q++){const e=[end[0]+(h(k+q*7)-.5)*.22,end[1]-.02-h(k*3+q)*.16,end[2]+(h(k*5+q)-.5)*.22];g.box(e[0],e[1],e[2],.035,.045,.012,h(k+q)>.5?[.20,.19,.06]:[.13,.155,.055]);}}
 return g;
}
export function makeDoorGeometry(){const g=new Geometry(),{z,half}=CABIN.door,from=z-half-.02,to=z+half+.02,n=12;for(let i=0;i<SIDES;i++){if(hole(i,z)!=='door')continue;const a=angleOf(i),b=angleOf(i+1);for(let k=0;k<n;k++){const z0=from+(to-from)*k/n,z1=from+(to-from)*(k+1)/n;soft(g,[onHull(a,RADIUS,z0),onHull(b,RADIUS,z0),onHull(b,RADIUS,z1),onHull(a,RADIUS,z1)],[a,b,b,a].map(q=>[-Math.cos(q),-Math.sin(q),0]),PRIMER);}
  for(const [q,w] of [[from+.03,.03],[z-.22,.022],[z+.22,.022],[to-.03,.03]])soft(g,[onHull(a,RADIUS-.045,q-w),onHull(b,RADIUS-.045,q-w),onHull(b,RADIUS-.045,q+w),onHull(a,RADIUS-.045,q+w)],[a,b,b,a].map(t=>[-Math.cos(t),-Math.sin(t),0]),times(PRIMER,.9));}
 const bar=[.46,.40,.12];pipe(g,[[1.24,1.02,z+.22],[1.15,1.02,z+.22],[1.13,1.02,z+.24],[1.13,1.02,z+.46],[1.15,1.02,z+.48],[1.24,1.02,z+.48]],.014,bar);block(g,1.22,.99,z+.35,.05,.07,.10,DARK);return g;}
/** Bulbs and dials: drawn glowing while the plane has power. */
export function makeLightsGeometry(){const g=new Geometry();for(const [x,y,z] of BULBS)g.box(x,y-.05,z,.16,.06,.10,[1,.72,.42]);return g;}
export function makeDialsGeometry(){const g=new Geometry();for(let i=0;i<9;i++)g.box(-.68+i*.17,.90+(i%2)*.10,-5.885,.026,.026,.01,i%4===1?[.75,.22,.10]:[.32,.50,.30]);return g;}
export function makeHullGeometry(){
 const g=new Geometry(),paint=[.40,.43,.42],dark=[.22,.24,.24];shell(g,RADIUS+.07,false,paint);
 const ring=(z0,r0,y0,z1,r1,y1,color)=>{for(let i=0;i<SIDES;i++){const a=(i+.5)*2*Math.PI/SIDES,b=(i+1.5)*2*Math.PI/SIDES,p=(q,r,y,z)=>[Math.cos(q)*r,y+Math.sin(q)*r,z];g.quad(p(a,r1,y1,z1),p(b,r1,y1,z1),p(b,r0,y0,z0),p(a,r0,y0,z0),color);}};
 ring(4.5,1.37,1.05,10,.32,1.7,paint);
 for(const s of [-1,1]){
  g.quad([0,2.60,-1.9],[s*9.5,2.75,-1.3],[s*9.5,2.75,.1],[0,2.60,.9],paint);g.quad([0,2.43,-1.9],[s*9.5,2.62,-1.3],[s*9.5,2.62,.1],[0,2.43,.9],dark);g.quad([0,2.43,-1.9],[s*9.5,2.62,-1.3],[s*9.5,2.75,-1.3],[0,2.60,-1.9],paint);
  g.box(s*3.3,1.75,-1.9,.85,.85,2.6,dark);g.box(s*3.3,2.1,-3.28,.10,.10,.2,dark);for(const a of [0,1.05,2.1]){const w=1.2*Math.cos(a+s*.4),h=1.2*Math.sin(a+s*.4);g.quad([s*3.3-w,2.15-h,-3.35],[s*3.3-w+.12,2.15-h+.05,-3.35],[s*3.3+w,2.15+h,-3.35],[s*3.3+w-.12,2.15+h-.05,-3.35],dark);}
  g.quad([0,1.95,8.4],[s*3.4,2.05,9],[s*3.4,2.05,9.9],[0,1.95,9.9],paint);g.box(s*1.35,-.95,.2,.22,.75,.75,[.05,.05,.05]);g.box(s*1.2,-.3,.2,.12,.5,.12,dark);
 }
 g.quad([.04,1.9,7.6],[.04,4.4,9.1],[.04,4.4,10],[.04,1.9,9.9],paint);g.quad([-.04,1.9,9.9],[-.04,4.4,10],[-.04,4.4,9.1],[-.04,1.9,7.6],paint);
 return g;
}
export const NAV_LIGHTS=[{at:[-9.5,2.7,-1.2],color:[1,.12,.08,.9]},{at:[9.5,2.7,-1.2],color:[.15,1,.35,.9]},{at:[0,4.45,9.6],color:[1,1,1,.9]}];
