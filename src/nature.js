import {rng,Geometry,groundHeightAt,distanceToTrail,fogStrengthAt} from './world.js';
import {inGroveLayout} from './dread-world.js';
import {insideLandmark} from './landmarks.js';
import {nearBunker} from './bunkers.js';
// Forest and undergrowth geometry. Leafy meshes use x,y,z, normal, uv, tint (11 floats).
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const m=Math.hypot(...v)||1;return v.map(x=>x/m);};
const FIR=[[.004,.004,.496,.496],[.504,.004,.996,.496]],GRASS=[.004,.504,.496,.996],BRACKEN=[.504,.504,.996,.996];
// The far fir is a photograph of the near one from sixteen sides, taken at the start.
export const IMPOSTOR={views:16,columns:8,rows:2,half:.27,low:-.02,high:1.03};
class Leaves{
 constructor(){this.data=[];}
 point(p,n,u,v,c){this.data.push(...p,...n,u,v,c,c,c);}
 // A strip of cards along a bent spine; the texture's stem starts at the first point.
 spray(spine,side,width,cell,normal,shade){
  for(let i=0;i<spine.length-1;i++){const t=[i/(spine.length-1),(i+1)/(spine.length-1)],row=t.map((f,k)=>{const p=spine[i+k],v=cell[3]+(cell[1]-cell[3])*f,s=shade[0]+(shade[1]-shade[0])*f;return [[p.map((x,j)=>x-side[j]*width/2),cell[0],v,s],[p.map((x,j)=>x+side[j]*width/2),cell[2],v,s]];});
   for(const [a,b] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]){const [p,u,v,s]=row[a][b];this.point(p,normal,u,v,s);}}
 }
}
/** A mountain fir: uneven whorls, heavy hanging boughs below, short raised ones at the top. */
export function makeFirBranches(levels=31,perLevel=9,segments=2,seed=5){
 const g=new Leaves(),r=rng(seed);
 for(let l=0;l<levels;l++){const f=l/(levels-1),y=.10+f*.85+(r()-.5)*.014,length=(.215*(1-f)**.86+.026)*(.78+r()*.40),count=Math.max(4,Math.round(perLevel*(1-f*.42)));
  for(let i=0;i<count;i++){if(f<.16&&r()<.5)continue;const a=(i+r()*.8)/count*Math.PI*2+l*2.4,out=[Math.cos(a),0,Math.sin(a)],len=length*(.62+r()*.58),lift=.62*f-.20,droop=(.72-.62*f)*(.65+r()*.7),spine=[];
   for(let k=0;k<=segments;k++){const t=k/segments;spine.push([out[0]*len*t,y+len*(lift*t-droop*t*t*.9+.16*t**4),out[2]*len*t]);}
   const roll=(r()-.5)*.9,side=unit([-out[2]*Math.cos(roll),Math.sin(roll),out[0]*Math.cos(roll)]),shade=.46+.42*f+r()*.16,normal=unit([out[0]*.62,.70,out[2]*.62]);
   g.spray(spine,side,len*1.02,FIR[r()<.5?0:1],normal,[shade*.30,shade]);
   // Twigs hanging under the bough give it a body when seen from the side.
   if(segments>1&&f<.9)g.spray(spine.map(p=>[p[0],p[1]-len*.10,p[2]]),unit([-out[2]*.35,1,out[0]*.35]),len*.50,FIR[r()<.5?0:1],unit([out[0],.15,out[2]]),[shade*.22,shade*.80]);
  }}
 g.spray([[0,.92,0],[0,1.0,0]],[1,0,0],.05,FIR[1],[0,1,0],[.8,1]);g.spray([[0,.92,0],[0,1.0,0]],[0,0,1],.05,FIR[1],[0,1,0],[.8,1]);
 return g;
}
/** One upright card; its picture of the fir turns with the direction it is seen from. */
export function makeFirPicture(){const g=new Leaves();g.spray([[0,IMPOSTOR.low,0],[0,IMPOSTOR.high,0]],[1,0,0],IMPOSTOR.half*2,[0,0,1,1],[0,1,0],[1,1]);return g;}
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
export function makeTuft(cell,cards=3,width=1.15){const g=new Leaves();for(let i=0;i<cards;i++){const a=i*Math.PI/cards+.3,c=Math.cos(a),s=Math.sin(a);g.spray([[s*.05,-.04,-c*.05],[-s*.05,1,c*.05]],[c,0,s],width,cell,[0,1,0],[.55,1.05]);}return g;}
export const makeGrass=()=>makeTuft(GRASS,3,1.3),makeBracken=()=>makeTuft(BRACKEN,2),makeClump=()=>makeTuft(GRASS,2,2.8);
/** A broken stone: a ball with flat faces struck off it, longer than it is high. */
export function makePebble(detail=1,seed=31){
 const r=rng(seed),t=(1+Math.sqrt(5))/2;let points=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(unit),faces=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
 for(let k=0;k<detail;k++){const middle=new Map(),between=(a,b)=>{const key=a<b?a+'_'+b:b+'_'+a;if(!middle.has(key)){middle.set(key,points.length);points.push(unit(points[a].map((v,i)=>v+points[b][i])));}return middle.get(key);};faces=faces.flatMap(([a,b,c])=>{const d=between(a,b),e=between(b,c),f=between(c,a);return [[a,d,f],[b,e,d],[c,f,e],[d,e,f]];});}
 const cuts=Array.from({length:11},()=>({n:unit([r()-.5,r()-.5,r()-.5]),d:.50+r()*.36}));
 points=points.map(p=>{let k=1;for(const c of cuts){const along=p[0]*c.n[0]+p[1]*c.n[1]+p[2]*c.n[2];if(along>0)k=Math.min(k,c.d/along);}return [p[0]*k*.58,p[1]*k*.36,p[2]*k*.48];});
 const normals=points.map(()=>[0,0,0]),flat=faces.map(f=>{const [a,b,c]=f.map(i=>points[i]),n=cross(b.map((v,i)=>v-a[i]),c.map((v,i)=>v-a[i]));for(const i of f)for(let k=0;k<3;k++)normals[i][k]+=n[k];return unit(n);}),g=new Geometry();
 faces.forEach((f,k)=>{for(const i of f)g.data.push(...points[i],...unit(unit(normals[i]).map((v,a)=>v*.6+flat[k][a])),.36,.38,.37);});return g;}

