// A skeleton that is posed while the game runs: recorded movements are read,
// mixed joint by joint, corrected (feet on the slope, hands on the rock) and the
// skin is laid over the result. Plain numbers only, nothing here draws.
//
// Every joint keeps its turn relative to its parent as a quaternion x,y,z,w. In
// the resting body all turns are nothing, so a joint only has to know where it is.
export const SCALE_PLACE=1/8000;
const ROW=joints=>joints*4+3;
/** meta and motion as tools/motion/build_filip.py writes them. */
export function createSkeleton(meta,motion){
 const joints=meta.joints,n=joints.length,at=new Float32Array(n*3),parent=new Int8Array(n),index={};
 joints.forEach((j,i)=>{at.set(j.at,i*3);parent[i]=j.parent;index[j.name]=i;});
 if(motion.length%ROW(n))throw Error('Motion does not fit the skeleton');
 return {count:n,at,parent,index,clips:meta.clips,motion,toes:meta.toes,grip:meta.grip,
  turn:new Float32Array(n*4),place:new Float32Array(n*3),bones:new Float32Array(n*12)};}
/** turn: n quaternions; at: where the hips are. */
export function createPose(skeleton){const p={turn:new Float32Array(skeleton.count*4),at:new Float32Array(3)};for(let i=3;i<p.turn.length;i+=4)p.turn[i]=1;return p;}
export function copyPose(to,from){to.turn.set(from.turn);to.at.set(from.at);return to;}
/** phase 0..1 through the clip; a looping clip goes from its last pose back to its first. */
export function readClip(skeleton,name,phase,out){
 const c=skeleton.clips[name],row=ROW(skeleton.count),m=skeleton.motion,span=c.loop?c.frames:Math.max(1,c.frames-1),t=(c.loop?phase-Math.floor(phase):Math.min(1,Math.max(0,phase)))*span,i=Math.min(Math.floor(t),c.frames-1),f=t-i,a=(c.first+i)*row,b=(c.first+(c.loop?(i+1)%c.frames:Math.min(i+1,c.frames-1)))*row,n=skeleton.count*4;
 for(let k=0;k<n;k+=4)mixTurn(out.turn,k,m,a+k,m,b+k,f);
 for(let k=0;k<3;k++)out.at[k]=(m[a+n+k]+(m[b+n+k]-m[a+n+k])*f)*SCALE_PLACE;
 return out;}
// The shorter way round, straight through and made whole again.
function mixTurn(out,o,p,a,q,b,w){
 const d=p[a]*q[b]+p[a+1]*q[b+1]+p[a+2]*q[b+2]+p[a+3]*q[b+3],s=d<0?-w:w,r=1-w;
 // Both rows may still be stored numbers; only their directions matter when both are.
 const x=p[a]*r+q[b]*s,y=p[a+1]*r+q[b+1]*s,z=p[a+2]*r+q[b+2]*s,v=p[a+3]*r+q[b+3]*s,l=1/(Math.sqrt(x*x+y*y+z*z+v*v)||1);
 out[o]=x*l;out[o+1]=y*l;out[o+2]=z*l;out[o+3]=v*l;}
/** Moves pose a towards b by w; mask gives every joint its own share of w. */
export function mixPose(a,b,w,mask=null){
 if(w<=0)return a;const n=a.turn.length/4;
 for(let j=0;j<n;j++){const s=mask?w*mask[j]:w;if(s>0)mixTurn(a.turn,j*4,a.turn,j*4,b.turn,j*4,Math.min(1,s));}
 const s=Math.min(1,mask?w*mask[0]:w);for(let k=0;k<3;k++)a.at[k]+=(b.at[k]-a.at[k])*s;
 return a;}
