import {Geometry,groundHeightAt} from './world.js';
// Houses, towers and the chapel. Every corner says how its surface is laid, in the place of a color:
// [2 + how much sky reaches it, brightness, 2 * (grain lies flat) + shift of the picture] (see material 3 to 5 in shaders.js).
const paint=(sky=1,light=1,shift=0,flat=false)=>[2+Math.min(.99,sky),light,(flat?2:0)+shift%1*.98];
const dice=seed=>()=>{seed=seed*16807%2147483647;return seed/2147483647;};
/** A quad whose corners each have their own paint, counter-clockwise from outside. */
function face(g,a,b,c,d,pa,pb=pa,pc=pa,pd=pa){
 const u=b.map((v,i)=>v-a[i]),v=d.map((q,i)=>q-a[i]);let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const m=Math.hypot(...n)||1;n=n.map(q=>q/m);
 for(const [p,q] of [[a,pa],[b,pb],[c,pc],[a,pa],[c,pc],[d,pd]])g.data.push(...p,...n,...q);
}
/** Four leaning sides, w by d below and W by D above, with darkness gathering at given heights. */
function sides(g,x,z,y0,y1,w,d,W=w,D=d,{steps=[[0,.62],[.06,.9],[.9,.9],[1,.7]],light=1,shift=0}={}){
 const ring=t=>{const a=(w+(W-w)*t)/2,b=(d+(D-d)*t)/2,y=y0+(y1-y0)*t;return [[x-a,y,z+b],[x+a,y,z+b],[x+a,y,z-b],[x-a,y,z-b]];};
 for(let i=0;i<steps.length-1;i++){const [t0,s0]=steps[i],[t1,s1]=steps[i+1],lo=ring(t0),hi=ring(t1);for(let k=0;k<4;k++) {const j=(k+1)%4;face(g,lo[k],lo[j],hi[j],hi[k],paint(s0,light,shift),paint(s0,light,shift),paint(s1,light,shift),paint(s1,light,shift));}}
}
/** A block or a beam. Grain runs along its longest side. */
export function block(g,x,y,z,w,h,d,{sky=1,light=1,shift=0,turn=0}={}){
 const c=Math.cos(turn),s=Math.sin(turn),P=(a,b,e)=>[x+a*w/2*c+e*d/2*s,y+b*h,z-a*w/2*s+e*d/2*c],up=h>=Math.max(w,d),q=paint(sky,light,shift,!up),end=paint(sky,light*.8,shift),low=paint(sky*.55,light,shift,!up);
 face(g,P(-1,0,1),P(1,0,1),P(1,1,1),P(-1,1,1),low,low,q,q);face(g,P(1,0,-1),P(-1,0,-1),P(-1,1,-1),P(1,1,-1),low,low,q,q);
 face(g,P(1,0,1),P(1,0,-1),P(1,1,-1),P(1,1,1),low,low,q,q);face(g,P(-1,0,-1),P(-1,0,1),P(-1,1,1),P(-1,1,-1),low,low,q,q);
 face(g,P(-1,1,1),P(1,1,1),P(1,1,-1),P(-1,1,-1),w>=d?q:end);face(g,P(-1,0,-1),P(1,0,-1),P(1,0,1),P(-1,0,1),paint(sky*.4,light,shift,!up));
}
/** Heavy stones up the corners, long and short in turn, so no edge is a drawn line. */
function corners(g,x,z,y0,y1,w,d,W,D,r,size=1){
 for(const sx of [-1,1])for(const sz of [-1,1]){let y=y0-.3,k=r()>.5?1:0;while(y<y1-size*.3){const h=size*(.42+r()*.3),t=Math.max(0,(y-y0)/(y1-y0)),a=(w+(W-w)*t)/2,b=(d+(D-d)*t)/2,long=size*(1.0+r()*.5),short=size*(.5+r()*.25),lx=k?long:short,lz=k?short:long,out=.05*size+r()*.09*size;
  block(g,x+sx*(a+out-lx/2),y,z+sz*(b+out-lz/2),lx,Math.min(h,y1-y)-.03*size,lz,{sky:t<.04?.7:.95,light:.75+r()*.5,shift:r()});y+=h;k=1-k;}}
}
const archTop=(half,spring)=>dx=>spring+Math.sqrt(Math.max(0,half*half-dx*dx));
/** Wall above and beside an arched opening, facing south, with its wedge stones. */
function archway(g,x,y,zFront,depth,halfWall,half,spring,top,r,ring=.9){
 const h=archTop(half,spring),z1=zFront,z0=zFront-depth,n=14,dark=paint(.35),lit=paint(.9);
 for(const s of [-1,1]){const a=s<0?x-halfWall:x+half,b=s<0?x-half:x+halfWall;face(g,[a,y-1,z1],[b,y-1,z1],[b,y+spring,z1],[a,y+spring,z1],paint(.6),paint(.6),lit,lit);face(g,[b,y-1,z0],[a,y-1,z0],[a,y+spring,z0],[b,y+spring,z0],paint(.4));
  face(g,[a,y+spring,z1],[b,y+spring,z1],[b,y+top,z1],[a,y+top,z1],lit);face(g,[b,y+spring,z0],[a,y+spring,z0],[a,y+top,z0],[b,y+top,z0],paint(.5));
  const e=x+s*half,A=[e,y-1,s<0?z1:z0],B=[e,y-1,s<0?z0:z1];face(g,A,B,[e,y+spring,B[2]],[e,y+spring,A[2]],s<0?paint(.7):dark,s<0?dark:paint(.7),s<0?dark:paint(.6),s<0?paint(.6):dark);}
 for(let i=0;i<n;i++){const a=-half*Math.cos(i/n*Math.PI),b=-half*Math.cos((i+1)/n*Math.PI),ya=y+h(a),yb=y+h(b);
  face(g,[x+a,ya,z1],[x+b,yb,z1],[x+b,y+top,z1],[x+a,y+top,z1],lit);face(g,[x+b,yb,z0],[x+a,ya,z0],[x+a,y+top,z0],[x+b,y+top,z0],paint(.45));face(g,[x+a,ya,z0],[x+b,yb,z0],[x+b,yb,z1],[x+a,ya,z1],dark,dark,paint(.6),paint(.6));}
 // Wedge stones stand a little proud of the wall.
 const m=11;for(let i=0;i<m;i++){const a=Math.PI*(1-(i+.03)/m),b=Math.PI*(1-(i+.97)/m),R=half+ring*(.85+r()*.35),q=paint(1,.75+r()*.5,r()),z=z1+.10+r()*.10,P=(t,k,w)=>[x+Math.cos(t)*k,y+spring+Math.sin(t)*k,w];
  face(g,P(a,half-.04,z),P(b,half-.04,z),P(b,R,z),P(a,R,z),q);face(g,P(a,R,z),P(b,R,z),P(b,R,z1-.1),P(a,R,z1-.1),q);face(g,P(a,half-.04,z1-.3),P(b,half-.04,z1-.3),P(b,half-.04,z),P(a,half-.04,z),paint(.5,.8,r()));
  face(g,P(b,half-.04,z),P(b,half-.04,z1-.1),P(b,R,z1-.1),P(b,R,z),paint(.5));face(g,P(a,half-.04,z1-.1),P(a,half-.04,z),P(a,R,z),P(a,R,z1-.1),paint(.5));}
}
/** A narrow arched opening that shows nothing but dark, in a frame of stones. side: 0 south, 1 east, 2 north, 3 west. */
function slit(g,x,y,z,side,w,h,r,frame=.35){
 const c=[1,0,-1,0][side],s=[0,1,0,-1][side],P=(a,b,out)=>[x+a*c+out*s,y+b,z-a*s+out*c],black=[2,0,0],n=8,half=w/2,edge=[[-half,0],[half,0]];
 for(let i=0;i<=n;i++)edge.push([half*Math.cos(i/n*Math.PI),h-half+half*Math.sin(i/n*Math.PI)]);
 const mid=P(0,h*.45,.03);for(let i=0;i<edge.length;i++){const a=P(...edge[i],.03),b=P(...edge[(i+1)%edge.length],.03);g.triangle(mid,a,b,black);}
 const put=(a,b,bw,bh)=>{const p=P(a,b,.08);block(g,p[0],p[1],p[2],bw,bh,.34,{light:.75+r()*.5,shift:r(),turn:[0,Math.PI/2,Math.PI,-Math.PI/2][side]});};
 for(const q of [-1,1])for(let b=0;b<h-half;){const bh=frame*(1.1+r()*.9);put(q*(half+frame*.5),b,frame*(1+r()*.5),bh-.03);b+=bh;}
 put(0,-frame,w+frame*2.6,frame);for(let i=0;i<5;i++){const t=(i+.5)/5*Math.PI;put(Math.cos(t)*(half+frame*.5),h-half+Math.sin(t)*(half+frame*.45)-frame*.45,frame*1.1,frame*1.05);}
}
/** The parapet: brackets, a ring of wall and teeth of which time has taken some. */
function crown(g,x,z,y,w,d,r,{out=.9,ring=2.2,tooth=2.6,gap=1.7,rise=2.6,thick=1.4,lost=.12}={}){
 for(const side of [0,1,2,3]){const along=side%2?d:w,c=[1,0,-1,0][side],s=[0,1,0,-1][side],turn=[0,Math.PI/2,Math.PI,-Math.PI/2][side],reach=(side%2?w:d)/2,put=(a,b,o,bw,bh,bd,opt)=>block(g,x+a*c+(reach+o)*s,y+b,z-a*s+(reach+o)*c,bw,bh,bd,{turn,shift:r(),light:.8+r()*.35,...opt});
  const n=Math.round(along/1.9);for(let i=0;i<=n;i++){const a=(i/n-.5)*(along-.4);put(a,-1.3,out*.25,.62,.55,out*.5+.3,{sky:.55});put(a,-.75,out*.5,.68,.75,out+.3,{sky:.5});}
  put(0,0,out-thick/2,along+out*2,ring,thick,{shift:0,light:1});
  const full=along+out*2,m=Math.max(2,Math.round((full+gap)/(tooth+gap))),step=(full-tooth)/(m-1);for(let i=0;i<m;i++){if(i&&i<m-1&&r()<lost)continue;const high=rise*(r()<.3?.45+r()*.4:.92+r()*.12);if(side%2&&(i===0||i===m-1))continue;put(-full/2+tooth/2+i*step,ring,out-thick/2,tooth,high,thick);put(-full/2+tooth/2+i*step,ring+high,out-thick/2,tooth+.2,.28,thick+.22,{light:.8});}}
}
/** The ruin on the ridge: four walls round an open floor, one arched door to the south. */
export const TOWER_DOOR=3.2;
export function buildTower(wall,wood,x,z){
 const y=groundHeightAt(x,z),r=dice(77),H=46;
 for(const [cx,cz,w,d] of [[x,z-13,30,4],[x-13,z,4,30],[x+13,z,4,30]])sides(wall,cx,cz,y-3,y+H,w,d,w,d,{steps:[[0,.5],[.06,.6],[.14,.9],[.93,.95],[1,.6]]});
 archway(wall,x,y,z+15,4,11,TOWER_DOOR,6.4,H,r,1.1);
 corners(wall,x,z,y-1,y+H,30,30,30,30,r,2.1);
 for(const [dx,h] of [[0,19],[0,33]])slit(wall,x+dx,y+h,z+15,0,2.0,5.2,r,.7);
 slit(wall,x+15,y+24,z+2,1,1.8,4.8,r,.7);slit(wall,x-15,y+17,z-3,3,1.8,4.8,r,.7);slit(wall,x-15,y+34,z+3,3,1.8,4.8,r,.7);slit(wall,x-2,y+27,z-15,2,1.8,4.8,r,.7);
 crown(wall,x,z,y+H,30,30,r,{out:1.1,tooth:3.4,gap:2.5,rise:3.6,ring:2.4});
 // What is left of the floors inside: beams, and boards that end in the air.
 for(const [h,keep] of [[13,.55],[26,.35],[38,.6]])for(let i=0;i<8;i++){const at=-9.6+i*2.75;if(r()<keep){const whole=r()<.6,l=whole?22:5+r()*8,side=r()<.5?-1:1;block(wood,x+(whole?0:side*(11-l/2)),y+h,z+at,l,.55,.5,{sky:.4,light:.6,shift:r()});if(r()<.5)for(let k=0;k<4;k++)block(wood,x-9+r()*17,y+h+.55,z+at+1.3,.42,.09,3.2+r(),{sky:.4,light:.7,shift:r()});}}
}
function plinth(g,x,z,y,w,d,r,h=.9){for(const side of [0,1,2,3]){const c=[1,0,-1,0][side],s=[0,1,0,-1][side],along=side%2?d:w,reach=(side%2?w:d)/2;for(let a=-along/2;a<along/2;){const l=Math.min(along/2-a+.05,.7+r()*.9);if(l<.2)break;block(g,x+(a+l/2)*c+reach*s,y-1.2,z-(a+l/2)*s+reach*c,l-.03,1.2+h*(.55+r()*.5),.24+r()*.2,{turn:[0,Math.PI/2,Math.PI,-Math.PI/2][side],sky:.7,light:.65+r()*.45,shift:r()});a+=l;}}}
/** A family tower of Svaneti: leaning walls, a wider crown with small arches, a low roof. */
export function buildSvanTower(wall,roof,x,z){
 const y=groundHeightAt(x,z),r=dice(Math.round(Math.abs(x)+3)),H=22;
 sides(wall,x,z,y-2,y+H,12,12,10.2,10.2,{steps:[[0,.45],[.1,.6],[.2,.92],[.9,.92],[1,.5]]});corners(wall,x,z,y,y+H,12,12,10.2,10.2,r,1.15);plinth(wall,x,z,y,12,12,r);
 for(const side of [0,1,2,3])for(let i=0;i<5;i++){const a=-4.6+i*2.3,c=[1,0,-1,0][side],s=[0,1,0,-1][side],turn=[0,Math.PI/2,Math.PI,-Math.PI/2][side];for(const [b,o,h] of [[-1.5,.2,.6],[-.95,.45,.95]])block(wall,x+a*c+(5.1+o)*s,y+H+b,z-a*s+(5.1+o)*c,.55,h,.5+o,{turn,sky:.5,light:.8+r()*.3,shift:r()});if(i<4)slit(wall,x+(a+1.15)*c+(5.95)*s,y+H+1.0,z-(a+1.15)*s+(5.95)*c,side,.75,1.5,r,.2);}
 sides(wall,x,z,y+H,y+H+4,11.9,11.9,11.7,11.7,{steps:[[0,.6],[.2,.95],[.8,.9],[1,.4]]});face(wall,[x-5.9,y+H,z-5.9],[x+5.9,y+H,z-5.9],[x+5.9,y+H,z+5.9],[x-5.9,y+H,z+5.9],paint(.3));
 gable(roof,wall,null,x,y+H+4,z,11.7,11.7,2.3,r,.5);
 for(const [side,h] of [[0,13],[1,8],[3,16]]){const o=6-.9*h/H;slit(wall,x+[0,1,0,-1][side]*o,y+h,z+[1,0,-1,0][side]*o,side,.55,1.5,r,.28);}
 // The door of such a tower is above the reach of a man.
 const o=6-.9*5/H;slit(wall,x,y+4.4,z+o,0,1.3,2.5,r,.34);
}
/** Two sagging slopes over stone gables, with rafters and boards; the ridge runs along x. */
function gable(roof,wall,wood,x,y,z,w,d,h,r,over=.95){
 const eave=over*1.25,n=9,rows=5,thick=.22,half=d/2+eave,drop=h*eave/(d/2),L=w+over*2,sag=(t,v)=>(-.34*Math.sin(Math.PI*t)+.05*Math.sin(t*23+v*2))*(1-.5*v)-.16*Math.sin(v*Math.PI);
 const at=(i,v,s,down=0)=>{const t=i/n;return [x-L/2+L*t,y+h+(-(h+drop))*v+sag(t,v)-down,z+s*half*v];};
 for(let i=0;i<n;i++)for(const s of [1,-1]){for(let k=0;k<rows;k++){const a=k/rows,b=(k+1)/rows,q=[at(i,b,s),at(i+1,b,s),at(i+1,a,s),at(i,a,s)],u=[at(i,a,s,thick),at(i+1,a,s,thick),at(i+1,b,s,thick),at(i,b,s,thick)],top=paint(1,k?1:.85),under=paint(b>.85?.35:.2,.7);
    if(s>0){face(roof,...q,top);face(roof,...u,under);}else{face(roof,q[1],q[0],q[3],q[2],top);face(roof,u[1],u[0],u[3],u[2],under);}
    if(i===0||i===n-1){const e=i?n:0,A=at(e,a,s),B=at(e,b,s),C=at(e,b,s,thick),D=at(e,a,s,thick);if((e>0)===(s>0))face(roof,C,D,A,B,paint(.8,.7));else face(roof,D,C,B,A,paint(.8,.7));}}
  const A=at(i,1,s),B=at(i+1,1,s),C=at(i+1,1,s,thick),D=at(i,1,s,thick);if(s>0)face(roof,D,C,B,A,paint(.8,.6));else face(roof,C,D,A,B,paint(.8,.6));}
 for(const s of [1,-1]){const gx=x+s*w/2,q=paint(.9),e=paint(.45),a=[gx,y,z+d/2],b=[gx,y,z-d/2],c=[gx,y+h-.2,z],p=[a,b,c],m=[0,1,2].map(i=>(a[i]+b[i]+c[i])/3);for(let k=0;k<3;k++){const A=p[k],B=p[(k+1)%3],f=s>0?[A,B,m,m]:[B,A,m,m];const n=[s,0,0];for(const [v,o] of [[f[0],k?e:q],[f[1],k?e:q],[m,q]])wall.data.push(...v,...n,...o);}}
 // The cap along the ridge, board by board.
 for(let i=0;i<n;i++){const a=at(i+.5,0,1);block(roof,a[0],a[1]-.12,z,L/n+.06,.24,.55,{light:.7+r()*.3,shift:r()});}
 if(!wood)return;
 const slope=Math.atan2(h+drop,half),len=Math.hypot(h+drop,half);
 for(let i=0;i<=8;i++){const px=x-w/2-.2+(w+.4)*i/8;for(const s of [1,-1])beam(wood,[px,y+.1,z+s*(d/2-.3)],[px,y-drop+.02-thick,z+s*(half-.12)],.17,.2,{sky:.4,light:.55,shift:r()});}
 for(const s of [1,-1])for(const e of [1,-1])beam(wood,[x+e*(L/2+.02),y+h-.1,z],[x+e*(L/2+.02),y-drop-.12,z+s*half],.08,.34,{light:.8,shift:r()});
}
/** A square timber between two points. */
function beam(g,a,b,w,h,{sky=1,light=1,shift=0}={}){
 const t=b.map((v,i)=>v-a[i]),l=Math.hypot(...t),f=t.map(v=>v/l),side=Math.abs(f[1])>.9?[1,0,0]:[-f[2],0,f[0]],m=Math.hypot(...side),s=side.map(v=>v/m*w/2),u=[s[1]*f[2]-s[2]*f[1],s[2]*f[0]-s[0]*f[2],s[0]*f[1]-s[1]*f[0]].map(v=>v/(w/2)*h/2),P=(q,i,k)=>q.map((v,n)=>v+s[n]*i+u[n]*k),q=paint(sky,light,shift,Math.abs(f[1])<.75),ring=[[1,1],[-1,1],[-1,-1],[1,-1]];
 for(let i=0;i<4;i++){const [c,d]=[ring[i],ring[(i+1)%4]];face(g,P(a,...c),P(b,...c),P(b,...d),P(a,...d),q);}
 face(g,...ring.map(c=>P(b,...c)).reverse(),q);face(g,...ring.map(c=>P(a,...c)),q);
}
export const WINDOWS=[-5.6,5.6],PANE={w:1.05,h:1.35,y:1.5};
/** Where the houses stand; collision, windows and light use the same list. */
export const HOUSES=[[550,760,3],[-1000,260,4],[930,-580,2]].flatMap(([x,z,count])=>Array.from({length:count},(_,i)=>({x:x+i*30-(count-1)*15,z:z+(i%2)*24})));
/** A stone house of two floors: stable below, a wooden gallery and the rooms above. */
function house(wall,roof,wood,x,z,i){
 const y=groundHeightAt(x,z),r=dice(900+i*37),W=18,D=13,H=7.6;
 sides(wall,x,z,y-2,y+H,W,D,W,D,{steps:[[0,.45],[.21,.6],[.36,.95],[.82,.85],[1,.32]],shift:r()});corners(wall,x,z,y,y+H-.2,W,D,W,D,r,.85);plinth(wall,x,z,y,W,D,r,.6);
 gable(roof,wall,wood,x,y+H,z,W,D,5.4,r);
 const cx=x+5.2,cz=z-2.4;sides(wall,cx,cz,y+H,y+H+6.2,1.35,1.35,1.2,1.2,{steps:[[0,.5],[.5,.9],[1,1]],light:.7});for(let k=0;k<4;k++)block(wall,cx+(k%2?.48:-.48),y+H+6.2,cz+(k<2?.48:-.48),.42,.55,.42,{light:.55,shift:r()});block(wall,cx,y+H+6.7,cz,1.75,.16,1.75,{light:.7,shift:r()});
 // A door for people, with a stone step and an old lintel.
 const f=z+D/2;block(wall,x,y-.6,f+.55,2.4,.78,1.1,{light:.8,shift:r()});
 for(let k=0;k<4;k++)block(wood,x-.57+k*.38,y+.18,f+.06,.365,2.25,.09,{light:.62+r()*.2,shift:r()});for(const h of [.55,1.85])block(wood,x,y+h,f+.13,1.5,.16,.05,{light:.5,shift:r()});
 for(const s of [-1,1])block(wood,x+s*.86,y+.15,f+.09,.2,2.4,.26,{light:.7,shift:r()});block(wood,x,y+2.5,f+.1,2.5,.32,.34,{light:.6,shift:r()});
 // Windows: deep stones, a lintel, and shutters of which some hang badly.
 for(const side of [-1,1])for(const dx of WINDOWS){const wz=z+side*D/2,px=x+dx;block(wood,px,y+PANE.y+PANE.h+.04,wz+side*.04,PANE.w+.9,.24,.3,{light:.6,shift:r()});block(wall,px,y+PANE.y-.2,wz+side*.08,PANE.w+.6,.17,.42,{light:.85,shift:r()});
  for(const q of [-1,1])if(r()<.8){const hang=r()<.2?.09:0;for(let k=0;k<2;k++)block(wood,px+q*(PANE.w/2+.24+k*.29),y+PANE.y-.03-hang,wz+side*.07,.275,PANE.h+.06,.06,{light:.55+r()*.25,shift:r()});for(const h of [.2,1.0])block(wood,px+q*(PANE.w/2+.385),y+PANE.y+h-hang,wz+side*.115,.56,.1,.04,{light:.45,shift:r()});}}
 // The gallery under the eaves: floor, posts, rail, and braces down to the wall.
 const gy=y+4.25,gz=f+.85,span=W-3;for(let k=0;k<4;k++)block(wood,x,gy,f+.22+k*.43,span,.09,.41,{light:.7+r()*.3,shift:r()});
 for(let k=0;k<=6;k++){const px=x-span/2+.12+(span-.24)*k/6;block(wood,px,gy-.22,f+.85,.18,.22,1.75,{sky:.5,light:.6,shift:r()});if(k%2===0)beam(wood,[px,gy-.2,f+1.5],[px,gy-1.35,f+.05],.14,.16,{sky:.6,light:.6,shift:r()});block(wood,px,gy+.09,f+1.6,.16,2.75,.16,{light:.7,shift:r()});if(k<6)for(let j=1;j<9;j++)if(r()>.09)block(wood,px+j*(span-.24)/54,gy+.12,f+1.6,.05,.86,.05,{light:.75,shift:r()});}
 block(wood,x,gy+.95,f+1.6,span,.09,.17,{light:.8,shift:r()});block(wood,x,gy+2.8,f+1.6,span+.4,.2,.2,{sky:.4,light:.6,shift:r()});
 slit(wall,x-2.4,gy+.1,f,0,1.0,2.1,r,.18);for(const dx of [2.2,5.8,-6])slit(wall,x+dx,gy+.95,f,0,.6,1.0,r,.16);
 for(const s of [-1,1])slit(wall,x+s*W/2,y+H+.9,z,s>0?1:3,.55,1.1,r,.22);
}
export function buildHouses(wall,roof,wood){HOUSES.forEach((h,i)=>house(wall,roof,wood,h.x,h.z,i));}
export function buildChapel(wall,roof,wood,x,z){
 const y=groundHeightAt(x,z),r=dice(5150),H=8;
 sides(wall,x,z,y-2,y+H,18,12,18,12,{steps:[[0,.45],[.2,.6],[.35,.95],[.85,.85],[1,.35]]});corners(wall,x,z,y,y+H-.2,18,12,18,12,r,.95);plinth(wall,x,z,y,18,12,r,.7);gable(roof,wall,wood,x,y+H,z,18,12,5,r);
 // A little bell house on the ridge, open on four sides, with no bell in it.
 const by=y+H+3.6;sides(wall,x,z,by,by+2.6,4,4,3.8,3.8,{steps:[[0,.6],[1,.9]]});for(const a of [-1,1])for(const b of [-1,1])block(wall,x+a*1.5,by+2.6,z+b*1.5,.85,2.5,.85,{light:.85,shift:r()});block(wall,x,by+5.1,z,4.3,.4,4.3,{sky:.6,light:.8});
 for(let k=0;k<4;k++){const a=Math.PI/4+k*Math.PI/2,b=a+Math.PI/2,R=3.4,h=by+5.5;face(roof,[x+R*Math.cos(b),h,z+R*Math.sin(b)],[x+R*Math.cos(a),h,z+R*Math.sin(a)],[x,h+3.6,z],[x,h+3.6,z],paint(1,.9));}
 block(wood,x,by+9,z,.12,1.5,.12,{light:.5});block(wood,x,by+9.8,z,.8,.12,.12,{light:.5});
 const f=z+6;slit(wall,x,y+.1,f,0,1.9,3.1,r,.42);for(let k=0;k<5;k++)block(wood,x-.76+k*.38,y+.1,f+.08,.365,k%4?2.7:2.2,.09,{light:.45+r()*.2,shift:r()});block(wall,x,y-.7,f+.5,3.2,.82,1.0,{light:.85,shift:r()});
 for(const s of [-1,1]){slit(wall,x+s*5.4,y+3.2,f,0,.6,2.2,r,.3);slit(wall,x+s*5.4,y+3.2,z-6,2,.6,2.2,r,.3);slit(wall,x+s*9,y+4,z,s>0?1:3,.6,2.2,r,.3);}
}
/** A leaning post with two boards that point along the trail; what was cut into them has worn away. */
export function signpost(wood,x,y,z){
 const r=dice(Math.round(Math.abs(x*3+z))+5);beam(wood,[x,y-.8,z],[x+.10,y+3.7,z+.06],.26,.24,{light:.75,shift:r()});
 for(const [h,l,turn,tip] of [[2.95,2.1,.12,1],[2.35,1.7,-.5,-1]]){const c=Math.cos(turn),s=Math.sin(turn);block(wood,x+.08+c*tip*.35,y+h,z+.17-s*tip*.35,l,.44,.07,{turn,light:.95,shift:r()});block(wood,x+.08+c*tip*(.35+l/2+.12),y+h+.11,z+.17-s*tip*(.35+l/2+.12),.26,.22,.07,{turn,light:.85,shift:r()});}
 for(let i=0;i<5;i++){const a=i*1.3;block(wood,x+Math.cos(a)*.3,y-.4,z+Math.sin(a)*.3,.09,.75+r()*.3,.09,{light:.5,shift:r(),turn:a});}
}
export function summitCross(wood,x,y,z){const r=dice(31);for(const a of [-.36,.36])for(const b of [-.36,.36])block(wood,x+a,y-1,z+b,.7,23,.7,{light:.75+r()*.3,shift:r()});for(const a of [-.36,.36])block(wood,x,y+15+a,z+.05,10,.7,1.5,{light:.75+r()*.3,shift:r()});for(let i=0;i<9;i++)block(wood,x,y+1.2+i*2.3,z,1.56,.16,1.56,{light:.4,shift:r()});}
export {beam,paint,dice,face};
