// The controls, taught one at a time in the open once Filip has woken up, and
// later only when one of them would help. Nothing here pauses or blocks the game.
const KEY='caucasus-lessons',GAP=1.6,PATIENCE=22;
export const FIELD_LESSONS=[
 {id:'run',key:'Shift',pad:'L3',text:'Hold while walking to run',hold:.7,seen:g=>g.sprinting},
 {id:'jump',key:'Space',pad:'A',text:'Jump',seen:g=>!g.grounded&&g.vy>0},
 {id:'sneak',key:'Ctrl',pad:'LT',text:'Hold to sneak. Behind rocks it hides you',hold:.6,seen:g=>g.crouched},
 {id:'sabre',key:'F',pad:'X',text:'Swing the sabre. Hold for a heavy blow',seen:g=>g.combat.remaining>0},
 {id:'stone',key:'Q',pad:'LB',text:'Throw a stone. Sound draws things away',seen:g=>!!g.noise,skip:g=>g.survival.inventory.stones<1},
 {id:'map',key:'M',pad:'D-pad up',text:'Open the map',seen:g=>g.mode==='map'},
 {id:'journal',key:'J',pad:'D-pad up, Y',text:'Open the journal. It says what to do next',seen:g=>g.mode==='journal'},
 {id:'all',key:'Esc',pad:'R3',text:'See all controls',seen:g=>g.mode==='pause'},
];
export const TIPS=[
 {id:'heal',key:'H',pad:'D-pad down',text:'Use first aid',when:g=>g.survival.health<60&&g.survival.inventory.medkit>0&&g.survival.healing<=0,seen:g=>g.survival.healing>0},
 {id:'eat',key:'Z',pad:'D-pad left',text:'Eat to get your strength back',when:g=>g.survival.stamina<16&&g.survival.inventory.energy>0,seen:g=>g.survival.stamina>=40},
 {id:'light',key:'R',pad:'RT',text:'Turn on the flashlight',when:g=>(g.weather.hour>=20||g.weather.hour<5)&&g.survival.lightMode===0,seen:g=>g.survival.lightMode>0},
];
function store(){try{return globalThis.localStorage||null;}catch{return null;}}
export function createLessons(storage=store()){let known=[];try{const v=JSON.parse(storage?.getItem(KEY)||'[]');if(Array.isArray(v))known=v.filter(x=>typeof x==='string');}catch{}return {queue:[],done:new Set(),known:new Set(known),storage,tip:null,wait:0,shown:0,held:{}};}
export function beginLessons(l){l.queue=FIELD_LESSONS.slice();l.done.clear();l.held={};l.wait=3;l.shown=0;}
export function endLessons(l){l.queue=[];l.tip=null;}
export function lessonsActive(l){return l.queue.length>0;}
function remember(l,id){l.known.add(id);try{l.storage?.setItem(KEY,JSON.stringify([...l.known]));}catch{}}
/** Returns the lesson to show now, or null. quiet: something nearer to the heart is happening. */
export function advanceLessons(l,game,dt,{quiet=false}={}){
 for(const x of l.queue)if(x.seen(game)){l.held[x.id]=(l.held[x.id]||0)+dt;if(l.held[x.id]>=(x.hold||0))l.done.add(x.id);}
 if(l.queue.length){
  const now=l.queue[0];
  if(l.done.has(now.id)||now.skip?.(game)||l.shown>PATIENCE){const learned=l.done.has(now.id)&&l.shown>0;l.queue.shift();l.shown=0;l.wait=learned?GAP:.3;return null;}
  if(quiet||game.mode!=='playing')return null;
  if(l.wait>0){l.wait-=dt;return null;}
  l.shown+=dt;return now;
 }
 if(game.mode!=='playing')return null;
 if(l.tip){const t=l.tip;l.shown+=dt;if(t.seen(game)||l.shown>9){l.tip=null;l.shown=0;l.wait=2;remember(l,t.id);return null;}return t;}
 if(l.wait>0){l.wait-=dt;return null;}
 if(!quiet){const t=TIPS.find(t=>!l.known.has(t.id)&&t.when(game));if(t){l.tip=t;l.shown=0;return t;}}
 return null;
}
