import {IMPOSTOR} from './nature.js';
import {PICTURE_VS,WORLD_VS,WORLD_FS,SHADOW_VS,SHADOW_FS,SKY_VS,SKY_FS,CLOUD_FS,MIST_VS,MIST_FS,POST_VS,EDGE_FS,POST_FS,HALVE_FS,RAISE_FS,AIR_VS,AIR_FS,PUFF_VS,PUFF_FS,CORNER_FS,CORNER_LAY_FS} from './shaders.js';
// The passes of a frame: shadows of the sun or moon, near and far, shadows of the torch,
// world, sky, shade and shafts of light, drifting mist, things in the air, then bloom, film
// and grade. The game draws its own meshes.
const ATTRIBUTES=['position','normal','nextPosition','nextNormal','color','uv','place','turn'];
const UNITS={rock:0,surface:1,hiker:2,creature:3,assetTexture:4,surfaceNormal:5,groundNormal:6,grass:7,rockNormal:8,assetNormal:9,sunShadow:10,lampShadow:11,foliage:12,meadowNormal:14,meadow:15};
// Lower levels save on pixels and shadows. How far the world is drawn stays the same.
// `lines` is how tall the drawn picture may be, `scale` its share of a smaller screen.
export const QUALITY=[
 {scale:1,lines:1350,corners:2,far:190,bloom:6,air:1,puffs:520,sun:2048,lamp:1024,grass:42,meadow:170,mist:22,every:2,near:95,firs:34,scan:60,shades:64,litter:100},
 {scale:.9,lines:920,corners:2,far:190,bloom:5,air:.7,puffs:360,sun:1024,lamp:1024,grass:34,meadow:150,mist:13,every:2,near:65,firs:18,scan:40,shades:44,litter:70},
 {scale:.8,lines:720,bloom:4,air:.4,puffs:200,sun:1024,lamp:512,grass:22,meadow:110,mist:8,every:3,near:45,firs:12,scan:26,shades:22,litter:38,light:true},
 {scale:.72,lines:600,bloom:3,air:.25,puffs:130,sun:512,lamp:512,grass:16,meadow:85,mist:5,every:4,near:30,firs:7,scan:18,shades:12,litter:24,light:true}];
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const m=Math.hypot(...v)||1;return v.map(x=>x/m);};
function multiply(a,b){const out=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)out[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return out;}
/** How large the canvas is: every point of the screen, up to 1440 lines, so that the browser never stretches it by itself. */
export function screenSize(width,height,ratio=1){const k=Math.min(ratio||1,Math.max(1,1440/Math.max(1,height)));return [Math.max(1,Math.floor(width*k)),Math.max(1,Math.floor(height*k))];}
/** How much of the canvas is really drawn on a level. It is counted in lines, because the enlargement of the desktop differs from one computer to the next. */
export function drawnShare(level,height){const q=QUALITY[level];return Math.min(q.scale,q.lines/Math.max(1,height));}
/** Box of shadow around focus, moved in whole texels so edges do not crawl. */
export function sunMatrix(dir,focus,half,size,depth=150){const z=unit(dir),x=unit(cross([0,1,0],z)),y=cross(z,x),texel=2*half/size,sx=Math.round(dot(focus,x)/texel)*texel,sy=Math.round(dot(focus,y)/texel)*texel,sz=dot(focus,z);
 return new Float32Array([x[0]/half,y[0]/half,-z[0]/depth,0,x[1]/half,y[1]/half,-z[1]/depth,0,x[2]/half,y[2]/half,-z[2]/depth,0,-sx/half,-sy/half,sz/depth,1]);}
export function lampMatrix(pos,dir,fov=1.12,near=.3,far=70){const z=unit(dir.map(v=>-v)),x=unit(cross([0,1,0],z)),y=cross(z,x),f=1/Math.tan(fov/2),nf=1/(near-far);
 return multiply(new Float32Array([f,0,0,0,0,f,0,0,0,0,(far+near)*nf,-1,0,0,2*far*near*nf,0]),new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,pos),-dot(y,pos),-dot(z,pos),1]));}
