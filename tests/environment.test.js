import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {ENVIRONMENT_ASSETS,makeEnvironmentProps,loadEnvironmentMesh} from '../src/environment.js';
import {groundHeightAt} from '../src/world.js';

test('scanned scenery has deterministic grounded positions and valid assets',()=>{
  const props=makeEnvironmentProps();
  assert.deepEqual(props,makeEnvironmentProps());
  assert.ok(props.length>80);
  assert.ok(new Set(props.map(p=>p.asset)).size===4);
  for(const p of props){
    assert.ok(ENVIRONMENT_ASSETS[p.asset]);
    // Boulders taper underneath and are sunk with their size; the rest sit just below the surface.
    assert.ok(Math.abs(p.y-(groundHeightAt(p.x,p.z)-(p.asset==='boulder_01'?p.scale*.13:.2)))<1e-8);
    assert.ok(Number.isFinite(p.scale)&&p.scale>0);
  }
});

test('all packaged scenery meshes contain finite 3D triangles and textures',()=>{
  for(const [name,spec] of Object.entries(ENVIRONMENT_ASSETS)){
    const path=`assets/polyhaven/${name}/game_mesh.bin`, bytes=fs.readFileSync(path);
    assert.ok(bytes.byteLength>1000 && bytes.byteLength%96===0, name);
    const data=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/4);
    assert.ok(data.every(Number.isFinite),name);
    let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
    for(let i=0;i<data.length;i+=8)for(let j=0;j<3;j++){min[j]=Math.min(min[j],data[i+j]);max[j]=Math.max(max[j],data[i+j]);}
    assert.ok(max.every((v,i)=>v-min[i]>.01),name);
    assert.ok(Math.abs(min[1])<.001,name);
    assert.ok(fs.statSync(`assets/polyhaven/${name}/textures/${spec.texture}`).size>1000);
  }
});

test('missing environment asset fails cleanly without a GPU allocation',async()=>{
  const original=globalThis.fetch;
  try{globalThis.fetch=async()=>({ok:false});await assert.rejects(loadEnvironmentMesh({},'rock_09'),/Unable to load/);}
  finally{globalThis.fetch=original;}
});

test('a complete model loads triangle data and its own texture into the renderer',async()=>{
  const originalFetch=globalThis.fetch,originalImage=globalThis.Image;
  const calls=[];
  try{
    globalThis.fetch=async path=>{const b=fs.readFileSync(path);return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};};
    globalThis.Image=class{set src(path){assert.ok(fs.existsSync(path));this.onload();}};
    const gl={ARRAY_BUFFER:1,STATIC_DRAW:2,TEXTURE4:3,TEXTURE_2D:4,RGBA:5,UNSIGNED_BYTE:6,TEXTURE_MIN_FILTER:7,TEXTURE_MAG_FILTER:8,TEXTURE_WRAP_S:9,TEXTURE_WRAP_T:10,LINEAR:11,LINEAR_MIPMAP_LINEAR:12,REPEAT:13,
      createBuffer:()=>({}),createTexture:()=>({}),bindBuffer(){},bufferData:(...a)=>calls.push(['buffer',a[1].length]),
      activeTexture(){},bindTexture(){},texImage2D:(...a)=>calls.push(['texture',a.length]),texParameteri(){},generateMipmap(){}};
    const mesh=await loadEnvironmentMesh(gl,'rock_09');
    assert.equal(mesh.asset,true);
    assert.equal(mesh.count,fs.statSync('assets/polyhaven/rock_09/game_mesh.bin').size/32);
    assert.ok(calls.some(c=>c[0]==='buffer'));
    // A placeholder, the color texture and the relief map.
    assert.equal(calls.filter(c=>c[0]==='texture').length,3);assert.ok(mesh.far.count<mesh.count);
  } finally{globalThis.fetch=originalFetch;globalThis.Image=originalImage;}
});
