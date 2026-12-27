import {RUN_HALF,runDistance} from './sled-run.js';
import {onStage,trodden} from './dread-world.js';
import {rng,Geometry,groundHeightAt,distanceToTrail,fogStrengthAt,woodland} from './world.js';
import {inGroveLayout} from './dread-world.js';
import {insideLandmark} from './landmarks.js';
import {nearBunker} from './bunkers.js';
// Forest and undergrowth geometry. Leafy meshes use x,y,z, normal, uv, tint (11 floats).
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const m=Math.hypot(...v)||1;return v.map(x=>x/m);};
// Eight pictures of undergrowth: dry grass, green grass, fine bents, fern from the
// side, fern from above, low shrub, nettles, tall dead grass.
const cell=i=>[(i%4)/4+.002,(i>>2)/2+.004,(i%4+1)/4-.002,((i>>2)+1)/2-.002],[DRY,GREEN,BENTS,FERN,FERN_TOP,SHRUB,NETTLE,DEAD]=[0,1,2,3,4,5,6,7].map(cell);
/** Conifers taken from scanned trees. Seen from afar each is one of eight pictures, a row of far.webp. */
export const CONIFERS=['firA','firB','pine','young'],IMPOSTOR={views:8,rows:4,half:.27,low:-.02,high:1.03};
class Leaves{
 constructor(){this.data=[];}
 point(p,n,u,v,c){this.data.push(...p,...n,u,v,c,c,c);}
 // A strip of cards along a bent spine; the texture's stem starts at the first point.
 spray(spine,side,width,cell,normal,shade){
  for(let i=0;i<spine.length-1;i++){const t=[i/(spine.length-1),(i+1)/(spine.length-1)],row=t.map((f,k)=>{const p=spine[i+k],v=cell[3]+(cell[1]-cell[3])*f,s=shade[0]+(shade[1]-shade[0])*f;return [[p.map((x,j)=>x-side[j]*width/2),cell[0],v,s],[p.map((x,j)=>x+side[j]*width/2),cell[2],v,s]];});
   for(const [a,b] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]){const [p,u,v,s]=row[a][b];this.point(p,normal,u,v,s);}}
 }
}
/** Unpacks trees.bin: for every conifer its needles, its wood, and a light copy of both for shadows. */
export function unpackTrees(buffer){
 const view=new DataView(buffer),size=view.getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,size))),out={};
 for(const [name,m] of Object.entries(head)){const data=new Float32Array(m.count*11),mix=(a,b,v)=>a+(b-a)*v/65535;
  for(let i=0,at=4+size+m.at,k=0;i<m.count;i++,at+=16){for(let a=0;a<3;a++)data[k+a]=mix(m.lo[a],m.hi[a],view.getUint16(at+a*2,true));for(let a=0;a<3;a++)data[k+3+a]=view.getInt8(at+12+a)/127;for(let a=0;a<2;a++)data[k+6+a]=mix(m.uv0[a],m.uv1[a],view.getUint16(at+8+a*2,true));data[k+8]=data[k+9]=data[k+10]=view.getUint16(at+6,true)/65535;k+=11;}
  out[name]={data};}
 for(const k of CONIFERS)if(out[k])out[k+'_mid']=thinLimbs(out[k]);
 return out;}
// Every limb is three cards (tools/forest/trees.py): the bough, its hanging twigs, and one
// on edge. A computer with less strength keeps all three, or the tree turns bare from the
// side, and only bends them less. Quads are written as two triangles, six corners each.
const LIMB=[[6,2,[0,3,6]],[3,1,[0,3]],[2,1,[0,2]]],LIMB_CORNERS=LIMB.reduce((n,[rows,columns])=>n+rows*columns*6,0);
export function thinLimbs({data}){
 const out=[],corner=(at,i)=>{for(let k=0;k<11;k++)out.push(data[(at+i)*11+k]);};
 for(let at=0;at<data.length/11;at+=LIMB_CORNERS){let from=at;for(const [rows,columns,keep] of LIMB){
  for(let r=0;r<keep.length-1;r++)for(let c=0;c<columns;c++){const low=from+(keep[r]*columns+c)*6,high=from+((keep[r+1]-1)*columns+c)*6;corner(low,0);corner(high,1);corner(high,2);corner(low,3);corner(high,4);corner(low,5);}
  from+=rows*columns*6;}}
 return {data:new Float32Array(out)};}
