import {Geometry} from './world.js';
import {block} from './buildings.js';
import {ROOM,TABLE,PLACES,PEOPLE,DOOR} from './dinner.js';
// The room behind the last door of the village (src/dinner.js), and what stands on the table.
// Everything is laid from the middle of the floor: x east, y up, z south.
const Q=Math.PI/2,{halfX:X,halfZ:Z,high:H}=ROOM,T=TABLE.top;
const dice=seed=>()=>{seed=seed*16807%2147483647;return seed/2147483647;};
const shade=(c,k)=>c.map(v=>v*k);
const WALL=[.27,.205,.14],FLOOR=[.23,.165,.105],BEAM=[.15,.105,.068],TOP=[.30,.215,.14],IRON=[.15,.155,.155],STEEL=[.42,.43,.42],BREAD=[.52,.36,.19],GOLD=[.52,.38,.14];
/** A turned shape: plates, glasses, the dish. profile: radius and height, from the outside in. */
function turned(g,x,y,z,profile,color,{wide=1,deep=1,n=20}={}){
 const at=([r,h],i)=>{const a=i/n*Math.PI*2;return [x+Math.cos(a)*r*wide,y+h,z+Math.sin(a)*r*deep];};
 for(let k=0;k<profile.length-1;k++)for(let i=0;i<n;i++){const a=profile[k],b=profile[k+1],c=typeof color==='function'?color(k,i):color;
  if(b[0]<1e-4)g.triangle(at(a,i+1),at(a,i),at(b,0),c);else if(a[0]<1e-4)g.triangle(at(a,0),at(b,i+1),at(b,i),c);else g.quad(at(a,i+1),at(a,i),at(b,i),at(b,i+1),c);}}
/** A triangle or a four-sided face, turned so that it looks away from a point inside. */
function outward(g,inside,points,color){
 const [a,b,c]=points,u=b.map((v,i)=>v-a[i]),v=c.map((q,i)=>q-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],list=n.reduce((s,q,i)=>s+q*(a[i]-inside[i]),0)<0?[...points].reverse():points;
 if(list.length===3)g.triangle(...list,color);else g.quad(...list,color);}
