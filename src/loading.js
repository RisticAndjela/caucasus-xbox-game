// What still has to arrive before the game may be entered. Without this a slow
// connection lets Filip into a world of stand-in figures and bare trees.
// A download that fails counts as finished: the game has always coped with those.
export const PATIENCE=45,STALL=20,SETTLE=.3;
export function createLoading(now=()=>performance.now()/1000){
 let started=0,done=0,shown=0,ready=false,idleSince=null;const from=now();let last=from;
 return {
  /** Counts one download, and hands the same promise back. */
  track(promise){started++;const end=()=>{done++;last=now();};promise.then(end,end);return promise;},
  // One download often asks for the next, so everything counts as here only after a short quiet.
  get ready(){if(ready)return true;if(!started)return true;
   if(done<started){idleSince=null;return false;}
   idleSince??=now();return ready=now()-idleSince>=SETTLE;},
  /** Nobody is kept out for good, whatever the connection does. */
  get mayEnter(){return this.ready||now()-from>=PATIENCE||now()-last>=STALL;},
  // Never goes back, although new downloads keep being added at first.
  get percent(){if(this.ready)return 100;return shown=Math.max(shown,Math.min(99,Math.floor(100*done/started)));}};
}
export const loading=createLoading();