/** One upright card; its picture of the fir turns with the direction it is seen from. */
export function makeFirPicture(){const g=new Leaves();g.spray([[0,IMPOSTOR.low,0],[0,IMPOSTOR.high,0]],[1,0,0],IMPOSTOR.half*2,[0,0,1,1],[0,1,0],[1,1]);return g;}
/** What a distant fir needs to cast a shadow: two crossed pictures of it. */
export function makeShadeFir(row){const g=new Leaves(),u=1/IMPOSTOR.views,v=1/IMPOSTOR.rows;[[1,0,0],[0,0,1]].forEach((side,k)=>g.spray([[0,IMPOSTOR.low,0],[0,IMPOSTOR.high,0]],side,IMPOSTOR.half*2,[k*2*u,row*v,(k*2+1)*u,(row+1)*v],[0,1,0],[1,1]));return g;}
function tube(g,a,b,ra,rb,color,sides){const d=unit(b.map((v,i)=>v-a[i])),s=unit(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),t=cross(d,s);
 const ring=(p,r,i)=>{const q=i*2*Math.PI/sides,c=Math.cos(q),e=Math.sin(q),n=s.map((v,j)=>v*c+t[j]*e);return {p:p.map((v,j)=>v+n[j]*r),n};};
 for(let i=0;i<sides;i++)for(const v of [ring(a,ra,i),ring(a,ra,i+1),ring(b,rb,i+1),ring(a,ra,i),ring(b,rb,i+1),ring(b,rb,i)])g.data.push(...v.p,...v.n,...color);}
// A leafless, crooked tree, like those along the gorge in the trailer. The far
// one is the same tree without its thinnest twigs.
export function makeBareTree(seed=1,sides=6,far=false){const g=new Geometry(),r=rng(seed),color=[.27,.25,.23];
 const grow=(p,d,length,radius,depth)=>{const steps=depth>2?5:3;for(let i=0;i<steps;i++){const wild=depth>2?.32:.5;d=unit([d[0]+(r()-.5)*wild,d[1]+(r()-.42)*wild*.7,d[2]+(r()-.5)*wild]);const q=p.map((v,j)=>v+d[j]*length/steps),next=radius*(1-.55/steps);if(!far)tube(g,p,q,radius,next,color,depth>2?sides:depth>1?4:3);else if(depth>0)tube(g,p,q,radius*1.15,next*1.15,color,3);p=q;radius=next;
   if(depth>0&&(depth<3||i>0)){const n=depth>2?2:r()<.8?1:2;for(let k=0;k<n;k++){const a=r()*6.283,spread=.75+r()*.6;grow(p,unit([d[0]+Math.cos(a)*spread,d[1]*.6+.15,d[2]+Math.sin(a)*spread]),length*(.42+r()*.22),radius*.55,depth-1);}}}};
 for(let i=0;i<5;i++){const a=i*1.257+r();tube(g,[0,.05,0],[Math.cos(a)*.085,-.02,Math.sin(a)*.085],.021,.006,color,4);}
 grow([0,-.02,0],[(r()-.5)*.25,1,(r()-.5)*.25],.72,.034,3);return g;}
function tuft(g,cell,cards,width,turn=.3,lean=.05,low=.72){for(let i=0;i<cards;i++){const a=i*Math.PI/cards+turn,c=Math.cos(a),s=Math.sin(a);g.spray([[s*lean,-.13,-c*lean],[-s*lean,1,c*lean]],[c,0,s],width,cell,[0,1,0],[low,1.05]);}return g;}
// Grass grows as a tussock: narrow slices of the picture stand scattered about the
// middle and lean outward, so no long straight foot shows on the ground.
function tussock(g,cell,cards,spread,{width=.62,seed=1,shade=[.62,1.05],high=1,lite=false}={}){if(lite){cards=Math.ceil(cards*.45);width*=1.55;}const r=rng(seed*977),[u0,v0,u1,v1]=cell;for(let i=0;i<cards;i++){
  const a=(i+.7*r())*6.283/cards,far=spread*Math.sqrt((i%3+r())/3),x=Math.cos(a)*far,z=Math.sin(a)*far,turn=a+1.571+(r()-.5)*1.5,part=(lite?.46:.30)+.08*r(),from=u0+(u1-u0)*(1-part)*r(),tall=high*(.62+.42*r())*(1-.25*far/spread),out=.10+.30*far;
  g.spray([[x,-.10,z],...(lite?[]:[[x*(1+out),tall*.5,z*(1+out)]]),[x*(1+out*3.4),tall,z*(1+out*3.4)]],[Math.cos(turn),0,Math.sin(turn)],width*(.85+.4*r()),[from,v0,from+(u1-u0)*part,v1],unit([x*.6,1,z*.6]),shade);}return g;}