/** The boards: floor, walls, ceiling, the table and the plain furniture. */
export function makeRoom(){
 const g=new Geometry(),r=dice(71),tone=(c,by=.18)=>shade(c,1-by+r()*by*2);
 for(let z=-Z,i=0;z<Z-.01;z+=.22,i++){let x=-X;while(x<X-.01){const w=Math.min(X-x,x===-X?.8+r()*1.6:1.9+r());g.box(x+w/2,-.04+r()*.004,z+.11,w-.008,.04,.212,tone(FLOOR));x+=w;}}
 for(let x=-X,i=0;x<X-.01;x+=.2,i++){const m=x+.1;g.box(m,0,-Z-.03,.193,H+.13,.05+r()*.012,tone(WALL));if(Math.abs(m)>.56)g.box(m,0,Z+.03,.193,H+.13,.05+r()*.012,tone(WALL));else g.box(m,2.08,Z+.03,.193,H-1.95,.05,tone(WALL));}
 for(let z=-Z;z<Z-.01;z+=.2)g.box(X+.03,0,z+.1,.05+r()*.012,H+.13,.193,tone(WALL));
 for(let z=-Z;z<Z-.01;z+=.24)g.box(0,H+.12,z+.12,2*X,.03,.236,tone(BEAM));
 for(const x of [-3.2,-1.6,0,1.6,3.2])g.box(x,H-.07,0,.15,.19,2*Z,tone(BEAM,.1));
 for(const s of [-1,1])g.box(0,0,s*(Z-.012),s>0?0:2*X,.10,.024,BEAM);for(const s of [-1,1])g.box(s*2.43,0,Z-.012,3.74,.10,.024,BEAM);g.box(X-.012,0,0,.024,.10,2*Z,BEAM);
 // Darker boards behind, so that no gap shows the night.
 g.box(0,0,-Z-.05,2*X,H+.13,.02,shade(BEAM,.6));g.box(X+.05,0,0,.02,H+.13,2*Z,shade(BEAM,.6));for(const s of [-1,1])g.box(s*(X+.56)/2,0,Z+.05,X-.56,H+.13,.02,shade(BEAM,.6));
 // The door frame.
 for(const s of [-1,1])g.box(s*.57,0,Z-.02,.12,2.12,.12,BEAM);g.box(0,2.06,Z-.02,1.26,.13,.12,BEAM);
 // The window has been nailed shut from the inside.
 g.box(2.05,1.0,-Z+.02,1.02,1.02,.05,[.012,.014,.018]);for(const s of [-1,1]){g.box(2.05+s*.53,.94,-Z+.03,.09,1.14,.08,BEAM);g.box(2.05,s>0?2.0:.92,-Z+.03,1.15,.09,.08,BEAM);}
 for(let i=0;i<3;i++){const y=1.10+i*.31,t=(i-1)*.05;g.quad([1.44,y-t,-Z+.095],[2.66,y+t,-Z+.095],[2.66,y+.17+t,-Z+.095],[1.44,y+.17-t,-Z+.095],tone([.34,.26,.17]));for(const s of [-1,1])g.box(2.05+s*.52,y+.07+s*t,-Z+.097,.018,.018,.008,IRON);}
 // The table: five boards, a rail and four legs.
 for(let i=0;i<5;i++){const d=TABLE.halfZ*2/5;g.box(TABLE.x,T-.042,TABLE.z-TABLE.halfZ+d*(i+.5),TABLE.halfX*2,.042,d-.004,tone(TOP,.1));}
 for(const s of [-1,1]){g.box(0,T-.13,TABLE.z+s*(TABLE.halfZ-.09),TABLE.halfX*2-.2,.088,.03,TOP);g.box(s*(TABLE.halfX-.09),T-.13,TABLE.z,.03,.088,TABLE.halfZ*2-.2,TOP);for(const q of [-1,1])g.box(s*(TABLE.halfX-.09),0,TABLE.z+q*(TABLE.halfZ-.09),.075,T-.042,.075,shade(TOP,.8));}
 // The rail with the coats, and the fifth hook up in the beam.
 g.box(-2.1,1.80,Z-.03,1.75,.11,.05,shade(BEAM,1.3));for(let i=0;i<4;i++){const x=-2.75+i*.44,y=i===3?1.28:1.80;if(i===3)g.box(x,1.25,Z-.03,.26,.10,.05,shade(BEAM,1.4));g.box(x,y+.02,Z-.09,.018,.02,.08,IRON);g.box(x,y+.02,Z-.13,.018,.055,.018,IRON);}
 // Nine short lines by the pillow.
 for(let i=0;i<9;i++)g.box(X-.004,.98+(i%2)*.008,-2.86+i*.05,.008,.10+(i*5%3)*.012,.009,[.50,.42,.31]);
 // The exercise book lies on a low box.
 g.box(2.75,0,2.86,.80,.03,.52,shade(BEAM,1.2));for(const s of [-1,1]){g.box(2.75+s*.38,.03,2.86,.03,.34,.50,shade(WALL,.9));g.box(2.75,.03,2.86+s*.24,.76,.34,.03,shade(WALL,.8));}g.box(2.75,.37,2.86,.84,.03,.56,shade(WALL,1.1));
 // The box the cards came in, two thick books on the boy's chair, the bread.
 for(const s of [-1,1]){g.box(-.62+s*.105,T,.14,.008,.045,.14,TOP);g.box(-.62,T,.14+s*.066,.21,.045,.008,TOP);}g.box(-.62,T,.14,.21,.006,.13,TOP);
 return g;}
/** The west wall is stone, for the stove. */
export function makeHearthWall(){const g=new Geometry(),r=dice(19);let y=0;while(y<H+.12){const h=Math.min(H+.2-y,.24+r()*.14);let z=-Z;while(z<Z){const d=Math.min(Z-z,.35+r()*.5);block(g,-X-.07-r()*.03,y,z+d/2,.24,h-.012,d-.014,{sky:.9,light:.75+r()*.4,shift:r()});z+=d;}y+=h;}
 block(g,-3.86,-.0,-.35,.95,.05,1.05,{sky:.9,light:.8,shift:.3});return g;}
