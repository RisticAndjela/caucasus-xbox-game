import {loadPicture} from './textures.js';
import {loading} from './loading.js';
import {createSkeleton,readSkin,boneRows,laySkin} from './skeleton.js';
// Two vertex streams interpolate between baked poses on the GPU.
export function actorFrame(mesh,walking,time){const start=walking?0:8,count=walking?8:4,rate=walking?8:.8,t=Math.max(0,time)*rate,i=Math.floor(t)%count;return {...mesh,frame:start+i,nextFrame:start+(i+1)%count,blend:t-Math.floor(t)};}
// Made for this game by tools/pack_actor.py: shared vertices, indices, a normal
// map and several draw ranges.
// neck: from this height to that one a turned head carries the body along, and how
// far forward the neck stands. near: loaded only while Filip is in that part of the map.
const jpg={texture:'color.jpg'},person=(low,high,z,more={})=>({...jpg,near:true,neck:[low,high,z],...more});
export const packed={filip:{first:true,texture:'color.webp',hair:true,arm:true,rest:1,moves:true},hand:jpg,creature:jpg,crow:jpg,sheep:jpg,deer:jpg,fox:jpg,wolf:jpg,sheepdog:jpg,raven:jpg,goat:jpg,bear:jpg,
 dato:person(1.36,1.46,.06),vakho:person(1.45,1.55,-.01),nino:person(1.36,1.46,.04),tamar:person(1.30,1.38,-.01),luka:person(1.52,1.62,-.02),ana:person(1.40,1.48,-.06),maia:person(1.38,1.47,-.02),irakli:person(1.48,1.57,-.08),
 elene:person(1.05,1.12,0,{texture:'color.webp',hair:true,near:false}),stranger:person(1.50,1.57,-.02,{near:false}),cow:{...jpg,near:true},horse:{...jpg,near:true},saddled:{...jpg,near:true}};
export async function loadPackedActor(gl,name){
 const spec=packed[name];if(!spec)throw Error('Unknown actor asset');const base=`./assets/actors/${name}/`;
 if(!spec.first)await loading.opened;
 const [meta,bytes]=await Promise.all([fetch(base+'actor.json').then(r=>{if(!r.ok)throw Error('Actor unavailable: '+name);return r.json();}),loading.track(fetch(base+'actor.bin').then(r=>{if(!r.ok)throw Error('Actor unavailable: '+name);return r.arrayBuffer();}))]);
 const layout=packedLayout(meta);if(bytes.byteLength!==layout.total)throw Error('Invalid actor: '+name);
 const bones=spec.moves?await loadSkeleton(gl,base,meta,new Uint16Array(bytes.slice(layout.index))):null;
 const upload=(target,data)=>{const b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,data,gl.STATIC_DRAW);return b;};
 const buffer=upload(gl.ARRAY_BUFFER,new Uint8Array(bytes,0,layout.uv)),uvBuffer=upload(gl.ARRAY_BUFFER,new Uint8Array(bytes,layout.uv,layout.index-layout.uv)),indexBuffer=upload(gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(bytes,layout.index));
 const held=spec.arm&&meta.grip?forearm(meta,bytes,layout):null,stub=spec.arm&&meta.parts?.armLost?stump(meta,bytes,layout):null,part=list=>list&&{indexBuffer:upload(gl.ELEMENT_ARRAY_BUFFER,list),first:0,count:list.length},arm=part(held);
 const [texture,relief]=await Promise.all([loadTexture(gl,base+spec.texture,spec.first),loadTexture(gl,base+'normal.jpg',spec.first).catch(()=>null)]);
 return {buffer,uvBuffer,indexBuffer,texture,normal:relief&&{texture:relief,ready:true},hair:!!spec.hair,count:meta.count,first:0,asset:true,packed:true,frameBytes:layout.frame,parts:meta.parts||{},grip:meta.grip,arm,stump:part(stub),rest:spec.rest,neck:spec.neck,...bones};
}
// Filip is posed while the game runs. Everything drawn of him in motion comes from `posed`,
// one pose that is written anew; the baked ones (his arm held out, standing) stay for the marks and the view through his eyes.
async function loadSkeleton(gl,base,meta,index){
 const get=(file,as)=>loading.track(fetch(base+file).then(r=>{if(!r.ok)throw Error('Actor unavailable: '+base+file);return r[as]();})),[about,motion,bytes]=await Promise.all([get('motion.json','json'),get('motion.bin','arrayBuffer'),get('skin.bin','arrayBuffer')]);
 const skin=readSkin(bytes);if(skin.count!==meta.vertices)throw Error('Invalid skin: '+base);const posed=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,posed);gl.bufferData(gl.ARRAY_BUFFER,skin.out.byteLength,gl.DYNAMIC_DRAW);
 // His arms alone, for the view through his eyes while he climbs: triangles that follow an arm more than anything else.
 const skeleton=createSkeleton(about,new Int16Array(motion)),arms={};
 for(const side of ['l','r']){const mine=new Set(['upperarm_','lowerarm_','hand_','fingers_','tips_'].map(n=>skeleton.index[n+side])),of=v=>mine.has(skin.joint[v*4]),list=[];for(let i=0;i<index.length;i+=3)if(of(index[i])&&of(index[i+1])&&of(index[i+2]))list.push(index[i],index[i+1],index[i+2]);
  const b=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(list),gl.STATIC_DRAW);arms[side]={indexBuffer:b,first:0,count:list.length};}
 return {skeleton,skin,posed,arms};}
