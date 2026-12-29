// Screen behaviour. The rule: nothing is on screen unless it is needed right now,
// and the interface never tells the player what is out there.
import {padName} from './settings.js';
const HUD_KEY='caucasus-hud';
const recent=(until,now)=>until>now;
// The trailer's own words.
export const OPENING_CARDS=['Georgia, Filip?','The Caucasus is full of','Undiscovered secrets'];
const WAKING=['Someone carried you here.','You are not where you fell.','Your boots are tied. You did not tie them.','It let you go again.','There is a blanket over you. It is still warm.'];
export const wakingLine=n=>WAKING[n%WAKING.length];
export function createUi($,{storage,now=()=>performance.now()}={}){
 let store=storage;if(store===undefined){try{store=globalThis.localStorage;}catch{store=null;}}
 let full=false;try{full=store?.getItem(HUD_KEY)==='full';}catch{}
 const seen={},until={location:0,objective:0,health:0,battery:0,stock:0,hints:0};
 let sayUntil=0,veil=null,flinchUntil=0;let menu=null,menuIndex=0,lastTouch=now(),armedUntil=0,stage=0,page=0;
 const show=(id,on)=>$(id).classList.toggle('on',!!on);
 function changed(key,value,secs){const first=!(key in seen);if(first||seen[key]!==value){seen[key]=value;until[key]=now()+secs*1000;return !first;}return false;}
 function applyHud(){$('ui').classList.toggle('full-hud',full);$('hud-setting').textContent=full?'Always visible':'Only when needed';}
 function setFull(value){full=!!value;applyHud();try{store?.setItem(HUD_KEY,full?'full':'quiet');}catch{}}
 function select(index){if(!menu)return;const items=visibleItems();if(!items.length)return;menuIndex=(index+items.length)%items.length;$(items[menuIndex]).focus?.({preventScroll:true});}
 const MENUS={start:['play','new-game','replay-intro','watch-trailer','start-settings'],pause:['resume','skip-intro','pause-journal','pause-map','pause-phone','pause-settings'],settings:['set-prompts','set-look','set-sound','set-nature','set-brightness','hud-toggle','reduce-flashes','settings-back']};
 const visibleItems=()=>(MENUS[menu]||[]).filter(id=>!$(id).classList.contains?.('hidden')&&!$(id).disabled);
 // White words on black while the world waits underneath. Any key lifts it.
 function lift(){if(veil&&now()-veil.start>500)veil.end=Math.min(veil.end,now());}
 function advanceVeil(t){if(!veil)return;const at=(t-veil.start)/1000-veil.delay,i=Math.floor(at/veil.hold),inside=at-i*veil.hold;
  if(t>=veil.end){veil=null;show('veil',false);show('veil-text',false);return;}
  if(at>=0&&i<veil.lines.length){if(veil.shown!==i&&inside<veil.hold-.9){veil.shown=i;$('veil-text').textContent=veil.lines[i];show('veil-text',true);}else if(inside>=veil.hold-.9)show('veil-text',false);}
 }
 function touch(event){if(event?.type!=='mousemove')lift();lastTouch=now();if(stage){stage=0;show('doorway-a',false);show('doorway-b',false);}}
 for(const type of ['mousemove','keydown','pointerdown'])globalThis.addEventListener?.(type,touch);
 for(const [name,ids] of Object.entries(MENUS))for(const id of ids){$(id).addEventListener('focus',()=>{if(menu===name)menuIndex=Math.max(0,visibleItems().indexOf(id));});
  // Only a mouse that really moves marks a line, not a menu that opens under a resting one.
  ($(id).closest?.('.setting')||$(id)).addEventListener('mousemove',e=>{if((e.movementX||e.movementY)&&globalThis.document?.activeElement!==$(id))$(id).focus?.({preventScroll:true});});}
 $('hud-toggle').addEventListener('click',()=>setFull(!full));
 // Every controller button in the page, under the names of the chosen controller.
 let style='keyboard',named=null;const pad=()=>style!=='keyboard';
 function nameButtons(){named??=[...(globalThis.document?.querySelectorAll?.('.pad-key,.pad-only kbd')||[])].map(el=>[el,el.textContent]);for(const [el,text] of named)el.textContent=padName(text,style);}
 applyHud();$('skip-intro').classList.toggle('hidden',true);$('pause-phone').classList.toggle('hidden',true);$('replay-intro').classList.toggle('hidden',true);
 return {
  get full(){return full;},setFull,lift,
  /** Which names the buttons get, and whether a controller is in the player's hands. */
  prompts(next,held){if(next!==style){style=next;nameButtons();}$('ui').classList.toggle('pad',pad());$('ui').classList.toggle('holds-pad',held);},
  // The marked line of a menu.
  get marked(){return visibleItems()[menuIndex]||null;},
  get veiled(){return !!veil;},
  cards(lines,{hold=3,delay=.7}={}){const start=now();veil={lines,hold,delay,start,shown:-1,end:start+(delay+lines.length*hold)*1000};$('veil-text').textContent='';show('veil-text',false);show('veil',true);},
  // The control being learned; the words stay in place while they fade.
  lesson(l){if(l){$('lesson-key').textContent=pad()?padName(l.pad,style):l.key;$('lesson-text').textContent=l.text;}show('lesson',!!l);},
  // A voice, or something read, under the picture for a few seconds.
  say(text,hold=3){sayUntil=text?now()+hold*1000:0;if(text)$('caption').textContent=text;show('caption',!!text);},
  notice(text){if(text)$('pad-notice').textContent=text;show('pad-notice',!!text);},
  skipHint(on,held=0){show('skip-hint',on);$('skip-bar').style.transform=`scaleX(${held})`;},
  // Lessons already say what the corner list of keys would repeat.
  hideHints(){until.started=1;until.hints=0;},
  flinch(secs){flinchUntil=now()+secs*1000;},
  mode(mode){menu=MENUS[mode]?mode:null;menuIndex=0;if(menu)select(0);if(mode==='journal')this.turnPage(0,true);lastTouch=now();},
  // Up and down move through a menu; returns the id to activate, if any.
  menuInput(step,activate){if(step){touch();select(menuIndex+step);}return activate?visibleItems()[menuIndex]||null:null;},
  // The first press only arms the button, so progress is never erased by one slip.
  confirmErase(){if(recent(armedUntil,now())){armedUntil=0;return true;}armedUntil=now()+6000;return false;},
  voice(on){$('inspect-screen').classList.toggle('voice',!!on);$('inspect-text').scrollTop=0;},
  action(keyText,padText,label){const key=pad()?padName(padText,style):keyText;$('action-key').textContent=key;$('action-key').classList.toggle('hidden',!key);$('action-hint').textContent=label;show('action',!!label);},
  // Left and right pages of the notebook are CSS columns; turning moves by one spread.
  turnPage(step,reset=false){const el=$('journal-pages'),width=el.clientWidth||1,gap=el.children?parseFloat(globalThis.getComputedStyle?.(el).columnGap)||0:0,last=Math.max(0,Math.ceil((el.scrollWidth-width)/(width+gap)-.02)||0);page=reset?0:Math.max(0,Math.min(last,page+step));el.scrollLeft=page*(width+gap);$('journal-page').textContent=last?`${page+1} / ${last+1}`:'';show('journal-turn',last>0);},
  update(game,{threat=Infinity,missionId='',zone='',lookingAt=false}={}){
   const t=now(),s=game.survival;advanceVeil(t);if(sayUntil&&t>sayUntil)this.say('');
   if(game.mode==='start'){
    // Leave the title alone long enough and the tower is not empty any more.
    const idle=(t-lastTouch)/1000,next=idle>75?2:idle>38?1:0;if(next!==stage){stage=next;show('doorway-a',stage===1);show('doorway-b',stage===2);}
    return;
   }
   if(game.mode!=='playing'||veil)return;
   if(!until.started){until.started=1;until.hints=t+26000;}
   changed('location',zone,7);changed('objective',missionId,11);
   changed('health',Math.round(s.health),6);changed('battery',s.lightMode,5);changed('stock',JSON.stringify(s.inventory),5);
   show('place',recent(until.location,t));show('objective',recent(until.objective,t));
   show('health-row',s.health<45||(s.health<100&&recent(until.health,t)));
   show('stamina-row',s.stamina<96);
   show('battery-row',s.lightMode>0&&(s.battery<25||recent(until.battery,t)));
   show('inventory-line',recent(until.stock,t));show('controls-hint',recent(until.hints,t));
   show('compass',!game.inBunker);show('crosshair',game.camera==='first'||lookingAt);
   // Wounds and nearness are felt at the edge of sight, not read as numbers.
   $('edge-hurt').style.opacity=String(Math.max(0,Math.min(1,(62-s.health)/62)));
   const flinch=recent(flinchUntil,t);$('edge-dread').classList.toggle('sudden',flinch);$('edge-dread').style.opacity=String(flinch?1:threat<90?Math.min(.8,.2+(90-threat)/90*.6):0);
  },
 };
}