/** The door hangs on its western side. Origin at the hinge. */
export function makeInnerDoor(){const g=new Geometry(),r=dice(5);for(let i=0;i<5;i++)g.box(.10+i*.204,.01,0,.199,2.04,.045,shade([.29,.205,.13],.85+r()*.3));for(const y of [.28,1.62])g.box(.51,y,-.034,.98,.13,.025,[.20,.14,.09]);
 g.box(.90,.96,-.034,.075,.20,.012,IRON);g.box(.90,1.09,-.075,.03,.03,.09,IRON);g.box(.85,1.09,-.115,.14,.024,.024,shade(IRON,1.6));g.box(.90,.995,-.041,.014,.035,.004,[.005,.005,.005]);return g;}
/** What is behind the door when it opens: nothing but night. */
export function makeNight(){const g=new Geometry();g.quad([-1.2,-.2,Z+.9],[1.2,-.2,Z+.9],[1.2,2.4,Z+.9],[-1.2,2.4,Z+.9],[.010,.016,.026]);g.quad([1.2,-.2,Z+.9],[-1.2,-.2,Z+.9],[-1.2,2.4,Z+.9],[1.2,2.4,Z+.9],[.010,.016,.026]);return g;}
const turnAt=(x,z,a)=>(dx,y,dz)=>[x+dx*Math.cos(a)+dz*Math.sin(a),y,z-dx*Math.sin(a)+dz*Math.cos(a)];
/** A bar lying on the table, seen from the chair at heading `a`: dx to that person's right. */
function bar(g,at,x0,z0,x1,z1,w0,w1,y,high,color){const m=Math.hypot(x1-x0,z1-z0),nx=-(z1-z0)/m,nz=(x1-x0)/m,P=(x,z,w,s,h)=>at(x+nx*w*s/2,y+h,z+nz*w*s/2);
 const A=P(x0,z0,w0,1,high),B=P(x1,z1,w1,1,high),C=P(x1,z1,w1,-1,high),D=P(x0,z0,w0,-1,high),a=P(x0,z0,w0,1,0),b=P(x1,z1,w1,1,0),c=P(x1,z1,w1,-1,0),d=P(x0,z0,w0,-1,0);
 const middle=A.map((v,i)=>(v+c[i])/2);for(const f of [[A,B,C,D],[D,C,c,d],[B,A,a,b],[A,D,d,a],[C,B,b,c]])outward(g,middle,f,color);}
/** Knives, forks, spoons and the long dish: drawn as metal. */
export function makeSilver(){
 const g=new Geometry(),dish=[[.455,.040],[.448,.047],[.36,.026],[.30,.012],[.0,.009]];
 turned(g,0,T,-.38,dish,k=>shade(STEEL,k<2?.95:.72),{deep:.47,n:36});turned(g,0,T,-.38,[[.0,.0],[.30,.002],[.455,.040]],shade(STEEL,.6),{deep:.47,n:36});
 for(const p of PLACES){if(!p.chair||p.id==='best')continue;const a=Math.atan2(p.x-p.chair[0],p.z-p.chair[1]),at=turnAt(p.x,p.z,a),y=T+.001;
  // Whoever sits there looks along +z of `at`; their right hand is on -x.
  const knife=(s,k=1)=>{const x=s*.195;bar(g,at,x,-.10*k,x,-.005,.017,.013,y,.009,[.10,.07,.05]);bar(g,at,x,-.005,x,.115*k,.017,.009,y,.004,STEEL);};
  const fork=s=>{const x=s*.195;bar(g,at,x,-.10,x,.055,.012,.008,y,.005,STEEL);bar(g,at,x,.055,x,.065,.010,.024,y,.005,STEEL);for(const q of [-1,0,1])bar(g,at,x+q*.0095,.063,x+q*.0095,.105,.0045,.003,y,.005,STEEL);};
  if(p.id==='spoon'){const x=-.195;bar(g,at,x,-.10,x,.045,.013,.009,y,.005,STEEL);const m=at(x,0,.072);turned(g,m[0],y,m[2],[[.030,.008],[.018,.003],[0,.002]],STEEL,{wide:.68,n:14});turned(g,m[0],y,m[2],[[0,0],[.03,.008]],shade(STEEL,.6),{wide:.68,n:14});}
  else{const s=p.id==='shelf'?-1:1;knife(s,p.id==='books'?.78:1);fork(-s);}}
 return g;}
