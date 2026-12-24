// What happens in the video, second by second (24 frames a second, 20 seconds).
// 0 a full house, people dancing behind the decks too; 7 the music drags to a stop;
// 8.6 the light goes out and they scream; 9.4 it is back, they run, and one of
// those behind him was never a guest; 12.2 dark; 15 nobody is left;
// 17.6 whoever is filming turns the phone round.
window.LENGTH=20.125;
const smooth=(a,b,t)=>{const k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k);},wobble=(t,k)=>Math.sin(t*1.7+k)*.6+Math.sin(t*2.9+k*2.3)*.3+Math.sin(t*5.3+k*4.1)*.1;
const BEAT=60/124,LIGHTS=['#ff2a6d','#24c8ff','#8b3dff','#ff7a1f'];
// The crowd: each has a place, a face and a way of dancing.
const chance=n=>{const v=Math.sin(n*127.1+31.7)*43758.5453;return v-Math.floor(v);},WHO=window.WHO=['vakho','nino','dato','ana','luka','maia','tamar'];
const FRONT=[],BEHIND=[];
for(let row=0;row<4;row++)for(let i=0;i<8;i++){const n=row*8+i;FRONT.push({n,x:(i-3.5)*.68+(row%2)*.34+(chance(n)-.5)*.26,z:3.1+row*.98+(chance(n+50)-.5)*.3,facing:Math.PI,phone:[2,12,21].includes(n)});}
[[-3.3,-3.3],[-2.2,-2.6],[-1.45,-4.1],[1.3,-3.0],[2.1,-4.0],[2.9,-2.6],[3.7,-3.7],[.55,-4.7],[-2.8,-4.9]].forEach(([x,z],i)=>BEHIND.push({n:40+i,x,z,facing:(chance(i+9)-.5)*.7,phone:false}));
const music=t=>t<6.6?t:6.6+(t-6.6)*.5;
function person(p,t){
 const c=k=>chance(p.n*3.7+k),shade=(.34+.26*c(4))*(p.z>0?4.5:1.5),out={who:WHO[p.n%WHO.length],x:p.x,z:p.z,heading:p.facing+(c(1)-.5)*.5,size:.95+.09*c(2),tint:[shade,shade*(.94+.1*c(5)),shade*(.92+.2*c(6))],phone:p.phone,frame:8,next:9,blend:.3};
 if(t<7.3){const beat=music(t)/BEAT+c(3)*.16,down=Math.pow(1-beat%1,1.5),calm=1-smooth(6.7,7.3,t);out.frame=0;out.next=4;out.blend=(Math.floor(beat)%2?down:1-down)*.8*calm+.1;out.up=Math.pow(Math.sin(Math.PI*(beat%1)),2)*(.05+.11*c(7))*calm;out.lean=Math.sin(beat*Math.PI/2+c(8)*6)*.09*calm;out.heading+=Math.sin(beat*.7+c(9)*6)*.3*calm;return out;}
 // They stand and wonder, and then they run, each to the nearer side.
 const gone=t-8.95-c(10)*1.9;if(gone<=0){out.heading+=Math.sin(t*2+c(9)*6)*.35;return out;}
 const side=p.x+(c(11)-.5)*1.4<0?-1:1,back=p.z>0?.55+c(12)*.6:.1,speed=3.1+c(13)*1.7,far=gone*speed*Math.min(1,.45+gone*.7),stride=gone*2.5+c(14),k=(stride%1)*8;
 out.x+=side*far*.93;out.z+=back*far*.8;out.heading=Math.atan2(side,back);out.frame=Math.floor(k);out.next=(out.frame+1)%8;out.blend=k%1;out.lean=side*-.03;out.phone=false;return out;
}
// Those who stand behind the phone's owner at the end do not move at all.
const STILL=[[-1.7,13.4],[-.75,14.6],[1.45,13.1],[2.3,14.9],[-2.6,15.6],[.35,16.4],[3.1,16.8]].map(([x,z],i)=>({who:WHO[i%5],x,z,heading:Math.PI+x*.05,size:1,tint:[.5,.52,.55],frame:8,next:9,blend:.3}));
const peopleAt=t=>[...FRONT,...BEHIND].map(p=>person(p,t)).filter(p=>Math.abs(p.x)<12);
window.shotAt=t=>{const s=takeAt(t);if(t<12.2)s.people=peopleAt(t);if(s.selfie)s.people=STILL;if(t<15.7){s.zoom=1.02+.34*smooth(0,6.4,t);s.lift=.40;s.rig={from:[.6,6.4,6.5],to:[.05,1.45,-2.2],power:2.3};}return s;};
const takeAt=t=>{
 const shake=t<7?1:t<8.6?.75:t<12.2?2.4:t<17.4?.75:.25,s={x:.5+wobble(t,1)*.10*shake,y:2.62+wobble(t,2)*.05*shake,z:8.0-smooth(0,6,t)*.7,yaw:-.02+wobble(t,3)*.035*shake,pitch:-.13+wobble(t,4)*.028*shake,light:true,bright:false,dj:'stands',grade:'brightness(.80) contrast(1.10)'};
 if(t<7.4){const slow=t<6.6?t:6.6+(t-6.6)*.5,p=(slow/BEAT)%1,down=Math.pow(1-p,1.6);s.beat=t<7.2?down:0;s.sway=Math.sin(slow/BEAT*Math.PI/2)*.07;s.turn=Math.sin(slow*.8)*.22;s.y+=down*.025;return s;}
 if(t<9.4){s.light=t<8.6;s.dark=t>=8.6;return s;}
 if(t<12.2){s.thing={x:-1.0,z:-4.6+smooth(10.2,12.2,t)*1.9,heading:.18,pose:0,blend:smooth(9.4,12.2,t)};s.turn=smooth(10.9,12.1,t)*Math.PI*.93;return s;}
 if(t<15){const flick=t>13.05&&t<13.17;s.light=flick;s.dark=!flick;s.dj='none';if(flick){s.thing={x:.2,z:-1.9,heading:0,stands:true};}return s;}
 s.dj='lies';
 if(t<17.4){const k=smooth(15.7,17,t);s.yaw+=k*1.92;s.pitch-=k*.30;s.x+=k*3.4;s.y-=k*.45;return s;}
 if(t<17.75){s.light=false;s.dark=true;return s;}
 // The front camera: held out at arm's length, looking back.
 return {x:.4+wobble(t,1)*.012,y:1.62+wobble(t,2)*.010,z:9.2,yaw:wobble(t,3)*.006+Math.PI,pitch:-.02+smooth(18,19.9,t)*.34+wobble(t,4)*.006,light:true,bright:false,dj:'lies',grade:'brightness(1.3) contrast(1.05) saturate(.8)',self:{x:.42,z:10.25,heading:Math.PI,blend:smooth(17.7,20.1,t)*.4},selfie:true};
};
window.paintLights=(g,t,s,w,h)=>{
 if(t<7.4&&!s.dark){const b=Math.floor((t<6.6?t:6.6+(t-6.6)*.5)/BEAT),p=((t<6.6?t:6.6+(t-6.6)*.5)/BEAT)%1,power=(.55+.75*Math.pow(1-p,2))*(1-smooth(6.7,7.4,t));
  g.globalCompositeOperation='screen';for(let i=0;i<4;i++){const color=LIGHTS[(b+i)%4],x=w*(.08+.28*i),aim=x+Math.sin(t*1.3+i*2)*w*.35,f=g.createLinearGradient(x,0,aim,h*.72);f.addColorStop(0,color);f.addColorStop(1,'#0000');g.globalAlpha=Math.min(1,power*.6);g.fillStyle=f;g.beginPath();g.moveTo(x-5,0);g.lineTo(x+5,0);g.lineTo(aim+w*.17,h*.72);g.lineTo(aim-w*.17,h*.72);g.fill();}
  g.globalCompositeOperation='soft-light';g.globalAlpha=Math.min(1,.9*power);g.fillStyle=LIGHTS[b%4];g.fillRect(0,0,w,h);g.globalCompositeOperation='screen';g.globalAlpha=.20*power;const wash=g.createRadialGradient(w/2,h*.42,20,w/2,h*.42,h*.6);wash.addColorStop(0,LIGHTS[b%4]);wash.addColorStop(1,'#0000');g.fillStyle=wash;g.fillRect(0,0,w,h);}
 g.globalAlpha=1;g.globalCompositeOperation='multiply';if(s.dark){g.fillStyle='#1b2024';g.fillRect(0,0,w,h);}
 if(s.selfie){const k=smooth(17.75,18.6,t)*(t>19.95?0:1);g.fillStyle=`rgb(${[k*235,k*245,k*250].map(Math.round)})`;g.fillRect(0,0,w,h);}
 g.globalCompositeOperation='source-over';
 // Sensor noise, heavier in the dark.
 const image=g.getImageData(0,0,w,h),d=image.data,amount=s.dark?16:11;let seed=Math.floor(t*24)*7919+13;for(let i=0;i<d.length;i+=4){seed=(seed*1103515245+12345)&0x7fffffff;const n=((seed>>12&255)/255-.5)*amount;d[i]+=n;d[i+1]+=n;d[i+2]+=n*1.3;}g.putImageData(image,0,0);
};
