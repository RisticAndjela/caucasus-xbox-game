// Counts visits with GoatCounter: that somebody came, how long the game was played and how far it got.
// The counter is told fixed words only, never the address of the page. No cookies, nothing is stored
// here, and nothing ever waits for the counter: when it is blocked or away, the game does not notice.
/** The name of the account, what stands before .goatcounter.com. Empty: nothing is counted. */
export const ACCOUNT='';
const HOME_HOST='risticandjela.github.io',AT_REST=new Set(['start','trailer','settings','pause']);
export const PING=300,STAYS=[[900,'15 minutes'],[1800,'30 minutes'],[3600,'1 hour'],[7200,'2 hours'],[14400,'4 hours']];
const flag=id=>g=>g.missions.flags.includes(id),VILLAGE={x:-1000,z:260,near:90};
// The names are seen by whoever reads the counter or this file, so they give nothing of the story away.
export const STEPS=[
 ['the plane',g=>g.mode==='intro'],
 ['the ground',g=>g.mode==='playing'],
 ['the village',g=>g.mode==='playing'&&Math.hypot(g.x-VILLAGE.x,g.z-VILLAGE.z)<VILLAGE.near],
 ['the camp',flag('camp')],['a shelter',flag('bunker')],['the ridge',flag('ridge')],['the stage',flag('rave')],['the sledge',flag('sled_down')],
 ['the last part',g=>g.mode==='ending'],['the end',flag('ended')]];
/** Sends one line and forgets about it. */
function tell(url){try{fetch(url,{mode:'no-cors',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',keepalive:true}).catch(()=>{});}catch{}}
export function createVisits({host,search,robot=false,preview=false,onConsole=false,account=ACCOUNT,send=tell}={}){
 const on=!!account&&host===HOME_HOST&&!robot&&!preview;
 let gift=false;try{gift=new URLSearchParams(search||'').has('gift');}catch{}
 const say=(name,{page=false,again=false}={})=>{if(!on)return;const q=new URLSearchParams({p:page?(gift?'/gift':'/game'):(gift?'gift: ':'')+name});
  if(!page)q.set('e','true');if(again)q.set('ns','true');q.set('rnd',Math.random().toString(36).slice(2,7));send(`https://${account}.goatcounter.com/count?${q}`);};
 const reached=new Set();let played=0,pings=0,stays=0,looked=-1;
 return {on,
  arrive(){say('',{page:true});if(onConsole)say('on an Xbox');},
  /** Once per picture, with the real seconds since the last one. */
  update(game,seconds){if(!on||AT_REST.has(game.mode))return;
   played+=Math.min(Math.max(seconds,0)||0,1);
   if(played>=(pings+1)*PING){pings++;say('5 more minutes',{again:true});}
   while(stays<STAYS.length&&played>=STAYS[stays][0])say('stayed '+STAYS[stays++][1]);
   if(looked>=0&&played-looked<2)return;
   // What an earlier visit had already done is not told again.
   const old=looked<0&&game.mode==='playing';looked=played;
   for(const [name,done] of STEPS)if(!reached.has(name)&&done(game)){reached.add(name);if(!old)say('reached '+name);}}
 };
}
