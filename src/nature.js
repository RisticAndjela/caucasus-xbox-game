import {rng,Geometry,groundHeightAt,distanceToTrail,fogStrengthAt} from './world.js';
import {inGroveLayout} from './dread-world.js';
import {insideLandmark} from './landmarks.js';
import {nearBunker} from './bunkers.js';
// Forest and undergrowth geometry. Leafy meshes use x,y,z, normal, uv, tint (11 floats).
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const m=Math.hypot(...v)||1;return v.map(x=>x/m);};
const FIR=[[.004,.004,.496,.496],[.504,.004,.996,.496]],GRASS=[.004,.504,.496,.996],BRACKEN=[.504,.504,.996,.996];
class Leaves{
 constructor(){this.data=[];}
 point(p,n,u,v,c){this.data.push(...p,...n,u,v,c,c,c);}
 // A strip of cards along a bent spine; the texture's stem starts at the first point.
 spray(spine,side,width,cell,normal,shade){
  for(let i=0;i<spine.length-1;i++){const t=[i/(spine.length-1),(i+1)/(spine.length-1)],row=t.map((f,k)=>{const p=spine[i+k],v=cell[3]+(cell[1]-cell[3])*f,s=shade[0]+(shade[1]-shade[0])*f;return [[p.map((x,j)=>x-side[j]*width/2),cell[0],v,s],[p.map((x,j)=>x+side[j]*width/2),cell[2],v,s]];});
   for(const [a,b] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]){const [p,u,v,s]=row[a][b];this.point(p,normal,u,v,s);}}
 }
}
export function makeFirBranches(levels=31,perLevel=9,segments=2,seed=5){
 const g=new Leaves(),r=rng(seed);
 for(let l=0;l<levels;l++){const f=l/(levels-1),y=.13+f*.83,length=(.225*(1-f)**.8+.035)*(.86+r()*.28),count=Math.max(4,Math.round(perLevel*(1-f*.35)));
  for(let i=0;i<count;i++){if(f<.18&&r()<.45)continue;const a=(i+r()*.7)/count*Math.PI*2+l*1.9,out=[Math.cos(a),0,Math.sin(a)],len=length*(.75+r()*.45),lift=.50*f-.16,droop=(.62-.50*f)*(.7+r()*.6),spine=[];
   for(let k=0;k<=segments;k++){const t=k/segments;spine.push([out[0]*len*t,y+len*(lift*t-droop*t*t*.9+.06*t**4),out[2]*len*t]);}
   const roll=(r()-.5)*.7,side=unit([-out[2]*Math.cos(roll),Math.sin(roll),out[0]*Math.cos(roll)]),shade=.42+.45*f+r()*.12;
   g.spray(spine,side,len*1.45,FIR[r()<.5?0:1],unit([out[0]*.55,.75,out[2]*.55]),[shade*.42,shade]);
  }}
 g.spray([[0,.93,0],[0,1.0,0]],[1,0,0],.05,FIR[1],[0,1,0],[.8,1]);g.spray([[0,.93,0],[0,1.0,0]],[0,0,1],.05,FIR[1],[0,1,0],[.8,1]);
 return g;
}
function tube(g,a,b,ra,rb,color,sides){const d=unit(b.map((v,i)=>v-a[i])),s=unit(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),t=cross(d,s);
 const ring=(p,r,i)=>{const q=i*2*Math.PI/sides,c=Math.cos(q),e=Math.sin(q),n=s.map((v,j)=>v*c+t[j]*e);return {p:p.map((v,j)=>v+n[j]*r),n};};
 for(let i=0;i<sides;i++)for(const v of [ring(a,ra,i),ring(a,ra,i+1),ring(b,rb,i+1),ring(a,ra,i),ring(b,rb,i+1),ring(b,rb,i)])g.data.push(...v.p,...v.n,...color);}
export function makeFirTrunk(sides=9){const g=new Geometry(),r=rng(77),c=[.3,.27,.23];
 tube(g,[0,-.03,0],[0,.03,0],.030,.0195,c,sides);tube(g,[0,.03,0],[0,.45,0],.0195,.013,c,sides);tube(g,[0,.45,0],[0,.97,0],.013,.002,c,sides);
 // Dead snags on the bare lower trunk.
 if(sides>6)for(let i=0;i<13;i++){const y=.05+r()*.18,a=r()*6.283,l=.03+r()*.06;tube(g,[0,y,0],[Math.cos(a)*l,y-l*.25+r()*.012,Math.sin(a)*l],.0022,.0006,c,3);}
 return g;}
