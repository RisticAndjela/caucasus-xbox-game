import {loadPicture} from './textures.js';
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
export const packed={filip:{texture:'color.png',hair:true,arm:true,rest:8},creature:{texture:'color.jpg'},crow:{texture:'color.jpg'},sheep:{texture:'color.jpg'},deer:{texture:'color.jpg'},fox:{texture:'color.jpg'},wolf:{texture:'color.jpg'},sheepdog:{texture:'color.jpg'},raven:{texture:'color.jpg'},goat:{texture:'color.jpg'},bear:{texture:'color.jpg'},dato:{texture:'color.png',hair:true},vakho:{texture:'color.png',hair:true},nino:{texture:'color.png',hair:true},elene:{texture:'color.png',hair:true}};
export async function loadPackedActor(gl,name){
 const spec=packed[name];if(!spec)throw Error('Unknown actor asset');const base=`./assets/actors/${name}/`;
 const [meta,bytes]=await Promise.all([fetch(base+'actor.json').then(r=>{if(!r.ok)throw Error('Actor unavailable: '+name);return r.json();}),fetch(base+'actor.bin').then(r=>{if(!r.ok)throw Error('Actor unavailable: '+name);return r.arrayBuffer();})]);
 const layout=packedLayout(meta);if(bytes.byteLength!==layout.total)throw Error('Invalid actor: '+name);
 const upload=(target,data)=>{const b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,data,gl.STATIC_DRAW);return b;};
 const buffer=upload(gl.ARRAY_BUFFER,new Uint8Array(bytes,0,layout.uv)),uvBuffer=upload(gl.ARRAY_BUFFER,new Uint8Array(bytes,layout.uv,layout.index-layout.uv)),indexBuffer=upload(gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(bytes,layout.index));
 const held=spec.arm&&meta.grip?forearm(meta,bytes,layout):null,stub=spec.arm&&meta.parts?.armLost?stump(meta,bytes,layout):null,part=list=>list&&{indexBuffer:upload(gl.ELEMENT_ARRAY_BUFFER,list),first:0,count:list.length},arm=part(held);
 const [texture,relief]=await Promise.all([loadTexture(gl,base+spec.texture),loadTexture(gl,base+'normal.jpg').catch(()=>null)]);
 return {buffer,uvBuffer,indexBuffer,texture,normal:relief&&{texture:relief,ready:true},hair:!!spec.hair,count:meta.count,first:0,asset:true,packed:true,frameBytes:layout.frame,parts:meta.parts||{},grip:meta.grip,arm,stump:part(stub),rest:spec.rest};
}
// The right hand and sleeve alone, for the view through Filip's own eyes: every
// triangle close to the fist in the first pose, where the arm is held out.
function forearm(meta,bytes,layout){const at=new DataView(bytes),index=new Uint16Array(bytes.slice(layout.index)),[p]=meta.grip[0],[first,count]=meta.parts?.whole||[0,index.length],out=[];
 const near=v=>{const o=v*16,x=at.getFloat32(o,true),y=at.getFloat32(o+4,true),z=at.getFloat32(o+8,true);return z>.13&&x<-.06&&Math.hypot(x-p[0],y-p[1],z-p[2])<.48;};
 for(let i=first;i<first+count;i+=3)if(near(index[i])&&near(index[i+1])&&near(index[i+2]))out.push(index[i],index[i+1],index[i+2]);
 return joined(out,v=>[0,4,8].map(k=>at.getFloat32(v*16+k,true)),([x,y,z])=>Math.hypot(x-p[0],y-p[1],z-p[2])<.12);}
// Only the pieces that hang together with a chosen spot: the jacket's hem swings close by.
function joined(list,where,chosen){
 const piece=new Map(),root=k=>{while(piece.get(k)!==k)k=piece.get(k);return k;},places=list.map(v=>where(v).map(n=>n.toFixed(4)).join());
 for(const k of places)piece.set(k,k);for(let i=0;i<list.length;i+=3)for(const k of [places[i+1],places[i+2]])piece.set(root(k),root(places[i]));
 const pieces=new Set(list.flatMap((v,i)=>chosen(where(v))?[root(places[i])]:[]));return new Uint16Array(list.filter((v,i)=>pieces.has(root(places[i-i%3]))));}
// What is left of the left arm, from the closed sleeve up, standing still.
function stump(meta,bytes,layout){const at=new DataView(bytes),index=new Uint16Array(bytes.slice(layout.index)),[first,count]=meta.parts.armLost,out=[];
 const where=v=>[0,4,8].map(k=>at.getFloat32(8*layout.frame+v*16+k,true)),upper=v=>{const [x,y]=where(v);return x>.165&&y>1.2&&y<1.56;};
 for(let i=first;i<first+count;i+=3)if(upper(index[i])&&upper(index[i+1])&&upper(index[i+2]))out.push(index[i],index[i+1],index[i+2]);
 return joined(out,where,([x])=>x>.28);}
export function packedLayout(meta){const frame=meta.vertices*16,uv=frame*meta.frames,index=uv+meta.vertices*8;return {frame,uv,index,total:index+meta.count*2};}
export function actorPart(mesh,name){const [first,count]=mesh.parts[name];return {...mesh,first,count};}
function loadTexture(gl,url){
 const texture=gl.createTexture(),bind=()=>{gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,texture);};
 return loadPicture(url).then(img=>{bind();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);
  for(const [k,v] of [[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT]])gl.texParameteri(gl.TEXTURE_2D,k,v);img.close?.();return texture;});
}
