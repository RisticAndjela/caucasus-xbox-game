import {Geometry,groundHeightAt} from './world.js';
import {RAVE} from './dread-world.js';
// Large abandoned stage, entirely local 3D geometry. The DJ is a still placeholder.
export function makeRaveGeometry(layers=null){const g=new Geometry(),deck=layers?.wood||g,x=RAVE.x,z=RAVE.z,y=groundHeightAt(x,z),dark=[.16,.17,.17],metal=[.27,.29,.28],woodColor=[.27,.23,.19],cloth=[.105,.08,.09],skin=[.39,.32,.27];
 deck.box(x,y-.65,z,58,.7,22,woodColor);g.box(x,y,z-10,58,12,.55,dark);
 for(const dx of [-28,-20,20,28]){g.box(x+dx,y,z-9,.7,15,.7,metal);g.box(x+dx,y,z+9,.7,15,.7,metal);g.box(x+dx,y+14.5,z,1,1,19,metal);}
 g.box(x,y+14,z,58,1,20,dark);g.box(x,y+12,z-8,48,.8,1,metal);
 // Frayed decoration and unlit cans remain attached to the abandoned rig.
 for(const side of [-1,1]){g.box(x+side*13,y+10,z-9.3,8,2,.12,[.28,.17,.20]);for(let i=0;i<3;i++)g.box(x+side*(8+i*6),y+12.8,z+7,.65,.6,.65,[.23,.21,.18]);}
 for(const side of [-1,1])for(let tier=0;tier<3;tier++){g.box(x+side*23,y+tier*2,z+1,4,1.8,3,dark);g.box(x+side*23,y+tier*2+.35,z+2.55,2.7,1.1,.12,metal);}
 g.box(x,y,z+1,9,1.35,2.5,dark);for(const side of [-1,1])g.box(x+side*2.5,y+1.35,z+1,.7,.08,.7,metal);
 // A still body partly behind the decks: head, torso, legs and one outstretched arm.
 const bx=x+8,bz=z+8,center=[bx,groundHeightAt(bx,bz)+.055,bz];for(let i=0;i<16;i++){const a=i*Math.PI/8,b=(i+1)*Math.PI/8,r1=.8+(i%3)*.11,r2=.8+((i+1)%3)*.11,p1=[bx+Math.cos(a)*r1,0,bz+Math.sin(a)*r1*.60],p2=[bx+Math.cos(b)*r2,0,bz+Math.sin(b)*r2*.60];p1[1]=groundHeightAt(p1[0],p1[2])+.055;p2[1]=groundHeightAt(p2[0],p2[2])+.055;g.triangle(center,p2,p1,[.15,.035,.03]);}
 for(let i=0;i<8;i++)g.box(x-15+i*4,y+.05,z+11+(i%3)*1.3,.4,.12,.3,[.23,.19,.16]);
 return g;}
