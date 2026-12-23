import {Geometry} from './world.js';
import {CABIN} from './prologue.js';
// A small, worn cargo plane: the hull from inside with real window holes, so
// moonlight comes through them, and a plain outside that is only seen at night.
const SIDES=16,RADIUS=1.3,MIDDLE=1.05,STEP=.5,FRONT=-4.5,BACK=4.5;
const BULBS=[-2.6,.4,3.2].map(z=>[0,2.24,z]);
const point=(i,r)=>{const a=(i+.5)*2*Math.PI/SIDES;return [Math.cos(a)*r,MIDDLE+Math.sin(a)*r];};
// Light of the ceiling bulbs, baked into the surfaces they reach.
function lit(at,color){let light=.16;for(const b of BULBS){const d=Math.hypot(at[0]-b[0],at[1]-b[1],at[2]-b[2]);light+=.95/(1+1.5*d*d);}const corner=Math.min(1,.55+at[1]*.35);return color.map(v=>v*Math.min(1.5,light)*corner);}
function panel(g,a,b,c,d,color){g.quad(a,b,c,d,lit(a.map((v,i)=>(v+b[i]+c[i]+d[i])/4),color));}
function block(g,x,y,z,w,h,d,color){g.box(x,y,z,w,h,d,lit([x,y+h,z],color));}
const inDoor=(y,z)=>y<1.95&&Math.abs(z-CABIN.door.z)<CABIN.door.half+.01;
const middleY=i=>(point(i,RADIUS)[1]+point(i+1,RADIUS)[1])/2;
function hole(i,z){const [x]=point(i,1),[x2]=point(i+1,1),y=middleY(i);
 if(x>0&&x2>0&&y>0&&inDoor(y,z))return 'door';
 return Math.abs(y-1.55)<.2&&Math.abs(((z-.25+9)%1.5)-0)<.01?'window':'';}
function shell(g,r,inside,color){
 for(let z=FRONT;z<BACK-.01;z+=STEP)for(let i=0;i<SIDES;i++){
  if(hole(i,z+STEP/2)||(inside&&point(i,r)[1]<0&&point(i+1,r)[1]<0))continue;
  const [ax,ay]=point(i,r),[bx,by]=point(i+1,r),shade=color.map(v=>v*(.9+.2*(((i*7+Math.round(z*2)*3)%5)/5)));
  if(inside)panel(g,[ax,ay,z],[bx,by,z],[bx,by,z+STEP],[ax,ay,z+STEP],shade);
  else g.quad([ax,ay,z+STEP],[bx,by,z+STEP],[bx,by,z],[ax,ay,z],shade);
 }}