/** China, paper things without writing, bread, the pencil, the belts' buckles. */
export function makeTableware(){
 const g=new Geometry(),best=PLACES.find(p=>p.id==='best'),spoon=PLACES.find(p=>p.id==='spoon'),china=[.62,.61,.57];
 const plate=(x,z,k,rim,body)=>{turned(g,x,T,z,[[.138*k,.020],[.134*k,.0235],[.128*k,.0225],[.098*k,.010],[.09*k,.007],[0,.006]],i=>i===1?rim:body,{n:32});turned(g,x,T,z,[[.0,0],[.08*k,.001],[.138*k,.020]],shade(body,.6),{n:32});};
 plate(best.x,best.z,1.1,GOLD,[.70,.69,.66]);for(const p of PLACES)if(p.chair&&p!==best)plate(p.x,p.z,p.id==='books'?.86:1,[.16,.20,.30],china);
 // A napkin folded into a bird.
 const n=[.72,.71,.67],b=(x,y,z)=>[best.x+x,T+.012+y,best.z+z],two=(p,q,r,c)=>outward(g,b(0,-.02,-.005),[p,q,r],c);
 two(b(-.045,0,.035),b(.045,0,.035),b(0,.055,.0),n);two(b(-.045,0,-.03),b(.045,0,-.03),b(0,.055,0),shade(n,.85));two(b(-.045,0,.035),b(-.045,0,-.03),b(0,.055,0),shade(n,.9));two(b(.045,0,.035),b(.045,0,-.03),b(0,.055,0),shade(n,.95));
 two(b(-.008,.045,-.012),b(.008,.045,-.012),b(0,.105,-.045),n);two(b(-.007,.10,-.040),b(.007,.10,-.040),b(0,.088,-.075),shade(n,.9));two(b(-.01,.04,.02),b(-.085,.085,.03),b(-.02,.02,.045),n);two(b(.01,.04,.02),b(.085,.085,.03),b(.02,.02,.045),n);two(b(-.03,.075,.065),b(.03,.075,.065),b(0,.03,.02),shade(n,.95));
 // The grandmother's bread, in cubes; a slice for everybody else.
 const r=dice(33);for(let i=0;i<9;i++)g.box(spoon.x+.215+(i%3)*.026+r()*.005,T+(i>7?.018:0),spoon.z+.045+Math.floor(i/3)*.026+r()*.005,.018,.018,.018,shade(BREAD,.8+r()*.4));
 for(const [x,z] of [[-.93,-.62],[1.10,-.62]]){g.box(x,T,z,.10,.016,.075,BREAD);g.box(x,T,z,.106,.013,.081,shade(BREAD,.5));}
 // A mat, and on it the teeth in their glass.
 g.box(-2.55,.462,-2.95,.30,.005,.22,[.60,.58,.50]);
 const at=[-2.55,.468,-2.95];for(const s of [0,1]){for(let i=0;i<9;i++){const a=(i/8-.5)*2.4;g.box(at[0]+Math.sin(a)*.020,at[1]+.018+s*.020,at[2]+Math.cos(a)*.020,.0062,.009,.005,[.74,.71,.60]);}turned(g,at[0],at[1]+.008+s*.034,at[2],[[.024,0],[.022,.008],[.012,.004]],[.46,.17,.16],{n:14});}
 // The belts out of the plane, over the blanket.
 for(const z of [-2.18,-1.52]){g.box(3.75,.622,z,.93,.012,.055,[.30,.29,.22]);for(const s of [-1,1])g.box(3.75+s*.46,.32,z,.012,.31,.055,[.30,.29,.22]);g.box(3.56,.630,z,.075,.012,.07,STEEL);}
 return g;}
