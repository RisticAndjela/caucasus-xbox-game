import {Geometry,groundHeightAt} from './world.js';
import {LOGS,RAMPS,POLES} from './sled-run.js';
// What somebody has put along the way down: poles with a strip of cloth, and boards
// over a stone. Boxes that lean and turn, so they are laid by their own corners.
const YELLOW=[.52,.47,.17],RUST=[.24,.14,.08],CLOTH=[.46,.10,.075],WOOD=[.30,.225,.145],STONE=[.20,.21,.20];
/** A beam from a to b, wide across `side` and thick upward. */
function beam(g,a,b,side,wide,thick,color){
 const c=(p,s,u)=>[p[0]+side[0]*wide/2*s,p[1]+u,p[2]+side[1]*wide/2*s],q=[c(a,-1,0),c(a,1,0),c(a,1,thick),c(a,-1,thick)],r=[c(b,-1,0),c(b,1,0),c(b,1,thick),c(b,-1,thick)];
 for(const [i,j] of [[0,1],[1,2],[2,3],[3,0]])g.quad(q[i],q[j],r[j],r[i],color);g.quad(q[3],q[2],q[1],q[0],color);g.quad(r[0],r[1],r[2],r[3],color);}
export function makeRunBoards(){const g=new Geometry();
 POLES.forEach((p,i)=>{const y=groundHeightAt(p.x,p.z),lean=.10*Math.sin(i*2.7),tall=1.75+.2*Math.sin(i*1.9),rx=-p.dz,rz=p.dx,top=[p.x+rx*lean,y+tall,p.z+rz*lean];
  // Upright, it is wide where the beam is thick, so the two faces are laid across each other.
  for(const s of [[rx,rz],[p.dx,p.dz]]){const w=.028;g.quad([p.x-s[0]*w,y-.3,p.z-s[1]*w],[p.x+s[0]*w,y-.3,p.z+s[1]*w],[top[0]+s[0]*w,top[1],top[2]+s[1]*w],[top[0]-s[0]*w,top[1],top[2]-s[1]*w],i%5===3?RUST:YELLOW);g.quad([p.x+s[0]*w,y-.3,p.z+s[1]*w],[p.x-s[0]*w,y-.3,p.z-s[1]*w],[top[0]-s[0]*w,top[1],top[2]-s[1]*w],[top[0]+s[0]*w,top[1],top[2]+s[1]*w],i%5===3?RUST:YELLOW);}
  // The cloth hangs down the hill, the same way on every pole.
  const long=.42+.16*(i*7%3),a=top[1]-.12,x=k=>top[0]+p.dx*k-rx*p.side*.05*k,z=k=>top[2]+p.dz*k-rz*p.side*.05*k;for(const flip of [0,1]){const v=[[x(0),a,z(0)],[x(long),a-.16,z(long)],[x(long*.94),a-.29,z(long*.94)],[x(0),a-.13,z(0)]];if(flip)v.reverse();g.quad(...v,CLOTH);}});
 for(const r of RAMPS){const y=groundHeightAt(r.x,r.z),sx=-r.dz,sz=r.dx,low=groundHeightAt(r.x-r.dx*r.length,r.z-r.dz*r.length);
  for(let i=0;i<8;i++){const o=(i-3.5)*.47,j=.05*Math.sin(i*5.1);beam(g,[r.x+sx*o-r.dx*(r.length+.25+j*3),low-.06,r.z+sz*o-r.dz*(r.length+.25+j*3)],[r.x+sx*o+r.dx*(.16+j),y+r.height-.06+j*.3,r.z+sz*o+r.dz*(.16+j)],[sx,sz],.44,.055,WOOD.map(v=>v*(.82+(i*5%4)*.10)));}
  for(const o of [-1.45,1.45])beam(g,[r.x+sx*(o-.2)-r.dx*.35,y-.3,r.z+sz*(o-.2)-r.dz*.35],[r.x+sx*(o+.2)-r.dx*.35,y-.3,r.z+sz*(o+.2)-r.dz*.35],[r.dx,r.dz],.5,r.height+.12,STONE);}
 return g;}
/** Fallen trunks across the way, drawn with the bark of the trees. */
export function makeRunLogs(){const g=new Geometry(),N=12;
 LOGS.forEach((l,n)=>{const sx=-l.dz,sz=l.dx,ring=k=>{const o=(k/8-.5)*2*(l.half+.6),x=l.x+sx*o,z=l.z+sz*o,r=l.radius*(1.12-.28*k/8),y=groundHeightAt(x,z)+r*.75;return Array.from({length:N},(_,i)=>{const a=i/N*Math.PI*2,q=r*(1+.05*Math.sin(i*2.1+k+n));return [x+l.dx*Math.cos(a)*q,y+Math.sin(a)*q,z+l.dz*Math.cos(a)*q];});};
  for(let k=0;k<8;k++){const a=ring(k),b=ring(k+1);for(let i=0;i<N;i++){const j=(i+1)%N;g.quad(a[i],a[j],b[j],b[i],[.15,.13,.11]);}}
  for(const [k,turn] of [[0,1],[8,0]]){const r=ring(k),m=[0,1,2].map(i=>r.reduce((s,p)=>s+p[i],0)/N);for(let i=0;i<N;i++){const j=(i+1)%N;g.triangle(m,turn?r[j]:r[i],turn?r[i]:r[j],[.34,.27,.18]);}}});
 return g;}
