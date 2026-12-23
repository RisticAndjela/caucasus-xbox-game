// A phone lying beside the trail. It has one percent of battery, no signal and one contact.
// Nothing on it is explained, and the jokes are told with a straight face.
export const APPS=[
 {id:'contacts',name:'Contacts'},{id:'photos',name:'Photos'},{id:'videos',name:'Videos'},
 {id:'notes',name:'Notes'},{id:'steps',name:'Steps'},{id:'nearby',name:'Nearby'},
];
export const CONTACT='Andjela';
export const SQUARE_TEXT='Did you think you’ll see nudes here?';
export const VIDEO='./assets/phone/last-set.webm',VIDEO_STILL='./assets/phone/last-set.webp';
export const NOTES=[
 {title:'Before the flight',text:'Socks\nMore socks\nBatteries\nLearn the Georgian word for help\nCall Andjela when I land'},
 {title:'Normal things up here',text:'Fog.\n\nGoats looking at you.\n\nOne goat looking at you for quite a long time.'},
 {title:'untitled',text:'i can hold this now\n\nthe glass is warm\n\ni watched the one with the music again\n\nhe has your face in it'},
];
const CALL_SECONDS=3.4,PASSES=[9,6,4,2,1],COLUMNS=3;
export function createPhone(){return {page:'home',index:0,trail:[],opens:0,calls:0,callTime:0,passes:0,matched:false,picture:null,note:0,photo:0};}
/** Opening it always starts at the home screen. From the second time on there is a new photograph. */
export function openPhone(phone){phone.page='home';phone.index=0;phone.trail=[];phone.opens++;return phone.opens>1;}
/** What can be chosen on the page being shown. */
export function phoneChoices(phone){switch(phone.page){
 case 'home':return APPS.map(a=>a.id);
 case 'contacts':return ['andjela'];
 case 'contact':return ['call'];
 case 'no-signal':return ['again'];
 case 'photos':return phone.picture?['square','now']:['square'];
 case 'videos':return ['last-set'];
 case 'video':return ['play'];
 case 'notes':return NOTES.map((_,i)=>'note-'+i);
 case 'nearby':return phone.matched?[]:['pass','like'];
 default:return [];
}}
function go(phone,page){phone.trail.push({page:phone.page,index:phone.index});phone.page=page;phone.index=0;}
function back(phone){const to=phone.trail.pop();if(!to)return 'close';phone.page=to.page;phone.index=to.index;return 'back';}
function dial(phone){phone.page='calling';phone.index=0;phone.callTime=0;phone.calls++;return 'dial';}
/** Chooses the highlighted thing, or the one given. Returns what the game should do about it. */
export function choosePhone(phone,index=phone.index){
 const id=phoneChoices(phone)[index];if(!id)return null;phone.index=index;
 if(phone.page==='home'){if(id==='nearby')phone.matched=false;go(phone,id);return 'open';}
 if(id==='andjela'){go(phone,'contact');return 'open';}
 if(id==='call'){phone.trail.push({page:'contact',index:0});return dial(phone);}
 if(id==='again')return dial(phone);
 if(phone.page==='photos'){const which=index;go(phone,'photo');phone.photo=which;return 'open';}
 if(id==='last-set'){go(phone,'video');return 'play';}
 if(id==='play')return 'play';
 if(phone.page==='notes'){const which=index;go(phone,'note');phone.note=which;return 'open';}
 if(id==='pass'){phone.passes=Math.min(PASSES.length-1,phone.passes+1);return 'open';}
 if(id==='like'){phone.matched=true;phone.index=0;return 'open';}
 return null;
}
export function movePhone(phone,dx,dy){
 const count=phoneChoices(phone).length;if(!count||(!dx&&!dy))return false;const grid=phone.page==='home',before=phone.index;let next=before;
 if(grid){next=before+dx+dy*COLUMNS;if(dx&&Math.floor(next/COLUMNS)!==Math.floor(before/COLUMNS))next=before;}else next=before+(dy||dx);
 phone.index=next<0||next>=count?before:next;return phone.index!==before;
}
export function backPhone(phone){return back(phone);}
/** A call rings for a moment before there turns out to be nothing to ring through. */
export function advancePhone(phone,dt){if(phone.page!=='calling')return null;phone.callTime+=dt;if(phone.callTime<CALL_SECONDS)return null;phone.page='no-signal';phone.index=0;return 'no-signal';}
/** The screen lights up for a moment, again and again, until somebody picks it up. */
export function phoneGlow(time){const t=time%BUZZ_EVERY;return t<3?Math.min(1,t*5)*(t>2.2?(3-t)/.8:1):0;}
export const BUZZ_EVERY=11;
export const nearbyDistance=phone=>PASSES[phone.passes];
export function stepRanking(distance){const steps=Math.max(3,Math.round(distance*1.3));return [{name:'Filip',steps},{name:'Unknown device',steps:steps-3}];}

