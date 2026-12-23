// CC0 pre-baked poses. Two vertex streams interpolate between frames on the GPU.
const specs={monster:{count:57642,texture:'color.jpg'},cow:{count:21000,texture:'color.png'},hiker:{count:26997,texture:'color.png'},man:{count:26997,texture:'color.png'},horse:{count:57048,texture:'color.jpg'}};
export async function loadActorAsset(gl,name){
 const spec=specs[name];if(!spec)throw Error('Unknown actor asset');const base=`./assets/actors/${name}/`;
 const r=await fetch(base+'frames.bin');if(!r.ok)throw Error('Actor frames unavailable: '+name);const bytes=await r.arrayBuffer();
 const frameBytes=spec.count*8*4;if(bytes.byteLength!==12*frameBytes)throw Error('Invalid actor frames: '+name);
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(bytes),gl.STATIC_DRAW);
 const texture=gl.createTexture();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([120,120,120,255]));
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
 await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>{gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);resolve();};img.onerror=()=>reject(Error('Actor texture unavailable: '+name));img.src=base+spec.texture;});
 return {buffer,texture,count:spec.count,asset:true,frameBytes};
}
export function actorFrame(mesh,walking,time){const start=walking?0:8,count=walking?8:4,rate=walking?8:.8,t=Math.max(0,time)*rate,i=Math.floor(t)%count;return {...mesh,frame:start+i,nextFrame:start+(i+1)%count,blend:t-Math.floor(t)};}
