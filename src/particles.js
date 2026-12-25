// Small things that are let go one at a time: flames, embers, smoke, breath, splashes, mud.
// Rain, snow, dust and leaves are not here; they live in the shader (AIR_VS in shaders.js).
// Nothing in here ever moves inside the black fog, and none of it is an alarm.
export const KIND={flame:0,ember:1,smoke:2,breath:3,splash:4,mud:5,blood:6,wick:7,coals:8};
// pull down, drag, growth per second, how far the wind carries it
const NATURE=[[-1.0,1.2,-.10,.25],[-.55,.5,0,.9],[-.32,.7,.30,.8],[-.10,2.4,.34,.7],[9,.2,0,.05],[9,.4,0,.02],[9,.5,0,.02],[0,0,0,0],[0,0,0,0]];
export function createParticles(limit=520,random=Math.random){return {list:[],limit,random,owed:{},steps:null,breathIn:1.5,data:new Float32Array(limit*8),count:0};}
export function release(p,kind,x,y,z,vx,vy,vz,size,life,strength=1){if(p.list.length>=p.limit)return null;const o={kind,x,y,z,vx,vy,vz,size,life,age:0,seed:p.random(),strength};p.list.push(o);return o;}
// How many to let go this step at so many a second, whatever the frame rate.
function due(p,key,rate,dt){const n=(p.owed[key]||0)+rate*dt,whole=Math.floor(n);p.owed[key]=n-whole;return Math.min(whole,12);}
export function feedFire(p,at,dt,{share=1,sink=1,rain=0}={}){const r=p.random,some=()=>r()+r()-1;
 for(let n=due(p,'flame',26*share,dt);n>0;n--)release(p,KIND.flame,at.x+some()*.15,at.y+.05+r()*.06,at.z+some()*.15,some()*.10,(.45+r()*.5)*sink,some()*.10,(.10+r()*.085)*(.5+.5*sink),.45+r()*.40,.75);
 for(let n=due(p,'ember',(3+3*rain)*share,dt);n>0;n--)release(p,KIND.ember,at.x+some()*.14,at.y+.18,at.z+some()*.14,some()*.45,.7+r()*1.1,some()*.45,.007+r()*.006,1.2+r()*2.2,1);
 for(let n=due(p,'smoke',5*share,dt);n>0;n--)release(p,KIND.smoke,at.x+some()*.10,at.y+.55,at.z+some()*.10,some()*.08,.55+r()*.35,some()*.08,.16+r()*.12,3.2+r()*2.6,.34);}
/** One breath into the cold, forward and a little down, then up. */
export function breathe(p,mouth,dir,hard=0){const r=p.random;for(let i=0;i<4+Math.round(hard*4);i++){const push=.55+r()*.35+hard*.5;release(p,KIND.breath,mouth[0]+dir[0]*.05,mouth[1]+dir[1]*.05,mouth[2]+dir[2]*.05,dir[0]*push+(r()-.5)*.14,dir[1]*push-.10+(r()-.5)*.10,dir[2]*push+(r()-.5)*.14,.045+r()*.045,.9+r()*.8,.30+.15*hard);}}
/** What a foot throws up: water when it rains, otherwise grit; a landing throws more. */
export function kick(p,x,y,z,heading,{wet=0,snow=0,force=1}={}){const r=p.random,back=[-Math.sin(heading),Math.cos(heading)],count=Math.round((3+4*wet)*force);
 for(let i=0;i<count;i++){const s=.35+r()*.8*force,water=r()<wet*.7;release(p,snow>.3||water?KIND.splash:KIND.mud,x+(r()-.5)*.16,y+.03,z+(r()-.5)*.16,back[0]*s+(r()-.5)*.9,.5+r()*1.2*force,back[1]*s+(r()-.5)*.9,.008+r()*.012,.30+r()*.25,water?.5:.9);}}
export function bleed(p,x,y,z,dx,dz){const r=p.random;for(let i=0;i<16;i++)release(p,KIND.blood,x+(r()-.5)*.2,y+(r()-.5)*.35,z+(r()-.5)*.2,dx*(.6+r()*1.8)+(r()-.5)*1.4,.3+r()*1.9,dz*(.6+r()*1.8)+(r()-.5)*1.4,.009+r()*.018,.45+r()*.4,1);}
/** Drops breaking on the ground around the walker. */
export function patter(p,x,z,floor,rain,dt,reach=9){const r=p.random;for(let n=due(p,'patter',95*rain,dt);n>0;n--){const a=r()*6.283,d=1+Math.sqrt(r())*reach,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d,y=floor(px,pz);for(let i=0;i<2;i++)release(p,KIND.splash,px,y+.02,pz,(r()-.5)*.9,.7+r()*.8,(r()-.5)*.9,.006+r()*.006,.16+r()*.10,.55);}}
export function advanceParticles(p,dt,wind=[0,0]){let kept=0;for(const o of p.list){o.age+=dt;if(o.age>=o.life)continue;const [pull,drag,grow,carry]=NATURE[o.kind],k=Math.exp(-drag*dt);
  o.vy-=pull*dt;o.vx=o.vx*k+wind[0]*carry*(1-k);o.vz=o.vz*k+wind[1]*carry*(1-k);if(o.kind!==KIND.splash&&o.kind<KIND.mud)o.vy*=k;if(o.kind===KIND.ember){o.vx+=Math.sin(o.age*7+o.seed*40)*1.3*dt;o.vz+=Math.cos(o.age*6+o.seed*70)*1.3*dt;}
  o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.size=Math.max(.002,o.size+grow*dt*(o.kind===KIND.flame?.6:1));p.list[kept++]=o;}p.list.length=kept;return p;}
/** Farthest first, ready for the graphics card. steady: flames on wicks and coals, which only flicker. */
export function packParticles(p,eye,steady=[]){const all=[...p.list,...steady].map(o=>({o,d:(o.x-eye[0])**2+(o.y-eye[1])**2+(o.z-eye[2])**2})).sort((a,b)=>b.d-a.d).slice(-p.limit);let k=0;
 for(const {o} of all){p.data[k++]=o.x;p.data[k++]=o.y;p.data[k++]=o.z;p.data[k++]=o.size;p.data[k++]=o.kind;p.data[k++]=o.life?o.age/o.life:0;p.data[k++]=o.seed||0;p.data[k++]=o.strength;}
 p.count=all.length;return p.data.subarray(0,k);}
