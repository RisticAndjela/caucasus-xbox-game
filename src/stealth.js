import {treesIn} from './foliage.js';
// World-space visibility against height-field terrain, scanned rocks, trunks and
// the visible cover rocks. The same world geometry is used by the game.
function segmentCircle(a,b,c,r){const dx=b.x-a.x,dz=b.z-a.z,len2=dx*dx+dz*dz;if(len2<1e-8)return null;const t=((c.x-a.x)*dx+(c.z-a.z)*dz)/len2;if(t<=.02||t>=.98)return null;return Math.hypot(a.x+dx*t-c.x,a.z+dz*t-c.z)<r?t:null;}
export function hasClearSight(a,b,{terrain,rock=()=>undefined,trees=[],covers=[],blocked=()=>false}){
 const distance=Math.hypot(b.x-a.x,b.z-a.z);if(distance<.5)return true;
 if(blocked(a,b))return false;
 const steps=Math.max(2,Math.ceil(distance));
 for(let i=1;i<steps;i++){const t=i/steps,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,ray=a.y+(b.y-a.y)*t;
  const ground=terrain(x,z),r=rock(x,z);if(ground>ray-.08||(r!==undefined&&r>ray-.08))return false;
 }
 for(const tree of treesIn(trees,Math.min(a.x,b.x)-1,Math.min(a.z,b.z)-1,Math.max(a.x,b.x)+1,Math.max(a.z,b.z)+1)){const t=segmentCircle(a,b,tree,.8);if(t!==null){const ray=a.y+(b.y-a.y)*t;if(ray<terrain(tree.x,tree.z)+(tree.height||18)*.7)return false;}}
 for(const cover of covers){if(cover.kind!=='cover')continue;const t=segmentCircle(a,b,cover,2.2);if(t!==null){const ray=a.y+(b.y-a.y)*t;if(ray<terrain(cover.x,cover.z)+3.4)return false;}}
 return true;
}
// Approximate the visible cover meshes as solid round obstacles. If an old save
// starts inside one, allow movement outward rather than trapping the player.
export function resolveCoverMotion(x,z,dx,dz,covers=[]){return resolveCircleMotion(x,z,dx,dz,covers.filter(o=>o.kind==='cover').map(o=>({x:o.x,z:o.z,radius:2.5})));}
export function resolveCircleMotion(x,z,dx,dz,circles){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.15)),sx=dx/n,sz=dz/n;let px=x,pz=z,blocked=false;
 function allowed(nx,nz){for(const o of circles){const before=Math.hypot(px-o.x,pz-o.z),after=Math.hypot(nx-o.x,nz-o.z);if(after<o.radius&&after<before-1e-7)return false;}return true;}
 for(let i=0;i<n;i++){if(allowed(px+sx,pz+sz)){px+=sx;pz+=sz;}else{blocked=true;if(allowed(px+sx,pz))px+=sx;if(allowed(px,pz+sz))pz+=sz;}}
 return {x:px,z:pz,blocked};
}
// People, animals and creatures as solid bodies. Sizes include the mover's own.
const LARGE=new Set(['cow','horse']);
export function bodyRadius(o){return o.kind==='npc'?(LARGE.has(o.role)?1.35:o.role==='child'?.6:.75):1.2;}
export function bodiesNear(x,z,npcs,monsters,self=null){
 return [...npcs.filter(n=>n!==self),...monsters.filter(m=>m!==self&&!['dead','emerging'].includes(m.state))]
  .filter(o=>Math.hypot(o.x-x,o.z-z)<6).map(o=>({x:o.x,z:o.z,radius:bodyRadius(o)}));
}