export function joined(a,b){return [a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];}
export function turned(q,v){const [x,y,z,w]=q,a=2*(y*v[2]-z*v[1]),b=2*(z*v[0]-x*v[2]),c=2*(x*v[1]-y*v[0]);return [v[0]+w*a+y*c-z*b,v[1]+w*b+z*a-x*c,v[2]+w*c+x*b-y*a];}
export const turnedBack=(q,v)=>turned([-q[0],-q[1],-q[2],q[3]],v);
export function about(x,y,z,angle){const l=Math.hypot(x,y,z)||1,s=Math.sin(angle/2)/l;return [x*s,y*s,z*s,Math.cos(angle/2)];}
/** The smallest turn that brings one direction onto another. */
export function between(a,b){
 const la=Math.hypot(...a)||1,lb=Math.hypot(...b)||1,d=(a[0]*b[0]+a[1]*b[1]+a[2]*b[2])/(la*lb);
 if(d<-.9999){const side=Math.abs(a[0])<.7*la?[1,0,0]:[0,0,1];return about(a[1]*side[2]-a[2]*side[1],a[2]*side[0]-a[0]*side[2],a[0]*side[1]-a[1]*side[0],Math.PI);}
 const q=[(a[1]*b[2]-a[2]*b[1])/(la*lb),(a[2]*b[0]-a[0]*b[2])/(la*lb),(a[0]*b[1]-a[1]*b[0])/(la*lb),1+d],l=Math.hypot(...q);return q.map(v=>v/l);}
export const turnOf=(pose,j)=>[pose.turn[j*4],pose.turn[j*4+1],pose.turn[j*4+2],pose.turn[j*4+3]];
const back=q=>[-q[0],-q[1],-q[2],q[3]];
/** Bends one joint further, in the directions of the whole body. Call `stand` before and after. */
export function bend(skeleton,pose,name,q){
 const j=skeleton.index[name],p=skeleton.parent[j],own=turnOf(pose,j),above=p<0?[0,0,0,1]:whole(skeleton,p);
 pose.turn.set(joined(joined(joined(back(above),q),above),own),j*4);}
export const whole=(skeleton,j)=>[skeleton.turn[j*4],skeleton.turn[j*4+1],skeleton.turn[j*4+2],skeleton.turn[j*4+3]];
export const placeOf=(skeleton,name)=>{const j=skeleton.index[name]*3;return [skeleton.place[j],skeleton.place[j+1],skeleton.place[j+2]];};
/** Works out from the pose where every joint is and how it is turned. */
export function stand(skeleton,pose){
 const {count,parent,at,turn,place}=skeleton,s=pose.turn;
 for(let j=0;j<count;j++){const o=j*4,p=parent[j]*4;
  if(p<0){for(let k=0;k<4;k++)turn[o+k]=s[o+k];for(let k=0;k<3;k++)place[j*3+k]=pose.at[k];continue;}
  const ax=turn[p],ay=turn[p+1],az=turn[p+2],aw=turn[p+3],bx=s[o],by=s[o+1],bz=s[o+2],bw=s[o+3];
  turn[o]=aw*bx+ax*bw+ay*bz-az*by;turn[o+1]=aw*by-ax*bz+ay*bw+az*bx;turn[o+2]=aw*bz+ax*by-ay*bx+az*bw;turn[o+3]=aw*bw-ax*bx-ay*by-az*bz;
  const q=parent[j]*3,x=at[j*3]-at[q],y=at[j*3+1]-at[q+1],z=at[j*3+2]-at[q+2],a=2*(ay*z-az*y),b=2*(az*x-ax*z),c=2*(ax*y-ay*x);
  place[j*3]=place[q]+x+aw*a+ay*c-az*b;place[j*3+1]=place[q+1]+y+aw*b+az*a-ax*c;place[j*3+2]=place[q+2]+z+aw*c+ax*b-ay*a;}
 return skeleton;}
/** Two bones reach for a spot. The elbow or knee stays on the side it is on, or turns
 *  towards `pole`. share: how much of the way. The skeleton must be stood up; it is again afterwards. */
export function reach(skeleton,pose,upper,lower,end,target,{pole=null,share=1}={}){
 if(share<=0)return;const a=placeOf(skeleton,upper),b=placeOf(skeleton,lower),c=placeOf(skeleton,end),sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],len=v=>Math.hypot(v[0],v[1],v[2]);
 const goal=c.map((v,i)=>v+(target[i]-v)*share),l1=len(sub(b,a)),l2=len(sub(c,b)),to=sub(goal,a),d=Math.min(Math.max(len(to),Math.abs(l1-l2)+.02),(l1+l2)*.998),dir=to.map(v=>v/(len(to)||1));
 let side=pole?pole.slice():sub(b,a);const along=side[0]*dir[0]+side[1]*dir[1]+side[2]*dir[2];side=side.map((v,i)=>v-dir[i]*along);let s=len(side);if(s<1e-4){side=[0,0,1].map((v,i)=>v-dir[i]*dir[2]);s=len(side)||1;}
 const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x)),joint=a.map((v,i)=>v+dir[i]*x+side[i]/s*h),tip=a.map((v,i)=>v+dir[i]*d);
 const ends=whole(skeleton,skeleton.index[end]);
 bend(skeleton,pose,upper,between(sub(b,a),sub(joint,a)));stand(skeleton,pose);
 bend(skeleton,pose,lower,between(sub(placeOf(skeleton,end),placeOf(skeleton,lower)),sub(tip,placeOf(skeleton,lower))));stand(skeleton,pose);
 // The hand or the sole keeps the way it was turned.
 bend(skeleton,pose,end,joined(ends,back(whole(skeleton,skeleton.index[end]))));stand(skeleton,pose);}
