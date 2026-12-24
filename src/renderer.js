import {IMPOSTOR} from './nature.js';
import {PICTURE_VS,WORLD_VS,WORLD_FS,SHADOW_VS,SHADOW_FS,SKY_VS,SKY_FS,CLOUD_FS,MIST_VS,MIST_FS,POST_VS,POST_FS,BLUR_FS,CORNER_FS,CORNER_LAY_FS} from './shaders.js';
// The passes of a frame: shadows of the sun or moon, shadows of the torch, sky,
// world, drifting mist, then film-like finishing. The game draws its own meshes.
const ATTRIBUTES=['position','normal','nextPosition','nextNormal','color','uv','place','turn'];
const UNITS={rock:0,surface:1,hiker:2,creature:3,assetTexture:4,surfaceNormal:5,groundNormal:6,grass:7,rockNormal:8,assetNormal:9,sunShadow:10,lampShadow:11,foliage:12,meadowNormal:14,meadow:15};
// Lower levels save on pixels and shadows. How far the world is drawn stays the same.
export const QUALITY=[
 {scale:1,corners:2,sun:2048,lamp:1024,grass:42,meadow:170,mist:22,every:2,near:95,firs:34,scan:60,shades:64,litter:100},
 {scale:.84,corners:2,sun:1024,lamp:1024,grass:34,meadow:150,mist:13,every:2,near:65,firs:18,scan:40,shades:44,litter:70},
 {scale:.66,sun:1024,lamp:512,grass:22,meadow:110,mist:8,every:3,near:45,firs:8,scan:26,shades:22,litter:38,light:true},
 {scale:.52,sun:512,lamp:512,grass:16,meadow:85,mist:5,every:4,near:30,firs:5,scan:18,shades:12,litter:24,light:true}];
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const m=Math.hypot(...v)||1;return v.map(x=>x/m);};
function multiply(a,b){const out=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)out[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return out;}
/** Box of shadow around focus, moved in whole texels so edges do not crawl. */
export function sunMatrix(dir,focus,half,size,depth=150){const z=unit(dir),x=unit(cross([0,1,0],z)),y=cross(z,x),texel=2*half/size,sx=Math.round(dot(focus,x)/texel)*texel,sy=Math.round(dot(focus,y)/texel)*texel,sz=dot(focus,z);
 return new Float32Array([x[0]/half,y[0]/half,-z[0]/depth,0,x[1]/half,y[1]/half,-z[1]/depth,0,x[2]/half,y[2]/half,-z[2]/depth,0,-sx/half,-sy/half,sz/depth,1]);}
export function lampMatrix(pos,dir,fov=1.12,near=.3,far=70){const z=unit(dir.map(v=>-v)),x=unit(cross([0,1,0],z)),y=cross(z,x),f=1/Math.tan(fov/2),nf=1/(near-far);
 return multiply(new Float32Array([f,0,0,0,0,f,0,0,0,0,(far+near)*nf,-1,0,0,2*far*near*nf,0]),new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,pos),-dot(y,pos),-dot(z,pos),1]));}
/** Finds the finest picture this computer can draw smoothly. */
export function createGovernor(level=0,locked=false){return {level,locked,slow:0,calm:0,average:16,tries:2,first:0};}
export function governQuality(g,dtMs){
 if(g.locked||!(dtMs>0)||dtMs>250)return false;
 const move=level=>{g.level=level;g.slow=g.calm=0;g.average=16;return true;};
 g.average+=(dtMs-g.average)*.08;g.slow=g.average>20.5?g.slow+dtMs:Math.max(0,g.slow-dtMs*2);g.calm=g.average<17.6?g.calm+dtMs:0;
 // Smooth for a while: one step up, but only twice, so the picture never keeps changing.
 if(g.calm>15000&&g.level>0&&g.tries>0){g.tries--;return move(g.level-1);}
 if(g.slow<900)return false;if(!g.first)g.first=g.average;
 if(g.level<QUALITY.length-1)return move(g.level+1);
 // Less detail did not help: the browser itself holds the pace, as when it saves battery.
 if(g.average>g.first*.92&&g.average<36){g.locked=true;return move(1);}
 return false;}
/** The full look is made for the Xbox Series S. Elsewhere a first guess from the name of the graphics card, or what worked here before. */
export function startingLevel(gl,remembered=null,agent=globalThis.navigator?.userAgent||''){if(Number.isInteger(remembered)&&remembered>=0&&remembered<QUALITY.length)return remembered;
 if(/xbox/i.test(agent))return 0;
 const info=gl.getExtension('WEBGL_debug_renderer_info'),name=String(info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'');
 return /swiftshader|llvmpipe|basic render|software/i.test(name)?3:/intel(?!.*\barc\b)/i.test(name)?2:/intel|radeon\(tm\) graphics|vega \d+ |mali|adreno|powervr/i.test(name)?1:0;}

