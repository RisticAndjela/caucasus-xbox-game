import {dayLighting} from './weather.js';
// Colours of light and air, in linear light. Cold, damp and overcast by default:
// even a clear day here has cloud on the peaks and haze in the valleys.
const mix=(a,b,t)=>a+(b-a)*t,mix3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const unit=v=>{const m=Math.hypot(...v)||1;return v.map(x=>x/m);};
export function sunDirection(hour){const a=(hour-6)*Math.PI/12;return unit([Math.cos(a),Math.max(.10,Math.sin(a)*.72),.46]);}
// The moon stays low in the north, so the trees stand black against it.
export function moonDirection(hour){const h=((hour+24-18)%24)/12,a=(h-.5)*1.7;return unit([Math.sin(a)*.95-.18,.46-.22*Math.abs(h-.5),-Math.cos(a)*.9]);}
// How the finished picture is developed, as a colorist would: shadows and lights tinted
// apart, how much color is left, how hard the contrast is. The trailer's cold teal-grey is
// the middle; night goes deeper, storm sicker, snow flat and pale, dusk keeps a little warmth.
const GRADES={day:{shade:[.86,1,1.045],light:[1.02,1,.975],color:.80,contrast:.35},night:{shade:[.80,1,1.06],light:[.98,1,.99],color:.76,contrast:.42},dusk:{shade:[.86,.97,1.08],light:[1.07,.99,.90],color:.86,contrast:.38},
 storm:{shade:[.83,1.0,1.02],light:[.97,1,.985],color:.64,contrast:.42},snow:{shade:[.85,1,1.04],light:[.97,1,.995],color:.62,contrast:.24},dread:{shade:[.80,1.01,1.02],light:[.94,1,.99],color:.46,contrast:.46}};
export function grade(weather,day,twilight,dread=0){const blend=(a,b,t)=>({shade:mix3(a.shade,b.shade,t),light:mix3(a.light,b.light,t),color:mix(a.color,b.color,t),contrast:mix(a.contrast,b.contrast,t)});
 let g=blend(GRADES.night,GRADES.day,day);g=blend(g,GRADES.dusk,twilight*(1-weather.cloud*.5));g=blend(g,GRADES.storm,Math.min(1,weather.rain*1.15));g=blend(g,GRADES.snow,Math.min(1,weather.snow));return blend(g,GRADES.dread,Math.min(1,dread)*.8);}
export function atmosphere(weather,dread=0){
 const light=dayLighting(weather.hour,weather.cloud),day=light.day,cloud=weather.cloud,twilight=light.twilight*Math.min(1,day*1.6+.15);
 const moon=moonDirection(weather.hour),sun=sunDirection(weather.hour),byDay=day>.22;
 const sunlight=mix3([1.75,1.55,1.28],[.62,.68,.72],Math.min(1,cloud*1.25)).map((v,i)=>v*Math.max(0,(day-.22)/.78)*mix(1,[1.0,.60,.38][i],twilight*.8));
 const moonlight=[.115,.150,.190].map(v=>v*(1-.55*cloud)*Math.max(0,(.22-day)/.22));
 const wet=Math.min(1,weather.rain*1.1),haze=Math.max(weather.rain*.8,weather.snow);
 let fog=mix3([.0125,.0185,.0235],mix3([.215,.275,.290],[.140,.180,.187],cloud),day);
 fog=mix3(fog,[.150,.098,.072],twilight*.55*(1-cloud*.6));fog=mix3(fog,mix3([.030,.037,.043],[.36,.40,.42],day),weather.snow*.7);
 fog=mix3(fog,mix3([.0040,.0060,.0068],[.022,.029,.031],day),dread);
 let density=mix(mix(.0085,.0036,day),mix(.0115,.0068,day),cloud)+haze*.0085;density=mix(density,.036,dread);
 return {day,night:1-day,
  dir:byDay?sun:moon,moon,color:byDay?sunlight:moonlight,
  sky:mix3([.0165,.0235,.0310],mix3([.235,.300,.345],[.205,.245,.262],cloud),day).map((v,i)=>v*mix(1,[1.0,.84,.78][i],twilight*.5)),
  ground:mix3([.0060,.0078,.0088],[.150,.156,.146],day),
  zenith:mix3([.0030,.0060,.0110],mix3([.060,.115,.170],[.085,.110,.122],cloud),day),
  fog,glow:byDay?mix3([.16,.13,.08],[.05,.05,.045],cloud).map((v,i)=>v*day+[.42,.17,.05][i]*twilight*.5*(1-cloud*.5)):[.017,.026,.034].map(v=>v*(1-dread*.6)),
  density,wet,snow:weather.snow,cover:.46+.54*cloud,exposure:mix(3.1,.98,day),
  // Light standing between the trees needs a clear sun or moon and some mist.
  shafts:(1-.80*cloud)*(1-weather.rain*.8)*(1-dread)*(byDay?1:.55),grade:grade(weather,day,twilight,dread)};
}
