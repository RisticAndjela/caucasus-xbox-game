// Starts the game with the newest files. GitHub Pages lets a browser keep every file for ten minutes
// without asking, so shortly after an update old code, or old and new mixed, would run.
// Asking costs little: what has not changed is answered without being sent again.
const OWN_SERVER=/^(localhost|127\.0\.0\.1|\[::1\])$/,PATIENCE=6000;
/** The other source files that a file asks for, workers included. */
export function askedFor(source,url){return [...source.matchAll(/(?:from|import)\s*\(?\s*['"](\.[^'"]+\.js)['"]|new URL\(\s*['"](\.[^'"]+\.js)['"]/g)].map(m=>new URL(m[1]||m[2],url).href);}
/** Asks the server about a file and everything below it; the browser then keeps the fresh ones. */
export async function freshen(url,get=fetch,seen=new Set()){
 if(seen.has(url))return seen;seen.add(url);const answer=await get(url,{cache:'no-cache'});if(!answer.ok)throw Error(url);
 await Promise.all(askedFor(await answer.text(),url).map(next=>freshen(next,get,seen)));return seen;
}
/** True when the page itself is older than the one on the server. Page dates have whole seconds. */
export function isOlder(shown,served){const a=Date.parse(shown),b=Date.parse(served);return a>0&&b>0&&b-a>=1000;}
async function freshPage(){
 const answer=await fetch(location.href,{cache:'no-cache'});await answer.text();
 // Reloading asks again by itself, so once is enough.
 if(!isOlder(document.lastModified,answer.headers.get('last-modified'))||performance.getEntriesByType('navigation')[0]?.type==='reload')return;
 location.reload();await new Promise(()=>{});
}
async function freshStyle(){
 const link=document.querySelector('link[rel=stylesheet]'),kept=await fetch(link.href,{cache:'force-cache'}).then(r=>r.text()),now=await fetch(link.href,{cache:'no-cache'}).then(r=>r.text());
 if(kept!==now)link.href+='?'+Date.now();
}
if(typeof document!=='undefined'&&typeof location!=='undefined'&&typeof location.reload==='function'){
 if(!OWN_SERVER.test(location.hostname))await Promise.race([Promise.allSettled([freshPage(),freshStyle(),freshen(new URL('./game.js',import.meta.url).href)]),new Promise(done=>setTimeout(done,PATIENCE))]);
 await import('./game.js');
}
