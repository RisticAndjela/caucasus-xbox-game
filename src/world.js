import {inGroveLayout} from './dread-world.js';
// A fictional, hand-shaped Caucasus region. Coordinates are meters.
export const WORLD_SIZE = 3000;
export const HALF = WORLD_SIZE / 2;
export const TERRAIN_CELLS = 320;
export const LANDMARKS = [
  {id:'grove', name:'The silent grove', x:-500, z:250, type:'forest'},
  {id:'rave', name:'Abandoned stage', x:280, z:650, type:'rave'},
  {id:'camp', name:'Wrestling camp', x:550, z:760, type:'camp'},
  {id:'trailhead', name:'Trailhead', x:-220, z:870, type:'camp'},
  {id:'village', name:'Svaneti-inspired village', x:-1000, z:260, type:'ruins'},
  {id:'chapel', name:'Ushguli-inspired chapel', x:-1080, z:355, type:'chapel'},
  {id:'watchtower', name:'The old tower', x:-620, z:-760, type:'tower'},
  {id:'observatory', name:'Weather station', x:930, z:-580, type:'station'},
  {id:'summit', name:'Northern summit', x:0, z:-1160, type:'summit'},
  {id:'lake', name:'Alpine lake', x:1000, z:570, type:'lake'},
];
export const START = {x: 0, z: 520};
export const MONSTER_START = {x: -225, z: 320};
// Add more spawn objects here when the story calls for additional creatures.
export const MONSTER_SPAWNS = [{id:'forest_01', ...MONSTER_START}];
// Fictional danger areas; each radius and position can be tuned as the story develops.
export const FOG_ZONES = [
  {id:'shadow_woods',name:'Shadow woods',x:-430,z:-50,radius:230},
  {id:'old_tower',name:'The old tower',x:-620,z:-760,radius:250},
  {id:'northern_pass',name:'Northern pass',x:250,z:-870,radius:220},
];
export function fogStrengthAt(x,z){
  let strongest=0;
  for(const zone of FOG_ZONES){
    const distance=Math.hypot(x-zone.x,z-zone.z);
    const inner=zone.radius*.5;
    const t=Math.max(0,Math.min(1,(zone.radius-distance)/(zone.radius-inner)));
    strongest=Math.max(strongest,t*t*(3-2*t));
  }
  return strongest;
}
export const ROUTES = [
  [[0,520],[-220,870],[550,760],[1000,570]],
  [[0,520],[280,650],[550,760]],
  [[0,520],[-350,120],[-1000,260]],
  [[-350,120],[-620,-760],[0,-1160]],
  [[-350,120],[150,-220],[930,-580]],
  [[150,-220],[0,-1160]],
  [[550,760],[700,180],[930,-580]]
];
function segDistance(px,pz,ax,az,bx,bz) {
  const vx=bx-ax, vz=bz-az, wx=px-ax, wz=pz-az;
  const t=Math.max(0,Math.min(1,(wx*vx+wz*vz)/(vx*vx+vz*vz)));
  return Math.hypot(px-(ax+t*vx),pz-(az+t*vz));
}
export function distanceToTrail(x,z) {
  let d=1e9;
  for (const line of ROUTES) for(let i=1;i<line.length;i++) d=Math.min(d,segDistance(x,z,...line[i-1],...line[i]));
  return d;
}
function terrainNoise(x,z){const f=(a,b)=>{const n=Math.sin(a*127.1+b*311.7)*43758.5453;return n-Math.floor(n);},ix=Math.floor(x),iz=Math.floor(z),fx=x-ix,fz=z-iz,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);return (f(ix,iz)*(1-u)+f(ix+1,iz)*u)*(1-v)+(f(ix,iz+1)*(1-u)+f(ix+1,iz+1)*u)*v;}
function hill(x,z,cx,cz,width,height){return height*Math.exp(-((x-cx)**2+(z-cz)**2)/(width*width));}
export function heightAt(x,z){
  let h=8 + 6*Math.sin(x*.004)*Math.cos(z*.0033) + 3.0*Math.sin(x*.012+z*.006) + 1.8*Math.cos(x*.019-z*.014);
  h+=hill(x,z,-1280,-1180,310,150)+hill(x,z,520,-1370,320,190)+hill(x,z,1250,-1120,320,155);
  h+=hill(x,z,-1420,-400,280,130)+hill(x,z,-1300,1190,330,100)+hill(x,z,1350,1200,300,105);
  h+=hill(x,z,-620,-760,340,65)+hill(x,z,0,-1160,280,135)+hill(x,z,930,-580,350,45);
  h+=hill(x,z,-400,-340,260,240)+hill(x,z,600,-400,270,250);
  h+=hill(x,z,450,0,420,28)+hill(x,z,-1000,260,280,22);
  // Broken ridgelines replace the rounded hills while retaining a continuous height field.
  const alpine=Math.max(0,h-20);const ridges=Math.abs(Math.sin(x*.018+z*.007))*Math.abs(Math.cos(z*.019-x*.006));
  const crag=1-Math.abs(terrainNoise(x*.011,z*.011)*2-1);h+=alpine*(.48*ridges+.38*crag*crag)+1.15*Math.sin(x*.075)*Math.sin(z*.067);
  // High ground away from the trails breaks up into sharp rock, as in the trailer.
  return h+cragAt(x,z,h);
}
/** How much sharp rock is added to a height; none near trails and landmarks. */
export function cragAt(x,z,h){
  if(h<=62)return 0;
  const open=Math.min(1,Math.max(0,(distanceToTrail(x,z)-38)/60),Math.max(0,(Math.min(...LANDMARKS.map(p=>Math.hypot(p.x-x,p.z-z)))-80)/70)),high=Math.min(1,(h-62)/70)*open;
  if(high<=0)return 0;
  const edge=(f,k)=>{const n=1-Math.abs(terrainNoise(x*f+k,z*f-k)*2-1);return n*n;},broad=edge(.0125,3),mid=edge(.027,17);
  return high*(44*(broad-.35)+22*(mid-.4)*(.4+broad)+9*(edge(.058,31)-.4));
}
// Match the two triangles used by makeTerrain rather than the underlying
// continuous function, so characters stay on the visible ground mesh.
// Corner heights never change, so each one is computed once.
const cornerHeights=new Float64Array((TERRAIN_CELLS+1)**2).fill(NaN);
function cornerHeight(ix,iz){const i=ix*(TERRAIN_CELLS+1)+iz,h=cornerHeights[i];return h===h?h:(cornerHeights[i]=heightAt(-HALF+ix*WORLD_SIZE/TERRAIN_CELLS,-HALF+iz*WORLD_SIZE/TERRAIN_CELLS));}
export function groundHeightAt(x,z){
  const cells=TERRAIN_CELLS, step=WORLD_SIZE/cells;
  const ix=Math.max(0,Math.min(cells-1,Math.floor((x+HALF)/step)));
  const iz=Math.max(0,Math.min(cells-1,Math.floor((z+HALF)/step)));
  const x0=-HALF+ix*step,z0=-HALF+iz*step;
  const fx=Math.max(0,Math.min(1,(x-x0)/step)),fz=Math.max(0,Math.min(1,(z-z0)/step));
  const a=cornerHeight(ix,iz),b=cornerHeight(ix,iz+1),c=cornerHeight(ix+1,iz+1),d=cornerHeight(ix+1,iz);
  return fz>=fx ? a*(1-fz)+b*(fz-fx)+c*fx : a*(1-fx)+c*fz+d*(fx-fz);
}
export function terrainColor(x,z,h=heightAt(x,z)) {
  const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*Math.max(0,Math.min(1,t)));
  let color=[.19+.025*Math.sin(x*.01),.235+.02*Math.cos(z*.01),.20];
  color=blend(color,[.32,.35,.34],(h-35)/75);
  color=blend(color,[.53,.56,.55],(h-180)/100);
  const trail=distanceToTrail(x,z),track=Math.max(0,Math.min(1,(17-trail)/17));
  return blend(color,[.29,.29,.27],track*track*(3-2*track));
}
export function zoneName(x,z){
  const nearest=LANDMARKS.map(p=>({...p,d:Math.hypot(p.x-x,p.z-z)})).sort((a,b)=>a.d-b.d)[0];
  if(nearest.d<180) return nearest.name;
  if(z<-850)return 'Northern highlands';
  if(x<-450&&z<300)return 'The shadow woods';
  if(x>500)return 'Eastern wilderness';
  return 'Caucasus wilderness';
}
export function clampWorld(x){return Math.max(-HALF+12,Math.min(HALF-12,x));}
export function rng(seed=71){return function(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}

export class Geometry {
  constructor(){this.data=[];}
  triangle(a,b,c,color){
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    let nx=uy*vz-uz*vy, ny=uz*vx-ux*vz, nz=ux*vy-uy*vx; let m=Math.hypot(nx,ny,nz)||1;nx/=m;ny/=m;nz/=m;
    for(const p of [a,b,c])this.data.push(...p,nx,ny,nz,...color);
  }
  quad(a,b,c,d,color){this.triangle(a,b,c,color);this.triangle(a,c,d,color);}
  box(x,y,z,w,h,d,col){
    let x0=x-w/2,x1=x+w/2,y0=y,y1=y+h,z0=z-d/2,z1=z+d/2;
    this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],col);
    this.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],col);
    this.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],col);
    this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],col);
    this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],col);
    this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],col);
  }
  rock(x,y,z,r,h,col,random=Math.random){
    const n=8, lower=[],upper=[];
    for(let i=0;i<n;i++){const a=i*2*Math.PI/n,stretch=.75+random()*.5;lower.push([x+Math.cos(a)*r*stretch,y,z+Math.sin(a)*r*stretch]);upper.push([x+Math.cos(a+.15)*r*.62*stretch,y+h*(.5+random()*.35),z+Math.sin(a+.15)*r*.62*stretch]);}
    for(let i=0;i<n;i++){let j=(i+1)%n;this.quad(lower[i],lower[j],upper[j],upper[i],col);this.triangle(upper[i],upper[j],[x,y+h,z],col);}
  }
  cone(x,y,z,r,h,col,n=7,turn=0){
    const top=[x,y+h,z];
    for(let i=0;i<n;i++){let a=turn+i*Math.PI*2/n,b=turn+(i+1)*Math.PI*2/n;
      this.triangle([x+r*Math.cos(b),y,z+r*Math.sin(b)],[x+r*Math.cos(a),y,z+r*Math.sin(a)],top,col);
    }
  }
}
/** How thick the forest stands here, 0 to 1. Trees, ferns and the forest floor all follow it. */
export function woodland(x,z){return .5+.5*Math.sin(x*.021+Math.sin(z*.017)*2.4)*Math.cos(z*.019+Math.sin(x*.014)*1.9);}
// The renderer reads the vertex color as data: how much trail, how much
// undergrowth, and how much forest floor. Normals are smooth across cells.
function groundData(x,z,h){const track=Math.max(0,1-distanceToTrail(x,z)/17),low=Math.max(0,Math.min(1,(135-h)/80));return [track,low*(.55+.45*terrainNoise(x*.017,z*.017)),low*woodland(x,z)];}
export function makeTerrain(){
  const g=new Geometry(), n=TERRAIN_CELLS, step=WORLD_SIZE/n, corners=[];
  const corner=(i,j)=>{const key=i*(n+1)+j;if(corners[key])return corners[key];const x=-HALF+i*step,z=-HALF+j*step,h=heightAt(x,z),nx=heightAt(x-step,z)-heightAt(x+step,z),nz=heightAt(x,z-step)-heightAt(x,z+step),m=Math.hypot(nx,2*step,nz);return corners[key]=[x,h,z,nx/m,2*step/m,nz/m,...groundData(x,z,h)];};
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=corner(i,j),b=corner(i,j+1),c=corner(i+1,j+1),d=corner(i+1,j);g.data.push(...a,...b,...c,...a,...c,...d);}
  return g;
}
export function makeScenery(colliders={rocks:[],trees:[]}, rockGeometry=null, layers=null){
  const g=new Geometry(), random=rng(8414);
  const bark=layers?.bark||g, needles=layers?.needles||g, wall=layers?.wall||g, roof=layers?.roof||g, wood=layers?.wood||g;
  // Preserve the actual procedural rock triangles for player collision.
  function solidRock(x,y,z,r,h,color){
    const target=rockGeometry||g;
    const before=target.data.length;target.rock(x,y,z,r,h,color,random);
    const triangles=[];
    for(let i=before;i<target.data.length;i+=9)triangles.push(target.data[i],target.data[i+1],target.data[i+2]);
    colliders.rocks.push({kind:'mesh',asset:'procedural_rock',x,z,scale:r*2.7,angle:0,triangles:new Float32Array(triangles)});
  }
  // Broad areas left open for trails; no collision boxes hide the route.
  for(let i=0;i<750;i++){
    const x=(random()-.5)*(WORLD_SIZE-100),z=(random()-.5)*(WORLD_SIZE-100),h=groundHeightAt(x,z);
    if(inGroveLayout(x,z)||h>105||distanceToTrail(x,z)<28||Math.hypot(x-START.x,z-START.z)<65||LANDMARKS.some(p=>Math.hypot(p.x-x,p.z-z)<45))continue;
    let t=18+random()*18, r=4.2+random()*3.8;
    bark.box(x,h,z,1.3,t*.70,1.3,[.14,.13,.11]);
    colliders.trees.push({x,z,y:h,height:t});
    const c=[.065+random()*.02,.105+random()*.03,.075+random()*.02];
    for(let tier=0;tier<5;tier++){const q=tier/5;needles.cone(x,h+t*(.25+q*.65),z,r*(1-q*.72),t*(.42-q*.10),c,11);}
  }
  for(let i=0;i<550;i++){
    const x=(random()-.5)*2800,z=(random()-.5)*2800;
    if(inGroveLayout(x,z)||distanceToTrail(x,z)<16)continue;
    const h=groundHeightAt(x,z),s=2+random()*7;
    solidRock(x,h,z,s,s*(.4+random()*.7),[.25+random()*.07,.28+random()*.06,.27+random()*.05]);
  }
  // Small irregular boulders near the first trail add depth to the walkable 3D landscape.
  for(let i=0;i<110;i++){
    const x=(random()-.5)*420,z=START.z+(random()-.5)*420;
    if(inGroveLayout(x,z)||distanceToTrail(x,z)<14||Math.hypot(x-START.x,z-START.z)<22)continue;
    const y=groundHeightAt(x,z),r=1.1+random()*3.2;
    solidRock(x,y,z,r,r*(.35+random()*.55),[.24+random()*.07,.27+random()*.06,.25+random()*.06]);
  }
  buildTower(wall,-620,-760,g);
  // Simplified fictional landmarks inspired by the stone towers and chapels of Upper Svaneti.
  buildSvanTower(wall,-1085,205);buildSvanTower(wall,-925,235);buildChapel(wall,roof,wood,-1080,355);
  buildCabins(wall,550,760,3,roof,wood);buildCabins(wall,-1000,260,4,roof,wood);buildCabins(wall,930,-580,2,roof,wood);
  const sh=groundHeightAt(0,-1160); wood.box(0,sh,-1160,1.7,22,1.7,[.35,.32,.28]);wood.box(0,sh+15,-1160,10,1.5,1.5,[.35,.32,.28]);
  for(const p of LANDMARKS){ if(p.type==='tower'||p.type==='summit')continue; let y=groundHeightAt(p.x,p.z);wood.box(p.x+20,y,p.z,1.0,9,1.0,[.42,.37,.28]);wood.box(p.x+20,y+7,p.z,8,2.2,0.8,[.44,.40,.3]); }
  return g;
}
function buildTower(g,x,z,windowGeometry=g){
  const y=groundHeightAt(x,z), stone=[.33,.35,.33], dark=[.14,.15,.14];
  // An open south-facing doorway, so the landmark reads like the trailer.
  g.box(x,y,z-13,30,48,4,stone);g.box(x-13,y,z,4,48,26,stone);g.box(x+13,y,z,4,48,26,stone);
  g.box(x-10,y,z+13,8,48,4,stone);g.box(x+10,y,z+13,8,48,4,stone);g.box(x,y+19,z+13,13,29,4,stone);
  windowGeometry.box(x,y+22,z+15,5,9,.5,dark);windowGeometry.box(x,y+39,z+15,5,5,.5,dark);
  for(const dx of [-12,-4,4,12]) {g.box(x+dx,y+48,z-13,5,4,4,stone);g.box(x+dx,y+48,z+13,5,4,4,stone);}
  for(const dz of [-6,2,10]){g.box(x-13,y+48,z+dz,4,4,5,stone);g.box(x+13,y+48,z+dz,4,4,5,stone);}
}
// Two sagging slopes with deep eaves over stone gables; the ridge runs along x.
function gableRoof(roof,wall,x,y,z,w,d,h,color,stone){
  const eave=1.25,over=.95,n=8,thick=.32,half=d/2+eave,drop=h*eave/(d/2),L=w+over*2,sag=t=>-.42*Math.sin(Math.PI*t)+.07*Math.sin(t*23);
  for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,xa=x-L/2+L*a,xb=x-L/2+L*b,ya=y+h+sag(a),yb=y+h+sag(b),low=y-drop;
    for(const s of [1,-1]){const top=[[xa,ya,z],[xb,yb,z],[xb,low+sag(b)*.4,z+s*half],[xa,low+sag(a)*.4,z+s*half]],under=top.map(p=>[p[0],p[1]-thick,p[2]]);
      if(s>0){roof.quad(top[3],top[2],top[1],top[0],color);roof.quad(under[0],under[1],under[2],under[3],color);roof.quad(under[3],under[2],top[2],top[3],color);}
      else{roof.quad(top[0],top[1],top[2],top[3],color);roof.quad(under[3],under[2],under[1],under[0],color);roof.quad(top[3],top[2],under[2],under[3],color);}
      if(i===0)roof.quad(...(s>0?[top[0],under[0],under[3],top[3]]:[top[3],under[3],under[0],top[0]]),color);
      if(i===n-1)roof.quad(...(s>0?[top[2],under[2],under[1],top[1]]:[top[1],under[1],under[2],top[2]]),color);}}
  for(const s of [1,-1]){const gx=x+s*w/2,a=[gx,y,z+d/2],b=[gx,y,z-d/2],c=[gx,y+h-.25,z];if(s>0)wall.triangle(a,b,c,stone);else wall.triangle(b,a,c,stone);}
}
function buildCabins(g,x,z,count,roof=g,wood=g){
  for(let i=0;i<count;i++){
    const px=x+i*30-(count-1)*15,pz=z+((i%2)*24),y=groundHeightAt(px,pz);
    g.box(px,y,pz,18,10,13,[.29,.28,.25]);gableRoof(roof,g,px,y+10,pz,18,13,6.2,[.21,.19,.17],[.29,.28,.25]);g.box(px+5.2,y+10,pz-2.4,1.7,7.4,1.7,[.29,.28,.25]);
    wood.box(px,y+1,pz+6.6,3.2,5,.3,[.08,.09,.08]);
  }
}

function buildSvanTower(wall,x,z){const y=groundHeightAt(x,z),stone=[.33,.35,.33];wall.box(x,y,z,12,27,12,stone);wall.box(x,y+27,z,13,2,13,stone);}
function buildChapel(wall,roof,wood,x,z){const y=groundHeightAt(x,z);wall.box(x,y,z,18,10,12,[.37,.38,.36]);gableRoof(roof,wall,x,y+10,z,18,12,5.6,[.23,.22,.20],[.37,.38,.36]);wall.box(x,y+9,z-3,5,9.5,5,[.37,.38,.36]);roof.cone(x,y+18.5,z-3,4.1,4.6,[.23,.22,.20],4,Math.PI/4);wood.box(x,y+.4,z+6.1,3,4,.3,[.10,.08,.06]);}
