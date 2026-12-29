// What still has to arrive before the game may be entered. Filip comes first and alone,
// then everything else. Some things the game cannot be without (`need`): those are asked
// for again and again, and nothing opens the way in before them. Any other download that
// fails counts as finished.
export const STALL=60,SETTLE=.3,HEAD_START=30,ATTEMPT=120;
export function createLoading(now=()=>performance.now()/1000,after=(s,fn)=>{const id=setTimeout(fn,s*1000);id.unref?.();return ()=>clearTimeout(id);}){
 let started=0,done=0,shown=0,ready=false,idleSince=null,missing=0,failing=0,last=now(),open;
 const opened=new Promise(ok=>{open=ok;});
 const loading={
  /** Counts one download, and hands the same promise back. */
  track(promise){started++;const end=()=>{done++;last=now();};promise.then(end,end);return promise;},
  /** Something the game cannot be without: a failed or forgotten attempt is followed by another, and the first that succeeds counts. */
  need(load){missing++;let trouble=false;const settled=()=>{if(trouble){trouble=false;failing--;}};
   return loading.track(new Promise(ok=>{let got=false;const attempt=tries=>{if(got)return;let over=false;
     const again=wait=>{if(got||over)return;over=true;if(!trouble){trouble=true;failing++;}after(wait,()=>attempt(tries+1));},stop=after(ATTEMPT,()=>again(0));
     Promise.resolve().then(load).then(value=>{stop();if(got)return;got=true;missing--;settled();ok(value);},()=>{stop();again(Math.min(15,2**tries));});};attempt(0);}));},
  /** The first thing of all has the connection to itself; the others wait here for it, but not for ever. */
  first(promise){const stop=after(HEAD_START,open);const go=()=>{stop();open();};promise.then(go,go);return promise;},
  opened,
  get ready(){if(ready)return true;if(!started)return true;
   // One download often asks for the next, so everything counts as here only after a short quiet.
   if(done<started){idleSince=null;return false;}
   idleSince??=now();return ready=now()-idleSince>=SETTLE;},
  get failing(){return failing>0;},
  /** With all that is needed here, a connection that has stopped does not keep anybody out. */
  get mayEnter(){return this.ready||!missing&&started>0&&now()-last>=STALL;},
  /** For tests, which have no models. */
  skip(){ready=true;open();},
  // Never goes back, although new downloads keep being added at first.
  get percent(){if(this.ready)return 100;return shown=Math.max(shown,Math.min(99,Math.floor(100*done/Math.max(1,started))));}};
 return loading;
}
export const loading=createLoading();
/** When this version was put on the web, in the player's own time. GitHub Pages dates every file by
 * its last publishing. A copy on one's own computer has no such date, so nothing is said there. */
export function updatedOn(host,modified){const date=new Date(modified||NaN);if(!host||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(host)||Number.isNaN(+date))return '';
 return 'Updated '+date.toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});}
