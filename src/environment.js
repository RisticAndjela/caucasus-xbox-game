import {inGroveLayout} from './dread-world.js';
import {rng, groundHeightAt, distanceToTrail, START, LANDMARKS} from './world.js';

// 3D photogrammetry props, with deterministic placements and a strict draw budget.
// Terrain remains the source of truth for player movement and saved positions.
export const ENVIRONMENT_ASSETS = Object.freeze({
  rock_09: {size: 2.4, texture:'rock_09_diff_1k.jpg'},
  boulder_01: {size: 6.8, texture:'boulder_01_diff_1k.jpg'},
  mountainside: {size: 28, texture:'mountainside_diff_1k.jpg'},
  dead_tree_trunk_02: {size: 7, texture:'dead_tree_trunk_02_diff_1k.jpg'},
});

export function makeEnvironmentProps() {
  // A small curated trail-side composition makes the change visible from the start.
  const fixed = [
    ['boulder_01',-11,503,8,.5], ['rock_09',9,508,4.2,1.6],
    ['rock_09',-7,488,2.4,.2], ['boulder_01',15,480,7.5,2.4],
    ['dead_tree_trunk_02',-17,477,9,1.0], ['mountainside',-35,454,26,.35],
    ['boulder_01',22,445,9,2.9], ['rock_09',-14,433,3.8,.7],
  ];
  // Boulders taper underneath, so they sit deeper in the soil.
  const sunk=(asset,x,z,scale)=>groundHeightAt(x,z)-(asset==='boulder_01'?scale*.13:.2);
  const props=fixed.map(([asset,x,z,scale,angle])=>({asset,x,z,scale,angle,y:sunk(asset,x,z,scale)}));
  const random=rng(73025), types=['rock_09','rock_09','boulder_01','dead_tree_trunk_02'];
  for(let i=0;i<210;i++){
    const x=(random()-.5)*2750,z=(random()-.5)*2750;
    if(inGroveLayout(x,z)||distanceToTrail(x,z)<18 || Math.hypot(x-START.x,z-START.z)<95 ||
       LANDMARKS.some(p=>Math.hypot(x-p.x,z-p.z)<45))continue;
    const asset=types[Math.floor(random()*types.length)];
    const scale=ENVIRONMENT_ASSETS[asset].size*(.72+random()*.8);
    props.push({asset,x,z,scale,angle:random()*Math.PI*2,y:sunk(asset,x,z,scale)});
  }
  return props;
}

// Replace the old low-detail rocks with repeated instances of an actual scanned
// mesh. Use the exact same transforms for rendering and collision.
export function makeScannedSceneryRocks(legacyRocks){
 return legacyRocks.map((rock,i)=>({
  asset:'rock_09',x:rock.x,z:rock.z,y:groundHeightAt(rock.x,rock.z)-.12,
  scale:rock.scale*(.94+(i%5)*.035),angle:((i*2.399963229728653)% (2*Math.PI)),
 }));
}

// A failed asset fetch leaves the original scenery intact; the game still works offline
// when the complete package is run from a local HTTP server.
export async function loadEnvironmentMesh(gl, name) {
  const spec=ENVIRONMENT_ASSETS[name];
  if(!spec) throw new Error(`Unknown environment model: ${name}`);
  const base=`./assets/polyhaven/${name}/`;
  const response=await fetch(base+'game_mesh.bin');
  if(!response.ok) throw new Error(`Unable to load ${name}`);
  const bytes=await response.arrayBuffer();
  if(!bytes.byteLength || bytes.byteLength%96!==0) throw new Error(`Invalid triangle mesh: ${name}`);
  const upload=data=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);return b;};
  const buffer=upload(bytes),far=await fetch(base+'game_mesh_far.bin').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
  const texture=gl.createTexture();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([120,120,120,255]));
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
  await new Promise((resolve,reject)=>{
    const img=new Image();img.onload=()=>{gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);resolve();};
    img.onerror=()=>reject(new Error(`Unable to load texture for ${name}`));
    img.src=base+'textures/'+spec.texture;
  });
  const mesh={buffer,texture,count:bytes.byteLength/32,asset:true,normal:loadRelief(gl,base+'textures/'+spec.texture.replace('_diff_','_nor_gl_'))};
  mesh.far=far&&far.byteLength%96===0?{...mesh,buffer:upload(far),count:far.byteLength/32,normal:null}:mesh;
  return mesh;
}
// The scan's own normal map; until it arrives the rock is simply lit without it.
function loadRelief(gl,url){const relief={texture:gl.createTexture(),ready:false},img=new Image();
  img.onload=()=>{gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,relief.texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);relief.ready=true;};
  img.onerror=()=>console.warn('Relief unavailable:',url);img.src=url;return relief;}