// The notebook: open tasks first, finished ones struck through, then people, then traces.
export function renderJournal(root,{missions,state,people,traces,foreign=[],truth=[]}){
 if(!root.replaceChildren)return; // Without a full DOM the plain text already set is kept.
 const make=(tag,text,cls)=>{const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el;};
 const done=m=>state.completed.includes(m.id),count=m=>m.needs.filter(id=>state.flags.includes(id)).length;
 const section=(title,nodes)=>{const h=make('h3',title);return [h,...nodes];};
 const entry=m=>{const box=make('article','',done(m)?'done':'');box.append(make('h4',m.title));if(!done(m)){box.append(make('p',m.description));if(m.needs.length>1&&count(m))box.append(make('p',`${count(m)} of ${m.needs.length} done`,'tally'));}return box;};
 const note=t=>{const box=make('article');box.append(make('h4',t.title),make('p',t.text));return box;};
 const open=missions.filter(m=>!done(m)),finished=missions.filter(done);
 root.replaceChildren(
  ...section('What I have to do',open.length?open.map(entry):[make('p','Nothing left to do up here.')]),
  ...(truth.length?section('What I have worked out',truth.map(t=>make('p',t.text,t.known?'truth':'truth open'))):[]),
  ...(finished.length?section('Finished',finished.map(entry)):[]),
  ...(people.length?section('People and encounters',people.map(line=>make('p',line,'person'))):[]),
  ...section('What I found',traces.length?traces.map(note):[make('p','No traces yet.')]),
  ...foreign.map((line,i)=>make('p',line,'other-hand hand-'+i)));
}