// A leafless, crooked tree, like those along the gorge in the trailer.
export function makeBareTree(seed=1,sides=6){const g=new Geometry(),r=rng(seed),color=[.27,.25,.23];
 const grow=(p,d,length,radius,depth)=>{const steps=depth>2?5:3;for(let i=0;i<steps;i++){const wild=depth>2?.32:.5;d=unit([d[0]+(r()-.5)*wild,d[1]+(r()-.42)*wild*.7,d[2]+(r()-.5)*wild]);const q=p.map((v,j)=>v+d[j]*length/steps),next=radius*(1-.55/steps);tube(g,p,q,radius,next,color,depth>2?sides:depth>1?4:3);p=q;radius=next;
   if(depth>0&&(depth<3||i>0)){const n=depth>2?2:r()<.8?1:2;for(let k=0;k<n;k++){const a=r()*6.283,spread=.75+r()*.6;grow(p,unit([d[0]+Math.cos(a)*spread,d[1]*.6+.15,d[2]+Math.sin(a)*spread]),length*(.42+r()*.22),radius*.55,depth-1);}}}};
 for(let i=0;i<5;i++){const a=i*1.257+r();tube(g,[0,.05,0],[Math.cos(a)*.085,-.02,Math.sin(a)*.085],.021,.006,color,4);}
 grow([0,-.02,0],[(r()-.5)*.25,1,(r()-.5)*.25],.72,.034,3);return g;}
export function makeTuft(cell,cards=3){const g=new Leaves();for(let i=0;i<cards;i++){const a=i*Math.PI/cards+.3,c=Math.cos(a),s=Math.sin(a);g.spray([[s*.05,-.04,-c*.05],[-s*.05,1,c*.05]],[c,0,s],1.15,cell,[0,1,0],[.62,1]);}return g;}
export const makeGrass=()=>makeTuft(GRASS),makeBracken=()=>makeTuft(BRACKEN,2);
export function makePebble(){const g=new Geometry(),r=rng(31),rows=4,n=7,pts=[];for(let j=0;j<=rows;j++){const b=j/rows*Math.PI;for(let i=0;i<n;i++){const a=i*2*Math.PI/n,k=.8+r()*.35;pts.push([Math.sin(b)*Math.cos(a)*k*.5,Math.cos(b)*.27*k,Math.sin(b)*Math.sin(a)*k*.5]);}}
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++)g.quad(pts[j*n+i],pts[j*n+(i+1)%n],pts[(j+1)*n+(i+1)%n],pts[(j+1)*n+i],[.36,.38,.37]);return g;}

const chance=(x,z,k=0)=>{const n=Math.sin(x*12.9898+z*78.233+k*37.719)*43758.5453;return n-Math.floor(n);};
// Trees are sicker near the black fog. Grove walls stay evergreen and dense.
export function treeKind(x,z){if(inGroveLayout(x,z))return 'fir';return chance(x,z)<.10+.5*fogStrengthAt(x,z)?(chance(x,z,1)<.5?'bareA':'bareB'):'fir';}
export function prepareTrees(trees){return trees.map(t=>{const a=chance(t.x,t.z,2)*6.283,kind=treeKind(t.x,t.z);return {...t,kind,place:[t.x,t.y,t.z,t.height*(kind==='fir'?1:.62),Math.cos(a),Math.sin(a),.8+chance(t.x,t.z,3)*.4,chance(t.x,t.z,4)*6.283]};});}
export function treesAround(trees,x,z,near=80,far=560){const out={fir:[],firFar:[],bareA:[],bareB:[]};for(const t of trees){const d=Math.hypot(t.x-x,t.z-z);if(d>far)continue;out[t.kind==='fir'&&d>near?'firFar':t.kind].push(...t.place);}return out;}
/** Grass, bracken and loose stones near the player; the same spot always looks the same. */
export function undergrowthAround(px,pz,radius=34,step=.86){
 const out={grass:[],bracken:[],pebble:[]},x0=Math.floor((px-radius)/step),z0=Math.floor((pz-radius)/step),count=Math.ceil(2*radius/step);
 for(let i=0;i<=count;i++)for(let j=0;j<=count;j++){const cx=x0+i,cz=z0+j,a=chance(cx,cz,5),x=(cx+a)*step,z=(cz+chance(cx,cz,6))*step;if(Math.hypot(x-px,z-pz)>radius)continue;
  const patch=.5+.5*Math.sin(x*.19+Math.sin(z*.13)*2)*Math.cos(z*.17+Math.sin(x*.11)*2),pick=chance(cx,cz,7),trail=distanceToTrail(x,z),onTrail=trail<4.5+2*patch,kind=onTrail?(pick<.16?'pebble':null):pick<.34+.60*patch?'grass':pick>.955-.05*patch?'bracken':pick>.86?'pebble':null;
  if(!kind||insideLandmark(x,z,.6)||nearBunker(x,z))continue;const y=groundHeightAt(x,z);if(kind!=='pebble'&&(y>135||Math.abs(groundHeightAt(x+1,z)-y)>.75))continue;
  const s=chance(cx,cz,8),size=kind==='pebble'?.10+.42*s**4:kind==='bracken'?.75+.55*s:.26+.60*s*s+.18*patch,q=a*6.283;out[kind].push(x,y-(kind==='pebble'?size*.05:0),z,size,Math.cos(q),Math.sin(q),.7+.5*chance(cx,cz,9),q*3);}
 return out;}