/** Finds the finest picture this computer can draw smoothly. */
export function createGovernor(level=0,locked=false){return {level,locked,slow:0,calm:0,average:16,tries:2,first:0,settle:0};}
export function governQuality(g,dtMs,playing=true){
 // Loading, menus and the first moments after them say nothing about how fast the game runs.
 if(!playing){g.slow=g.calm=0;g.average=16;g.settle=4000;return false;}
 if(g.settle>0){g.settle-=dtMs>0?dtMs:0;return false;}
 if(g.locked||!(dtMs>0)||dtMs>250)return false;
 const move=level=>{g.level=level;g.slow=g.calm=0;g.average=16;return true;};
 g.average+=(dtMs-g.average)*.08;g.slow=g.average>20.5?g.slow+dtMs:Math.max(0,g.slow-dtMs*2);g.calm=g.average<17.6?g.calm+dtMs:0;
 // Smooth for a while: one step up, but only twice, so the picture never keeps changing.
 if(g.calm>15000&&g.level>0&&g.tries>0){g.tries--;return move(g.level-1);}
 if(g.slow<2500)return false;if(!g.first)g.first=g.average;
 if(g.level<QUALITY.length-1)return move(g.level+1);
 // Less detail did not help: the browser itself holds the pace, as when it saves battery.
 if(g.average>g.first*.92&&g.average<36){g.locked=true;return move(1);}
 return false;}
export function cardName(gl){const info=gl.getExtension('WEBGL_debug_renderer_info');return String(info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'');}
/** What worked here before, but only on the same graphics card: a laptop may have two. */
export const rememberLevel=(level,card)=>`${level} ${card}`;
export function recallLevel(text,card){const m=/^(\d) (.*)$/s.exec(text||'');return m&&m[2]===card?+m[1]:null;}
/** The full look is made for the Xbox Series S. Elsewhere a first guess from the name of the graphics card, or what worked here before. */
export function startingLevel(gl,remembered=null,agent=globalThis.navigator?.userAgent||''){if(/xbox/i.test(agent))return 0;
 if(Number.isInteger(remembered)&&remembered>=0&&remembered<QUALITY.length)return remembered;
 const name=cardName(gl);
 return /swiftshader|llvmpipe|basic render|software/i.test(name)?3:/intel(?!.*\barc\b)/i.test(name)?2:/intel|radeon\(tm\) graphics|vega \d+ |mali|adreno|powervr/i.test(name)?1:0;}

