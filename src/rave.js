import {Geometry,groundHeightAt} from './world.js';
import {RAVE,FALLEN_SPEAKER} from './dread-world.js';
import {beam} from './aftermath.js';
// Large abandoned stage, entirely local 3D geometry. Who lies here and what was spilled is in src/aftermath.js.
// Colors are light, not screen values: the shader lays stains and grain over them (material 14).
const DARK=[.034,.036,.037],EDGE=[.055,.058,.058],METAL=[.115,.122,.12],FELT=[.012,.012,.013],CLOTH=[.052,.020,.028],PAPER=[.21,.20,.18],WIRE=[.010,.010,.011];
/** A round loudspeaker sunk into the front of its box: rim, cone and cap. */
function woofer(g,x,y,z,r){const n=18,at=(q,k,d)=>[x+Math.cos(q)*r*k,y+Math.sin(q)*r*k,z+d];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2;for(const [k0,d0,k1,d1,c] of [[1.06,.0,1.0,.05,METAL],[1.0,.05,.94,.02,METAL],[.94,.02,.38,-.0+.012,FELT],[.38,.012,.0,.07,DARK]])g.quad(at(a,k1,d1),at(a,k0,d0),at(b,k0,d0),at(b,k1,d1),c);}}
/** A cabinet standing with its front to +z. */
function cabinet(g,x,y,z,w,h,d,bare=false){g.box(x,y,z,w,h,d,DARK);const f=z+d/2;for(const [cx,cy,cw,ch] of [[0,.03,w,.06],[0,h-.09,w,.06],[-w/2+.05,.03,.1,h-.06],[w/2-.05,.03,.1,h-.06]])beam(g,[x+cx-cw/2+.03,y+cy+ch/2,f+.02],[x+cx+cw/2-.03,y+cy+ch/2,f+.02],ch/2,EDGE);if(!bare)for(const s of [-1,1])woofer(g,x+s*w*.245,y+h*.5,f+.004,Math.min(w*.215,h*.40));}
/** Four pipes held together by thin crossing ones: the legs and beams of the rig. */
export function truss(g,a,b,r=.30,step=.9){const d=b.map((v,i)=>v-a[i]),L=Math.hypot(...d),u=d.map(v=>v/L),side=Math.abs(u[1])>.9?[1,0,0]:[0,1,0],cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],n1=cross(u,side).map((v,i,k)=>v/Math.hypot(...k)),n2=cross(u,n1),at=(t,i)=>{const s=i===0||i===3?-1:1,w=i<2?-1:1;return a.map((v,k)=>v+u[k]*t+n1[k]*s*r+n2[k]*w*r);},count=Math.max(1,Math.round(L/step));
 for(let i=0;i<4;i++)beam(g,at(0,i),at(L,i),.036,METAL);for(let k=0;k<count;k++)for(let i=0;i<4;i++)beam(g,at(L*k/count,k%2?i:(i+1)%4),at(L*(k+1)/count,k%2?(i+1)%4:i),.017,METAL);}
