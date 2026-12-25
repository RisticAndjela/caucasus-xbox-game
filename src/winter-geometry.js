import {Geometry} from './world.js';
// Plain, tidy things that somebody has put out beside the trails.
const WOOD=[.27,.20,.13],DARK=[.13,.10,.07],PAPER=[.66,.62,.50],CLOTH=[.62,.61,.56],IRON=[.16,.17,.17],YELLOW=[.55,.50,.18],EARTH=[.24,.185,.13],RED=[.34,.10,.08];
const build=draw=>{const g=new Geometry();draw(g);return g;};
const table=seats=>build(g=>{
  g.box(0,.72,0,3.4,.06,1.1,CLOTH);for(const s of [-1,1]){g.box(s*1.71,.44,0,.02,.30,1.1,CLOTH);g.box(0,.44,s*.56,3.4,.30,.02,CLOTH);for(const q of [-1,1])g.box(s*1.5,-.2,q*.42,.09,.94,.09,WOOD);}
  g.box(0,.78,0,.86,.09,.44,[.42,.42,.40]);g.box(0,.87,.06,.22,.15,.02,PAPER);
  for(const s of [-1,1])for(const x of [-1.1,0,1.1]){g.box(x,.78,s*.38,.27,.025,.22,[.70,.70,.66]);g.box(x,.80,s*.38,.17,.02,.13,[.30,.14,.09]);
   if(!seats)continue;
   g.box(x,.42,s*.92,.42,.05,.40,WOOD);g.box(x,.45,s*1.11,.42,.60,.04,WOOD);for(const a of [-1,1])for(const b of [-1,1])g.box(x+a*.17,-.2,s*.92+b*.16,.04,.62,.04,WOOD);}
  for(const x of [-.75,.75]){g.box(x,.78,0,.05,.20,.05,[.60,.56,.42]);g.box(x,.98,0,.008,.022,.008,DARK);}});