export function makeCabinGeometry(){
 const g=new Geometry(),metal=[.44,.47,.44],dark=[.17,.18,.17],floor=[.27,.27,.25],canvas=[.36,.33,.25];
 shell(g,RADIUS,true,metal);
 for(let z=FRONT;z<BACK-.01;z+=STEP)for(let x=-.9;x<.89;x+=.6)panel(g,[x,0,z],[x,0,z+STEP],[x+.6,0,z+STEP],[x+.6,0,z],floor.map(v=>v*((Math.round(z*2)+Math.round(x*5))%2?1:.86)));
 // Ribs of the hull, open where the door is.
 for(let z=FRONT+.5;z<BACK;z+=1)for(let i=0;i<SIDES;i++){const [ax,ay]=point(i,RADIUS),[bx,by]=point(i+1,RADIUS),[cx,cy]=point(i,RADIUS-.09),[dx,dy]=point(i+1,RADIUS-.09);if((ay<0&&by<0)||hole(i,z)==='door')continue;panel(g,[cx,cy,z-.035],[dx,dy,z-.035],[dx,dy,z+.035],[cx,cy,z+.035],metal.map(v=>v*.8));for(const k of [-.035,.035])panel(g,[ax,ay,z+k],[bx,by,z+k],[dx,dy,z+k],[cx,cy,z+k],metal.map(v=>v*.6));}
 // The wall behind, and the one with the way to the cockpit.
 for(let x=-1.3;x<1.29;x+=.325)for(let y=0;y<2.3;y+=.46){const inside=(a,b)=>Math.hypot(a,b-MIDDLE)<1.55;if(inside(x+.16,y+.23))panel(g,[x,y,BACK],[x+.325,y,BACK],[x+.325,y+.46,BACK],[x,y+.46,BACK],dark.map(v=>v*1.3));}
 for(const s of [-1,1])for(let y=0;y<2.3;y+=.46)panel(g,[s*.42,y,FRONT],[s*1.3,y,FRONT],[s*1.3,y+.46,FRONT],[s*.42,y+.46,FRONT],metal.map(v=>v*.85));
 panel(g,[-.42,1.86,FRONT],[.42,1.86,FRONT],[.42,2.4,FRONT],[-.42,2.4,FRONT],metal.map(v=>v*.85));
 for(const s of [-1,1])block(g,s*.44,0,FRONT+.02,.06,1.9,.1,dark);block(g,0,1.86,FRONT+.02,.94,.06,.1,dark);
 // Canvas benches, straps, cargo under a net, and the rail beside the door.
 for(const [side,from,to] of [[-1,-3.9,1.4],[1,-3.9,1.7]]){for(let z=from;z<to;z+=.66){block(g,side*.93,.42,z+.33,.42,.05,.60,canvas);block(g,side*1.13,.52,z+.33,.05,.46,.58,canvas.map(v=>v*.8));block(g,side*.76,0,z+.02,.04,.42,.04,dark);}}
 for(const [x,z,w,h,d,k] of [[-.86,2.25,.62,.62,.8,1],[-.82,3.2,.7,.9,.9,.75],[-.84,2.35,.46,.34,.5,1.2]])block(g,x,k===1.2?.62:0,z,w,h,d,[.30*k,.24*k,.16*k]);
 for(let k=0;k<4;k++)block(g,-.5,.18+k*.2,2.8,.025,.025,1.7,dark);
 block(g,1.0,0,CABIN.door.z-CABIN.door.half-.10,.05,2.0,.05,[.55,.50,.18]);block(g,1.0,0,CABIN.door.z+CABIN.door.half+.10,.05,2.0,.05,[.55,.50,.18]);
 for(const z of [-3,-1.5,0,1.5]){block(g,.45,1.98,z,.02,.26,.02,canvas);block(g,-.45,1.98,z+.4,.02,.26,.02,canvas);}
 block(g,.42,2.14,0,.03,.03,8.6,dark);block(g,-.42,2.14,0,.03,.03,8.6,dark);
 cockpit(g,metal,dark);return g;
}
function cockpit(g,metal,dark){
 const near=-4.5,far=-6.3,tip=-6.9,blue=metal.map(v=>v*.7);
 // Lower half is hull, upper half is glass between thin posts.
 for(let i=0;i<SIDES;i++){const [ax,ay]=point(i,RADIUS),[bx,by]=point(i+1,RADIUS),k=.74,m=y=>.85+(y-MIDDLE)*k;const y=middleY(i),glass=y>1.05;
  if(!glass)panel(g,[ax,ay,near],[bx,by,near],[bx*k,m(by),far],[ax*k,m(ay),far],blue);
  else{g.quad([ax,ay,near],[bx,by,near],[bx*.97,MIDDLE+(by-MIDDLE)*.97,near-.55],[ax*.97,MIDDLE+(ay-MIDDLE)*.97,near-.55],blue.map(v=>v*.5));
   const p=(q,u)=>{const x0=q[0]*.97,y0=MIDDLE+(q[1]-MIDDLE)*.97,x1=q[0]*k,y1=m(q[1]);return [x0+(x1-x0)*u,y0+(y1-y0)*u,near-.55+(far-near+.55)*u];},a=[ax,ay],w=.07,mix=(q,r,t)=>[q[0]+(r[0]-q[0])*t,q[1]+(r[1]-q[1])*t],c=mix(a,[bx,by],w);if(i%2===0)g.quad(p(a,0),p(c,0),p(c,1),p(a,1),dark.map(v=>v*.6));}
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
  g.box(s*.46,.34,-5.25,.46,.1,.44,[.17,.13,.09]);g.box(s*.46,.44,-5.05,.46,.68,.08,[.15,.115,.08]);g.box(s*.46,1.12,-5.05,.26,.18,.07,[.14,.11,.075]);g.box(s*.46,0,-5.25,.10,.34,.10,[.06,.06,.06]);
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
export function makeDoorGeometry(){const g=new Geometry(),{z,half}=CABIN.door;for(let i=0;i<SIDES;i++){const [ax,ay]=point(i,RADIUS),[bx,by]=point(i+1,RADIUS);if(hole(i,z)!=='door')continue;for(let q=z-half-.15;q<z+half+.14;q+=.25)panel(g,[ax,ay,q],[bx,by,q],[bx,by,q+.25],[ax,ay,q+.25],[.36,.39,.36]);}block(g,1.18,.95,z+.35,.06,.05,.28,[.55,.50,.18]);return g;}
/** Bulbs and dials: drawn glowing while the plane has power. */
export function makeLightsGeometry(){const g=new Geometry();for(const [x,y,z] of BULBS)g.box(x,y-.05,z,.16,.06,.10,[1,.72,.42]);return g;}
export function makeDialsGeometry(){const g=new Geometry();for(let i=0;i<9;i++)g.box(-.68+i*.17,.90+(i%2)*.10,-5.885,.026,.026,.01,i%4===1?[.75,.22,.10]:[.32,.50,.30]);return g;}
export function makeHullGeometry(){
 const g=new Geometry(),paint=[.40,.43,.42],dark=[.22,.24,.24];shell(g,RADIUS+.07,false,paint);
 const ring=(z0,r0,y0,z1,r1,y1,color)=>{for(let i=0;i<SIDES;i++){const a=(i+.5)*2*Math.PI/SIDES,b=(i+1.5)*2*Math.PI/SIDES,p=(q,r,y,z)=>[Math.cos(q)*r,y+Math.sin(q)*r,z];g.quad(p(a,r1,y1,z1),p(b,r1,y1,z1),p(b,r0,y0,z0),p(a,r0,y0,z0),color);}};
 ring(4.5,1.37,1.05,10,.32,1.7,paint);
 for(const s of [-1,1]){
  g.quad([0,2.45,-1.9],[s*9.5,2.75,-1.3],[s*9.5,2.75,.1],[0,2.45,.9],paint);g.quad([0,2.2,-1.9],[s*9.5,2.62,-1.3],[s*9.5,2.62,.1],[0,2.2,.9],dark);g.quad([0,2.2,-1.9],[s*9.5,2.62,-1.3],[s*9.5,2.75,-1.3],[0,2.45,-1.9],paint);
  g.box(s*3.3,1.75,-1.9,.85,.85,2.6,dark);g.box(s*3.3,2.1,-3.28,.10,.10,.2,dark);for(const a of [0,1.05,2.1]){const w=1.2*Math.cos(a+s*.4),h=1.2*Math.sin(a+s*.4);g.quad([s*3.3-w,2.15-h,-3.35],[s*3.3-w+.12,2.15-h+.05,-3.35],[s*3.3+w,2.15+h,-3.35],[s*3.3+w-.12,2.15+h-.05,-3.35],dark);}
  g.quad([0,1.95,8.4],[s*3.4,2.05,9],[s*3.4,2.05,9.9],[0,1.95,9.9],paint);g.box(s*1.35,-.95,.2,.22,.75,.75,[.05,.05,.05]);g.box(s*1.2,-.3,.2,.12,.5,.12,dark);
 }
 g.quad([.04,1.9,7.6],[.04,4.4,9.1],[.04,4.4,10],[.04,1.9,9.9],paint);g.quad([-.04,1.9,9.9],[-.04,4.4,10],[-.04,4.4,9.1],[-.04,1.9,7.6],paint);
 return g;
}
export const NAV_LIGHTS=[{at:[-9.5,2.7,-1.2],color:[1,.12,.08,.9]},{at:[9.5,2.7,-1.2],color:[.15,1,.35,.9]},{at:[0,4.45,9.6],color:[1,1,1,.9]}];
