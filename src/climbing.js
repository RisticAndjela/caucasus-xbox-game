import {COLLISION_GRID_SIZE as SIZE,COLLISION_MAPS} from './collision-maps.js';

const maps=Object.fromEntries(Object.entries(COLLISION_MAPS).map(([name,encoded])=>{
  const data=atob(encoded), array=new Uint16Array(data.length/2);
  for(let i=0;i<array.length;i++)array[i]=data.charCodeAt(i*2)|(data.charCodeAt(i*2+1)<<8);
  return [name,array];
}));
const CELL=40;
const key=(x,z)=>`${Math.floor(x/CELL)},${Math.floor(z/CELL)}`;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

/** Spatially index the same placements and transforms that the renderer uses. */
export function createRockCollision(props){
  const cells=new Map();
  for(const prop of props){
    if(prop.kind!=='mesh'&&!maps[prop.asset])throw new Error('Missing collision map for '+prop.asset);
    const radius=prop.scale*.72+1,loX=Math.floor((prop.x-radius)/CELL),hiX=Math.floor((prop.x+radius)/CELL),loZ=Math.floor((prop.z-radius)/CELL),hiZ=Math.floor((prop.z+radius)/CELL);
    const p={...prop,cos:Math.cos(prop.angle),sin:Math.sin(prop.angle)};
    for(let x=loX;x<=hiX;x++)for(let z=loZ;z<=hiZ;z++){
      const k=`${x},${z}`;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(p);
    }
  }
  return cells;
}

/** Highest rock surface under a world-space point; undefined means no rock. */
function sampleProp(x,z,p){
    if(p.kind==='mesh'){
      let highest;const a=p.triangles;
      for(let i=0;i<a.length;i+=9){
        const ax=a[i],az=a[i+2],bx=a[i+3],bz=a[i+5],cx=a[i+6],cz=a[i+8];
        const determinant=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);
        if(Math.abs(determinant)<1e-9)continue;
        const u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/determinant;
        const v=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/determinant,w=1-u-v;
        if(u>=-1e-6&&v>=-1e-6&&w>=-1e-6){const h=u*a[i+1]+v*a[i+4]+w*a[i+7];if(highest===undefined||h>highest)highest=h;}
      }
      return highest;
    }
    const dx=(x-p.x)/p.scale,dz=(z-p.z)/p.scale;
    // Exact inverse of the Y rotation in game.js:model().
    const lx=p.cos*dx-p.sin*dz,lz=p.sin*dx+p.cos*dz;
    const ix=Math.floor((lx+.5)*SIZE),iz=Math.floor((lz+.5)*SIZE);
    if(ix<0||ix>=SIZE||iz<0||iz>=SIZE)return undefined;
    const height=maps[p.asset][iz*SIZE+ix];
    return height?p.y+(height-1)/65534*p.scale:undefined;
}
export function rockSurfaceAt(x,z,collision){
  let top;
  for(const p of collision.get(key(x,z))||[]){
    const y=sampleProp(x,z,p);if(y!==undefined&&(top===undefined||y>top))top=y;
  }
  return top;
}

/** Player footprint samples: conservative enough not to walk through a side. */
export function surfaceHeightAt(x,z,terrain,collision){
  let y=terrain(x,z);
  for(const [dx,dz] of [[0,0],[.28,0],[-.28,0],[0,.28],[0,-.28]]){
    const h=rockSurfaceAt(x+dx,z+dz,collision);
    if(h!==undefined)y=Math.max(y,h);
  }
  return y;
}

/** Look ahead for a nearby accessible top on a scanned rock.
 * The highest point is bounded so a vertical mountain wall cannot be scaled in one move. */
export function findRockLedge({x,z,feetY,yaw,terrain,collision}){
  const fx=Math.sin(yaw),fz=-Math.cos(yaw);
  for(let d=.65;d<=3.25;d+=.15){
    const tx=x+fx*d,tz=z+fz*d;
    const center=rockSurfaceAt(tx,tz,collision);
    if(center===undefined)continue;
    const h=surfaceHeightAt(tx,tz,terrain,collision),rise=h-feetY;
    if(rise<.55||rise>3.8||Math.abs(h-center)>.9)continue;
    // Land far enough inside the top to keep the player on the rock.
    const ax=tx+fx*.3,az=tz+fz*.3,ahead=rockSurfaceAt(ax,az,collision);
    if(ahead===undefined||Math.abs(ahead-h)>.8)continue;
    return {x:tx,z:tz,height:h,rise};
  }
  return null;
}

/** Continuous walking/jumping with step-up, walls, gravity-compatible descents and sliding.
 * The substeps avoid tunnelling during frame stalls and fast controller movement. */
export function moveAcrossSurface({x,z,feetY,grounded,dx,dz,terrain,collision,canScramble=()=>false}){
  const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.15));
  const sx=dx/count,sz=dz/count;
  let nx=x,nz=z,feet=feetY,blocked=false,stepped=false;
  const tryMove=(tx,tz,distance)=>{
    const now=surfaceHeightAt(nx,nz,terrain,collision),next=surfaceHeightAt(tx,tz,terrain,collision);
    // Permit escape if a save or teleport places the player inside a collider.
    const escaping=(collision.get(key(nx,nz))||[]).some(p=>
      (sampleProp(nx,nz,p)??-Infinity)>feet+.6 &&
      Math.hypot(tx-p.x,tz-p.z)>Math.hypot(nx-p.x,nz-p.z)+.00001);
    if(now>feet+.6 && (next<=now+.015||escaping)){nx=tx;nz=tz;return true;}
    // Marked trails allow a steeper, slow scramble. Off-trail slopes and all
    // tall rock faces still stop the player. Small stones have a .55 m step allowance.
    const slopeLimit=canScramble(nx,nz)&&canScramble(tx,tz)?3.4:1.2;
    if(grounded&&terrain(tx,tz)-terrain(nx,nz)>distance*slopeLimit+.008)return false;
    const allowable=grounded?.55+distance*1.05:.10;
    if(next>feet+allowable)return false;
    nx=tx;nz=tz;
    if(grounded&&next>feet){feet=next;stepped=true;}
    return true;
  };
  for(let i=0;i<count;i++){
    if(tryMove(nx+sx,nz+sz,Math.hypot(sx,sz)))continue;
    blocked=true;
    if(Math.abs(sx)>1e-8)tryMove(nx+sx,nz,Math.abs(sx));
    if(Math.abs(sz)>1e-8)tryMove(nx,nz+sz,Math.abs(sz));
  }
  return {x:nx,z:nz,feetY:feet,blocked,stepped};
}

// Limit movement on a steep slope according to the slope itself, not its zig-zag direction.
export function steepTrailSpeedFactor(gx,gz,dx,dz){
 const moving=Math.hypot(dx,dz);
 return moving>0&&Math.hypot(gx,gz)>1.2&&(gx*dx+gz*dz)/moving>.02?.72:1;
}
