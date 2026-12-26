// The peaks at the best quality level: every steep cell of the ground high above the
// trails is drawn as 32 smaller triangles with broken rock on them. Only the picture is
// finer; nobody can stand there, so feet, creatures and rays keep the ordinary ground.
import {TERRAIN_CELLS,terrainNoise,wildRock} from './world.js';
export const FINE=4;
const N=TERRAIN_CELLS,CELL=54,CORNERS=[0,9,18,45];// a, b, c, d in the six corners of a cell
const riseOf=ny=>Math.sqrt(Math.max(0,1/(ny*ny)-1));
/** One number per corner of the ground: how freely the rock may be broken there. */
export function wildCorners(data){
 const out=new Float32Array((N+1)**2);
 for(let i=0;i<N;i++)for(let j=0;j<N;j++)CORNERS.forEach((o,k)=>{const di=k>1?1:0,dj=k===1||k===2?1:0;if((di&&i<N-1)||(dj&&j<N-1))return;const p=(i*N+j)*CELL+o;out[(i+di)*(N+1)+j+dj]=Math.max(0,wildRock(data[p],data[p+2],data[p+1],riseOf(data[p+4])));});
 return out;}
/** Cells with broken rock. Their outer edges lie still, so they meet the ordinary ground without a gap. */
export function roughCells(data,wild=wildCorners(data)){
 const out=new Uint8Array(N*N);for(let i=0;i<N;i++)for(let j=0;j<N;j++){const k=i*(N+1)+j;out[i*N+j]=wild[k]||wild[k+1]||wild[k+N+1]||wild[k+N+2]?1:0;}return out;}
/** Metres of broken rock over the smooth peak: slabs, then edges, then splinters. */
export function brokenRock(x,z){
 const bend=terrainNoise(x*.021+5,z*.021)*26,u=x*.8+z*.6+bend,v=z*.8-x*.6-bend*.6,edge=(fx,fz,k)=>{const n=1-Math.abs(terrainNoise(u*fx+k,v*fz-k)*2-1);return n*n;};
 return 15*(edge(.034,.052,3)-.33)+8*(edge(.088,.071,11)-.33)+3.4*(edge(.19,.23,29)-.33);}
export function buildPeaks(data,chunk){
 const wild=wildCorners(data),rough=roughCells(data,wild),cells=rough.reduce((s,v)=>s+v,0),row=FINE+1,out=new Float32Array(cells*row*row*9),index=new Uint32Array(cells*FINE*FINE*6),chunks=[];let at=0,ix=0;
 for(let ci=0;ci<N;ci+=chunk)for(let cj=0;cj<N;cj+=chunk){const first=ix,lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  for(let i=ci;i<ci+chunk;i++)for(let j=cj;j<cj+chunk;j++){if(!rough[i*N+j])continue;
   const from=(i*N+j)*CELL,[a,b,c,d]=CORNERS.map(o=>from+o),w=[wild[i*(N+1)+j],wild[i*(N+1)+j+1],wild[(i+1)*(N+1)+j+1],wild[(i+1)*(N+1)+j]],base=at/9;
   for(let p=0;p<=FINE;p++)for(let q=0;q<=FINE;q++){const fx=p/FINE,fz=q/FINE,k=fz>=fx?[1-fz,fz-fx,fx,0]:[1-fx,0,fz,fx-fz],mix=o=>data[a+o]*k[0]+data[b+o]*k[1]+data[c+o]*k[2]+data[d+o]*k[3],free=w[0]*k[0]+w[1]*k[1]+w[2]*k[2]+w[3]*k[3];
    const x=mix(0),z=mix(2),rock=free?brokenRock(x,z):0,ny=mix(4),e=1.2;let nx=mix(3)/ny,nz=mix(5)/ny;if(free){nx-=free*(brokenRock(x+e,z)-rock)/e;nz-=free*(brokenRock(x,z+e)-rock)/e;}
    const m=Math.hypot(nx,1,nz),v=[x,mix(1)+rock*free,z,nx/m,1/m,nz/m,mix(6),mix(7),mix(8)];for(let t=0;t<9;t++){out[at++]=v[t];if(t<3){lo[t]=Math.min(lo[t],v[t]);hi[t]=Math.max(hi[t],v[t]);}}}
   for(let p=0;p<FINE;p++)for(let q=0;q<FINE;q++){const s=base+p*row+q;index[ix++]=s;index[ix++]=s+1;index[ix++]=s+row+1;index[ix++]=s;index[ix++]=s+row+1;index[ix++]=s+row;}}
  if(ix>first){const c=lo.map((v,k)=>(v+hi[k])/2);chunks.push({first,count:ix-first,x:c[0],y:c[1],z:c[2],r:Math.hypot(...hi.map((v,k)=>v-c[k]))});}}
 return {data:out,index,chunks};}
