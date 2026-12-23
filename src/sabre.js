import {Geometry} from './world.js';

// Low-poly curved sabre placeholder, in local coordinates with the hilt at the origin.
export function makeSabreGeometry(){
 const g=new Geometry(), steel=[.68,.73,.71],edge=[.82,.86,.83],guard=[.48,.39,.23],grip=[.19,.13,.10];
 g.box(0,-.04,0,.075,.28,.075,grip);
 g.box(0,.22,0,.30,.055,.085,guard);
 g.box(0,-.075,0,.1,.06,.1,guard);
 const n=8;
 for(let i=0;i<n;i++){
  const a=i/n,b=(i+1)/n,y0=.27+a*1.02,y1=.27+b*1.02,x0=.24*a*a,x1=.24*b*b,w0=.058*(1-a*.7),w1=.058*(1-b*.7),z=.014;
  g.quad([x0-w0,y0,z],[x0+w0,y0,z],[x1+w1,y1,z],[x1-w1,y1,z],steel);
  g.quad([x0+w0,y0,-z],[x0-w0,y0,-z],[x1-w1,y1,-z],[x1+w1,y1,-z],steel);
  g.quad([x0+w0,y0,z],[x0+w0,y0,-z],[x1+w1,y1,-z],[x1+w1,y1,z],edge);
  g.quad([x0-w0,y0,-z],[x0-w0,y0,z],[x1-w1,y1,z],[x1-w1,y1,-z],edge);
 }
 return g;
}