const chance=(x,z,k=0)=>{const n=Math.sin(x*12.9898+z*78.233+k*37.719)*43758.5453;return n-Math.floor(n);};
// Trees are sicker near the black fog. Grove walls stay evergreen and dense.
export function treeKind(x,z){if(inGroveLayout(x,z))return 'fir';return chance(x,z)<.10+.5*fogStrengthAt(x,z)?(chance(x,z,1)<.5?'bareA':'bareB'):'fir';}
export function prepareTrees(trees){return trees.map(t=>{const a=chance(t.x,t.z,2)*6.283,kind=treeKind(t.x,t.z);return {...t,kind,place:[t.x,t.y,t.z,t.height*(kind==='fir'?1:.62),Math.cos(a),Math.sin(a),.8+chance(t.x,t.z,3)*.4,chance(t.x,t.z,4)*6.283]};});}
/** Nearest first. Far off, where the trees stand behind each other in the haze, fewer are kept. */
export function treesNear(trees,x,z,reach){const out=[];for(const t of trees){const d=Math.hypot(t.x-x,t.z-z);if(d<reach&&(d<170||(t.x*7.31+t.z*3.17)%1*Math.sign(t.x*7.31+t.z*3.17)<Math.max(.22,170/d)))out.push({t,d});}return out.sort((a,b)=>a.d-b.d).map(o=>o.t);}
// Two layers of undergrowth: single tufts and stones close by, and broad clumps
// that carry the same meadows on into the distance.
const NEAR_STEP=.86,FAR_STEP=2.3,CELLS=24;
export const TILE={near:{size:NEAR_STEP*CELLS,step:NEAR_STEP},far:{size:FAR_STEP*CELLS,step:FAR_STEP}};
const patchAt=(x,z)=>.5+.5*Math.sin(x*.19+Math.sin(z*.13)*2)*Math.cos(z*.17+Math.sin(x*.11)*2);
function growsHere(x,z,plant){if(insideLandmark(x,z,.6)||nearBunker(x,z))return null;const y=groundHeightAt(x,z);return plant&&(y>135||Math.abs(groundHeightAt(x+1,z)-y)>.75)?null:y;}
function sprout(cx,cz,lists){
 const a=chance(cx,cz,5),x=(cx+a)*NEAR_STEP,z=(cz+chance(cx,cz,6))*NEAR_STEP,patch=patchAt(x,z),pick=chance(cx,cz,7),way=distanceToTrail(x,z),onTrail=way<4.5+2*patch,edge=way<12;
 const kind=onTrail?(pick<.20?'pebble':null):pick<.42+.44*patch?'grass':pick>.965-.04*patch?'bracken':pick>(edge?.80:.90)?'pebble':null;
 if(!kind)return;const y=growsHere(x,z,kind!=='pebble');if(y===null)return;
 const s=chance(cx,cz,8),size=kind==='pebble'?.09+(onTrail?.42:.80)*s**5:kind==='bracken'?.62+.50*s:.22+.46*s*s+.20*patch,q=a*6.283;lists[kind].push(x,y-(kind==='pebble'?size*.06:0),z,size,Math.cos(q),Math.sin(q),.7+.5*chance(cx,cz,9),q*3);
}
function clump(cx,cz,lists){
 const a=chance(cx,cz,15),x=(cx+a)*FAR_STEP,z=(cz+chance(cx,cz,16))*FAR_STEP,patch=patchAt(x,z);if(distanceToTrail(x,z)<7+2*patch)return;
 const still=chance(cx,cz,17);if(still>.965){const y=growsHere(x,z,false),size=.45+.75*chance(cx,cz,18)**2;if(y!==null)lists.stone.push(x,y-size*.07,z,size,Math.cos(a*6.283),Math.sin(a*6.283),.75+.35*chance(cx,cz,19),0);return;}
 if(still>.34+.60*patch)return;
 const y=growsHere(x,z,true);if(y===null)return;const q=a*6.283;lists.clump.push(x,y,z,.26+.44*chance(cx,cz,18)**2+.2*patch,Math.cos(q),Math.sin(q),.42+.34*chance(cx,cz,19),q*3);
}
/** Everything growing in one tile; the same spot always looks the same. */
export function tileSprouts(kind,i,j){
 const lists=kind==='near'?{grass:[],bracken:[],pebble:[]}:{clump:[],stone:[]},one=kind==='near'?sprout:clump;let low=Infinity,high=-Infinity;
 for(let a=0;a<CELLS;a++)for(let b=0;b<CELLS;b++)one(i*CELLS+a,j*CELLS+b,lists);
 for(const list of Object.values(lists))for(let k=1;k<list.length;k+=8){if(list[k]<low)low=list[k];if(list[k]>high)high=list[k];}
 return {lists,y:high>=low?(low+high)/2:0,rise:high>=low?(high-low)/2+1.5:0};
}
