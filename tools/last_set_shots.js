// What happens in the video, second by second (24 frames a second, 20 seconds).
// 0 a man plays for nobody; 7 the music drags to a stop; 8.6 the light goes out;
// 9.4 it is back and he is not alone; 12.2 dark; 15 the decks are empty;
// 17.6 whoever is filming turns the phone round.
window.LENGTH=20.125;
const smooth=(a,b,t)=>{const k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k);},wobble=(t,k)=>Math.sin(t*1.7+k)*.6+Math.sin(t*2.9+k*2.3)*.3+Math.sin(t*5.3+k*4.1)*.1;
const BEAT=60/124,LIGHTS=['#ff2a6d','#24c8ff','#8b3dff','#ff7a1f'];
window.shotAt=t=>{
 const shake=t<7?1:t<17.4?.75:.25,s={x:.5+wobble(t,1)*.10*shake,y:1.95+wobble(t,2)*.05*shake,z:5.2-smooth(0,6,t)*1.5,yaw:-.02+wobble(t,3)*.035*shake,pitch:.03+wobble(t,4)*.028*shake,light:true,bright:false,dj:'stands',grade:'brightness(.62) contrast(1.12)'};
 if(t<7.4){const slow=t<6.6?t:6.6+(t-6.6)*.5,p=(slow/BEAT)%1,down=Math.pow(1-p,1.6);s.beat=t<7.2?down:0;s.sway=Math.sin(slow/BEAT*Math.PI/2)*.07;s.turn=Math.sin(slow*.8)*.22;s.y+=down*.025;return s;}
 if(t<9.4){s.light=t<8.6;s.dark=t>=8.6;return s;}
 if(t<12.2){s.thing={x:-1.05,z:-5.4+smooth(10.2,12.2,t)*2.3,heading:.18,pose:0,blend:smooth(9.4,12.2,t)};s.turn=smooth(10.9,12.1,t)*Math.PI*.93;return s;}
 if(t<15){const flick=t>13.05&&t<13.17;s.light=flick;s.dark=!flick;s.dj='none';if(flick){s.thing={x:.2,z:-1.9,heading:0,stands:true};}return s;}
 s.dj='lies';
 if(t<17.4){const k=smooth(15.7,17,t);s.yaw+=k*1.92;s.pitch-=k*.30;s.x+=k*3.4;s.z+=k*2.1;return s;}
 if(t<17.75){s.light=false;s.dark=true;return s;}
 // The front camera: held out at arm's length, looking back.
 return {x:.4+wobble(t,1)*.012,y:1.62+wobble(t,2)*.010,z:9.2,yaw:wobble(t,3)*.006+Math.PI,pitch:-.02+smooth(18,19.9,t)*.34+wobble(t,4)*.006,light:true,bright:false,dj:'lies',grade:'brightness(1.1) contrast(1.05) saturate(.75)',self:{x:.42,z:10.25,heading:Math.PI,blend:smooth(17.7,20.1,t)*.4},selfie:true};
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