export function createRenderer(gl,{level=0,locked=false}={}){
 gl.getExtension('OES_standard_derivatives');const instancing=gl.getExtension('ANGLE_instanced_arrays'),deep=gl.getExtension('WEBGL_depth_texture');
 const compile=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
 function build(vs,fs){const p=gl.createProgram();gl.attachShader(p,compile(gl.VERTEX_SHADER,vs));gl.attachShader(p,compile(gl.FRAGMENT_SHADER,fs));ATTRIBUTES.forEach((name,i)=>gl.bindAttribLocation(p,i,'a_'+name));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  const names=new Set([...(vs+fs).matchAll(/uniform (?:mediump |highp )?\w+ u_(\w+)/g)].map(m=>m[1])),loc={program:p};for(const n of names)loc[n]=gl.getUniformLocation(p,'u_'+n);ATTRIBUTES.forEach((n,i)=>{loc['a_'+n]=i;});
  gl.useProgram(p);for(const [n,unitIndex] of Object.entries(UNITS))if(names.has(n))gl.uniform1i(loc[n],unitIndex);return loc;}
 // The ground and the leaves cover most of the picture, so each has a program with
 // everything it never uses compiled away.
 const only=(material,extra={})=>Object.entries({material,assetMode:0,assetNormalOn:0,actorMode:0,outfit:0,hairCut:0,wetSkin:0,silhouette:0,smoke:0,groundMist:0,opacity:1,...extra}).reduce((s,[n,v])=>s.replace(new RegExp(`uniform float u_${n};`),`const float u_${n}=${Number(v).toFixed(1)};`),WORLD_FS);
 const taps=n=>s=>s.replace('#define SUN_TAPS 7','#define SUN_TAPS '+n+(level>1?'\n#define PLAIN':'')).replace('#define BEAM_STEPS 7','#define BEAM_STEPS '+(level>1?4:7)),soft=taps(level>1?5:7);
 const world=build(WORLD_VS,soft(WORLD_FS)),programs={world,ground:build(WORLD_VS,soft(only(1))),leaf:build(WORLD_VS,taps(4)(only(9))),picture:build(PICTURE_VS,taps(4)(only(11)))},shadow=build(SHADOW_VS,SHADOW_FS),sky=build(SKY_VS,SKY_FS),clouds=build(SKY_VS,CLOUD_FS),mist=build(MIST_VS,MIST_FS),post=build(POST_VS,POST_FS),blur=build(POST_VS,BLUR_FS),corner=deep&&build(POST_VS,CORNER_FS),cornerLay=deep&&build(POST_VS,CORNER_LAY_FS);
 const bufferOf=data=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);return b;};
 const screen=bufferOf(new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]));
 function target(width,height,filter,depth){const texture=gl.createTexture(),frame=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE0+13);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,filter);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER,frame);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);let buffer=null,depths=null;
  // A depth that can be read afterwards, where the computer offers one.
  if(depth==='read'&&deep){depths=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,depths);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_STENCIL,width,height,0,gl.DEPTH_STENCIL,deep.UNSIGNED_INT_24_8_WEBGL,null);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_STENCIL_ATTACHMENT,gl.TEXTURE_2D,depths,0);}
  else if(depth){buffer=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,buffer);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_STENCIL,width,height);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_STENCIL_ATTACHMENT,gl.RENDERBUFFER,buffer);}
  let bare=null;if(depths){bare=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,bare);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);return {texture,frame,width,height,buffer,depths,bare};}
 const drop=t=>{if(!t)return;gl.deleteTexture(t.texture);gl.deleteFramebuffer(t.frame);if(t.buffer)gl.deleteRenderbuffer(t.buffer);if(t.depths){gl.deleteTexture(t.depths);gl.deleteFramebuffer(t.bare);}};
 const governor=createGovernor(level,locked);let image,veil,dusk,glowA,glowB,sunMap,lampMap,pass=world,frames=0,air=null,view=null,sunM=null,lampM=null;
 function prepareTargets(width,height){const q=QUALITY[governor.level],w=Math.max(2,Math.floor(width*q.scale)),h=Math.max(2,Math.floor(height*q.scale));
  if(!image||image.width!==w||image.height!==h){drop(image);drop(veil);drop(dusk);dusk=null;drop(glowA);drop(glowB);image=target(w,h,gl.LINEAR,q.corners?'read':true);if(q.corners&&image.depths)dusk=target(Math.ceil(w/q.corners),Math.ceil(h/q.corners),gl.NEAREST);veil=target(Math.ceil(w/3),Math.ceil(h/3),gl.LINEAR);glowA=target(w>>2||1,h>>2||1,gl.LINEAR);glowB=target(w>>2||1,h>>2||1,gl.LINEAR);}
  if(!sunMap||sunMap.width!==q.sun){drop(sunMap);sunMap=target(q.sun,q.sun,gl.NEAREST,true);sunM=null;}if(!lampMap||lampMap.width!==q.lamp){drop(lampMap);lampMap=target(q.lamp,q.lamp,gl.NEAREST,true);}}
 function resetInstance(){gl.disableVertexAttribArray(6);gl.disableVertexAttribArray(7);gl.vertexAttrib4f(6,0,0,0,1);gl.vertexAttrib4f(7,1,0,1,0);}
 function use(next){pass=next;gl.useProgram(next.program);resetInstance();return next;}
 function common(l){gl.uniform3fv(l.eye,view.eye);gl.uniform1f(l.time,view.time);gl.uniform1f(l.dread,view.dread);gl.uniform3fv(l.lightDir,air.dir);gl.uniform3fv(l.lightColor,air.color);gl.uniform3fv(l.fogColor,air.fog);gl.uniform3fv(l.fogGlow,air.glow);gl.uniform1f(l.fogDensity,air.density);gl.uniform1f(l.fogBase,view.ground);gl.uniform1f(l.exposure,air.exposure*view.boost);gl.uniform1f(l.flash,view.flash);gl.uniform4fv(l.blackBank,view.black?.bank||[0,0,0,1]);gl.uniform1f(l.blackThick,view.black?.thick||0);
  gl.uniform1f(l.lampOn,view.lamp?view.lamp.power:0);if(view.lamp){gl.uniform3fv(l.lampPos,view.lamp.pos);gl.uniform3fv(l.lampDir,view.lamp.dir);gl.uniformMatrix4fv(l.lampMatrix,false,lampM);}gl.uniform1f(l.lampShadowOn,view.lamp?1:0);}
 const texture=(unitIndex,t)=>{gl.activeTexture(gl.TEXTURE0+unitIndex);gl.bindTexture(gl.TEXTURE_2D,t);};
 function fullScreen(){gl.bindBuffer(gl.ARRAY_BUFFER,screen);for(let i=1;i<8;i++)gl.disableVertexAttribArray(i);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,6);}
 function shadowPass(map,matrix,radial,drawCasters){gl.bindFramebuffer(gl.FRAMEBUFFER,map.frame);gl.viewport(0,0,map.width,map.height);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const l=use(shadow);gl.uniformMatrix4fv(l.viewproj,false,matrix);gl.uniform1f(l.radial,radial?1:0);gl.uniform1f(l.swayTime,view.time);gl.uniform1f(l.sway,0);gl.uniform1f(l.fadeRadius,0);gl.uniform1f(l.gaze,0);if(view.lamp)gl.uniform3fv(l.lampPos,view.lamp.pos);drawCasters(radial,matrix);}
 // Attributes 0,1,4,5 come from the mesh; 6,7 from the instance list.
 function bindMesh(mesh){const leaf=mesh.leaf,stride=leaf?44:36;gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,stride,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,stride,12);
  for(const i of [2,3]){gl.disableVertexAttribArray(i);gl.vertexAttrib3f(i,0,0,0);}if(leaf){gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,2,gl.FLOAT,false,stride,24);}else{gl.disableVertexAttribArray(5);gl.vertexAttrib2f(5,0,0);}
  gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,3,gl.FLOAT,false,stride,leaf?32:24);gl.uniform1f(pass.frameBlend,0);gl.uniform1f(pass.assetMode,0);gl.uniform1f(pass.assetNormalOn,0);}
 const identity=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
 return {
  world,governor,instanced:!!instancing,units:UNITS,get loc(){return pass;},get quality(){return QUALITY[governor.level];},
  leafMesh(g){return {buffer:bufferOf(g.data instanceof Float32Array?g.data:new Float32Array(g.data)),count:g.data.length/11,leaf:true};},
  instances(){return {buffer:gl.createBuffer(),count:0,data:[]};},
  /** A list that never changes, for things that stay where they grow. */
  planted(data){const buffer=bufferOf(new Float32Array(data));return {buffer,count:data.length/8,free(){gl.deleteBuffer(buffer);}};},
  /** Switches to the program made for one kind of surface: ground, leaf or world. */
  enter(name){const l=use(programs[name]);return l;},
  each(fn){for(const l of [programs.ground,programs.leaf,programs.picture,world])fn(use(l));},
  fill(list,data){list.count=data.length/8;list.data=data;gl.bindBuffer(gl.ARRAY_BUFFER,list.buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);},
  /** skin: the mesh's own picture and relief, as on the trunks. */
  drawInstances(mesh,list,{sway=0,fade=0,skin=null,share=1}={}){if(!list?.count||!instancing||!mesh)return;bindMesh(mesh);if(skin&&pass===world){texture(UNITS.assetTexture,skin.color.texture);texture(UNITS.assetNormal,skin.normal.texture);gl.uniform1f(pass.assetMode,1);gl.uniform1f(pass.assetNormalOn,skin.normal.ready?1:0);}gl.uniformMatrix4fv(pass.model,false,identity);gl.uniform1f(pass.sway,sway);gl.uniform1f(pass.swayTime,view.swayTime);gl.uniform1f(pass.fadeRadius,fade);gl.uniform3fv(pass.fadeCenter,view.focus);gl.bindBuffer(gl.ARRAY_BUFFER,list.buffer);
   for(const i of [6,7]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,(i-6)*16);instancing.vertexAttribDivisorANGLE(i,1);}instancing.drawArraysInstancedANGLE(gl.TRIANGLES,0,mesh.count,Math.ceil(list.count*share));for(const i of [6,7])instancing.vertexAttribDivisorANGLE(i,0);resetInstance();gl.uniform1f(pass.sway,0);gl.uniform1f(pass.fadeRadius,0);},
  /** state: eye, right, up, forward, lens, focus, viewproj, time, ground, lamp, dread, flash, vision, sheltered */
  begin(state,atmosphere,width,height,drawCasters){
   view={boost:1,swayTime:state.time,...state};air=atmosphere;frames++;prepareTargets(width,height);const q=QUALITY[governor.level];gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
   for(const u of [UNITS.sunShadow,UNITS.lampShadow])texture(u,null);
   if(!sunM||frames%q.every===0){const ahead=view.focus.map((v,i)=>v+(i===1?0:view.forward[i]*22));sunM=sunMatrix(air.dir,ahead,52,q.sun);shadowPass(sunMap,sunM,false,drawCasters);}
   // Below the best level the torch's shadows follow every other frame, between those of the sun.
   if(!view.lamp)lampM=null;else if(!lampM||!governor.level||frames%2===1){lampM=lampMatrix(view.lamp.pos,view.lamp.dir);shadowPass(lampMap,lampM,true,drawCasters);}
   texture(UNITS.sunShadow,sunMap.texture);texture(UNITS.lampShadow,lampMap.texture);
   gl.bindFramebuffer(gl.FRAMEBUFFER,image.frame);gl.viewport(0,0,image.width,image.height);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   for(const program of [programs.ground,programs.leaf,programs.picture,world]){const l=use(program);common(l);if(program===programs.picture)gl.uniform3f(l.views,IMPOSTOR.views,IMPOSTOR.views,IMPOSTOR.rows);gl.uniformMatrix4fv(l.viewproj,false,view.viewproj);gl.uniform3fv(l.skyLight,air.sky);gl.uniform3fv(l.groundLight,air.ground);gl.uniform3fv(l.tint,[1,1,1]);gl.uniform1f(l.hairCut,0);gl.uniform1f(l.wet,air.wet);gl.uniform1f(l.snow,air.snow);gl.uniform1f(l.vision,view.vision);gl.uniformMatrix4fv(l.sunMatrix,false,sunM);gl.uniform1f(l.sunTexel,1/q.sun);gl.uniform1f(l.sunShadowOn,1);
   for(const [n,v] of [['sway',0],['fadeRadius',0],['frameBlend',0],['silhouette',0],['opacity',1],['smoke',0],['groundMist',0],['wetSkin',0],['actorMode',0],['assetNormalOn',0],['gaze',0]])gl.uniform1f(l[n],v);}
  },
  /** Shade where things meet, laid over the solid world before sky, mist and hands. */
  shadeCorners(strength=1){if(!dusk)return;const set=l=>{texture(13,image.depths);gl.uniform1i(l.depth,13);gl.uniform2fv(l.range,view.range||[.1,2600]);gl.uniform2f(l.texel,1/dusk.width,1/dusk.height);};
   gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,dusk.frame);gl.viewport(0,0,dusk.width,dusk.height);let l=use(corner);set(l);gl.uniform2fv(l.lens,view.lens);fullScreen();
   // Depth cannot be read while it is attached: `bare` is the same picture without it.
   gl.bindFramebuffer(gl.FRAMEBUFFER,image.bare);gl.viewport(0,0,image.width,image.height);l=use(cornerLay);set(l);texture(14,dusk.texture);gl.uniform1i(l.image,14);gl.uniform1f(l.strength,strength);gl.enable(gl.BLEND);gl.blendFunc(gl.ZERO,gl.SRC_COLOR);fullScreen();gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);texture(13,null);gl.bindFramebuffer(gl.FRAMEBUFFER,image.frame);use(world);},
  /** Drawn after the solid world, so only the open sky is painted. */
  drawSky(){const look=s=>{common(s);gl.uniform3fv(s.right,view.right);gl.uniform3fv(s.up,view.up);gl.uniform3fv(s.forward,view.forward);gl.uniform2fv(s.lens,view.lens);gl.uniform1f(s.cloud,air.cover);};
   gl.bindFramebuffer(gl.FRAMEBUFFER,veil.frame);gl.viewport(0,0,veil.width,veil.height);look(use(clouds));fullScreen();gl.bindFramebuffer(gl.FRAMEBUFFER,image.frame);gl.viewport(0,0,image.width,image.height);
   const s=use(sky);look(s);texture(13,veil.texture);gl.uniform1i(s.veil,13);gl.depthMask(false);gl.uniform1f(s.day,air.day);gl.uniform3fv(s.zenith,air.zenith);gl.uniform3fv(s.moonDir,air.moon);gl.uniform3fv(s.skyLight,air.sky);fullScreen();gl.depthMask(true);use(world);},
  drawMist(cards){if(!cards.length)return;const m=use(mist);common(m);gl.uniformMatrix4fv(m.viewproj,false,view.viewproj);gl.uniform3fv(m.side,unit([view.right[0],0,view.right[2]]));gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.bindBuffer(gl.ARRAY_BUFFER,screen);for(let i=1;i<8;i++)gl.disableVertexAttribArray(i);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
   for(const c of cards){gl.uniform3fv(m.center,[c.x,c.y,c.z]);gl.uniform2fv(m.size,[c.width,c.height]);gl.uniform1f(m.seed,c.seed);gl.uniform1f(m.strength,c.strength);gl.drawArrays(gl.TRIANGLES,0,6);}gl.depthMask(true);gl.disable(gl.BLEND);use(world);},
  /** Hands and blade are drawn over the scene, in the camera's own space. */
  beginHands(projection){const l=use(world),d=air.dir,lens=[view.right,view.up,view.forward.map(v=>-v)];gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(l.viewproj,false,projection);gl.uniform3fv(l.eye,[0,0,0]);gl.uniform1f(l.fogBase,0);gl.uniform1f(l.blackThick,0);gl.uniform3fv(l.lightDir,lens.map(a=>dot(a,d)));gl.uniform1f(l.sunShadowOn,0);gl.uniform1f(l.lampShadowOn,0);gl.uniform3fv(l.lightColor,air.color.map(v=>v*.45));gl.uniform1f(l.lampOn,view.lamp?view.lamp.power*.10:0);gl.uniform3fv(l.lampPos,[.3,-.2,.35]);gl.uniform3fv(l.lampDir,[0,0,-1]);},
  finish(width,height){gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);const b=use(blur);gl.uniform1i(b.image,13);
   const step=(from,to,sx,sy,cut)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,to.frame);gl.viewport(0,0,to.width,to.height);texture(13,from.texture);gl.uniform2fv(b.step,[sx/to.width,sy/to.height]);gl.uniform1f(b.cut,cut);fullScreen();};
   step(image,glowA,1.4,0,.42+.22*air.day);step(glowA,glowB,0,1.4,0);step(glowB,glowA,3.1,0,0);step(glowA,glowB,0,3.1,0);
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,width,height);const p=use(post);texture(13,image.texture);texture(14,glowB.texture);gl.uniform1i(p.image,13);gl.uniform1i(p.glow,14);gl.uniform2fv(p.texel,[1/image.width,1/image.height]);gl.uniform1f(p.time,view.time);gl.uniform1f(p.vision,view.vision);gl.uniform1f(p.dread,view.dread);gl.uniform1f(p.night,air.night);fullScreen();gl.enable(gl.DEPTH_TEST);use(world);gl.activeTexture(gl.TEXTURE0);},
 };
}
