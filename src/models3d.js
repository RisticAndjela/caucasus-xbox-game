import {Geometry,rng} from './world.js';
// Procedural meshes are real geometry with volume; the character remains a stylized placeholder.
export function makeSegment(color){
 const g=new Geometry(),sides=14,rings=[{y:0,r:.23},{y:.04,r:.39},{y:.16,r:.48},{y:.5,r:.5},{y:.83,r:.44},{y:.96,r:.33},{y:1,r:.15}];
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<sides;i++){let a=i*2*Math.PI/sides,b=(i+1)*2*Math.PI/sides,lo=rings[j],hi=rings[j+1];g.quad([lo.r*Math.cos(a),lo.y,lo.r*Math.sin(a)],[lo.r*Math.cos(b),lo.y,lo.r*Math.sin(b)],[hi.r*Math.cos(b),hi.y,hi.r*Math.sin(b)],[hi.r*Math.cos(a),hi.y,hi.r*Math.sin(a)],color);}
 return g;
}
export function makeDetailedFir(trunkGeometry=null){
 const g=new Geometry(),stem=trunkGeometry||g,r=rng(9981),n=12,trunk=[.14,.115,.09];
 for(let i=0;i<n;i++){let a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;stem.quad([.027*Math.cos(a),0,.027*Math.sin(a)],[.027*Math.cos(b),0,.027*Math.sin(b)],[.018*Math.cos(b),.92,.018*Math.sin(b)],[.018*Math.cos(a),.92,.018*Math.sin(a)],trunk);}
 for(let level=0;level<9;level++){const f=level/9,y=.16+f*.76,rad=.28*(1-f*.75),color=[.055+r()*.025,.095+r()*.04,.065+r()*.025];g.cone(0,y,0,rad,.25-f*.08,color,12);
  for(let i=0;i<7;i++){const a=2*Math.PI*i/7+f*2,rr=rad*(.6+r()*.15),bx=Math.cos(a)*rr,bz=Math.sin(a)*rr;g.cone(bx,y-.012,bz,rad*.33,.11-f*.045,color,7);}}
 return g;
}