export function layPose(gl,mesh){laySkin(mesh.skin,boneRows(mesh.skeleton));gl.bindBuffer(gl.ARRAY_BUFFER,mesh.posed);gl.bufferData(gl.ARRAY_BUFFER,mesh.skin.out,gl.DYNAMIC_DRAW);}
/** The whole of him, or what is left, in the pose laid last. */
export function posedArm(mesh,side){return {...mesh,...mesh.arms[side],body:mesh.posed,frame:0,nextFrame:0,blend:0};}
export function posedPart(mesh,name){return {...actorPart(mesh,name),body:mesh.posed,frame:0,nextFrame:0,blend:0};}
export function freeActor(gl,mesh){for(const b of [mesh.buffer,mesh.uvBuffer,mesh.indexBuffer])gl.deleteBuffer(b);gl.deleteTexture(mesh.texture);if(mesh.normal)gl.deleteTexture(mesh.normal.texture);}
// The right sleeve alone, for the view through Filip's own eyes (the fist in it is a
// model of its own, `hand`): every triangle of cloth close to the fist in the first pose, where the arm is held out.
function forearm(meta,bytes,layout){const at=new DataView(bytes),index=new Uint16Array(bytes.slice(layout.index)),[p]=meta.grip[0],[first,count]=meta.parts?.whole||[0,index.length],out=[];
 const cloth=v=>{const u=at.getFloat32(layout.uv+v*8,true),w=at.getFloat32(layout.uv+v*8+4,true);return !(u>.25&&u<.5&&w>.75);};
 const near=v=>{const o=v*16,x=at.getFloat32(o,true),y=at.getFloat32(o+4,true),z=at.getFloat32(o+8,true);return cloth(v)&&z>.13&&x<-.06&&Math.hypot(x-p[0],y-p[1],z-p[2])<.48;};
 for(let i=first;i<first+count;i+=3)if(near(index[i])&&near(index[i+1])&&near(index[i+2]))out.push(index[i],index[i+1],index[i+2]);
 return joined(out,v=>[0,4,8].map(k=>at.getFloat32(v*16+k,true)),([x,y,z])=>Math.hypot(x-p[0],y-p[1],z-p[2])<.17);}
// Only the pieces that hang together with a chosen spot: the jacket's hem swings close by.
function joined(list,where,chosen){
 const piece=new Map(),root=k=>{while(piece.get(k)!==k)k=piece.get(k);return k;},places=list.map(v=>where(v).map(n=>n.toFixed(4)).join());
 for(const k of places)piece.set(k,k);for(let i=0;i<list.length;i+=3)for(const k of [places[i+1],places[i+2]])piece.set(root(k),root(places[i]));
 const pieces=new Set(list.flatMap((v,i)=>chosen(where(v))?[root(places[i])]:[]));return new Uint16Array(list.filter((v,i)=>pieces.has(root(places[i-i%3]))));}
// What is left of the left arm, from the closed sleeve up, standing still.
function stump(meta,bytes,layout){const at=new DataView(bytes),index=new Uint16Array(bytes.slice(layout.index)),[first,count]=meta.parts.armLost,out=[];
 const where=v=>[0,4,8].map(k=>at.getFloat32(layout.frame+v*16+k,true)),upper=v=>{const [x,y]=where(v);return x>.165&&y>1.2&&y<1.56;};
 for(let i=first;i<first+count;i+=3)if(upper(index[i])&&upper(index[i+1])&&upper(index[i+2]))out.push(index[i],index[i+1],index[i+2]);
 return joined(out,where,([x])=>x>.28);}
export function packedLayout(meta){const frame=meta.vertices*16,uv=frame*meta.frames,index=uv+meta.vertices*8;return {frame,uv,index,total:index+meta.count*2};}
export function actorPart(mesh,name){const [first,count]=mesh.parts[name];return {...mesh,first,count};}
function loadTexture(gl,url,urgent){
 const texture=gl.createTexture(),bind=()=>{gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,texture);};
 return loadPicture(url,urgent).then(img=>{bind();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);
  for(const [k,v] of [[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT]])gl.texParameteri(gl.TEXTURE_2D,k,v);img.close?.();return texture;});
}