/** The best sheets in the house: mattress, blanket turned down, pillow with a hollow in it. */
export function makeBedding(){const g=new Geometry(),nx=14,nz=26,soft=(x0,x1,z0,z1,low,top,round,color)=>{const at=(i,k)=>{const u=i/nx*2-1,v=k/nz*2-1,edge=Math.min(1,(1-Math.abs(u))*round)*Math.min(1,(1-Math.abs(v))*round),x=x0+(x1-x0)*i/nx,z=z0+(z1-z0)*k/nz;return [x,low+(top(x,z,u,v)-low)*Math.sqrt(edge),z];};for(let i=0;i<nx;i++)for(let k=0;k<nz;k++)g.quad(at(i,k+1),at(i+1,k+1),at(i+1,k),at(i,k),shade(color,.93+((i*7+k*5)%5)*.03));};
 g.box(3.75,.38,-2.15,.82,.10,1.84,[.42,.40,.35]);soft(3.33,4.17,-3.08,-1.22,.47,(x,z)=>.565+Math.sin(x*21+z*3)*.004,9,[.66,.64,.58]);
 soft(3.315,4.185,-2.42,-1.20,.40,(x,z)=>.612+Math.sin(z*17+x*5)*.007+Math.sin(x*23)*.005,10,[.20,.24,.28]);soft(3.315,4.185,-2.62,-2.36,.45,(x,z)=>.625+Math.sin(x*19)*.004,7,[.72,.70,.64]);
 soft(3.45,4.05,-3.02,-2.68,.50,(x,z,u,v)=>.70-.055*Math.exp(-(u*u+v*v)*3.2),4,[.74,.72,.66]);return g;}
/** The pencil on its string and the books, which move with their chairs. Origin where the chair stands. */
export function makeSeatThings(){const pencil=new Geometry(),books=new Geometry();
 pencil.box(.19,.52,-.19,.004,.24,.004,[.58,.54,.44]);pencil.box(.19,.40,-.19,.009,.12,.009,[.50,.33,.06]);pencil.box(.19,.385,-.19,.005,.015,.005,[.05,.05,.05]);
 books.box(0,.455,.01,.27,.055,.35,[.24,.06,.05]);books.box(.006,.463,.01,.265,.039,.342,[.58,.54,.42]);books.box(.01,.512,.0,.25,.05,.32,[.06,.12,.10]);books.box(.016,.519,.0,.245,.036,.312,[.58,.54,.42]);return {pencil,books};}
/** Four coats, the last one small and hung low, and one hook that is not for coats. */
export function makeCoats(){const g=new Geometry();
 const coat=(x,top,long,wide,color,seed)=>{const n=22,rows=9,ring=(k,i)=>{const t=k/rows,a=i/n*Math.PI*2,half=(t<.12?.05+t/.12*(wide*.42-.05):wide*(.42+.10*t)),deep=(t<.12?.05+t*.25:.08+.025*t),fold=1+.13*t*Math.sin(a*7+seed)+.07*t*Math.sin(a*11+seed*2);return [x+Math.cos(a)*half*fold,top-t*long-(t<.2?Math.abs(Math.cos(a))*.05*t/.2:.05*Math.abs(Math.cos(a))),Z-.12+Math.sin(a)*deep*fold];};
  for(let k=0;k<rows;k++)for(let i=0;i<n;i++)g.quad(ring(k+1,i),ring(k+1,i+1),ring(k,i+1),ring(k,i),shade(color,.72+.35*(.5+.5*Math.sin(i/n*Math.PI*14+seed))));
  for(const s of [-1,1]){const arm=(t,i)=>{const a=i/8*Math.PI*2,r=.062-.014*t;return [x+s*(wide*.40+.035*Math.sin(t*2.6)+.03)+Math.cos(a)*r,top-.09-t*long*.68,Z-.14-.03*t+Math.sin(a)*r];};for(let k=0;k<6;k++)for(let i=0;i<8;i++)g.quad(arm((k+1)/6,i),arm((k+1)/6,i+1),arm(k/6,i+1),arm(k/6,i),shade(color,.8+.25*(i%3===0?1:0)));}
  for(let i=0;i<4;i++)g.box(x+.012,top-.26-i*long*.16,Z-.245,.018,.018,.008,[.42,.36,.22]);};
 coat(-2.75,1.83,1.12,.40,[.22,.235,.18],1);coat(-2.31,1.83,1.02,.36,[.42,.15,.13],2.3);coat(-1.87,1.83,.98,.37,[.17,.165,.18],4.1);coat(-1.43,1.31,.62,.27,[.20,.28,.42],5.2);return g;}
