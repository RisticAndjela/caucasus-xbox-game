// CC0 pre-baked poses. Two vertex streams interpolate between frames on the GPU.
const specs={cow:{count:21000,texture:'color.png'},hiker:{count:26997,texture:'color.png'},man:{count:26997,texture:'color.png'},horse:{count:57048,texture:'color.jpg'}};
export async function loadActorAsset(gl,name){
 const spec=specs[name];if(!spec)throw Error('Unknown actor asset');const base=`./assets/actors/${name}/`;
 const r=await fetch(base+'frames.bin');if(!r.ok)throw Error('Actor frames unavailable: '+name);const bytes=await r.arrayBuffer();
 const frameBytes=spec.count*8*4;if(bytes.byteLength!==12*frameBytes)throw Error('Invalid actor frames: '+name);
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(bytes),gl.STATIC_DRAW);
 const texture=await loadTexture(gl,base+spec.texture);
 return {buffer,texture,count:spec.count,asset:true,frameBytes};
}
export function actorFrame(mesh,walking,time){const start=walking?0:8,count=walking?8:4,rate=walking?8:.8,t=Math.max(0,time)*rate,i=Math.floor(t)%count;return {...mesh,frame:start+i,nextFrame:start+(i+1)%count,blend:t-Math.floor(t)};}
// Made for this game by tools/pack_actor.py: shared vertices, indices, a normal
// map and several draw ranges.
export const packed={filip:{texture:'color.png',hair:true},creature:{texture:'color.jpg'},crow:{texture:'color.jpg'},sheep:{texture:'color.jpg'},deer:{texture:'color.jpg'},fox:{texture:'color.jpg'},wolf:{texture:'color.jpg'},sheepdog:{texture:'color.jpg'},raven:{texture:'color.jpg'},goat:{texture:'color.jpg'},bear:{texture:'color.jpg'},dato:{texture:'color.png',hair:true},vakho:{texture:'color.png',hair:true},nino:{texture:'color.png',hair:true},elene:{texture:'color.png',hair:true}};
export async function loadPackedActor(gl,name){
 const spec=packed[name];if(!spec)throw Error('Unknown actor asset');const base=`./assets/actors/${name}/`;
 const [meta,bytes]=await Promise.all([fetch(base+'actor.json').then(r=>{if(!r.ok)throw Error('Actor unavailable: '+name);return r.json();}),fetch(base+'actor.bin').then(r=>{if(!r.ok)throw Error('Actor unavailable: '+name);return r.arrayBuffer();})]);
 const layout=packedLayout(meta);if(bytes.byteLength!==layout.total)throw Error('Invalid actor: '+name);
 const upload=(target,data)=>{const b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,data,gl.STATIC_DRAW);return b;};
 const buffer=upload(gl.ARRAY_BUFFER,new Uint8Array(bytes,0,layout.uv)),uvBuffer=upload(gl.ARRAY_BUFFER,new Uint8Array(bytes,layout.uv,layout.index-layout.uv)),indexBuffer=upload(gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(bytes,layout.index));
 const [texture,relief]=await Promise.all([loadTexture(gl,base+spec.texture),loadTexture(gl,base+'normal.jpg').catch(()=>null)]);
 return {buffer,uvBuffer,indexBuffer,texture,normal:relief&&{texture:relief,ready:true},hair:!!spec.hair,count:meta.count,first:0,asset:true,packed:true,frameBytes:layout.frame,parts:meta.parts||{},grip:meta.grip};
}
export function packedLayout(meta){const frame=meta.vertices*16,uv=frame*meta.frames,index=uv+meta.vertices*8;return {frame,uv,index,total:index+meta.count*2};}
export function actorPart(mesh,name){const [first,count]=mesh.parts[name];return {...mesh,first,count};}
function loadTexture(gl,url){
 const texture=gl.createTexture(),bind=()=>{gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,texture);};
 return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>{bind();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);
  for(const [k,v] of [[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT]])gl.texParameteri(gl.TEXTURE_2D,k,v);resolve(texture);};img.onerror=()=>reject(Error('Actor texture unavailable: '+url));img.src=url;});
}
