// The way down from the northern ridge: where the sledge goes, and what stands or
// lies in it. Plain numbers only, because the ground, the forest and the grass ask
// here whether something is on the run (world.js, foliage.js, nature.js).
const TURNS=[[-175,-1046],[-190,-1000],[-170,-945],[-200,-895],[-172,-845],[-170,-812],[-130,-785],[-82,-786],[-42,-766],[-6,-742],[4,-700],[-16,-652],[4,-606],[42,-574],[56,-530],[60,-482]];
/** Half of the open strip between the trees, and how far on it has been worn by runners. */
export const RUN_HALF=11,WORN=5.5;
const GRID=16,STEP=1;
function curve(p,t){const i=Math.min(p.length-2,Math.floor(t)),f=t-i,a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)];
 return [0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f**3));}
/** One point every meter: x, z, and the way it goes (dx, dz). */
export const RUN=(()=>{const fine=[];for(let i=0;i<=(TURNS.length-1)*100;i++)fine.push(curve(TURNS,i/100));
 const out=[{x:fine[0][0],z:fine[0][1]}];let left=STEP;for(let i=1;i<fine.length;i++){let [ax,az]=fine[i-1];const [bx,bz]=fine[i];let d=Math.hypot(bx-ax,bz-az);while(d>=left){ax+=(bx-ax)*left/d;az+=(bz-az)*left/d;d-=left;left=STEP;out.push({x:ax,z:az});}left-=d;}
 out.forEach((p,i)=>{const a=out[Math.max(0,i-1)],b=out[Math.min(out.length-1,i+1)],m=Math.hypot(b.x-a.x,b.z-a.z)||1;p.dx=(b.x-a.x)/m;p.dz=(b.z-a.z)/m;});return out;})();
export const RUN_LENGTH=RUN.length-1;
/** A place on the run: s meters down it, off meters to the right. Before the start it goes straight on. */
export function runAt(s,off=0){const i=Math.max(0,Math.min(RUN_LENGTH,s)),a=RUN[Math.floor(i)],b=RUN[Math.min(RUN_LENGTH,Math.floor(i)+1)],f=i-Math.floor(i),over=s-i,dx=a.dx+(b.dx-a.dx)*f,dz=a.dz+(b.dz-a.dz)*f;
 return {x:a.x+(b.x-a.x)*f+dx*over-dz*off,z:a.z+(b.z-a.z)*f+dz*over+dx*off,dx,dz,heading:Math.atan2(dx,-dz)};}
const squares=new Map();RUN.forEach((p,i)=>{const k=Math.floor(p.x/GRID)+','+Math.floor(p.z/GRID);if(!squares.has(k))squares.set(k,[]);squares.get(k).push(i);});
const box=RUN.reduce((b,p)=>[Math.min(b[0],p.x),Math.max(b[1],p.x),Math.min(b[2],p.z),Math.max(b[3],p.z)],[1e9,-1e9,1e9,-1e9]);
/** How far a spot is from the middle of the run. Exact up to 16 meters, Infinity beyond. */
export function runDistance(x,z){
 if(x<box[0]-GRID||x>box[1]+GRID||z<box[2]-GRID||z>box[3]+GRID)return Infinity;
 const ci=Math.floor(x/GRID),cj=Math.floor(z/GRID);let best=Infinity;
 for(let i=ci-1;i<=ci+1;i++)for(let j=cj-1;j<=cj+1;j++)for(const n of squares.get(i+','+j)||[]){const p=RUN[n],d=(p.x-x)**2+(p.z-z)**2;if(d<best)best=d;}
 best=Math.sqrt(best);return best<=GRID?best:Infinity;}
/** Where on the run somebody is, looked for near where he was a moment ago. */
export function placeOnRun(x,z,from){let best=Infinity,s=0;const a=Math.max(0,Math.floor(from)-30),b=Math.min(RUN_LENGTH,Math.floor(from)+60);
 for(let i=a;i<=b;i++){const d=(RUN[i].x-x)**2+(RUN[i].z-z)**2;if(d<best){best=d;s=i;}}
 const p=RUN[s],along=(x-p.x)*p.dx+(z-p.z)*p.dz;return {s:Math.max(0,Math.min(RUN_LENGTH,s+Math.max(-1,Math.min(1,along)))),off:-(x-p.x)*p.dz+(z-p.z)*p.dx};}
/** How worn the ground is there: the sledge has been pulled over it more than once. */
export function wornByRunners(x,z){const d=runDistance(x,z);if(d>WORN)return 0;const t=1-d/WORN;return .85*t*t*(3-2*t);}
// Firs left standing in the open strip: [meters down, meters to the right, height].
const FIRS=[[88,4.5,17],[116,-4.5,21],[158,1.5,19],[180,-6.5,16],[184,6.5,22],[248,-3,20],[266,5,17],[312,.5,23],[332,-6,18],[334,6,20],[398,-4.5,19],[416,3.5,22],[438,-1.5,17],[492,4.5,20],[494,-6.5,18],[516,.5,21],[584,-4.5,18],[602,4.5,22],[620,-.5,19],[662,5.5,17],[664,-5.5,20]];
export const RUN_FIRS=FIRS.map(([s,off,height])=>({...at(s,off),s,off,height}));
// Fallen trunks to be jumped, and boards that somebody has laid over a stone.
export const LOGS=[[136,0],[288,0],[466,0],[642,0]].map(([s,off])=>({...at(s,off),s,half:6.5,radius:.24}));
export const RAMPS=[[212,0],[356,-1],[546,1]].map(([s,off])=>({...at(s,off),s,half:1.9,length:3.6,height:1.0}));
// Lengths of yellow railing with a strip of cloth, so that the way is found in the dark.
export const POLES=Array.from({length:29},(_,i)=>16+i*25).flatMap(s=>[-1,1].map(side=>({...at(s,side*7.6),side,s})));
function at(s,off){const p=runAt(s,off);return {x:p.x,z:p.z,dx:p.dx,dz:p.dz,heading:p.heading};}
/** Along and across something that lies on the run, from its middle. */
export function acrossOf(o,x,z){const rx=x-o.x,rz=z-o.z;return {along:rx*o.dx+rz*o.dz,side:-rx*o.dz+rz*o.dx};}
/** How far boards lift whoever goes over them. */
export function rampAt(x,z){for(const r of RAMPS){const {along,side}=acrossOf(r,x,z);if(Math.abs(side)<r.half&&along>-r.length&&along<=0)return r.height*(1+along/r.length);}return 0;}