const ICONS={
 contacts:'<circle cx="12" cy="8.5" r="4"/><path d="M4 20.5c.6-4.600 4-7 8-7s7.400 2.400 8 7z"/>',
 photos:'<path d="M3 5h18v14H3zM5 17h14l-4.500-6-3.500 4.200-2-2.200z" fill-rule="evenodd"/>',
 videos:'<path d="M3 6h12v12H3zM16.500 10.500 21 7.500v9l-4.500-3z"/>',
 notes:'<path d="M5 3h14v18H5zM8 7.500v1.400h8V7.500zM8 11.300v1.400h8v-1.400zM8 15.100v1.400h5v-1.400z" fill-rule="evenodd"/>',
 steps:'<path d="M8.500 3c2 0 3 2.200 3 4.700 0 2.100-1 3.300-1 5.300H6.800C6.500 10.800 5.500 9.700 5.500 7.500 5.500 5 6.700 3 8.500 3zM6.900 14.500h3.500c.1 1.900-.4 3-1.700 3s-1.900-1.200-1.800-3zM15.700 7c1.800 0 2.900 2 2.900 4.400 0 2.200-1 3.200-1.300 5.300h-3.600c0-2-1-3.200-1-5.200C12.700 9 13.800 7 15.700 7zM13.700 18.200h3.500c.1 1.800-.5 2.900-1.800 2.900s-1.800-1.100-1.700-2.900z"/>',
 nearby:'<path d="M12 21C6 16.500 3 13.300 3 9.300 3 6.400 5.200 4.300 7.800 4.300c1.700 0 3.200.9 4.200 2.400 1-1.500 2.500-2.400 4.200-2.400 2.600 0 4.800 2.100 4.800 5 0 4-3 7.200-9 11.700z"/>',
};
const pages={
 home(make,phone){const grid=make('div','','phone-apps');APPS.forEach((app,i)=>{const b=pick(make,i,'phone-app');const icon=make('span','','phone-icon icon-'+app.id);icon.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[app.id]}</svg>`;b.append(icon,make('span',app.name));grid.append(b);});return [grid];},
 contacts(make){const b=pick(make,0,'phone-row');b.append(make('span','A','phone-face'),make('span',CONTACT));return [make('h3','Contacts'),b,make('p','1 contact','phone-quiet')];},
 contact(make,phone){const b=pick(make,0,'phone-button');b.append(make('span','Call'));return [make('span','A','phone-face large'),make('h3',CONTACT),b,...(phone.calls>1?[make('p','Missed call from Andjela\ntomorrow, 03:12','phone-quiet')]:[])];},
 calling(make){return [make('span','A','phone-face large ringing'),make('h3',CONTACT),make('p','Calling…','phone-quiet')];},
 'no-signal'(make){const b=pick(make,0,'phone-button'),mark=make('span','','phone-no-signal');mark.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 34h6v8H6zM16 27h6v15h-6zM26 19h6v23h-6zM36 10h6v32h-6z"/><path class="slash" d="M5 5l38 38"/></svg>';b.append(make('span','Try again'));return [mark,make('h3','No signal'),b];},
 photos(make,phone){const grid=make('div','','phone-photos'),square=pick(make,0,'phone-thumb');square.append(make('span','','phone-square'));grid.append(square);if(phone.picture){const now=pick(make,1,'phone-thumb');now.append(copy(make,phone.picture));grid.append(now);}return [make('h3','Photos'),grid];},
 photo(make,phone){if(phone.photo===1&&phone.picture)return [copy(make,phone.picture,'phone-full'),make('p','Just now','phone-quiet')];return [make('div',SQUARE_TEXT,'phone-square large')];},
 videos(make){const b=pick(make,0,'phone-clip'),img=make('img');img.src=VIDEO_STILL;img.alt='';const words=make('span');words.append(make('b','The last set'),make('small','03:33'));b.append(img,words);return [make('h3','Videos'),b,make('p','Storage full','phone-quiet')];},
 video(make){const b=pick(make,0,'phone-video'),v=make('video');v.id='phone-film';v.poster=VIDEO_STILL;v.playsInline=true;v.preload='auto';b.append(v);return [b];},
 notes(make){return [make('h3','Notes'),...NOTES.map((n,i)=>{const b=pick(make,i,'phone-row');b.append(make('span',n.title));return b;})];},
 note(make,phone){const n=NOTES[phone.note];return [make('h3',n.title),make('p',n.text,'phone-note')];},
 steps(make,phone,info){const list=make('ol','','phone-steps');for(const r of stepRanking(info.distance||0)){const li=make('li');li.append(make('span',r.name),make('b',r.steps.toLocaleString('en-US')));list.append(li);}return [make('h3','Steps today'),list,make('p','You are in the lead.','phone-quiet')];},
 nearby(make,phone){const face=make('div','','phone-stranger');if(phone.matched)return [face,make('h3','It’s a match'),make('p','They are on their way.','phone-quiet')];
  const metres=nearbyDistance(phone),actions=make('div','','phone-actions');['Pass','Like'].forEach((word,i)=>{const b=pick(make,i,'phone-button');b.append(make('span',word));actions.append(b);});
  return [face,make('h3',`Someone, ${metres} m away`),make('p',metres===1?'Good listener.':'Likes long walks behind you.','phone-quiet'),actions];},
};
function pick(make,index,cls){const b=make('button','',cls+' phone-pick');b.type='button';b.tabIndex=-1;b.dataset.pick=index;return b;}
function copy(make,picture,cls=''){const c=make('canvas','',cls);c.width=picture.width;c.height=picture.height;c.getContext('2d').drawImage(picture,0,0);return c;}
export function renderPhone(root,phone,info={}){
 if(!root.replaceChildren)return; // The tests' plain page has no elements to build.
 const make=(tag,text,cls)=>{const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el;};
 root.className='page-'+phone.page;root.replaceChildren(...pages[phone.page](make,phone,info));markPhone(root,phone);
}
export function markPhone(root,phone){root.querySelectorAll?.('[data-pick]').forEach(el=>el.classList.toggle('on',+el.dataset.pick===phone.index));}
/** The picture taken from behind Filip, small and grainy, as a cheap camera would in this light. */
export function takePicture(source,make=()=>document.createElement('canvas')){
 const out=make(),w=out.width=360,h=out.height=480,c=out.getContext('2d'),side=Math.min(source.width,source.height*w/h);
 c.drawImage(source,(source.width-side)/2,0,side,side*h/w,0,0,w,h);const image=c.getImageData?.(0,0,w,h);
 if(image?.data){const d=image.data;for(let i=0;i<d.length;i+=4){const grain=(Math.random()-.5)*26,grey=d[i]*.3+d[i+1]*.59+d[i+2]*.11;for(let k=0;k<3;k++)d[i+k]=(d[i+k]*.55+grey*.45)*1.12+grain;}c.putImageData(image,0,0);}
 return out;
}
