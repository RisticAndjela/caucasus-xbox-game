// What the player can choose, kept apart from saved progress. The controls
// themselves are the same for everybody; only the names shown for them change.
const KEY='caucasus-settings';
export const PROMPTS=['auto','keyboard','xbox','playstation'];
export const PROMPT_NAMES={auto:'Automatic',keyboard:'Keyboard',xbox:'Xbox controller',playstation:'PlayStation controller'};
export const RANGES={look:[30,200],sound:[0,100],nature:[0,100],brightness:[60,160]};
export const STEP=10;
const DEFAULTS={prompts:'auto',look:100,sound:100,nature:100,brightness:100};
const storeOf=()=>{try{return globalThis.localStorage||null;}catch{return null;}};
export function loadSettings(storage=storeOf()){
 const s={...DEFAULTS};let v=null;try{v=JSON.parse(storage?.getItem(KEY)||'null');}catch{}
 if(PROMPTS.includes(v?.prompts))s.prompts=v.prompts;
 for(const [k,[min,max]] of Object.entries(RANGES))if(Number.isFinite(v?.[k]))s[k]=Math.max(min,Math.min(max,v[k]));
 return s;
}
export function saveSettings(s,storage=storeOf()){try{storage?.setItem(KEY,JSON.stringify(s));return true;}catch{return false;}}
/** One step up or down; the kinds of buttons go round. */
export function adjust(s,name,step){
 if(name==='prompts')s.prompts=PROMPTS[(PROMPTS.indexOf(s.prompts)+step+PROMPTS.length)%PROMPTS.length];
 else{const [min,max]=RANGES[name];s[name]=Math.max(min,Math.min(max,s[name]+step*STEP));}
 return s;
}
/** Half on the slider is heard as about half as loud. */
export const loudness=percent=>(percent/100)**2;
/** Which names to show: 'keyboard', 'xbox' or 'playstation'. pad: a controller is in use, id: what it calls itself. */
export function promptStyle(choice,pad,id=''){
 if(choice!=='auto')return choice;
 return !pad?'keyboard':/054c|playstation|dualshock|dualsense|ps[345]\b/i.test(id)?'playstation':'xbox';
}
const PLAYSTATION={A:'✕',B:'○',X:'□',Y:'△',LB:'L1',RB:'R1',LT:'L2',RT:'R2'};
/** A controller button, written as in the source ("LT + A"), in the names of the chosen controller. */
export const padName=(text,style)=>style==='playstation'?text.replace(/\b(LB|RB|LT|RT|A|B|X|Y)\b/g,b=>PLAYSTATION[b]):text;
