// A denser body for people and the creature when they stand close, only on the full
// quality level. Nothing of it is stored: the triangles are cut from the ordinary model
// while the game runs, where the surface is round, and each new corner is laid on the curve
// that its neighbours' normals describe. Strands of hair come from hair.bin (tools/people/strands.py).
import {packedLayout} from './actor-assets.js';

/** near: drawn from this close; far: forgotten beyond this. */
export const CLOSE={near:13,ready:32,far:75};
// relief: pushes the skin out by a picture, so that ribs and sinews stand on the outline too.
export const closeUps={creature:{longest:.03,relief:'swell.jpg',depth:.006},
 dato:{hair:true},vakho:{hair:true},tamar:{hair:true},ana:{hair:true},maia:{hair:true},stranger:{hair:true},nino:{},luka:{},irakli:{},elene:{}};

const breath=()=>new Promise(r=>setTimeout(r));
/** Counted in a worker and handed to the graphics card a pose at a time, so that the picture never stops for it. */
export async function loadCloseUp(gl,name,mesh){
 const spec=closeUps[name];if(!spec||typeof Worker!=='function')return null;
 const base=new URL(`../assets/actors/${name}/`,import.meta.url).href,meta=await fetch(base+'actor.json').then(r=>r.json()),worker=new Worker(new URL('./close-worker.js',import.meta.url),{type:'module'});
 let made;try{made=await new Promise((done,fail)=>{worker.onmessage=e=>e.data.error?fail(Error(e.data.error)):done(e.data);worker.onerror=()=>fail(Error('Close-up failed: '+name));worker.postMessage({base,meta,layout:packedLayout(meta),spec});});}finally{worker.terminate();}
 if(made.body.vertices>65535&&!gl.getExtension('OES_element_index_uint'))return null;const parts=[];
 for(const {poses,uv,index,vertices} of Object.values(made)){const [buffer,uvBuffer,indexBuffer]=[0,1,2].map(()=>gl.createBuffer()),frameBytes=vertices*16;
  gl.bindBuffer(gl.ARRAY_BUFFER,uvBuffer);gl.bufferData(gl.ARRAY_BUFFER,uv,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexBuffer);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,index,gl.STATIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,poses.byteLength,gl.STATIC_DRAW);
  for(let k=0;k<meta.frames;k++){gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferSubData(gl.ARRAY_BUFFER,k*frameBytes,poses.subarray(k*frameBytes,(k+1)*frameBytes));await breath();}
  parts.push({...mesh,close:null,buffer,uvBuffer,indexBuffer,frameBytes,first:0,count:index.length,wide:index instanceof Uint32Array});}
 return {parts};}
export function freeCloseUp(gl,close){for(const p of close?.parts||[])for(const b of [p.buffer,p.uvBuffer,p.indexBuffer])gl.deleteBuffer(b);}