/** Three rows of four per joint: from the resting body to the pose. */
export function boneRows(skeleton){
 const {count,turn,place,at,bones:m}=skeleton;
 for(let j=0;j<count;j++){const x=turn[j*4],y=turn[j*4+1],z=turn[j*4+2],w=turn[j*4+3],o=j*12,i=j*3;
  m[o]=1-2*(y*y+z*z);m[o+1]=2*(x*y-z*w);m[o+2]=2*(x*z+y*w);m[o+4]=2*(x*y+z*w);m[o+5]=1-2*(x*x+z*z);m[o+6]=2*(y*z-x*w);m[o+8]=2*(x*z-y*w);m[o+9]=2*(y*z+x*w);m[o+10]=1-2*(x*x+y*y);
  for(let r=0;r<3;r++)m[o+r*4+3]=place[i+r]-m[o+r*4]*at[i]-m[o+r*4+1]*at[i+1]-m[o+r*4+2]*at[i+2];}
 return m;}
/** skin.bin: 24 bytes a vertex: place 3 floats, normal 4 signed bytes, 4 joints, 4 weights. */
export function readSkin(bytes){
 const n=bytes.byteLength/24;if(!Number.isInteger(n))throw Error('Invalid skin');
 const raw=new Uint8Array(bytes),floats=new Float32Array(bytes),signs=new Int8Array(bytes),place=new Float32Array(n*3),normal=new Float32Array(n*3),joint=new Uint8Array(n*4),share=new Float32Array(n*4);
 for(let v=0;v<n;v++){for(let k=0;k<3;k++){place[v*3+k]=floats[v*6+k];normal[v*3+k]=signs[v*24+12+k];}for(let k=0;k<4;k++){joint[v*4+k]=raw[v*24+16+k];share[v*4+k]=raw[v*24+20+k]/255;}}
 const out=new ArrayBuffer(n*16);return {count:n,place,normal,joint,share,out,floats:new Float32Array(out),signs:new Int8Array(out)};}
/** The skin over the bones, in the layout of the baked poses (16 bytes a vertex). */
export function laySkin(skin,m){
 const {count,place,normal,joint,share,floats,signs}=skin;
 for(let v=0,i=0,k=0;v<count;v++,i+=3,k+=4){
  let o=joint[k]*12,w=share[k],a=m[o]*w,b=m[o+1]*w,c=m[o+2]*w,d=m[o+3]*w,e=m[o+4]*w,f=m[o+5]*w,g=m[o+6]*w,h=m[o+7]*w,p=m[o+8]*w,q=m[o+9]*w,r=m[o+10]*w,s=m[o+11]*w;
  for(let t=1;t<4;t++){w=share[k+t];if(w===0)break;o=joint[k+t]*12;a+=m[o]*w;b+=m[o+1]*w;c+=m[o+2]*w;d+=m[o+3]*w;e+=m[o+4]*w;f+=m[o+5]*w;g+=m[o+6]*w;h+=m[o+7]*w;p+=m[o+8]*w;q+=m[o+9]*w;r+=m[o+10]*w;s+=m[o+11]*w;}
  const x=place[i],y=place[i+1],z=place[i+2],nx=normal[i],ny=normal[i+1],nz=normal[i+2];
  floats[k]=a*x+b*y+c*z+d;floats[k+1]=e*x+f*y+g*z+h;floats[k+2]=p*x+q*y+r*z+s;
  o=v*16+12;signs[o]=a*nx+b*ny+c*nz;signs[o+1]=e*nx+f*ny+g*nz;signs[o+2]=p*nx+q*ny+r*nz;}
 return skin.out;}