export function createRenderer(gl,{level=0,locked=false}={}){
 gl.getExtension('OES_standard_derivatives');const instancing=gl.getExtension('ANGLE_instanced_arrays'),deep=gl.getExtension('WEBGL_depth_texture');
 // Brighter than white: the full levels keep the light itself in 16 bits, where the computer can.
 const half=level<2&&gl.getExtension('OES_texture_half_float')&&gl.getExtension('OES_texture_half_float_linear')&&gl.getExtension('EXT_color_buffer_half_float')&&0x8D61,plain=level>1,LIGHTS=plain?2:4;
 const hdr=!!half&&(()=>{const t=gl.createTexture(),f=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,4,4,0,gl.RGBA,half,null);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);gl.deleteTexture(t);return ok;})();
 const setup=(plain?'#define PLAIN\n#define BEAM_STEPS 4\n#define LIGHTS 2\n':'')+(hdr?'#define HDR\n':'');
 const compile=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,setup+source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
 function build(vs,fs){const p=gl.createProgram();gl.attachShader(p,compile(gl.VERTEX_SHADER,vs));gl.attachShader(p,compile(gl.FRAGMENT_SHADER,fs));ATTRIBUTES.forEach((name,i)=>gl.bindAttribLocation(p,i,'a_'+name));if(vs.includes('a_corner'))gl.bindAttribLocation(p,0,'a_corner');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  const names=new Set([...(vs+fs).matchAll(/uniform (?:mediump |highp )?\w+ u_(\w+)/g)].map(m=>m[1])),loc={program:p};for(const n of names)loc[n]=gl.getUniformLocation(p,'u_'+n);ATTRIBUTES.forEach((n,i)=>{loc['a_'+n]=i;});
  gl.useProgram(p);for(const [n,unitIndex] of Object.entries(UNITS))if(names.has(n))gl.uniform1i(loc[n],unitIndex);return loc;}
 // The ground and the leaves cover most of the picture, so each has a program with
 // everything it never uses compiled away.
 const only=(material,extra={})=>Object.entries({material,assetMode:0,assetNormalOn:0,actorMode:0,outfit:0,hairCut:0,wetSkin:0,silhouette:0,smoke:0,groundMist:0,opacity:1,metal:0,...extra}).reduce((s,[n,v])=>s.replace(new RegExp(`uniform float u_${n};`),`const float u_${n}=${Number(v).toFixed(1)};`),WORLD_FS);
 const taps=n=>s=>`#define SUN_TAPS ${n}\n`+s,soft=taps(plain?5:7);
 const world=build(WORLD_VS,soft(WORLD_FS)),programs={world,ground:build(WORLD_VS,soft(only(1))),leaf:build(WORLD_VS,taps(4)(only(9))),picture:build(PICTURE_VS,taps(4)(only(11)))},shadow=build(SHADOW_VS,SHADOW_FS),sky=build(SKY_VS,SKY_FS),clouds=build(SKY_VS,CLOUD_FS),mist=build(MIST_VS,MIST_FS),edges=build(POST_VS,`#define EDGE_STEPS ${plain?7:10}\n`+EDGE_FS),post=build(POST_VS,POST_FS),halve=build(POST_VS,HALVE_FS),raise=build(POST_VS,RAISE_FS),air3=build(AIR_VS,AIR_FS),puff=build(PUFF_VS,PUFF_FS),corner=deep&&build(POST_VS,CORNER_FS),cornerLay=deep&&build(POST_VS,CORNER_LAY_FS);
 const bufferOf=data=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);return b;};
 const screen=bufferOf(new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]));
 function target(width,height,filter,depth,kind=gl.UNSIGNED_BYTE){const texture=gl.createTexture(),frame=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE0+13);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,width,height,0,gl.RGBA,kind,null);
  for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,filter);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER,frame);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);let buffer=null,depths=null;
  // A depth that can be read afterwards, where the computer offers one.
  if(depth==='read'&&deep){depths=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,depths);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_STENCIL,width,height,0,gl.DEPTH_STENCIL,deep.UNSIGNED_INT_24_8_WEBGL,null);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_STENCIL_ATTACHMENT,gl.TEXTURE_2D,depths,0);}
  else if(depth){buffer=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,buffer);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_STENCIL,width,height);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_STENCIL_ATTACHMENT,gl.RENDERBUFFER,buffer);}
  let bare=null;if(depths){bare=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,bare);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);return {texture,frame,width,height,buffer,depths,bare};}
 const drop=t=>{if(!t)return;gl.deleteTexture(t.texture);gl.deleteFramebuffer(t.frame);if(t.buffer)gl.deleteRenderbuffer(t.buffer);if(t.depths){gl.deleteTexture(t.depths);gl.deleteFramebuffer(t.bare);}};
 const governor=createGovernor(level,locked);let image,clean,veil,dusk,glows=[],sunMap,lampMap,farM=null,pass=world,frames=0,air=null,view=null,sunM=null,lampM=null;
 function prepareTargets(width,height){const q=QUALITY[governor.level],share=drawnShare(governor.level,height),w=Math.max(2,Math.floor(width*share)),h=Math.max(2,Math.floor(height*share));
  if(!image||image.width!==w||image.height!==h){drop(image);drop(clean);drop(veil);drop(dusk);dusk=null;glows.forEach(drop);const kind=hdr?half:gl.UNSIGNED_BYTE;image=target(w,h,gl.LINEAR,q.corners?'read':true,kind);clean=target(w,h,gl.LINEAR);glows=[];for(let i=0,k=hdr?1:2;i<q.bloom&&(h>>k)>3;i++,k++)glows.push(target(w>>k||1,h>>k||1,gl.LINEAR,false,kind));if(q.corners&&image.depths)dusk=target(Math.ceil(w/q.corners),Math.ceil(h/q.corners),gl.NEAREST);veil=target(Math.ceil(w/3),Math.ceil(h/3),gl.LINEAR);}
  const wide=q.sun*(q.far?2:1);if(!sunMap||sunMap.width!==wide||sunMap.height!==q.sun){drop(sunMap);sunMap=target(wide,q.sun,gl.NEAREST,true);sunM=farM=null;}if(!lampMap||lampMap.width!==q.lamp){drop(lampMap);lampMap=target(q.lamp,q.lamp,gl.NEAREST,true);}}
 function resetInstance(){gl.disableVertexAttribArray(6);gl.disableVertexAttribArray(7);gl.vertexAttrib4f(6,0,0,0,1);gl.vertexAttrib4f(7,1,0,1,0);}
 function use(next){pass=next;gl.useProgram(next.program);resetInstance();return next;}
 function common(l){gl.uniform3fv(l.eye,view.eye);gl.uniform1f(l.time,view.time);gl.uniform1f(l.dread,view.dread);gl.uniform3fv(l.lightDir,air.dir);gl.uniform3fv(l.lightColor,air.color);gl.uniform3fv(l.fogColor,air.fog);gl.uniform3fv(l.fogGlow,air.glow);gl.uniform1f(l.fogDensity,air.density);gl.uniform1f(l.fogBase,view.ground);gl.uniform1f(l.exposure,air.exposure*view.boost);gl.uniform1f(l.flash,view.flash);gl.uniform4fv(l.blackBank,view.black?.bank||[0,0,0,1]);gl.uniform1f(l.blackThick,view.black?.thick||0);
  gl.uniform1f(l.lampOn,view.lamp?view.lamp.power:0);if(view.lamp){gl.uniform3fv(l.lampPos,view.lamp.pos);gl.uniform3fv(l.lampDir,view.lamp.dir);gl.uniformMatrix4fv(l.lampMatrix,false,lampM);}gl.uniform1f(l.lampShadowOn,view.lamp?1:0);lights(l,view.lights);}
 // Fires and lamps, nearest first. Those that are not there reach nowhere.
 function lights(l,list=[],place=v=>v.slice(0,3)){const at=new Float32Array(LIGHTS*4),tint=new Float32Array(LIGHTS*4),room=new Float32Array(LIGHTS*3);list.slice(0,LIGHTS).forEach((o,i)=>{at.set([...place(o.at),o.at[3]],i*4);tint.set(o.tint,i*4);room.set(o.room,i*3);});gl.uniform4fv(l.glowAt,at);gl.uniform4fv(l.glowTint,tint);gl.uniform3fv(l.glowRoom,room);}
 const texture=(unitIndex,t)=>{gl.activeTexture(gl.TEXTURE0+unitIndex);gl.bindTexture(gl.TEXTURE_2D,t);};
 function fullScreen(){gl.bindBuffer(gl.ARRAY_BUFFER,screen);for(let i=1;i<8;i++)gl.disableVertexAttribArray(i);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,6);}
 function shadowPass(map,matrix,kind,drawCasters,left=0,width=map.width){const radial=kind==='lamp';gl.bindFramebuffer(gl.FRAMEBUFFER,map.frame);gl.viewport(left,0,width,map.height);gl.enable(gl.SCISSOR_TEST);gl.scissor(left,0,width,map.height);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const l=use(shadow);gl.uniformMatrix4fv(l.viewproj,false,matrix);gl.uniform1f(l.radial,radial?1:0);gl.uniform1f(l.swayTime,view.time);gl.uniform1f(l.sway,0);gl.uniform1f(l.fadeRadius,0);gl.uniform1f(l.gaze,0);if(view.lamp)gl.uniform3fv(l.lampPos,view.lamp.pos);drawCasters(kind,matrix);gl.disable(gl.SCISSOR_TEST);}
 // Attributes 0,1,4,5 come from the mesh; 6,7 from the instance list.
 function bindMesh(mesh){if(mesh.asset){gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);for(const [i,n,at] of [[0,3,0],[1,3,12],[5,2,24]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,32,at);}for(const i of [2,3,4]){gl.disableVertexAttribArray(i);const v=i===4?1:0;gl.vertexAttrib3f(i,v,v,v);}
   gl.uniform1f(pass.frameBlend,0);gl.uniform1f(pass.assetMode,1);const relief=mesh.normal?.ready;gl.uniform1f(pass.assetNormalOn,relief?1:0);if(relief)texture(UNITS.assetNormal,mesh.normal.texture);texture(UNITS.assetTexture,mesh.texture);return;}
  const leaf=mesh.leaf,stride=leaf?44:36;gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,stride,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,stride,12);
  for(const i of [2,3]){gl.disableVertexAttribArray(i);gl.vertexAttrib3f(i,0,0,0);}if(leaf){gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,2,gl.FLOAT,false,stride,24);}else{gl.disableVertexAttribArray(5);gl.vertexAttrib2f(5,0,0);}
  gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,3,gl.FLOAT,false,stride,leaf?32:24);gl.uniform1f(pass.frameBlend,0);gl.uniform1f(pass.assetMode,0);gl.uniform1f(pass.assetNormalOn,0);}
 // Six corners for every speck, light added over what is behind, nothing written to depth.
 let puffs=null;const cards=run=>{gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);for(let i=1;i<8;i++)gl.disableVertexAttribArray(i);gl.bindBuffer(gl.ARRAY_BUFFER,screen);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);run();gl.depthMask(true);gl.disable(gl.BLEND);use(world);};
 const identity=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
 return {
  world,governor,hdr,get lightCount(){return LIGHTS;},instanced:!!instancing,units:UNITS,get loc(){return pass;},get quality(){return QUALITY[governor.level];},
  /** Lines of the picture being drawn, for things whose size is given in points. */
  get lines(){return image?.height||1;},
  leafMesh(g){return {buffer:bufferOf(g.data instanceof Float32Array?g.data:new Float32Array(g.data)),count:g.data.length/11,leaf:true};},
  instances(){return {buffer:gl.createBuffer(),count:0,data:[]};},
  /** A list that never changes, for things that stay where they grow. */
  planted(data){const buffer=bufferOf(new Float32Array(data));return {buffer,count:data.length/8,free(){gl.deleteBuffer(buffer);}};},
  /** Switches to the program made for one kind of surface: ground, leaf or world. */
  enter(name){const l=use(programs[name]);return l;},
  each(fn){for(const l of [programs.ground,programs.leaf,programs.picture,world])fn(use(l));},
  fill(list,data){list.count=data.length/8;list.data=data;gl.bindBuffer(gl.ARRAY_BUFFER,list.buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);},
  /** skin: the mesh's own picture and relief, as on the trunks. */
  drawInstances(mesh,list,{sway=0,fade=0,skin=null,share=1,edge=null}={}){if(!list?.count||!instancing||!mesh)return;bindMesh(mesh);if(skin&&pass===world){texture(UNITS.assetTexture,skin.color.texture);texture(UNITS.assetNormal,skin.normal.texture);gl.uniform1f(pass.assetMode,1);gl.uniform1f(pass.assetNormalOn,skin.normal.ready?1:0);}gl.uniformMatrix4fv(pass.model,false,identity);gl.uniform1f(pass.sway,sway);gl.uniform1f(pass.swayTime,view.swayTime);gl.uniform1f(pass.fadeRadius,fade);if(edge)gl.uniform3fv(pass.edge,edge);gl.uniform3fv(pass.fadeCenter,view.focus);gl.bindBuffer(gl.ARRAY_BUFFER,list.buffer);
   for(const i of [6,7]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,(i-6)*16);instancing.vertexAttribDivisorANGLE(i,1);}instancing.drawArraysInstancedANGLE(gl.TRIANGLES,0,mesh.count,Math.ceil(list.count*share));for(const i of [6,7])instancing.vertexAttribDivisorANGLE(i,0);resetInstance();gl.uniform1f(pass.sway,0);gl.uniform1f(pass.fadeRadius,0);if(edge)gl.uniform3f(pass.edge,0,0,0);},
  /** One mesh already in its place in the world, with a picture of its own. */
  drawLaid(mesh,skin,material){bindMesh(mesh);texture(UNITS.assetTexture,skin.color.texture);gl.uniform1f(pass.assetMode,1);if(skin.normal.ready){texture(UNITS.assetNormal,skin.normal.texture);gl.uniform1f(pass.assetNormalOn,1);}gl.uniform1f(pass.material,material);gl.uniformMatrix4fv(pass.model,false,identity);gl.drawArrays(gl.TRIANGLES,0,mesh.count);gl.uniform1f(pass.assetMode,0);gl.uniform1f(pass.assetNormalOn,0);},
  /** state: eye, right, up, forward, lens, focus, viewproj, time, ground, lamp, dread, flash, vision, sheltered */
  begin(state,atmosphere,width,height,drawCasters){
   view={boost:1,swayTime:state.time,...state};air=atmosphere;frames++;prepareTargets(width,height);const q=QUALITY[governor.level];gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
   for(const u of [UNITS.sunShadow,UNITS.lampShadow])texture(u,null);
   if(!sunM||frames%q.every===0){const ahead=view.focus.map((v,i)=>v+(i===1?0:view.forward[i]*22));sunM=sunMatrix(air.dir,ahead,52,q.sun);shadowPass(sunMap,sunM,'sun',drawCasters,0,q.sun);}
   // The wood and the houses further off, seldom: they stand still and the light moves slowly.
   if(!q.far)farM=null;else if(!farM||frames%24===1){const ahead=view.focus.map((v,i)=>v+(i===1?0:view.forward[i]*70));farM=sunMatrix(air.dir,ahead,q.far,q.sun,420);shadowPass(sunMap,farM,'far',drawCasters,q.sun,q.sun);}
   // Below the best level the torch's shadows follow every other frame, between those of the sun.
   if(!view.lamp)lampM=null;else if(!lampM||!governor.level||frames%2===1){lampM=lampMatrix(view.lamp.pos,view.lamp.dir);shadowPass(lampMap,lampM,'lamp',drawCasters);}
   texture(UNITS.sunShadow,sunMap.texture);texture(UNITS.lampShadow,lampMap.texture);
   gl.bindFramebuffer(gl.FRAMEBUFFER,image.frame);gl.viewport(0,0,image.width,image.height);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   for(const program of [programs.ground,programs.leaf,programs.picture,world]){const l=use(program);common(l);if(program===programs.picture)gl.uniform3f(l.views,IMPOSTOR.views,IMPOSTOR.views,IMPOSTOR.rows);gl.uniformMatrix4fv(l.viewproj,false,view.viewproj);gl.uniform3fv(l.skyLight,air.sky);gl.uniform3fv(l.groundLight,air.ground);gl.uniform3fv(l.tint,[1,1,1]);gl.uniform1f(l.hairCut,0);gl.uniform1f(l.wet,air.wet);gl.uniform1f(l.snow,air.snow);gl.uniform1f(l.vision,view.vision);gl.uniformMatrix4fv(l.sunMatrix,false,sunM);gl.uniform1f(l.sunTexel,1/q.sun);gl.uniform1f(l.sunShadowOn,1);gl.uniform1f(l.farOn,farM?1:0);if(farM)gl.uniformMatrix4fv(l.farMatrix,false,farM);
   for(const [n,v] of [['sway',0],['fadeRadius',0],['frameBlend',0],['silhouette',0],['opacity',1],['smoke',0],['groundMist',0],['wetSkin',0],['actorMode',0],['assetNormalOn',0],['gaze',0],['metal',0]])gl.uniform1f(l[n],v);}
  },
  /** Shade where things meet and light standing in the mist, laid over the solid world before sky, mist and hands. */
  shadeCorners(strength=1){if(!dusk)return;const set=l=>{texture(13,image.depths);gl.uniform1i(l.depth,13);gl.uniform2fv(l.range,view.range||[.1,2600]);gl.uniform2f(l.texel,1/dusk.width,1/dusk.height);};
   gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,dusk.frame);gl.viewport(0,0,dusk.width,dusk.height);let l=use(corner);set(l);gl.uniform2fv(l.lens,view.lens);const shafts=(air.shafts||0)*(1-.95*Math.min(1,(view.black?.thick||0)*3.3));gl.uniform1i(l.sunShadow,UNITS.sunShadow);gl.uniformMatrix4fv(l.sunMatrix,false,sunM);gl.uniform1f(l.farOn,farM?1:0);gl.uniform1f(l.shafts,shafts);gl.uniform3fv(l.eye,view.eye);gl.uniform3fv(l.right,view.right);gl.uniform3fv(l.up,view.up);gl.uniform3fv(l.forward,view.forward);gl.uniform1f(l.fogDensity,air.density);fullScreen();
   // Depth cannot be read while it is attached: `bare` is the same picture without it.
   gl.bindFramebuffer(gl.FRAMEBUFFER,image.bare);gl.viewport(0,0,image.width,image.height);l=use(cornerLay);set(l);texture(14,dusk.texture);gl.uniform1i(l.image,14);gl.uniform1f(l.strength,strength);gl.uniform2fv(l.lens,view.lens);gl.uniform1f(l.shafts,shafts);gl.uniform3fv(l.shaftColor,air.color.map(v=>v*air.exposure*view.boost));gl.uniform3fv(l.lightView,[dot(view.right,air.dir),dot(view.up,air.dir),-dot(view.forward,air.dir)]);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.SRC_ALPHA);fullScreen();gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);texture(13,null);gl.bindFramebuffer(gl.FRAMEBUFFER,image.frame);use(world);},
  /** Drawn after the solid world, so only the open sky is painted. */
  drawSky(){const look=s=>{common(s);gl.uniform3fv(s.right,view.right);gl.uniform3fv(s.up,view.up);gl.uniform3fv(s.forward,view.forward);gl.uniform2fv(s.lens,view.lens);gl.uniform1f(s.cloud,air.cover);};
   gl.bindFramebuffer(gl.FRAMEBUFFER,veil.frame);gl.viewport(0,0,veil.width,veil.height);look(use(clouds));fullScreen();gl.bindFramebuffer(gl.FRAMEBUFFER,image.frame);gl.viewport(0,0,image.width,image.height);
   const s=use(sky);look(s);texture(13,veil.texture);gl.uniform1i(s.veil,13);gl.depthMask(false);gl.uniform1f(s.day,air.day);gl.uniform3fv(s.zenith,air.zenith);gl.uniform3fv(s.moonDir,air.moon);gl.uniform3fv(s.skyLight,air.sky);fullScreen();gl.depthMask(true);use(world);},
  drawMist(cards){if(!cards.length)return;const m=use(mist);common(m);gl.uniformMatrix4fv(m.viewproj,false,view.viewproj);gl.uniform3fv(m.side,unit([view.right[0],0,view.right[2]]));gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.bindBuffer(gl.ARRAY_BUFFER,screen);for(let i=1;i<8;i++)gl.disableVertexAttribArray(i);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
   for(const c of cards){gl.uniform3fv(m.center,[c.x,c.y,c.z]);gl.uniform2fv(m.size,[c.width,c.height]);gl.uniform1f(m.seed,c.seed);gl.uniform1f(m.strength,c.strength);gl.drawArrays(gl.TRIANGLES,0,6);}gl.depthMask(true);gl.disable(gl.BLEND);use(world);},
  /** Rain, snow, dust or leaves: a list of places from `specks`, repeated around the eye. */
  specks(count,seed=1){const data=new Float32Array(count*4);let s=seed>>>0;for(let i=0;i<data.length;i++){s=(Math.imul(s,1664525)+1013904223)>>>0;data[i]=s/4294967296;}return {buffer:bufferOf(data),count};},
  drawAir(list,{kind,strength,span,drift,shift,share=1,time=view.time,roof=null}){const count=Math.floor(list.count*share);if(!instancing||strength<.01||count<1)return 0;const l=use(air3);common(l);gl.uniformMatrix4fv(l.viewproj,false,view.viewproj);gl.uniform3fv(l.right,view.right);gl.uniform3fv(l.up,view.up);gl.uniform3fv(l.skyLight,air.sky);gl.uniform3fv(l.span,span);gl.uniform3fv(l.drift,drift);gl.uniform3fv(l.shift,shift);gl.uniform1f(l.kind,kind);gl.uniform1f(l.strength,strength);gl.uniform1f(l.time,time);gl.uniform3fv(l.roof,roof||[0,0,-999]);
   cards(()=>{gl.bindBuffer(gl.ARRAY_BUFFER,list.buffer);gl.enableVertexAttribArray(6);gl.vertexAttribPointer(6,4,gl.FLOAT,false,0,0);instancing.vertexAttribDivisorANGLE(6,1);instancing.drawArraysInstancedANGLE(gl.TRIANGLES,0,6,count);instancing.vertexAttribDivisorANGLE(6,0);});return count;},
  /** Flames, embers, smoke, breath, splashes (particles.js), eight numbers each. */
  drawPuffs(data){const count=data.length/8;if(!instancing||!count)return;const l=use(puff);common(l);gl.uniformMatrix4fv(l.viewproj,false,view.viewproj);gl.uniform3fv(l.right,view.right);gl.uniform3fv(l.up,view.up);gl.uniform3fv(l.skyLight,air.sky);
   cards(()=>{puffs||=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,puffs);gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);for(const i of [6,7]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,(i-6)*16);instancing.vertexAttribDivisorANGLE(i,1);}instancing.drawArraysInstancedANGLE(gl.TRIANGLES,0,6,count);for(const i of [6,7])instancing.vertexAttribDivisorANGLE(i,0);});},
  /** Plain colors, as they should look on the screen, turned into light for the picture. */
  asLight(color){if(!hdr)return color;const boost=1;return color.map((v,i)=>{if(i>2)return v;const y=Math.min(.985,Math.pow(Math.max(0,v),2.2)),a=2.51-2.43*y,b=.03-.59*y,c=-.14*y;return (-b+Math.sqrt(Math.max(0,b*b-4*a*c)))/(2*a)*boost;});},
  /** Hands and blade are drawn over the scene, in the camera's own space. */
  beginHands(projection){const l=use(world),d=air.dir,lens=[view.right,view.up,view.forward.map(v=>-v)];gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(l.viewproj,false,projection);gl.uniform3fv(l.eye,[0,0,0]);gl.uniform1f(l.fogBase,0);gl.uniform1f(l.blackThick,0);gl.uniform3fv(l.lightDir,lens.map(a=>dot(a,d)));gl.uniform1f(l.sunShadowOn,0);gl.uniform1f(l.lampShadowOn,0);gl.uniform3fv(l.lightColor,air.color.map(v=>v*.45));gl.uniform1f(l.lampOn,view.lamp?view.lamp.power*.10:0);gl.uniform3fv(l.lampPos,[.3,-.2,.35]);gl.uniform3fv(l.lampDir,[0,0,-1]);lights(l,(view.lights||[]).map(o=>({...o,room:[0,0,0]})),v=>lens.map(a=>dot(a,v.slice(0,3).map((c,i)=>c-view.eye[i]))));},
  finish(width,height){gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);const h=use(halve);gl.uniform1i(h.image,13);let from=image;
   for(const [i,to] of glows.entries()){gl.bindFramebuffer(gl.FRAMEBUFFER,to.frame);gl.viewport(0,0,to.width,to.height);texture(13,from.texture);gl.uniform2fv(h.step,[1/from.width,1/from.height]);gl.uniform1f(h.cut,i?0:hdr?.85+.5*air.day:.42+.22*air.day);fullScreen();from=to;}
   const r=use(raise);gl.uniform1i(r.image,13);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
   for(let i=glows.length-1;i>0;i--){const to=glows[i-1],small=glows[i];gl.bindFramebuffer(gl.FRAMEBUFFER,to.frame);gl.viewport(0,0,to.width,to.height);texture(13,small.texture);gl.uniform2fv(r.step,[.5/small.width,.5/small.height]);gl.uniform1f(r.share,.80);fullScreen();}gl.disable(gl.BLEND);
   const e=use(edges);gl.bindFramebuffer(gl.FRAMEBUFFER,clean.frame);gl.viewport(0,0,clean.width,clean.height);texture(13,image.texture);texture(14,glows[0].texture);gl.uniform1i(e.image,13);gl.uniform1i(e.glow,14);gl.uniform2fv(e.texel,[1/image.width,1/image.height]);gl.uniform1f(e.veil,hdr?.055:.13+.12*air.night);fullScreen();
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,width,height);const p=use(post);texture(13,clean.texture);const g=air.grade;gl.uniform3fv(p.shade,g.shade);gl.uniform3fv(p.light,g.light);gl.uniform1f(p.color,g.color);gl.uniform1f(p.contrast,g.contrast);gl.uniform1i(p.image,13);gl.uniform2fv(p.texel,[1/image.width,1/image.height]);gl.uniform1f(p.enlarged,image.height<height?1:0);gl.uniform1f(p.time,view.time);gl.uniform1f(p.vision,view.vision);gl.uniform1f(p.dread,view.dread);gl.uniform1f(p.night,air.night);fullScreen();gl.enable(gl.DEPTH_TEST);use(world);gl.activeTexture(gl.TEXTURE0);},
 };
}