export const makeGrass=lite=>tussock(new Leaves(),GREEN,9,.62,{lite,seed:3,high:1.25,width:.55,shade:[1.0,1.7]}),makeDryGrass=lite=>tussock(tussock(new Leaves(),DRY,8,.62,{lite,seed:5,high:1.25,width:.55}),GREEN,2,.4,{lite,seed:8,high:.7,shade:[1.0,1.5]}),makeBents=lite=>tussock(tussock(new Leaves(),BENTS,8,.62,{lite,seed:11,high:1.3,width:.55}),DEAD,2,.3,{lite,seed:13,high:.9}),makeShrub=()=>tuft(new Leaves(),SHRUB,3,1.7,.5),makeNettles=()=>tuft(new Leaves(),NETTLE,3,1.5,.1),makeClump=lite=>tussock(tussock(new Leaves(),GREEN,2,.7,{lite,seed:17,width:1.0,shade:[1.0,1.7]}),DRY,2,.7,{lite,seed:19,width:1.0});
/** Fronds seen from above, bent into a low dome, around a standing heart. */
export function makeFern(){const g=tuft(new Leaves(),FERN,2,2.6,.4),[u0,v0,u1,v1]=FERN_TOP,n=4,at=(i,j)=>{const x=i/n*2-1,z=j/n*2-1,r=Math.min(1,Math.hypot(x,z));return {p:[x*1.25,.52+.16*Math.sin(r*2.6)-.62*r*r,z*1.25],n:unit([x*.7,1,z*.7]),u:u0+(u1-u0)*i/n,v:v0+(v1-v0)*j/n,s:.55+.5*r};};
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(const [a,b] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]){const q=at(i+a,j+b);g.point(q.p,q.n,q.u,q.v,q.s);}return g;}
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
export function treeKind(x,z){if(inGroveLayout(x,z))return 'young';if(chance(x,z)<.07+.5*fogStrengthAt(x,z))return chance(x,z,1)<.5?'bareA':'bareB';const pick=chance(x,z,6);return pick<.42?'firA':pick<.64?'firB':pick<.80?'pine':'young';}
export const isBare=kind=>kind.startsWith('bare');
// A trunk stands in the same place whatever grows on it; young firs are lower and reach the ground.
export function prepareTrees(trees){return trees.map(t=>{const a=chance(t.x,t.z,2)*6.283,kind=treeKind(t.x,t.z),grown=isBare(kind)?.62:kind!=='young'?1.12:inGroveLayout(t.x,t.z)?.85:.30+.22*chance(t.x,t.z,8);return {...t,kind,place:[t.x,t.y-.12,t.z,t.height*grown,Math.cos(a),Math.sin(a),.8+chance(t.x,t.z,3)*.4,chance(t.x,t.z,4)*6.283]};});}
/** Nearest first. Far off, where the trees stand behind each other in the haze, fewer are kept. */
export function treesNear(trees,x,z,reach){const out=[];for(const t of trees){const d=Math.hypot(t.x-x,t.z-z);if(d<reach&&(d<170||(t.x*7.31+t.z*3.17)%1*Math.sign(t.x*7.31+t.z*3.17)<Math.max(.22,170/d)))out.push({t,d});}return out.sort((a,b)=>a.d-b.d).map(o=>o.t);}
// Two layers of undergrowth: single tufts and stones close by, and broad clumps
// that carry the same meadows on into the distance.
export const LITTER=['branch_a','branch_b','branch_c','stump','stump2','roots','roots2'];
const NEAR_STEP=.72,FAR_STEP=2.3,CELLS=24;
export const TILE={near:{size:NEAR_STEP*CELLS,step:NEAR_STEP},far:{size:FAR_STEP*CELLS,step:FAR_STEP}};
const patchAt=(x,z)=>.5+.5*Math.sin(x*.19+Math.sin(z*.13)*2)*Math.cos(z*.17+Math.sin(x*.11)*2);
function growsHere(x,z,plant){if(onStage(x,z)||insideLandmark(x,z,.6)||nearBunker(x,z))return null;const y=groundHeightAt(x,z);return plant&&(y>135||Math.abs(groundHeightAt(x+1,z)-y)>.75)?null:y;}
function sprout(cx,cz,lists){
 const a=chance(cx,cz,5),x=(cx+a)*NEAR_STEP,z=(cz+chance(cx,cz,6))*NEAR_STEP,patch=patchAt(x,z),pick=chance(cx,cz,7),worn=trodden(x,z),way=worn>.35+.4*patch?0:distanceToTrail(x,z),onTrail=way<4.5+2*patch,edge=way<12,wood=woodland(x,z),which=chance(cx,cz,10);
 // Under the trees ferns and bare needles, in the open grass; stones wherever people walk.
 const grassy=(.50+.40*patch)*(1.15-.75*wood);
 const kind=onTrail?(pick<.24?'pebble':null):pick<grassy?(which<.40?'grass':which<.74?'dry':'bents'):pick>.985-.09*wood*(1-patch*.5)?'fern':pick>.955-.09*wood?(which<.35?'nettle':which<.6?'shrub':null):pick>(edge?.80:.88)?'pebble':null;
 if(!kind)return;const y=growsHere(x,z,kind!=='pebble');if(y===null)return;
 const s=chance(cx,cz,8),size=kind==='pebble'?.09+(onTrail?.46:.90)*s**4:kind==='fern'?.42+.40*s:kind==='shrub'?.35+.4*s:kind==='nettle'?.45+.4*s:.24+.42*s*s+.20*patch,q=a*6.283;if(kind==='pebble'&&size>.16){lists['stone'+Math.floor(which*4)].push(x,y-size*(.05+.10*chance(cx,cz,11)),z,size*1.25,Math.cos(q),Math.sin(q),.75+.45*chance(cx,cz,9),0);return;}
 lists[kind].push(x,y-(kind==='pebble'?size*.06:0),z,size,Math.cos(q),Math.sin(q),.7+.5*chance(cx,cz,9),q*3);
}
function clump(cx,cz,lists){
 const a=chance(cx,cz,15),x=(cx+a)*FAR_STEP,z=(cz+chance(cx,cz,16))*FAR_STEP,patch=patchAt(x,z);if(distanceToTrail(x,z)<7+2*patch||trodden(x,z)>.3+.3*patch)return;
 const still=chance(cx,cz,17),wood=woodland(x,z);
 // What the forest drops: branches, now and then a stump or bared roots.
 const fallen=chance(cx,cz,20);if((still>.965||wood>.35&&fallen<.019)&&runDistance(x,z)<RUN_HALF)return;if(wood>.35&&fallen<.17*wood){const y=growsHere(x,z,true),kind=fallen<.004?'stump':fallen<.008?'stump2':fallen<.014?'roots':fallen<.019?'roots2':'branch_'+'abc'[Math.floor(chance(cx,cz,21)*3)],size={stump:1.5,stump2:1.6,roots:2.4,roots2:3.4}[kind]*(.8+.5*a)||.8+1.3*a;if(y!==null)lists[kind].push(x,y-(kind[0]==='b'?-.01:size*(kind==='roots2'?.10:.035)),z,size,Math.cos(a*61),Math.sin(a*61),.8+.35*chance(cx,cz,22),0);return;}if(still>.965){const y=growsHere(x,z,false),size=.45+.75*chance(cx,cz,18)**2;if(y!==null)lists.stone.push(x,y-size*.07,z,size,Math.cos(a*6.283),Math.sin(a*6.283),.75+.35*chance(cx,cz,19),0);return;}
 if(still>.34+.60*patch)return;
 const y=growsHere(x,z,true);if(y===null)return;const q=a*6.283;lists.clump.push(x,y,z,.26+.44*chance(cx,cz,18)**2+.2*patch,Math.cos(q),Math.sin(q),.42+.34*chance(cx,cz,19),q*3);
}
/** Everything growing in one tile; the same spot always looks the same. */
export function tileSprouts(kind,i,j){
 const lists=kind==='near'?{grass:[],dry:[],bents:[],fern:[],shrub:[],nettle:[],pebble:[],stone0:[],stone1:[],stone2:[],stone3:[]}:{clump:[],stone:[],...Object.fromEntries(LITTER.map(k=>[k,[]]))},one=kind==='near'?sprout:clump;let low=Infinity,high=-Infinity;
 // In scattered order, so that the first part of a list is a thinner meadow, not half a tile.
 for(let k=0;k<CELLS*CELLS;k++){const n=k*191%(CELLS*CELLS);one(i*CELLS+Math.floor(n/CELLS),j*CELLS+n%CELLS,lists);}
 for(const list of Object.values(lists))for(let k=1;k<list.length;k+=8){if(list[k]<low)low=list[k];if(list[k]>high)high=list[k];}
 return {lists,y:high>=low?(low+high)/2:0,rise:high>=low?(high-low)/2+1.5:0};
}
