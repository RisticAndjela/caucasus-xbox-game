// The sums behind src/close-up.js, without any drawing: they run in a worker (src/close-worker.js).
const BEND=.00022,PASSES=3,ROUND=.8,HEAD=1.62;

// How far the middle of an edge stands from the straight line, by the normals at its ends.
function bulge(p,n,a,b,out){
 let dx=p[b*3]-p[a*3],dy=p[b*3+1]-p[a*3+1],dz=p[b*3+2]-p[a*3+2];
 const along=(dx*n[a*3]+dy*n[a*3+1]+dz*n[a*3+2])*.25*ROUND,back=-(dx*n[b*3]+dy*n[b*3+1]+dz*n[b*3+2])*.25*ROUND,length=Math.hypot(dx,dy,dz);
 let x=-along*n[a*3]-back*n[b*3],y=-along*n[a*3+1]-back*n[b*3+1],z=-along*n[a*3+2]-back*n[b*3+2];
 const size=Math.hypot(x,y,z),most=length*.16;if(size>most){const s=most/size;x*=s;y*=s;z*=s;}
 out[0]=x;out[1]=y;out[2]=z;out[3]=Math.min(size,most);out[4]=length;return out;}

/** Which edges to cut, from one pose. Returns the new corners as pairs of older ones, and the triangles. */
export function planCuts(p,n,index,{longest=Infinity,passes=PASSES,bend=BEND}={}){
 const pos=Array.from(p),nor=Array.from(n),parents=[],first=p.length/3,side=[0,0,0,0,0];let tris=Array.from(index),count=first;
 // Both copies of a corner on a seam of the picture must decide alike, or the skin would tear.
 const places=new Map(),place=[];const placeOf=i=>place[i]??=(k=>places.get(k)??(places.set(k,places.size),places.size-1))([0,1,2].map(k=>Math.round(pos[i*3+k]*2e5)).join());
 for(let pass=0;pass<passes;pass++){
  const verdict=new Map(),middle=new Map();
  const cut=(a,b)=>{const u=placeOf(a),v=placeOf(b),key=u<v?u*4194304+v:v*4194304+u;let yes=verdict.get(key);if(yes===undefined){bulge(pos,nor,a,b,side);yes=u!==v&&(side[3]>bend||side[4]>longest);verdict.set(key,yes);}if(!yes)return -1;
   const own=a<b?a*4194304+b:b*4194304+a;let m=middle.get(own);if(m===undefined){m=count++;middle.set(own,m);bulge(pos,nor,a,b,side);const q=[0,1,2].map(k=>nor[a*3+k]+nor[b*3+k]),l=Math.hypot(...q)||1;for(let k=0;k<3;k++){pos.push((pos[a*3+k]+pos[b*3+k])/2+side[k]);nor.push(q[k]/l);}parents.push(a,b);}return m;};
  const next=[];let any=false;
  for(let i=0;i<tris.length;i+=3){const a=tris[i],b=tris[i+1],c=tris[i+2],x=cut(a,b),y=cut(b,c),z=cut(c,a),s=(x>=0)+(y>=0)+(z>=0);if(s)any=true;
   if(!s)next.push(a,b,c);else if(s===3)next.push(a,x,z,x,b,y,z,y,c,x,y,z);
   else if(s===1){if(x>=0)next.push(a,x,c,x,b,c);else if(y>=0)next.push(b,y,a,y,c,a);else next.push(c,z,b,z,a,b);}
   else if(x<0)next.push(c,z,y,z,a,b,z,b,y);else if(y<0)next.push(a,x,z,x,b,c,x,c,z);else next.push(b,y,x,y,c,a,y,a,x);}
  tris=next;if(!any)break;}
 return {first,count,parents:new Uint32Array(parents),index:new Uint32Array(tris),pos,places:()=>{for(let i=0;i<count;i++)placeOf(i);return {of:place,count:places.size};}};}

/** One pose with its new corners, in the packed layout (three floats, four signed bytes). */
export function layCuts(plan,view,offset,push){
 const {first,count,parents}=plan,p=new Float32Array(count*3),n=new Float32Array(count*3),side=[0,0,0,0,0];
 for(let i=0;i<first;i++)for(let k=0;k<3;k++){p[i*3+k]=view.getFloat32(offset+i*16+k*4,true);n[i*3+k]=view.getInt8(offset+i*16+12+k)/127;}
 for(let i=first;i<count;i++){const a=parents[(i-first)*2],b=parents[(i-first)*2+1];bulge(p,n,a,b,side);let l=0;for(let k=0;k<3;k++){p[i*3+k]=(p[a*3+k]+p[b*3+k])/2+side[k];const q=n[a*3+k]+n[b*3+k];n[i*3+k]=q;l+=q*q;}l=Math.sqrt(l)||1;for(let k=0;k<3;k++)n[i*3+k]/=l;}
 const out=new ArrayBuffer(count*16),f=new Float32Array(out),c=new Int8Array(out);
 for(let i=0;i<count;i++)for(let k=0;k<3;k++){f[i*4+k]=p[i*3+k]+(push?n[i*3+k]*push[i]:0);c[i*16+12+k]=Math.round(n[i*3+k]*127);}
 return out;}

function cutUv(plan,uv){const out=new Float32Array(plan.count*2);out.set(uv);for(let i=plan.first;i<plan.count;i++){const a=plan.parents[(i-plan.first)*2],b=plan.parents[(i-plan.first)*2+1];out[i*2]=(out[a*2]+out[b*2])/2;out[i*2+1]=(out[a*2+1]+out[b*2+1])/2;}return out;}

