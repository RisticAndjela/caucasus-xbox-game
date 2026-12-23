// Independent, deterministic in-game weather. Simulation time pauses with gameplay.
export const DAY_LENGTH_SECONDS=45*60;
export const WEATHER_SEQUENCE=['cloudy','rain','storm','snow','clear'];
const NEXT={cloudy:['clear','clear','clear','rain','snow'],rain:['clear','clear','cloudy','storm'],storm:['clear','cloudy'],snow:['clear','clear','cloudy'],clear:['cloudy','cloudy','rain','clear']};
const BASE={cloudy:{rain:0,snow:0,cloud:.48,wind:.20,duration:190},rain:{rain:.55,snow:0,cloud:.72,wind:.42,duration:85},storm:{rain:.8,snow:0,cloud:.9,wind:.9,duration:55},snow:{rain:0,snow:.7,cloud:.75,wind:.7,duration:65},clear:{rain:0,snow:0,cloud:.12,wind:.12,duration:300}};
const limit=(x,a,b)=>Math.max(a,Math.min(b,x));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=limit((x-a)/(b-a),0,1);return t*t*(3-2*t);};
function rand(w){w.seed=(Math.imul(w.seed,1664525)+1013904223)>>>0;return w.seed/4294967296;}
export function createWeather(seed=Math.floor(Math.random()*4294967296)){const x=BASE.clear;return {hour:9,type:'clear',index:4,stage:5,remaining:x.duration,seed:seed>>>0,rain:x.rain,snow:x.snow,cloud:x.cloud,wind:x.wind,flash:0,flashAge:-1,flashIn:6,thunderDelay:-1,apparitionSeen:false};}
export function dayLighting(hour,cloud=0){
 const solar=Math.sin((hour-6)*Math.PI/12),day=smooth(-.18,.28,solar),twilight=(1-smooth(.02,.35,Math.abs(solar)))*.9;
 const shade=1-limit(cloud,0,1)*.24;return {day,night:1-day,twilight,light:[mix(.42,1.05,day)*shade+twilight*.12,mix(.46,1.0,day)*shade+twilight*.035,mix(.53,.94,day)*shade],skyNight:(1-day)*(1-twilight*.80),skySunset:twilight};
}
export function clockText(hour){const minutes=Math.floor((((hour%24)+24)%24)*60);return `${String(Math.floor(minutes/60)).padStart(2,'0')}:${String(minutes%60).padStart(2,'0')}`;}
export function advanceWeather(w,dt){
 if(!Number.isFinite(dt)||dt<=0)return [];
 const events=[];w.hour=(w.hour+dt*24/DAY_LENGTH_SECONDS)%24;w.remaining-=dt;
 while(w.remaining<=0){w.stage=5;const options=NEXT[w.type];w.type=options[Math.floor(rand(w)*options.length)];w.index=WEATHER_SEQUENCE.indexOf(w.type);w.remaining+=BASE[w.type].duration*(.82+.36*rand(w));if(w.type==='storm')w.flashIn=5+rand(w)*4;events.push({type:'weather',weather:w.type});}
 const t=1-Math.exp(-dt/8),target=BASE[w.type];for(const key of ['rain','snow','cloud','wind'])w[key]=mix(w[key],target[key],t);
 if(w.flashAge>=0){w.flashAge+=dt;if(w.flashAge<.14)w.flash=1-w.flashAge*1.6;else if(w.flashAge<.24)w.flash=.12;else if(w.flashAge<.36)w.flash=.55;else if(w.flashAge<.65)w.flash=.55*(.65-w.flashAge)/.29;else{w.flash=0;w.flashAge=-1;}}
 if(w.type==='storm'&&w.cloud>.6){w.flashIn-=dt;if(w.flashIn<=0&&w.flashAge<0){w.flashAge=0;w.flash=1;w.flashIn=15+rand(w)*19;w.thunderDelay=.6+rand(w)*1.2;events.push({type:'lightning'});}}
 if(w.thunderDelay>=0){w.thunderDelay-=dt;if(w.thunderDelay<0)events.push({type:'thunder'});}
 return events;
}
export function weatherSnapshot(w){return {hour:w.hour,type:w.type,index:w.index,stage:w.stage,remaining:w.remaining,seed:w.seed,apparitionSeen:!!w.apparitionSeen};}
export function restoreWeather(data){
 if(!data||!Number.isFinite(data.hour)||data.hour<0||data.hour>=24||!Number.isInteger(data.index)||data.index<0||data.index>=WEATHER_SEQUENCE.length||WEATHER_SEQUENCE[data.index]!==data.type||!Number.isFinite(data.remaining)||data.remaining<=0||data.remaining>400||!Number.isInteger(data.seed)||data.seed<0||data.seed>4294967295||typeof data.apparitionSeen!=='boolean')return null;
 if(data.stage!==undefined&&(!Number.isInteger(data.stage)||data.stage<0||data.stage>5))return null;const w=createWeather(data.seed),target=BASE[data.type];Object.assign(w,data);w.stage=data.stage===undefined?Math.min(data.index,4):data.stage;for(const k of ['rain','snow','cloud','wind'])w[k]=target[k];w.flash=0;w.flashAge=-1;w.flashIn=7;w.thunderDelay=-1;return w;
}