export function makeBigHook(){const g=new Geometry(),pts=[];for(let i=0;i<=5;i++)pts.push([-.85,H-.07-i*.05,2.35]);for(let i=0;i<=12;i++){const a=i/12*Math.PI*1.18;pts.push([-.85+.075-.075*Math.cos(a),H-.34-.085*Math.sin(a),2.35]);}
 const n=8;for(let k=0;k<pts.length-1;k++){const a=pts[k],b=pts[k+1],ra=.014*(k>14?(18-k)/4:1),rb=.014*(k+1>14?(17.02-k)/4:1),d=[b[0]-a[0],b[1]-a[1]],m=Math.hypot(...d)||1,s=[-d[1]/m,d[0]/m],P=(p,r,i)=>{const q=i/n*Math.PI*2;return [p[0]+s[0]*Math.cos(q)*r,p[1]+s[1]*Math.cos(q)*r,p[2]+Math.sin(q)*r];};for(let i=0;i<n;i++)g.quad(P(a,Math.max(.001,ra),i),P(a,Math.max(.001,ra),i+1),P(b,Math.max(.001,rb),i+1),P(b,Math.max(.001,rb),i),STEEL);}
 g.box(-.85,H-.085,2.35,.10,.018,.10,STEEL);return g;}
/** The stove's pipe. */
export function makePipe(){const g=new Geometry(),n=12;for(let i=0;i<n;i++){const p=(k,y)=>{const a=k/n*Math.PI*2;return [-3.95+Math.cos(a)*.065,y,-.35+Math.sin(a)*.065];};g.quad(p(i+1,.80),p(i,.80),p(i,H+.12),p(i+1,H+.12),shade(IRON,.7));}return g;}
/** Glasses, drawn thinly over the rest. */
export function makeGlasses(){const g=new Geometry(),best=PLACES.find(p=>p.id==='best'),c=[.42,.47,.47],glass=(x,y,z,r,h)=>turned(g,x,y,z,[[r*.86,0],[r,h],[r*.93,h],[r*.80,.008],[0,.008]],c,{n:20});
 glass(best.x-.19,T,best.z-.10,.034,.115);glass(-2.55,.468,-2.95,.040,.105);turned(g,-2.55,.463,-2.95,[[.036,.078],[0,.078]],[.30,.36,.36],{n:20});return g;}
// --- What is written ------------------------------------------------------------
/** Where each piece of writing lies on the one picture, in pixels of 1024. */
export const SHEET=1024;
export const WRITING={ZAZA:[0,0,256,96],MZIA:[0,96,256,96],ETERI:[0,192,256,96],SANDRO:[0,288,256,96],FILIP:[0,384,256,96],tape:[0,484,128,28],book:[256,0,256,180],well:[256,184,256,160],lid:[256,348,256,150],list:[512,0,256,400],photo:[768,0,256,192],
 hook0:[768,200,128,40],hook1:[896,200,128,40],hook2:[768,240,128,40],hook3:[896,240,128,40]};
const picture=(out,a,b,c,d,rect,light=1)=>{const [x,y,w,h]=WRITING[rect],u0=(x+2)/SHEET,u1=(x+w-2)/SHEET,v0=(y+2)/SHEET,v1=(y+h-2)/SHEET,p=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let n=[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];const m=Math.hypot(...n)||1;n=n.map(v=>v/m);
 for(const [k,u,v] of [[a,u0,v1],[b,u1,v1],[c,u1,v0],[a,u0,v1],[c,u1,v0],[d,u0,v0]])out.push(...k,...n,u,v,light,light,light);};
