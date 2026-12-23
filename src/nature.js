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
// A leafless, crooked tree, like those along the gorge in the trailer. The far
// one is the same tree without its thinnest twigs.
export function makeBareTree(seed=1,sides=6,far=false){const g=new Geometry(),r=rng(seed),color=[.27,.25,.23];
 const grow=(p,d,length,radius,depth)=>{const steps=depth>2?5:3;for(let i=0;i<steps;i++){const wild=depth>2?.32:.5;d=unit([d[0]+(r()-.5)*wild,d[1]+(r()-.42)*wild*.7,d[2]+(r()-.5)*wild]);const q=p.map((v,j)=>v+d[j]*length/steps),next=radius*(1-.55/steps);if(!far)tube(g,p,q,radius,next,color,depth>2?sides:depth>1?4:3);else if(depth>0)tube(g,p,q,radius*1.15,next*1.15,color,3);p=q;radius=next;
   if(depth>0&&(depth<3||i>0)){const n=depth>2?2:r()<.8?1:2;for(let k=0;k<n;k++){const a=r()*6.283,spread=.75+r()*.6;grow(p,unit([d[0]+Math.cos(a)*spread,d[1]*.6+.15,d[2]+Math.sin(a)*spread]),length*(.42+r()*.22),radius*.55,depth-1);}}}};
 for(let i=0;i<5;i++){const a=i*1.257+r();tube(g,[0,.05,0],[Math.cos(a)*.085,-.02,Math.sin(a)*.085],.021,.006,color,4);}
 grow([0,-.02,0],[(r()-.5)*.25,1,(r()-.5)*.25],.72,.034,3);return g;}
export function makeTuft(cell,cards=3,width=1.15){const g=new Leaves();for(let i=0;i<cards;i++){const a=i*Math.PI/cards+.3,c=Math.cos(a),s=Math.sin(a);g.spray([[s*.05,-.04,-c*.05],[-s*.05,1,c*.05]],[c,0,s],width,cell,[0,1,0],[.62,1]);}return g;}
export const makeGrass=()=>makeTuft(GRASS),makeBracken=()=>makeTuft(BRACKEN,2),makeClump=()=>makeTuft(GRASS,2,2.7);
export function makePebble(){const g=new Geometry(),r=rng(31),rows=4,n=7,pts=[];for(let j=0;j<=rows;j++){const b=j/rows*Math.PI;for(let i=0;i<n;i++){const a=i*2*Math.PI/n,k=.8+r()*.35;pts.push([Math.sin(b)*Math.cos(a)*k*.5,Math.cos(b)*.27*k,Math.sin(b)*Math.sin(a)*k*.5]);}}
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++)g.quad(pts[j*n+i],pts[j*n+(i+1)%n],pts[(j+1)*n+(i+1)%n],pts[(j+1)*n+i],[.36,.38,.37]);return g;}

const chance=(x,z,k=0)=>{const n=Math.sin(x*12.9898+z*78.233+k*37.719)*43758.5453;return n-Math.floor(n);};
// Trees are sicker near the black fog. Grove walls stay evergreen and dense.
export function treeKind(x,z){if(inGroveLayout(x,z))return 'fir';return chance(x,z)<.10+.5*fogStrengthAt(x,z)?(chance(x,z,1)<.5?'bareA':'bareB'):'fir';}
export function prepareTrees(trees){return trees.map(t=>{const a=chance(t.x,t.z,2)*6.283,kind=treeKind(t.x,t.z);return {...t,kind,place:[t.x,t.y,t.z,t.height*(kind==='fir'?1:.62),Math.cos(a),Math.sin(a),.8+chance(t.x,t.z,3)*.4,chance(t.x,t.z,4)*6.283]};});}
export function treesNear(trees,x,z,reach){return trees.map(t=>({t,d:Math.hypot(t.x-x,t.z-z)})).filter(o=>o.d<reach).sort((a,b)=>a.d-b.d).map(o=>o.t);}
// Two layers of undergrowth: single tufts and stones close by, and broad clumps
// that carry the same meadows on into the distance.
const NEAR_STEP=.86,FAR_STEP=2.3,CELLS=24;
export const TILE={near:{size:NEAR_STEP*CELLS,step:NEAR_STEP},far:{size:FAR_STEP*CELLS,step:FAR_STEP}};
const patchAt=(x,z)=>.5+.5*Math.sin(x*.19+Math.sin(z*.13)*2)*Math.cos(z*.17+Math.sin(x*.11)*2);
function growsHere(x,z,plant){if(insideLandmark(x,z,.6)||nearBunker(x,z))return null;const y=groundHeightAt(x,z);return plant&&(y>135||Math.abs(groundHeightAt(x+1,z)-y)>.75)?null:y;}
function sprout(cx,cz,lists){
 const a=chance(cx,cz,5),x=(cx+a)*NEAR_STEP,z=(cz+chance(cx,cz,6))*NEAR_STEP,patch=patchAt(x,z),pick=chance(cx,cz,7),onTrail=distanceToTrail(x,z)<4.5+2*patch,kind=onTrail?(pick<.16?'pebble':null):pick<.34+.60*patch?'grass':pick>.955-.05*patch?'bracken':pick>.86?'pebble':null;
 if(!kind)return;const y=growsHere(x,z,kind!=='pebble');if(y===null)return;
 const s=chance(cx,cz,8),size=kind==='pebble'?.10+.42*s**4:kind==='bracken'?.75+.55*s:.26+.60*s*s+.18*patch,q=a*6.283;lists[kind].push(x,y-(kind==='pebble'?size*.05:0),z,size,Math.cos(q),Math.sin(q),.7+.5*chance(cx,cz,9),q*3);
}
function clump(cx,cz,lists){
 const a=chance(cx,cz,15),x=(cx+a)*FAR_STEP,z=(cz+chance(cx,cz,16))*FAR_STEP,patch=patchAt(x,z);if(chance(cx,cz,17)>.30+.65*patch||distanceToTrail(x,z)<7+2*patch)return;
 const y=growsHere(x,z,true);if(y===null)return;const q=a*6.283;lists.clump.push(x,y,z,.26+.44*chance(cx,cz,18)**2+.2*patch,Math.cos(q),Math.sin(q),.42+.34*chance(cx,cz,19),q*3);
}
/** Everything growing in one tile; the same spot always looks the same. */
export function tileSprouts(kind,i,j){
 const lists=kind==='near'?{grass:[],bracken:[],pebble:[]}:{clump:[]},one=kind==='near'?sprout:clump;let low=Infinity,high=-Infinity;
 for(let a=0;a<CELLS;a++)for(let b=0;b<CELLS;b++)one(i*CELLS+a,j*CELLS+b,lists);
 for(const list of Object.values(lists))for(let k=1;k<list.length;k+=8){if(list[k]<low)low=list[k];if(list[k]>high)high=list[k];}
 return {lists,y:high>=low?(low+high)/2:0,rise:high>=low?(high-low)/2+1.5:0};
}
