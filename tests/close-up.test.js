import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {packed,packedLayout} from '../src/actor-assets.js';
import {CLOSE,closeUps} from '../src/close-up.js';
import {planCuts,readHair,hairShape,buildCloseUp} from '../src/close-cuts.js';
import {makeTerrain,groundHeightAt,distanceToTrail,TERRAIN_CELLS,WORLD_SIZE,HALF} from '../src/world.js';
import {chunkTerrain,visibleRanges,CHUNK} from '../src/view.js';
import {buildPeaks} from '../src/peaks.js';

const read=(name,file)=>{const b=readFileSync(new URL(`../assets/actors/${name}/${file}`,import.meta.url));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);};
const actor=name=>{const meta=JSON.parse(readFileSync(new URL(`../assets/actors/${name}/actor.json`,import.meta.url)));return {meta,bytes:read(name,'actor.bin'),layout:packedLayout(meta)};};

test('a round tetrahedron is cut without opening a gap',()=>{
 const s=1/Math.sqrt(3),p=[s,s,s, s,-s,-s, -s,s,-s, -s,-s,s],index=[0,1,2,0,3,1,0,2,3,1,3,2],plan=planCuts(p,p,index);
 assert.ok(plan.index.length>index.length*4);
 const edges=new Map(),key=i=>[0,1,2].map(k=>plan.pos[i*3+k].toFixed(6)).join();
 for(let i=0;i<plan.index.length;i+=3)for(const [a,b] of [[0,1],[1,2],[2,0]]){const k=[key(plan.index[i+a]),key(plan.index[i+b])].sort().join('|');edges.set(k,(edges.get(k)||0)+1);}
 assert.ok([...edges.values()].every(n=>n===2),'every edge has a triangle on both sides');
});

test('close bodies are denser, keep their poses and stay within reach of the ordinary body',()=>{
 for(const name of ['creature','dato']){const {meta,bytes,layout}=actor(name),spec=closeUps[name],{body,hair}=buildCloseUp({meta,bytes,layout,spec,hairBytes:spec.hair?read(name,'hair.bin'):null}),before=meta.count/3,after=body.index.length/3;
  assert.ok(after>before*2.5&&after<160000,`${name}: ${before} to ${after}`);assert.equal(body.poses.length,body.vertices*16*meta.frames);
  const old=new DataView(bytes),now=new DataView(body.poses.buffer);for(const k of [0,meta.frames-1])for(const v of [0,meta.vertices>>1,meta.vertices-1])for(let c=0;c<3;c++)assert.ok(Math.abs(old.getFloat32(k*layout.frame+v*16+c*4,true)-now.getFloat32((k*body.vertices+v)*16+c*4,true))<1e-6);
  if(hair){let top=0;for(let i=0;i<hair.vertices;i++)top=Math.max(top,Math.abs(now.byteLength&&new DataView(hair.poses.buffer).getFloat32(i*16+4,true)));assert.ok(top<1.85);}}
});

test('every head of hair fits its body and 16-bit corners',()=>{
 for(const [name,spec] of Object.entries(closeUps)){assert.ok(packed[name]);if(spec.relief)assert.ok(existsSync(new URL(`../assets/actors/${name}/${spec.relief}`,import.meta.url)));if(!spec.hair)continue;
  const {meta}=actor(name),h=readHair(read(name,'hair.bin')),shape=hairShape(h);assert.equal(h.turns,meta.frames);assert.ok(shape.count<65536,name);assert.ok(h.anchor.every(a=>a<meta.vertices));}
 assert.ok(CLOSE.near<CLOSE.ready&&CLOSE.ready<CLOSE.far);
});

test('the fine peaks replace whole cells, meet the ground without a gap and stay away from trails',()=>{
 const data=makeTerrain().data,ground=chunkTerrain(data),peaks=buildPeaks(data,CHUNK),rough=ground.rough.reduce((s,v)=>s+v,0),total=(ranges)=>ranges.reduce((s,r)=>s+r.count,0),all=()=>true;
 assert.ok(rough>1000&&rough<TERRAIN_CELLS**2*.2);assert.equal(peaks.index.length,rough*96);
 assert.equal(total(visibleRanges(ground.chunks,all))/6,TERRAIN_CELLS**2);assert.equal(total(visibleRanges(ground.chunks,all,'plain'))/6+rough,TERRAIN_CELLS**2);
 const step=WORLD_SIZE/TERRAIN_CELLS;let border=0;
 for(let i=0;i<peaks.data.length;i+=9*7){const [x,y,z]=[0,1,2].map(k=>peaks.data[i+k]);assert.ok(distanceToTrail(x,z)>24);
  const u=(x+HALF)/step,v=(z+HALF)/step,ci=Math.floor(u),cj=Math.floor(v);if(Math.abs(u-Math.round(u))<1e-4&&Math.round(u)>0&&Math.round(u)<TERRAIN_CELLS){const c=Math.round(u),j=Math.min(TERRAIN_CELLS-1,cj);if(!ground.rough[(c-1)*TERRAIN_CELLS+j]!==!ground.rough[c*TERRAIN_CELLS+j]&&v%1>.01){border++;assert.ok(Math.abs(y-groundHeightAt(x,z))<.02);}}}
 assert.ok(border>20);
});