/** The papers that stay where they are. Pictures: corners from below left, seen from the front. */
export function makePapers(){const o=[];
 picture(o,[2.56,.405,2.95],[2.94,.405,2.99],[2.96,.405,2.72],[2.58,.405,2.68],'book');
 picture(o,[-.24,1.45,-Z+.02],[.04,1.455,-Z+.02],[.04,1.665,-Z+.02],[-.24,1.66,-Z+.02],'photo');
 picture(o,[3.69,1.27,.44],[3.69,1.27,.66],[3.69,1.61,.66],[3.69,1.61,.44],'list');
 picture(o,[3.40,.590,-2.70],[3.40,.590,-2.92],[3.55,.672,-2.92],[3.55,.672,-2.70],'well');
 picture(o,[-2.592,.495,-2.905],[-2.508,.495,-2.905],[-2.508,.518,-2.905],[-2.592,.518,-2.905],'tape');
 for(let i=0;i<4;i++){const x=-2.75+i*.44,y=i===3?1.355:1.915;picture(o,[x+.13,y,Z-.004],[x-.13,y,Z-.004],[x-.13,y+.08,Z-.004],[x+.13,y+.08,Z-.004],'hook'+i,.9);}
 return {data:o};}
/** The open box of cards, before he takes them. */
export function makeCardBox(){const o=[];picture(o,[-.72,T+.047,.075],[-.52,T+.047,.075],[-.52,T+.17,.045],[-.72,T+.17,.045],'lid');
 PEOPLE.forEach((name,i)=>{const z=.185-i*.018,y=T+.012+i*.007;picture(o,[-.715+i*.004,y,z+.03],[-.535+i*.004,y,z+.03],[-.535+i*.004,y+.03,z-.04],[-.715+i*.004,y+.03,z-.04],name);});return {data:o};}
