import {roughCells} from './peaks.js';
import {TERRAIN_CELLS} from './world.js';
import {CONIFERS,TILE,isBare,tileSprouts} from './nature.js';
// What the camera can see, and the parts of the world kept ready for it.
/** Sphere test against the planes of a view-projection matrix. */
export function frustum(m){
 const planes=[[1,0],[-1,0],[1,1],[-1,1],[1,2],[-1,2]].map(([s,row])=>{const p=[0,1,2,3].map(c=>m[c*4+3]+s*m[c*4+row]),n=Math.hypot(p[0],p[1],p[2])||1;return p.map(v=>v/n);});
 return (x,y,z,r)=>{for(const p of planes)if(p[0]*x+p[1]*y+p[2]*z+p[3]<-r)return false;return true;};
}
export const CHUNK=20;
/** Puts the triangles of the ground in square chunks, each with its own bounds. */
export function chunkTerrain(data){
 const cell=54,n=TERRAIN_CELLS,out=new Float32Array(data.length),chunks=[],rough=roughCells(data);let at=0;
 for(let ci=0;ci<n;ci+=CHUNK)for(let cj=0;cj<n;cj+=CHUNK){const first=at/9,lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];let plain=0;
  // The steep rock of the peaks goes last, because the best level draws it finer (src/peaks.js).
  for(const last of [0,1]){for(let i=ci;i<ci+CHUNK;i++)for(let j=cj;j<cj+CHUNK;j++){if(rough[i*n+j]!==last)continue;const from=(i*n+j)*cell;for(let k=0;k<cell;k++){const v=data[from+k],axis=k%9;out[at++]=v;if(axis<3){if(v<lo[axis])lo[axis]=v;if(v>hi[axis])hi[axis]=v;}}}if(!last)plain=at/9-first;}
  const c=lo.map((v,k)=>(v+hi[k])/2);chunks.push({first,count:at/9-first,plain,x:c[0],y:c[1],z:c[2],r:Math.hypot(...hi.map((v,k)=>v-c[k]))});}
 return {data:out,chunks,rough};
}
/** Neighbouring visible chunks as single ranges of vertices. */
export function visibleRanges(chunks,sees,part='count'){const out=[];for(const c of chunks){if(!c[part]||!sees(c.x,c.y,c.z,c.r))continue;const last=out[out.length-1];if(last&&last.first+last.count===c.first)last.count+=c[part];else out.push({first:c.first,count:c[part]});}return out;}
/** From this share of its reach outward a real fir gives way to its picture, grain by grain. */
export const BLEND=.78;
/** How far real firs can be drawn when only so many are allowed: `most` is wished for, `limit` is never passed. */
export function firReach(sorted,x,z,near,sees,most,limit=Math.ceil(most*1.6)){
 let seen=0,wish=near;for(const t of sorted){const d=Math.hypot(t.x-x,t.z-z);if(d>=near)break;if(isBare(t.kind)||!inSight(t,sees))continue;if(seen===most)wish=d;if(seen++===limit)return {wish,limit:d};}
 return {wish,limit:near};}
const inSight=(t,sees)=>sees(t.x,t.y+t.height*.5,t.z,t.height*.62);
/** Trees in sight, nearest first, sorted by how finely they are drawn. Firs near the edge are in both lists. */
export function treesInSight(sorted,x,z,near,sees,edge=near){
 const out=Object.fromEntries([...CONIFERS,'bareA','bareB'].flatMap(k=>[[k,[]],[k+'Far',[]]]));
 for(const t of sorted){if(!inSight(t,sees))continue;const d=Math.hypot(t.x-x,t.z-z),bare=isBare(t.kind),reach=bare?near:edge;if(d<reach)out[t.kind].push(...t.place);if(d>=(bare?reach:reach*BLEND))out[t.kind+'Far'].push(...t.place);}
 return out;
}
/** Grass and stones in square tiles that are grown once, a few per frame, before they are needed. */
export function createMeadow(kind,upload){
 const {size}=TILE[kind],tiles=new Map();
 return {tiles,
  /** Returns the tiles within reach. Grows everything at once only the first time. */
  update(x,z,reach,budget=2){const here=[],wanted=[],range=Math.ceil((reach+size)/size),ci=Math.floor(x/size),cj=Math.floor(z/size),first=!tiles.size;
   for(let i=ci-range;i<=ci+range;i++)for(let j=cj-range;j<=cj+range;j++){const cx=(i+.5)*size,cz=(j+.5)*size,d=Math.hypot(Math.max(0,Math.abs(cx-x)-size/2),Math.max(0,Math.abs(cz-z)-size/2));if(d>reach+size*.6)continue;const key=i+','+j,tile=tiles.get(key);if(!tile)wanted.push({i,j,key,d});else if(d<=reach)here.push({tile,d});}
   wanted.sort((a,b)=>a.d-b.d);let left=budget;
   for(const w of wanted){const urgent=w.d<reach*.6;if(!first&&!urgent&&left--<=0)break;const grown=tileSprouts(kind,w.i,w.j),tile={x:(w.i+.5)*size,z:(w.j+.5)*size,y:grown.y,r:size*.71+grown.rise,lists:{}};for(const [name,data] of Object.entries(grown.lists))if(data.length)tile.lists[name]=upload(data);tiles.set(w.key,tile);if(w.d<=reach)here.push({tile,d:w.d});}
   if(tiles.size>420)for(const [key,t] of tiles){if(Math.hypot(t.x-x,t.z-z)>reach+size*4){for(const l of Object.values(t.lists))l.free?.();tiles.delete(key);}}
   return here.sort((a,b)=>a.d-b.d).map(h=>h.tile);}};
}