export const WINTER_VISUALS={
 post:()=>build(g=>{g.box(0,-.4,0,.14,2.1,.14,WOOD);g.box(0,1.05,.085,.62,.46,.03,PAPER);for(let i=0;i<5;i++)g.box(-.03,1.12+i*.07,.103,.42-(i*13%3)*.06,.015,.006,DARK);}),
 cross:()=>build(g=>{g.box(0,-.4,0,.06,1.75,.06,YELLOW);g.box(0,.88,0,.74,.06,.06,YELLOW);g.box(0,.84,0,.13,.14,.12,DARK);g.box(0,.02,.55,.34,.03,.34,CLOTH);g.box(-.28,.02,.32,.05,.30,.05,[.20,.25,.12]);g.box(-.28,.30,.32,.15,.10,.15,RED);}),
 table:()=>table(true),
 // Without its chairs, where the scanned ones can be drawn.
 tableAlone:()=>table(false),
 scale:()=>build(g=>{g.box(0,-.4,0,.18,3.1,.18,WOOD);g.box(.48,2.5,0,1.1,.13,.13,WOOD);g.box(.88,2.05,0,.03,.45,.03,IRON);g.box(.88,1.78,0,.24,.30,.10,IRON);g.box(.88,1.82,.055,.17,.17,.01,PAPER);g.box(.88,1.45,0,.03,.33,.03,IRON);g.box(.94,1.40,0,.14,.13,.13,CLOTH);g.box(0,1.15,.10,.34,.46,.02,DARK);for(let i=0;i<3;i++)g.box(0,1.23+i*.12,.114,.22,.025,.006,PAPER);}),
 letter:()=>build(g=>{g.box(0,-.1,0,.55,.34,.42,[.30,.31,.29]);g.box(.02,.245,0,.24,.012,.32,PAPER);g.box(-.12,.25,.06,.11,.07,.09,[.36,.38,.35]);}),
 sledge:()=>build(g=>{for(const s of [-1,1]){g.box(s*.26,.02,0,.05,.07,1.5,IRON);g.box(s*.26,.09,-.72,.05,.26,.06,IRON);for(const z of [-.45,.45])g.box(s*.26,.08,z,.05,.20,.05,WOOD);}for(let i=0;i<5;i++)g.box(-.24+i*.12,.28,0,.10,.03,1.4,[.36,.13,.10]);for(const z of [-.15,.30])g.box(0,.312,z,.62,.012,.07,[.32,.30,.22]);g.box(0,.31,-.52,.40,.09,.26,CLOTH);}),
 graves:()=>build(g=>{for(let i=0;i<4;i++){const x=(i-1.5)*1.9;g.box(x,-.2,-1.6,.78,.215,1.75,[.012,.011,.010]);const ring=(k,r,h)=>{const q=(k%14)/14*Math.PI*2,j=1+((k%14)*7%5-2)*.045;return [x+Math.cos(q)*(.42+r)*j,h*(1+((k%14)*5%4-1.5)*.16),-1.6+Math.sin(q)*(.92+r)*j];};
   for(let k=0;k<14;k++){const c=EARTH.map(v=>v*(.75+(k*3%4)*.13));g.quad(ring(k+1,.20,.30),ring(k,.20,.30),ring(k,0,.02),ring(k+1,0,.02),c.map(v=>v*.6));g.quad(ring(k+1,.62,-.12),ring(k,.62,-.12),ring(k,.20,.30),ring(k+1,.20,.30),c);}
   g.box(x-.1,0,.10,.40,.07,.30,CLOTH);if(i!==3)g.box(x-.1,.07,.10,.36,.08,.27,[.10,.12,.16]);for(const s of [-1,1])g.box(x+.34+s*.07,0,.12,.10,.10,.28,DARK);}}),
 // The belts, the seat and the list; the hull is the plane that Filip fell from.
 wreck:()=>build(g=>{g.box(-1.2,.0,.2,.52,.36,.50,DARK);g.box(-1.2,.36,.2,.52,.09,.50,[.36,.33,.25]);g.box(-1.46,.45,.2,.08,.72,.50,[.30,.27,.20]);g.box(-1.2,.62,-.09,.46,.06,.06,IRON);g.box(-1.2,.46,.28,.40,.012,.05,[.32,.30,.22]);g.box(-.86,.30,.36,.05,.18,.012,[.32,.30,.22]);g.box(-1.40,.98,.44,.02,.30,.22,PAPER);}),
 // An ordinary bedroom wardrobe, with a gap between the boards at eye height.
 wardrobe:()=>build(g=>{const side=[.23,.16,.10],back=[.12,.085,.055];g.box(0,-.25,0,1.24,.33,1.24,side);g.box(0,2.12,0,1.34,.12,1.34,side);g.box(0,.08,-.59,1.24,2.04,.05,back);for(const s of [-1,1]){g.box(s*.595,.08,0,.05,2.04,1.24,side);g.box(s*.30,.08,.60,.57,1.44,.045,WOOD);g.box(s*.30,1.80,.60,.57,.32,.045,WOOD);g.box(s*.555,1.52,.60,.06,.28,.045,WOOD);g.box(s*.29,.25,.627,.40,1.05,.012,side);g.box(s*.06,1.02,.65,.03,.09,.05,IRON);}g.box(.03,1.52,.60,.035,.28,.045,WOOD);
  g.box(0,1.94,-.18,1.14,.03,.03,IRON);for(let i=0;i<6;i++)g.box(-.46+i*.185,.62+(i%3)*.12,-.32,.13,1.30-(i%3)*.12,.36,[[.10,.12,.16],[.20,.09,.08],[.15,.15,.13]][i%3]);}),
 // A door set low in the back wall of a shelter.
 hatch:()=>build(g=>{g.box(0,0,-.80,1.16,1.32,.05,[.015,.015,.014]);g.box(.08,0,-.74,.98,1.22,.06,WOOD);for(const y of [.22,.90])g.box(.08,y,-.70,.98,.09,.03,IRON);g.box(-.30,.58,-.69,.10,.05,.05,IRON);for(const s of [-1,1])g.box(s*.62,0,-.76,.10,1.36,.12,DARK);g.box(0,1.32,-.76,1.34,.10,.12,DARK);}),
 cellar:()=>build(g=>{g.box(0,-.5,-.25,2.9,2.0,1.7,[.17,.18,.15]);g.box(0,1.5,-.25,3.1,.16,1.95,[.13,.15,.10]);g.box(0,0,.62,1.14,1.28,.06,[.015,.015,.014]);g.box(.07,0,.66,.98,1.20,.06,WOOD);for(const y of [.20,.86])g.box(.07,y,.70,.98,.09,.03,IRON);g.box(-.32,.56,.71,.10,.05,.05,IRON);for(let i=0;i<4;i++)g.box(.20,.35+i*.02+i*.16,.702,.30-i*.05,.012,.006,PAPER);}),
};
/** Tamar's small fire: burnt sticks leaning together over ash. The flames are particles. */
export function makeHearth(){const g=new Geometry(),stick=(a,b,ra,rb,color)=>{const d=b.map((v,i)=>v-a[i]),m=Math.hypot(...d),u=d.map(v=>v/m),s=[u[2],0,-u[0]],n=Math.hypot(...s)||1,q=s.map(v=>v/n),t=[u[1]*q[2]-u[2]*q[1],u[2]*q[0]-u[0]*q[2],u[0]*q[1]-u[1]*q[0]],at=(p,r,i)=>p.map((v,k)=>v+(q[k]*Math.cos(i*1.0472)+t[k]*Math.sin(i*1.0472))*r);
  for(let i=0;i<6;i++){g.quad(at(a,ra,i),at(b,rb,i),at(b,rb,i+1),at(a,ra,i+1),color);g.triangle(b,at(b,rb,i+1),at(b,rb,i),color);}};
 for(let i=0;i<7;i++){const a=i*.9+.3*Math.sin(i*4),r=.30+.05*Math.sin(i*2.3),burnt=i%3?[.055,.045,.038]:[.15,.11,.075];stick([Math.cos(a)*r,.02,Math.sin(a)*r],[-Math.cos(a+.3)*.05,.17+.03*(i%3),-Math.sin(a+.3)*.05],.026+.008*(i%2),.017,burnt);}
 for(let i=0;i<12;i++){const a=i*.5236,b=a+.5236;g.triangle([0,.035,0],[Math.cos(b)*.36,.004,Math.sin(b)*.36],[Math.cos(a)*.36,.004,Math.sin(a)*.36],[.075,.072,.068]);}
 return g;}
