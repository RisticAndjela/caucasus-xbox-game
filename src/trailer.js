// The trailer, watched from the title screen. Nothing of it is loaded before it is asked for.
export const TRAILER='./assets/trailer/trailer.webm';
export function createTrailer({video,root,onClose,now=()=>performance.now()}){
 let open=false,shownUntil=0;
 const mark=(name,on)=>root.classList.toggle(name,on);
 // The names of the buttons go away while it plays, and come back with any input.
 const wake=()=>{shownUntil=now()+3500;};
 // A browser that refuses sound still gets the picture; the next press brings the sound.
 function run(){return video.play()?.catch?.(()=>{if(!open)return;video.muted=true;return video.play()?.catch?.(()=>{if(open)wake();});});}
 function close(failed=false){if(!open)return;open=false;video.pause();video.removeAttribute('src');video.load();mark('loading',false);onClose(failed);}
 video.addEventListener('ended',()=>close());
 video.addEventListener('error',()=>close(true));
 video.addEventListener('playing',()=>mark('loading',false));
 video.addEventListener('waiting',()=>mark('loading',open));
 return {
  get open(){return open;},wake,close,
  start(volume){open=true;video.muted=false;video.volume=volume;video.src=TRAILER;mark('loading',true);wake();run();},
  toggle(){if(!open)return;wake();if(video.muted&&!video.paused)video.muted=false;else if(video.paused){video.muted=false;run();}else video.pause();},
  update(){if(open)mark('keys',video.paused||video.muted||now()<shownUntil);}
 };
}
