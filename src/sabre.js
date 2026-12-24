import {Geometry} from './world.js';

// A Caucasian shashka in local coordinates, the hilt at the origin and the edge
// towards +x: no guard, a hilt that splits at the end, a slender fullered blade.
// Bright vertex colors are metal and dark ones leather; the steel shader reads them so.
const STEEL=[.62,.65,.67],BRIGHT=[.86,.89,.90],DARK=[.52,.54,.56],LEATHER=[.085,.056,.038],BRASS=[.60,.46,.25];
export function makeSabreGeometry(){
 const g=new Geometry();
 const loft=(rows,color)=>{for(let i=0;i<rows.length-1;i++){const a=rows[i],b=rows[i+1],n=a.length;for(let k=0;k<n;k++){const m=(k+1)%n,c=typeof color==='function'?color(k,i):color;g.quad(a[k],a[m],b[m],b[k],c);}}};
 const oval=(x,y,rx,rz,n=12)=>Array.from({length:n},(_,k)=>{const a=-k*2*Math.PI/n;return [x+Math.cos(a)*rx,y,Math.sin(a)*rz];});
 // Hilt: waisted, bound with cord, swelling into the two ears of the pommel.
 loft([[-.13,.036,.022],[-.10,.029,.018],[-.05,.022,.016],[.02,.020,.015],[.09,.022,.016],[.15,.025,.018],[.19,.028,.018]].flatMap(([y,rx,rz],i,all)=>{const out=[oval(-.018*Math.sin((y+.13)*5),y,rx,rz)];if(i>1&&i<all.length-1)out.push(oval(-.018*Math.sin((y+.146)*5),y+.016,rx+.002,rz+.002));return out;}),LEATHER);
 for(const s of [-1,1])loft([oval(s*.020,-.13,.021,.024),oval(s*.030,-.165,.024,.022),oval(s*.040,-.195,.015,.016),oval(s*.042,-.205,.002,.002)].reverse(),BRASS);
 loft([oval(0,.185,.031,.021),oval(0,.190,.034,.023),oval(0,.222,.034,.020),oval(0,.232,.029,.011)],BRASS);
 // Blade: flat back, hollow sides, then the bevel down to the edge.
 const rows=[],n=26;for(let i=0;i<=n;i++){
  const t=i/n,y=.225+t*1.06,tip=Math.max(0,(t-.88)/.12),bow=.10*t+.13*t*t,wide=.030*(1-.30*t),z=.0062*(1-.45*t)*(1-tip*.8);
  // The back runs on to the point and the edge curves up to meet it.
  const back=-bow-wide,edge=back+2*wide*(1-tip**1.8*.97),at=k=>back+(edge-back)*k;
  rows.push([[edge,y,0],[at(.68),y,-z*.75],[at(.42),y,-z*.42],[at(.14),y,-z],[back,y,-z*.8],[back,y,z*.8],[at(.14),y,z],[at(.42),y,z*.42],[at(.68),y,z*.75]]);
 }
 loft(rows,k=>k===0||k===8?BRIGHT:k===2||k===6||k===1||k===7?DARK:STEEL);
 return g;
}