/** A folded card with a name on both sides. Origin on the table under its middle. */
export function makeNameCard(name){const o=[],w=.085,h=.050,d=.046;picture(o,[-w,0,d],[w,0,d],[w,h,0],[-w,h,0],name);picture(o,[w,0,-d],[-w,0,-d],[-w,h,0],[w,h,0],name);return {data:o};}
/** Writes and draws the one picture. hand: the font of a hand. */
export function paintWriting(canvas,hand='cursive'){
 canvas.width=canvas.height=SHEET;const c=canvas.getContext('2d');if(!c)return canvas;const r=dice(11),ink='#20242c',paper='#d9d2bd';
 const sheet=(id,color)=>{const [x,y,w,h]=WRITING[id];c.fillStyle=color;c.fillRect(x,y,w,h);for(let i=0;i<w*h/520;i++){c.fillStyle=`rgba(${r()<.5?'70,50,20':'255,250,235'},${.03+r()*.05})`;c.fillRect(x+r()*w,y+r()*h,1+r()*7,1+r()*5);}return [x,y,w,h];};
 const write=(text,x,y,size,{color=ink,align='left',max,tilt=0,face=hand}={})=>{c.save();c.translate(x,y);c.rotate(tilt);c.fillStyle=color;c.font=`${size}px ${face}`;c.textAlign=align;c.textBaseline='middle';c.fillText(text,0,0,max);c.restore();};
 const line=(x0,y0,x1,y1,w,color)=>{c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();};
 PEOPLE.forEach((name,k)=>{const [x,y,w,h]=sheet(name,paper);c.strokeStyle='#8d2c22';c.lineWidth=3;c.strokeRect(x+8,y+8,w-16,h-16);[...name].forEach((l,i)=>write(l,x+w/2+(i-(name.length-1)/2)*36,y+h/2+(r()-.5)*9,58,{align:'center',tilt:(r()-.5)*.2}));});
 {const [x,y,w,h]=sheet('tape','#cfc7a8');write('ETERI',x+w/2,y+h/2+1,24,{align:'center'});}
 {const [x,y,w,h]=sheet('book','#dedbcf');for(let i=1;i<11;i++)line(x,y+i*16+6,x+w,y+i*16+6,1,'#9fb0c6');line(x+w/2,y,x+w/2,y+h,3,'#8f897a');write('My family',x+14,y+14,18);['We are four.','Papa has the fire','at his back.','I cut up her bread.','Mama is always','getting up.'].forEach((t,i)=>write(t,x+10,y+36+i*20,15,{max:112}));['There is a man in','Grandmother’s bed.','He can whistle.','','On Sunday there','will be a big dinner.'].forEach((t,i)=>write(t,x+w/2+10,y+18+i*20,15,{max:112}));write('5+',x+w-34,y+h-22,30,{color:'#a02a22',tilt:-.2});}
 {const [x,y,w,h]=sheet('well','#d6cdb2');write('GET WELL SOON,',x+w/2,y+26,24,{align:'center'});write('FILIP',x+w/2,y+54,30,{align:'center'});c.strokeStyle='#3b5f94';c.lineWidth=3;for(const q of [30,20]){c.beginPath();c.arc(x+w/2,y+104,q,0,7);c.stroke();}line(x+w/2-46,y+82,x+w/2-46,y+128,3,'#3b5f94');line(x+w/2+46,y+82,x+w/2+46,y+128,3,'#3b5f94');['Zaza','Mzia','Eteri','Sandro'].forEach((t,i)=>write(t,x+(i%2?w-14:14),y+(i<2?84:138),17,{align:i%2?'right':'left'}));}
 {const [x,y,w,h]=sheet('lid','#a98a5c');['EVERYBODY HAS','TO HAVE A PLACE.','THEN WE CAN START.'].forEach((t,i)=>write(t,x+w/2,y+34+i*40,28,{align:'center',max:w-20,color:'#2a1c10'}));}
 {const [x,y,w,h]=sheet('list','#d8d3c2');const rows=['Sheep','Goat','The dog','L.   31 kg','G.   84 kg'];rows.forEach((t,i)=>{write(t,x+26,y+44+i*42,30);line(x+20,y+46+i*42,x+190,y+43+i*42,2.5,'#22262e');});write('SUNDAY',x+26,y+272,32,{color:'#55585e'});write('F.   71 kg',x+26,y+310,34,{color:'#55585e'});write('enough for four,',x+26,y+346,21,{color:'#55585e'});write('until March',x+26,y+368,21,{color:'#55585e'});}
 {const [x,y,w,h]=sheet('photo','#cfc9ba');c.fillStyle='#8b8779';c.fillRect(x+12,y+12,w-24,h-24);for(let i=0;i<9;i++)for(let k=0;k<17;k++){const g=60+r()*70;c.fillStyle=`rgb(${g+8},${g+3},${g-6})`;c.beginPath();c.arc(x+22+k*13.4+(i%2)*6,y+26+i*13,6.2,0,7);c.fill();}
  const man=(mx,foot,s)=>{c.fillStyle='#2a2925';c.fillRect(mx-13*s,foot-72*s,26*s,44*s);c.fillRect(mx-12*s,foot-30*s,10*s,30*s);c.fillRect(mx+2*s,foot-30*s,10*s,30*s);c.fillStyle='#b9b1a0';c.beginPath();c.arc(mx,foot-83*s,9*s,0,7);c.fill();c.fillStyle='#22211e';c.fillRect(mx-10*s,foot-94*s,20*s,7*s);line(mx+12*s,foot-68*s,mx+22*s,foot-38*s,7*s,'#2a2925');line(mx-12*s,foot-68*s,mx-17*s,foot-36*s,7*s,'#2a2925');line(mx+22*s,foot-66*s,mx+22*s,foot-4*s,3*s,'#6d5c3e');c.fillStyle='#d2d0c6';c.fillRect(mx+20*s,foot-70*s,15*s,11*s);};man(x+98,y+176,1.18);man(x+168,y+176,.80);}
 ['ZAZA','MZIA','ETERI','SANDRO'].forEach((name,i)=>{const [x,y,w,h]=sheet('hook'+i,'#a08055');write(name,x+w/2,y+h/2+1,30,{align:'center',color:'#140c07'});});
 return canvas;}
/** Scanned things that stand in the room: name, x, y, z, turn, size. */
export const STANDING=[['stove',-3.85,.05,-.35,Q,1],['bed',3.75,0,-2.15,0,1],['rack',4.02,0,.55,-Q,1],['chest',-2.7,0,-3.0,0,1],['barrel',-3.75,0,2.7,.5,.95],['axe',-3.33,0,2.95,2.2,1.2],['axe',-3.60,0,2.28,1.1,1],
 ['candle',-.58,T,-.38,0,1.25],['candle',.58,T,-.38,1.9,1.25],['lantern',2.44,.40,2.70,.8,1],['candle',-3.75,.845,2.70,.6,1.25],['basket',3.98,.10,.40,-Q,.9],['cans',3.98,.98,.72,-Q,.9],['bucket',-3.05,0,.62,.4,1]];