/** A stage lamp hanging from its fork, dead for good. */
function can(g,x,y,z,lean){const n=10,L=.55,c=Math.cos(lean),s=Math.sin(lean),at=(q,r,t)=>{const v=Math.sin(q)*r,w=-t;return [x+Math.cos(q)*r,y+w*c-v*s,z+v*c+w*s];};for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2;g.quad(at(a,.17,0),at(b,.17,0),at(b,.21,L),at(a,.21,L),DARK);g.triangle(at(b,.17,0),at(a,.17,0),at(0,0,-.05),DARK);g.triangle(at(a,.19,L-.06),at(b,.19,L-.06),at(0,0,L-.09),[.06,.065,.07]);}for(const q of [-1,1])beam(g,[x+q*.24,y+.30,z],[x+q*.21,y-.2*c,z-.2*s],.018,METAL);beam(g,[x-.24,y+.30,z],[x+.24,y+.30,z],.018,METAL);}
export function makeRaveGeometry(layers=null){const g=new Geometry(),deck=layers?.wood||g,x=RAVE.x,z=RAVE.z,y=groundHeightAt(x,z);
 deck.box(x,y-.65,z,58,.7,22,[.27,.23,.19]);
 // The back wall, its battens, and what is left of the painted cloth.
 g.box(x,y,z-10,58,12,.55,[.020,.021,.022]);for(let i=0;i<=14;i++)beam(g,[x-28.6+i*4.085,y,z-9.70],[x-28.6+i*4.085,y+12,z-9.70],.055,EDGE);for(const h of [3.8,8])beam(g,[x-29,y+h,z-9.69],[x+29,y+h,z-9.69],.05,EDGE);
 for(const [cx,w,top,low,c] of [[-17,7,11.4,5.2,CLOTH],[-9.6,5.5,11.4,2.4,CLOTH],[10,6,11.4,6.6,CLOTH],[18.4,7.5,11.4,3.3,CLOTH]])for(let i=0;i<9;i++){const a=cx-w/2+i*w/9,b=a+w/9,wave=k=>.10+.07*Math.sin(k*2.3+cx),fall=k=>low+1.7*Math.abs(Math.sin(k*3.1+cx))+(Math.sin(k*7.7)>.72?2.4:0);if(Math.sin(i*5.3+cx*3)>.86)continue;g.quad([x+a,y+fall(a),z-9.62+wave(a)],[x+b,y+fall(b),z-9.62+wave(b)],[x+b,y+top,z-9.62],[x+a,y+top,z-9.62],c.map(v=>v*(.75+.4*((i*7)%3)/2)));}
 for(const dx of [-28,-20,20,28])for(const dz of [-9,9]){truss(g,[x+dx,y-.4,z+dz],[x+dx,y+14,z+dz],.32,1.0);beam(g,[x+dx-.55,y+.09,z+dz],[x+dx+.55,y+.09,z+dz],.045,METAL);}
 for(const dx of [-28,-20,20,28])truss(g,[x+dx,y+13.6,z-9],[x+dx,y+13.6,z+9],.32,1.1);
 g.box(x,y+14,z,58,1,20,[.022,.023,.024]);for(let i=0;i<9;i++)beam(g,[x-28+i*7,y+13.95,z-9.8],[x-28+i*7,y+13.95,z+9.8],.07,EDGE);
 // The lamps never come on again. One beam of them has come down over the right side.
 truss(g,[x-24,y+12.3,z-8],[x+24,y+12.3,z-8],.28,1.1);truss(g,[x-27.5,y+12.9,z+7],[x+4.5,y+12.9,z+7],.28,1.1);truss(g,[x+5.2,y+12.2,z+7],[x+17.6,y+.75,z+5.2],.28,1.1);
 for(let i=0;i<8;i++){can(g,x-25+i*3.9,y+12.2,z+7,.5+.25*Math.sin(i*2.7));can(g,x-21+i*6,y+11.6,z-8,-.4+.3*Math.sin(i*1.9));}for(const [t,l] of [[.22,1.5],[.45,.4],[.66,2.2]])can(g,x+5.2+12.4*t,y+11.9-11.45*t,z+7-1.8*t+.4,l);
 for(const [a,b,sag] of [[-25,-20,3.4],[-6,4,5.2],[6,17,7.5],[17,24,2.6]]){let last=null;for(let i=0;i<=14;i++){const t=i/14,p=[x+a+(b-a)*t,y+12.6-sag*4*t*(1-t),z+7.05+.4*Math.sin(t*3)];if(last)beam(g,last,p,.016,WIRE);last=p;}}
 // The upper box of the left stack lies on its back in front of the stage.
 for(const side of [-1,1])for(let tier=0;tier<(side<0?2:3);tier++)cabinet(g,x+side*23,y+tier*2,z+1,4,1.8,3);
 {const f=FALLEN_SPEAKER,fy=groundHeightAt(f.x,f.z)-.12;g.box(f.x,fy,f.z,3.6,1.5,1.7,DARK);const face=new Geometry();for(const s of [-1,1])woofer(face,s*.9,0,0,.70);for(let i=0;i<face.data.length;i+=9){const [px,py,pz]=face.data.slice(i,i+3);face.data[i]=f.x+px;face.data[i+1]=fy+1.505+pz;face.data[i+2]=f.z-py;const ny=face.data[i+4],nz=face.data[i+5];face.data[i+4]=nz;face.data[i+5]=-ny;}for(const v of face.data)g.data.push(v);}
 // The decks: two turntables, one with its arm torn off, the mixer between them, and the box of records.
 g.box(x,y,z+1,9,1.35,2.5,DARK);const top=y+1.35;for(let i=0;i<5;i++)beam(g,[x-4.4+i*2.2,y+.02,z+2.27],[x-4.4+i*2.2,y+1.33,z+2.27],.03,EDGE);
 for(const s of [-1,1]){beam(g,[x+s*2.4-.55,top+.07,z+1],[x+s*2.4+.55,top+.07,z+1],[.07,.45],METAL);disc(g,x+s*2.4-.06,top+.155,z+1,.33,FELT);disc(g,x+s*2.4-.06,top+.16,z+1,.11,s<0?[.19,.05,.04]:PAPER);if(s<0)beam(g,[x-2.0,top+.20,z+.72],[x-2.33,top+.17,z+1.18],.012,METAL);}
 beam(g,[x-.45,top+.07,z+1],[x+.45,top+.07,z+1],[.07,.40],[.05,.052,.055]);for(let i=0;i<12;i++)beam(g,[x-.36+(i%4)*.24,top+.14,z+.75+Math.floor(i/4)*.22],[x-.36+(i%4)*.24,top+.19,z+.75+Math.floor(i/4)*.22],.018,METAL);
 beam(g,[x-4.0,top+.16,z+.9],[x-3.4,top+.16,z+.9],[.16,.20],[.10,.065,.035]);
 return g;}
export function disc(g,x,y,z,r,color,lean=0,turn=0){const n=16;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,p=q=>[x+Math.cos(q)*r,y+Math.cos(q-turn)*r*lean,z+Math.sin(q)*r];g.triangle([x,y,z],p(b),p(a),color);}}
