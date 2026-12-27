// Everything heard is a real CC0 recording, cut by tools/make_sounds.py (see
// ASSET_SOURCES.md). Only the tones of the telephone line are made here, because
// on a real telephone they are made too.
import {SOUND_LIST} from './sound-list.js';
// All files are equally loud (-17 dB), so these are how loud a sound is heard, in dB.
// Each event is a list of [recording, loudness, options].
//  pan, rate, low (muffled above this many Hz), after (seconds), far (echo of the
//  valley), solo (never over itself), take (this one, not a random one)
const EVENTS={
 walk_dirt:[['step_dirt',-33],['step_leaves',-39]],run_dirt:[['step_dirt',-28],['step_leaves',-34]],
 walk_snow:[['step_snow',-32]],run_snow:[['step_snow',-28]],walk_stone:[['step_stone',-34,{far:.5}]],run_stone:[['step_stone',-29,{far:.5}]],
 step_behind:[['step_dirt',-36,{low:1500,far:.2}],['step_leaves',-38,{low:2600}]],
 footstep:[['step_dirt',-27,{low:2400}],['step_leaves',-32],['step_dirt',-27,{low:2400,after:.74}],['step_leaves',-30,{after:.76}],['step_dirt',-24,{after:1.9}]],
 steps_above:[['steps_above',-27,{low:900,far:.5}]],
 bare_step:[['bare_step',-31,{low:3200}],['step_leaves',-42,{low:1800}]],
 breath_near:[['breath_near',-29,{solo:true}]],sniff:[['sniff',-29,{solo:true,low:4200}]],gasp:[['gasp',-22]],breathing:[['breathing',-30,{solo:true}]],
 heart:[['heart',-22,{exact:true}]],
 low:[['groan',-30,{far:.6,low:700,solo:true}]],ambush:[['groan',-32,{far:.6,low:600,solo:true}],['growl',-36,{far:.6,low:700,after:.8,solo:true}]],
 fog:[['gust',-29,{low:900,solo:true}],['groan',-35,{far:.7,low:500,after:1.2,solo:true}]],
 transform:[['bones',-29],['growl',-32,{solo:true}],['bones',-27,{after:1.1}]],
 transform_break:[['roar',-19,{far:.35}],['bones',-23]],roar:[['roar',-20,{far:.35}]],warning:[['growl_close',-23,{far:.15}]],
 growl:[['growl',-31,{far:.5,low:1600,solo:true}]],
 bite:[['tear',-23],['bones',-26,{after:.25}]],chew:[['chew',-31,{low:4200}]],
 swing:[['swing',-28]],hit:[['hit',-22]],hurt:[['hurt',-23],['hit',-26]],
 pickup:[['pickup',-30]],grip:[['grip',-25]],stone:[['stone',-26,{far:.2}],['stone',-34,{far:.2,rate:1.3,after:.21}]],
 door_soft:[['wardrobe',-29]],door_torn:[['wardrobe_torn',-19]],hatch:[['hatch',-27,{far:.4}]],door:[['plane_door',-19]],
 knock:[['knock',-22,{far:.15}]],
 wings:[['wings',-32,{far:.2}]],bell:[['bell',-35,{far:.25}]],horn:[['horn',-32,{far:.9,low:1500,solo:true}]],
 thunder:[['thunder',-23,{solo:true}]],gust:[['gust',-34,{low:2200,solo:true}]],
 radio:[['radio',-30],['radio_bed',-38,{length:2.3}],['radio',-33,{after:2.35}]],static:[['static',-31],['radio_bed',-42,{length:2.6}]],
 whisper:[['whisper',-36,{far:.5,solo:true}]],hum:[['hum',-33,{far:.5,low:2400,solo:true}]],clap:[['clap',-23,{far:.45}]],
 rave_echo:[['party',-31,{far:.7,low:190,solo:true}]],
 engine_dies:[['engine_dies',-22,{exact:true}]],
 sled_push:[['grip',-28],['step_snow',-27]],sled_hop:[['grip',-31],['swing',-36]],sled_land:[['step_snow',-23,{low:3200}],['stone',-34,{low:1200}]],
 sled_crash:[['wardrobe_torn',-23],['hit',-24],['step_snow',-24,{after:.08}]],sled_graze:[['stone',-26],['step_snow',-25]],sled_log:[['wardrobe_torn',-27,{low:2600}],['step_snow',-24]],
 run_behind:[['step_snow',-25,{low:2800}]],
 chair:[['chair',-25,{far:.1}]],cutlery:[['cutlery',-32]],match:[['match',-30]],candles_out:[['breath_near',-34,{rate:1.5}],['hatch',-36,{low:500,after:.15}]],
 house_tap:[['knock',-33,{low:900,rate:1.25}]],house_step:[['step_stone',-34,{low:1100}]],
 phone_buzz:[['phone_buzz',-23,{exact:true}]]
};
// Weather and the night have their own slider in the settings.
const NATURE=new Set(['wind','rain','night','gust','thunder']);
const FILE_LEVEL=-17,gainOf=db=>10**((db-FILE_LEVEL)/20);
export function createAudio(){
 let ctx=null,out=null,nature=null,end=null,levels=[1,1],echo=null,lastBreath=-10,nextGrowl=0,nextGust=0;const clips={},loops={},lastTake={},busy={};
 function init(){
  if(ctx){ctx.resume?.().catch(()=>{});return;}
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
  try{
   ctx=new Audio();end=out=ctx.createGain();nature=ctx.createGain();nature.connect(out);
   // Holds back the loudest moments when many things happen at once.
   if(ctx.createDynamicsCompressor){const c=ctx.createDynamicsCompressor();c.threshold.value=-14;c.knee.value=10;c.ratio.value=5;c.attack.value=.004;c.release.value=.22;end=end.connect(c);}
   // The player's volume comes last, so quiet play keeps the same balance.
   {const all=ctx.createGain();end.connect(all).connect(ctx.destination);end=all;}applyLevels();
   if(ctx.createConvolver)valley();
   ctx.resume?.().catch(()=>{});
   if(typeof fetch==='function')for(const name of Object.keys(SOUND_LIST))fetch('./assets/sounds/'+name+'.mp3').then(r=>{if(!r.ok)throw Error('sound unavailable');return r.arrayBuffer();}).then(bytes=>ctx.decodeAudioData(bytes)).then(buffer=>{clips[name]=buffer;}).catch(()=>{});
  }catch{ctx=null;}
 }
 function applyLevels(){if(ctx&&nature){end.gain.value=levels[0];nature.gain.value=levels[1];}}
 /** How loud everything is, and the weather and night within it (0 to 1). */
 function setLevels(all,weather){levels=[all,weather];applyLevels();}
 // The forest and the slopes answer: soft, dark, and a little late.
 function valley(){const n=Math.floor(ctx.sampleRate*2.2),b=ctx.createBuffer(2,n,ctx.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let dark=0;for(let i=0;i<n;i++){const t=i/ctx.sampleRate;dark+=(Math.random()*2-1-dark)*.16;d[i]=t<.03?0:dark*Math.exp(-t*3.1);}}echo=ctx.createConvolver();echo.buffer=b;const g=ctx.createGain();g.gain.value=.8;echo.connect(g).connect(out);}
 function pickTake(name){const n=SOUND_LIST[name].takes.length;let i=Math.floor(Math.random()*n);if(n>1&&i===lastTake[name])i=(i+1)%n;return lastTake[name]=i;}
 function play(name,db,{pan=0,volume=1,rate=1,low=0,after=0,far=0,solo=false,exact=false,length=0}={}){
  if(!ctx||!clips[name]||volume<=0)return false;
  try{
   const now=ctx.currentTime+after,list=SOUND_LIST[name];if(solo&&busy[name]>now)return false;
   const [start,long]=list.loop?[list.loop[0]+Math.random()*(list.loop[1]-list.loop[0]-length),length]:list.takes[pickTake(name)];
   const source=ctx.createBufferSource(),gain=ctx.createGain(),speed=rate*(exact?1:.95+Math.random()*.1);source.buffer=clips[name];source.playbackRate.value=speed;gain.gain.value=gainOf(db)*volume;
   let end=source;if(low){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=low;end=end.connect(f);}end=end.connect(gain);
   if(pan&&ctx.createStereoPanner){const side=ctx.createStereoPanner();side.pan.value=Math.max(-1,Math.min(1,pan));end=end.connect(side);}
   end.connect(NATURE.has(name)?nature:out);if(far&&echo){const send=ctx.createGain();send.gain.value=far*(NATURE.has(name)?levels[1]:1);end.connect(send).connect(echo);}
   source.start(now,start,long);if(solo)busy[name]=now+long/speed;return true;
  }catch{return false;}
 }
 function tone(freq,duration,volume,after=0){if(!ctx)return;try{const now=ctx.currentTime+after,o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=freq;g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(volume,now+.02);g.gain.setValueAtTime(volume,now+duration-.03);g.gain.exponentialRampToValueAtTime(.0001,now+duration);o.connect(g).connect(out);o.start(now);o.stop(now+duration+.02);}catch{}}
 /** Plays what belongs to an event, from a side (pan) and nearer or farther (volume). */
 function event(type,{pan=0,volume=1}={}){
  if(type==='phone_ring')for(const at of [.5,2])tone(425,.85,.03,at);
  if(type==='phone_dead')[950,1400,1800].forEach((hz,i)=>tone(hz,.3,.022,i*.33));
  for(const [name,db,options] of EVENTS[type]||[])play(name,db,{pan,volume,...options});
 }
 /** A step of Filip's on dirt, snow or stone. */
 function step(ground,running,soft=false){event((running?'run_':'walk_')+ground,{volume:soft?.45:1});}
 function loop(name){if(loops[name]||!clips[name])return loops[name];const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),[a,b]=SOUND_LIST[name].loop;source.buffer=clips[name];source.loop=true;source.loopStart=a;source.loopEnd=b;filter.type='lowpass';filter.frequency.value=8000;gain.gain.value=0;source.connect(filter).connect(gain).connect(NATURE.has(name)?nature:out);source.start(0,a);return loops[name]={source,filter,gain};}
 /** Moves a loop towards a loudness (none: silent) over some seconds. */
 function set(name,db,seconds,{low=8000,rate=1}={}){const l=loop(name);if(!l)return;const t=ctx.currentTime;l.gain.gain.setTargetAtTime(db===null?0:gainOf(db),t,seconds);l.filter.frequency.setTargetAtTime(low,t,seconds);l.source.playbackRate.setTargetAtTime?.(rate,t,seconds);}
 // The engines of the plane, and air tearing at everything loose.
 let flying=false;
 function setFlight(engine,air){if(!ctx||(!flying&&!engine&&!air))return;flying=true;try{set('engine',engine>.01?-24+20*Math.log10(engine):null,.25,{rate:.5+.5*engine,low:1500+5000*Math.min(1,air)});set('fall',air>.01?-28+14*Math.log10(air):null,.2,{low:900+6500*Math.min(1,air)});set('wind',air>.2?-30+14*Math.log10(air):null,.3);}catch{}}
 function endFlight(){if(!flying||!ctx)return;flying=false;for(const name of ['engine','fall']){const l=loops[name];if(!l)continue;delete loops[name];try{const t=ctx.currentTime;l.gain.gain.cancelScheduledValues?.(t);l.gain.gain.setTargetAtTime(0,t,.02);l.source.stop(t+.3);}catch{}}}
 // Runners on snow, and the air past his ears. pace 0 to 1; nothing is heard of the runners while they are off the ground.
 let sliding=false;
 function setSled(pace,down=true){if(!ctx||(!sliding&&!pace))return;sliding=pace>0;try{set('runners',pace>.02&&down?-32+11*pace:null,down?.09:.04,{low:1200+6800*pace,rate:.78+.5*pace});set('fall',pace>.25?-42+15*pace:null,.3,{low:700+4200*pace});}catch{}}
 /** Every frame. place: inside a shelter or wardrobe (0 to 1), night (0 to 1), black fog around Filip (0 to 1), and the side the nearest creature is on. */
 function update(now,health,stamina,nearest,windStrength=0,rainStrength=0,{inside=0,night=0,black=0,pan=0}={}){
  if(!ctx)return;
  try{
   // Inside, the weather is behind the wall. In the black fog there is no weather.
   const wall=inside*9+black*20;
   set('wind',-41+13*windStrength-wall,.8,{low:(1400+5200*windStrength)*(1-.85*inside)});
   set('rain',rainStrength>.03?-42+13*rainStrength-wall:null,1,{low:8000-6900*inside});
   // The night animals stop when something is near. Nobody says so.
   set('night',night>.05&&nearest>70&&black<.2?-46+4*night-8*windStrength-wall*1.5:null,nearest>70?6:.9);
   if(now>nextGust){if(nextGust&&windStrength>.3&&black<.3)event('gust',{pan:Math.random()*1.4-.7,volume:windStrength*(1-.7*inside)*1.3});nextGust=now+9+Math.random()*16;}
   if((health<65||stamina<35)&&now-lastBreath>8){event('breathing',{volume:health<35?1.5:1});lastBreath=now;}
   if(nearest<50&&now>nextGrowl){if(nextGrowl)event('growl',{pan:pan*.8,volume:Math.min(1.6,18/Math.max(9,nearest))});nextGrowl=now+7+Math.random()*9;}
  }catch{}
 }
 return {init,setLevels,event,step,update,setFlight,endFlight,setSled};
}
/** For the tests: every recording an event can ask for. */
export const EVENT_SOUNDS=EVENTS;