/** hair.bin: a head of strands, each a thin ribbon that hangs on one corner of the body. */
export function readHair(bytes){
 const v=new DataView(bytes),strands=v.getUint32(0,true),points=v.getUint32(4,true),turns=v.getUint32(8,true);let o=12;
 const spin=new Float32Array(bytes.slice(o,o+=turns*36)),anchor=new Uint16Array(bytes.slice(o,o+=strands*2+strands%2*2)),uv=new Uint16Array(bytes.slice(o,o+=strands*4)),width=new Uint8Array(bytes.slice(o,o+=strands+(4-strands%4)%4)),at=new Int16Array(bytes.slice(o,o+=strands*points*6)),wide=new Int8Array(bytes.slice(o,o+=strands*points*3)),normal=new Int8Array(bytes.slice(o,o+=strands*points*3));
 if(o!==bytes.byteLength)throw Error('Invalid hair');return {strands,points,turns,spin,anchor,uv,width,at,wide,normal};}
export function hairShape(h){
 const each=h.points*2-1,index=new Uint16Array(h.strands*(h.points*2-3)*3),uv=new Float32Array(h.strands*each*2);let k=0;
 for(let s=0;s<h.strands;s++){const b=s*each;for(let i=0;i<h.points-2;i++){const a=b+i*2;index.set([a,a+1,a+2,a+1,a+3,a+2],k);k+=6;}index.set([b+each-3,b+each-2,b+each-1],k);k+=3;
  for(let i=0;i<each;i++)for(let j=0;j<2;j++)uv[(b+i)*2+j]=h.uv[s*2+j]/65535;}
 return {each,count:h.strands*each,index,uv};}
/** The strands in one pose: they follow the corner they hang on and turn with the head. */
export function layHair(h,shape,view,offset,pose){
 const m=h.spin.subarray(pose*9,pose*9+9),out=new ArrayBuffer(shape.count*16),f=new Float32Array(out),c=new Int8Array(out);let i=0;
 for(let s=0;s<h.strands;s++){const a=offset+h.anchor[s]*16,x=view.getFloat32(a,true),y=view.getFloat32(a+4,true),z=view.getFloat32(a+8,true),w=h.width[s]/255*.005;
  for(let p=0;p<h.points;p++){const o=(s*h.points+p)*3,t=p/(h.points-1),tip=p===h.points-1,half=tip?0:w*.5*(1-t*t*.75),l=[0,0,0],r=[0,0,0],n=[0,0,0];
   for(let k=0;k<3;k++)for(let j=0;j<3;j++){const q=m[k*3+j];l[k]+=q*h.at[o+j]/64000;r[k]+=q*h.wide[o+j]/127*half;n[k]+=q*h.normal[o+j];}
   for(const e of tip?[0]:[-1,1]){f[i*4]=x+l[0]+r[0]*e;f[i*4+1]=y+l[1]+r[1]*e;f[i*4+2]=z+l[2]+r[2]*e;for(let k=0;k<3;k++)c[i*16+12+k]=Math.max(-127,Math.min(127,n[k]));i++;}}}
 return out;}

// Relief from a picture, one push per corner. Copies of a corner on a seam move together.
export function reliefOf(plan,uv,{data,width,height},depth){
 const {of,count}=plan.places(),sum=new Float32Array(count),hits=new Uint16Array(count),out=new Float32Array(plan.count),into=(v,n)=>Math.min(n-1,Math.max(0,Math.floor(v*n)));
 for(let i=0;i<plan.count;i++){sum[of[i]]+=data[(into(uv[i*2+1],height)*width+into(uv[i*2],width))*4]/255-.5;hits[of[i]]++;}
 for(let i=0;i<plan.count;i++)out[i]=sum[of[i]]/hits[of[i]]*2*depth*(plan.pos[i*3+1]>HEAD?.3:1);return out;}

/** The whole close body: {body, hair}, each with its poses one after another. */
export function buildCloseUp({meta,bytes,layout,spec,picture=null,hairBytes=null}){
 const view=new DataView(bytes),still=layout.frame*8,p=new Float32Array(meta.vertices*3),n=new Float32Array(meta.vertices*3);
 for(let i=0;i<meta.vertices;i++)for(let k=0;k<3;k++){p[i*3+k]=view.getFloat32(still+i*16+k*4,true);n[i*3+k]=view.getInt8(still+i*16+12+k)/127;}
 const plan=planCuts(p,n,new Uint16Array(bytes,layout.index),spec),uv=cutUv(plan,new Float32Array(bytes.slice(layout.uv,layout.index))),push=picture?reliefOf(plan,uv,picture,spec.depth):null;
 const all=(count,lay)=>{const out=new Uint8Array(count*16*meta.frames);for(let k=0;k<meta.frames;k++)out.set(new Uint8Array(lay(k)),k*count*16);return out;};
 const body={poses:all(plan.count,k=>layCuts(plan,view,k*layout.frame,push)),uv,index:plan.count>65535?plan.index:new Uint16Array(plan.index),vertices:plan.count};
 if(!hairBytes)return {body};const h=readHair(hairBytes),shape=hairShape(h);
 return {body,hair:{poses:all(shape.count,k=>layHair(h,shape,view,k*layout.frame,k)),uv:shape.uv,index:shape.index,vertices:shape.count}};}
