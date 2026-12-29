import {RAVE} from './dread-world.js';
// Every shader of the 3D world. Lighting is computed in linear light. With HDR the
// picture keeps it, brighter than white included, and the last pass turns it into
// what a camera would show; without, every shader does that itself for an 8-bit target.
const FILM=`vec3 film(vec3 c){c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.0,1.0),vec3(1.0/2.2));}
`;
const COMMON=FILM+`
#ifndef BEAM_STEPS
#define BEAM_STEPS 7
#endif
#ifndef LIGHTS
#define LIGHTS 4
#endif
uniform vec3 u_eye;uniform float u_time;uniform float u_dread;
uniform vec3 u_lightDir;uniform vec3 u_lightColor;uniform vec3 u_fogColor;uniform vec3 u_fogGlow;
uniform float u_fogDensity;uniform float u_fogBase;uniform float u_exposure;uniform float u_flash;
uniform float u_lampOn;uniform vec3 u_lampPos;uniform vec3 u_lampDir;uniform mat4 u_lampMatrix;uniform sampler2D u_lampShadow;uniform float u_lampShadowOn;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),f.x),mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0)),f.x),f.y);}
float unpackDepth(vec4 c){return dot(c,vec4(1.0,1.0/255.0,1.0/65025.0,1.0/16581375.0));}
vec3 toLinear(vec3 c){return pow(c,vec3(2.2));}
#ifdef HDR
vec3 toneMap(vec3 c){return min(max(c,0.0)*u_exposure,vec3(48.0));}
#else
vec3 toneMap(vec3 c){return film(c*u_exposure);}
#endif
// Fog hugs the ground and drifts in slow banks, thicker below the walker.
float fogAmount(vec3 p){
 vec3 ray=p-u_eye;float dist=length(ray),fall=mix(.064,.012,u_dread),dy=ray.y*fall;
 float slab=abs(dy)<.001?1.0:(1.0-exp(-dy))/dy;
 float banks=.55+.9*noise(p.xz*.021+vec2(u_time*.035,-u_time*.02))*noise(p.xz*.0071-vec2(u_time*.011,0.0))*1.7;
 float fog=1.0-exp(-u_fogDensity*banks*dist*exp(-clamp((u_eye.y-u_fogBase)*fall,-1.0,3.0))*min(slab,6.0));
 // Cloud caught on the mountainsides, torn open by the wind.
 if(dist>150.0&&p.y>26.0&&p.y<250.0){float band=smoothstep(26.0,75.0,p.y)*(1.0-smoothstep(135.0,250.0,p.y));vec2 q=p.xz*.0052+vec2(p.y*.0045+u_time*.004,-u_time*.002);float torn=noise(q)*.60+noise(q*3.1+p.y*.012)*.28+noise(q*8.3)*.12;
  fog=1.0-(1.0-fog)*(1.0-.90*band*smoothstep(.40,.70,torn)*smoothstep(150.0,430.0,dist)*clamp(u_fogDensity*300.0,.25,1.0));}
 return fog;
}
// The black bank that comes with a creature: a soft flat ball of dark, summed along
// the line of sight. The first steps around the eye stay clear.
uniform vec4 u_blackBank;uniform float u_blackThick;
float bell(float x){float s=1.0-exp(-1.273*x*x);return sign(x)*sqrt(s);}
float blackAmount(vec3 dir,float dist){
 if(u_blackThick<.001||dist<5.5)return 0.0;vec3 s=vec3(1.0,2.6,1.0)/u_blackBank.w,o=(u_eye-u_blackBank.xyz)*s,d=dir*s;float a=dot(d,d),middle=-dot(o,d)/a,k=sqrt(a);
 vec3 p=u_eye+dir*clamp(middle,5.5,dist);vec2 q=vec2(p.x+p.z*.4,p.y*1.5-p.z*.25);float torn=noise(q*.075+vec2(u_time*.16,-u_time*.21))*.52+noise(q*.21-vec2(u_time*.13,u_time*.34))*.30+noise(q*.55+vec2(u_time*.22,-u_time*.61))*.18;
 float away=dot(o,o)-middle*middle*a;return 1.0-exp(-u_blackThick*exp(-max(0.0,away+(torn-.5)*3.0))*.8862/k*max(0.0,bell(k*(dist-middle))-bell(k*(5.5-middle))));}
vec3 fogTint(vec3 rayDir){return u_fogColor+u_fogGlow*pow(max(dot(rayDir,u_lightDir),0.0),7.0)+vec3(.30,.36,.42)*u_flash*.5;}
// A hand torch: hot centre, soft rim, faint ring from the reflector.
float lampCone(vec3 fromLamp){float a=dot(normalize(fromLamp),u_lampDir);float core=smoothstep(.955,.998,a),rim=smoothstep(.86,.95,a);return rim*.42+core*.95+.10*smoothstep(.006,.0,abs(a-.957));}
float lampLit(vec3 p,float bias){if(u_lampShadowOn<.5)return 1.0;vec4 q=u_lampMatrix*vec4(p,1.0);if(q.w<=0.0)return 0.0;vec3 s=q.xyz/q.w*.5+.5;if(s.x<0.0||s.y<0.0||s.x>1.0||s.y>1.0)return 1.0;return step(length(p-u_lampPos)/70.0-bias,unpackDepth(texture2D(u_lampShadow,s.xy)));}
// Fires, lamps and candles: place and reach, color and how much of it the mist catches,
// and the shelter that keeps it in (x, z, 1), where it leaves only through the doorway.
uniform vec4 u_glowAt[LIGHTS];uniform vec4 u_glowTint[LIGHTS];uniform vec3 u_glowRoom[LIGHTS];
float glowRoom(vec3 room,vec3 at,vec3 p){if(room.z<.5)return 1.0;vec2 r=p.xz-room.xy,a=at.xz-room.xy;if(abs(r.x)>4.6||r.y<-3.7)return r.y>3.6?smoothstep(1.45,1.05,abs(mix(a.x,r.x,(3.8-a.y)/(r.y-a.y)))):0.0;return r.y<3.6?step(abs(r.x),3.7):smoothstep(1.45,1.05,abs(mix(a.x,r.x,(3.8-a.y)/(r.y-a.y))));}
// The halo of a light in mist, summed exactly along the line of sight.
vec3 glowMist(vec3 dir,float dist){if(u_glowAt[0].w<=0.0)return vec3(0.0);vec3 sum=vec3(0.0);for(int i=0;i<LIGHTS;i++){vec4 t=u_glowTint[i];if(t.a>0.0){vec3 o=u_glowAt[i].xyz-u_eye;float b=dot(o,dir),h=sqrt(max(dot(o,o)-b*b,0.0)+.03);sum+=t.rgb*t.a*(atan((dist-b)/h)+atan(b/h))/h;}}return sum*(.003+min(u_fogDensity,.03)*.42);}
vec3 glowOn(vec3 p){if(u_glowAt[0].w<=0.0)return vec3(0.0);vec3 sum=vec3(0.0);for(int i=0;i<LIGHTS;i++){vec4 at=u_glowAt[i];vec3 l=at.xyz-p;float q=dot(l,l),r=at.w*at.w;if(q<r){float f=1.0-q*q/(r*r);sum+=u_glowTint[i].rgb*f*f/(q+.12)*glowRoom(u_glowRoom[i],at.xyz,p);}}return sum;}
// Light caught by the mist inside the beam, cut by whatever stands in it.
vec3 lampMist(vec3 rayDir,float dist){
 if(u_lampOn<.01)return vec3(0.0);float reach=min(dist,38.0),sum=0.0,jitter=hash(gl_FragCoord.xy+fract(u_time)*61.0);
 for(int i=0;i<BEAM_STEPS;i++){float t=(float(i)+jitter)/float(BEAM_STEPS);t=t*t*reach;vec3 p=u_eye+rayDir*t,l=p-u_lampPos;float d=length(l);sum+=lampCone(l)/(1.0+.35*d+.05*d*d)*lampLit(p,.004)*(.4+t/reach);}
 return vec3(1.0,.96,.88)*sum*reach/float(BEAM_STEPS)*u_lampOn*(.002+min(u_fogDensity,.03)*.52);
}
`;
const PRECISION=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;
// Shared by the world and its shadow maps. Instances carry x,y,z,scale and
// cos,sin of the heading, a tint and a sway phase.
const VERTEX_CORE=`attribute vec3 a_position;attribute vec3 a_normal;attribute vec3 a_nextPosition;attribute vec3 a_nextNormal;attribute vec3 a_color;attribute vec2 a_uv;attribute vec4 a_place;attribute vec4 a_turn;
varying vec2 v_uv;varying vec3 v_color;varying vec3 v_normal;varying vec3 v_world;varying mediump vec3 v_local;varying mediump float v_pictured;
uniform vec3 u_edge;uniform float u_frameBlend;uniform mat4 u_viewproj;uniform mat4 u_model;uniform float u_sway;uniform float u_swayTime;uniform float u_fadeRadius;uniform vec3 u_fadeCenter;uniform vec3 u_neck;uniform float u_gaze;
vec4 placeVertex(){
 // How much of a fir is its picture: x and z of the eye, and how far real ones reach.
 v_pictured=u_edge.z>0.0?smoothstep(.78,1.0,distance(a_place.xz,u_edge.xy)/u_edge.z):0.0;
 v_uv=a_uv;vec3 pos=mix(a_position,a_nextPosition,u_frameBlend),norm=mix(a_normal,a_nextNormal,u_frameBlend);v_local=pos;
 // Somebody's head turned to look: the higher above the neck, the further round.
 if(u_gaze!=0.0){float a=u_gaze*smoothstep(u_neck.x,u_neck.y,pos.y),co=cos(a),si=sin(a);pos.z-=u_neck.z;pos.xz=vec2(pos.x*co+pos.z*si,pos.z*co-pos.x*si);pos.z+=u_neck.z;norm.xz=vec2(norm.x*co+norm.z*si,norm.z*co-norm.x*si);}
 vec4 w=u_model*vec4(pos,1.0);norm=mat3(u_model)*norm;
 vec2 c=a_turn.xy;w.xyz=vec3(w.x*c.x+w.z*c.y,w.y,-w.x*c.y+w.z*c.x)*a_place.w;norm=vec3(norm.x*c.x+norm.z*c.y,norm.y,-norm.x*c.y+norm.z*c.x);
 if(u_fadeRadius>0.0)w.xyz*=1.0-smoothstep(u_fadeRadius*.68,u_fadeRadius,distance(a_place.xz,u_fadeCenter.xz));
 if(u_sway>0.0){float bend=pos.y*pos.y,t=u_swayTime;w.x+=u_sway*a_place.w*(bend*(.012*sin(t*.9+a_turn.w)+.006*sin(t*2.3+a_turn.w*2.0))+.0022*sin(t*3.1+w.y*1.7+w.z*2.1));w.z+=u_sway*a_place.w*bend*.009*sin(t*.7+a_turn.w*1.7);}
 w.xyz+=a_place.xyz;v_world=w.xyz;v_normal=norm;v_color=a_color*a_turn.z;return w;
}
`;
export const WORLD_VS=VERTEX_CORE+`void main(){vec4 w=placeVertex();v_normal=normalize(v_normal);gl_Position=u_viewproj*w;}`;
// Distant firs: a card that faces the viewer and shows the nearest of the pictures.
// v_local carries the tree's heading, to turn the pictured normals into the world.
export const PICTURE_VS=VERTEX_CORE+`uniform vec3 u_eye;uniform vec3 u_views;uniform float u_row;void main(){vec4 w=placeVertex();vec2 to=normalize(u_eye.xz-a_place.xz),c=a_turn.xy,own=vec2(to.x*c.x-to.y*c.y,to.x*c.y+to.y*c.x);
 vec3 p=vec3(to.y*a_position.x,a_position.y,-to.x*a_position.x)*a_place.w;p.xz+=(w.xz-a_place.xz)*.0;v_world=a_place.xyz+p;v_normal=vec3(to.x,0.0,to.y);v_local=vec3(0.0);v_color=vec3(a_turn.z);
 float k=floor(mod(atan(own.x,own.y)/6.283185*u_views.x+.5,u_views.x));v_uv=(vec2(k,u_row)+a_uv)/u_views.yz;gl_Position=u_viewproj*vec4(v_world,1.0);}`;
export const SHADOW_VS=VERTEX_CORE+`uniform vec3 u_lampPos;uniform float u_radial;varying float v_depth;void main(){vec4 w=placeVertex();gl_Position=u_viewproj*w;v_depth=u_radial>.5?distance(w.xyz,u_lampPos)/70.0:gl_Position.z*.5+.5;}`;
export const SHADOW_FS=PRECISION+`varying float v_depth;varying vec2 v_uv;varying mediump vec3 v_local;uniform sampler2D u_foliage;uniform sampler2D u_assetTexture;uniform float u_material;uniform float u_hairCut;
void main(){if(u_hairCut>.5&&texture2D(u_assetTexture,v_uv).a<.4)discard;if(u_material>8.5&&u_material<9.5&&texture2D(u_foliage,v_uv).a<.35)discard;vec4 e=fract(clamp(v_depth,0.0,.99999)*vec4(1.0,255.0,65025.0,16581375.0));e-=e.yzww*vec4(1.0/255.0,1.0/255.0,1.0/255.0,0.0);gl_FragColor=e;}`;

// u_material: 0 vertex color or model texture, 1 terrain, 2 rock, 3 wall, 4 roof,
// 5 wood, 6 concrete, 7 bark, 9 alpha-cut foliage, 10 glowing, 11 pictured fir, 12 steel,
// 13 a trunk with its own picture of bark, 15 a scanned thing.
export const WORLD_FS=`#ifdef GL_OES_standard_derivatives
#extension GL_OES_standard_derivatives : enable
#endif
`+PRECISION+`varying vec3 v_color;varying vec3 v_normal;varying vec3 v_world;varying mediump vec3 v_local;varying vec2 v_uv;varying mediump float v_pictured;
`+COMMON+`
uniform sampler2D u_assetTexture;uniform float u_assetMode;uniform sampler2D u_assetNormal;uniform float u_assetNormalOn;
uniform float u_opacity;uniform float u_smoke;uniform float u_wetSkin;uniform float u_groundMist;uniform float u_vision;
uniform sampler2D u_surface;uniform sampler2D u_surfaceNormal;uniform float u_surfaceReady;uniform float u_normalReady;uniform sampler2D u_rock;uniform sampler2D u_rockNormal;uniform sampler2D u_grass;uniform sampler2D u_groundNormal;uniform sampler2D u_foliage;uniform sampler2D u_meadow;uniform sampler2D u_meadowNormal;
uniform sampler2D u_hiker;uniform sampler2D u_creature;uniform float u_actorMode;uniform float u_silhouette;uniform vec3 u_uvA;uniform vec3 u_uvB;uniform float u_material;uniform float u_textureReady;uniform float u_grassReady;uniform float u_snow;uniform float u_wet;
uniform vec3 u_skyLight;uniform vec3 u_groundLight;uniform vec3 u_tint;uniform float u_hairCut;uniform float u_outfit;
uniform sampler2D u_sunShadow;uniform mat4 u_sunMatrix;uniform float u_sunShadowOn;uniform float u_sunTexel;uniform mat4 u_farMatrix;uniform float u_farOn;uniform float u_metal;
#ifndef SUN_TAPS
#define SUN_TAPS 7
#endif
// The lighter levels leave out the relief that shifts with the eye and the second, broader look.
#ifdef PLAIN
#define LAMP_TAPS 2
#define RIPPLE 0.0
#define RAISE(x)
#define TWICE(map,a,b,k) texture2D(map,a).rgb
#else
#define LAMP_TAPS 4
#define RIPPLE (noise(v_world.xz*.33)-.5)*.14
#define RAISE(x) x
#define TWICE(map,a,b,k) mix(texture2D(map,a).rgb,texture2D(map,b).rgb,k)
#endif
// The water stands off the ground under the stage and where the crowd stood.
float atStage(vec2 p){vec2 q=(p-vec2(${RAVE.x}.0,${RAVE.z+8}.0))/vec2(38.0,25.0);return 1.0-smoothstep(.75,1.0,dot(q,q));}
vec3 blendWeights(vec3 n){vec3 w=pow(abs(n),vec3(5.0));return w/max(w.x+w.y+w.z,.001);}
vec3 triplanar(sampler2D map,vec3 p,vec3 w){return texture2D(map,p.zy).rgb*w.x+texture2D(map,p.xz).rgb*w.y+texture2D(map,p.xy).rgb*w.z;}
vec3 triplanarNormal(sampler2D map,vec3 p,vec3 w,vec3 n,float k){vec3 a=texture2D(map,p.zy).rgb*2.0-1.0,b=texture2D(map,p.xz).rgb*2.0-1.0,c=texture2D(map,p.xy).rgb*2.0-1.0;return normalize(n+k*(w.x*vec3(0.0,-a.y,a.x)+w.y*vec3(b.x,0.0,-b.y)+w.z*vec3(c.x,-c.y,0.0)));}
vec3 stoneColor(vec3 c){float g=dot(c,vec3(.30,.55,.15));return mix(vec3(g),c,.45)*vec3(.95,1.0,1.02);}
vec3 rockColor(vec3 c){return mix(vec3(dot(c,vec3(.30,.55,.15))),c,.75)*vec3(1.95,1.88,1.80);}
// Near shadows are fine and lie in the left half of the map, those of the wood and the
// houses beyond, coarser and four times as wide, in the right half.
float farLit(vec3 p,float turn){
#ifdef PLAIN
 return 1.0;
#else
 if(u_farOn<.5)return 1.0;vec3 s=(u_farMatrix*vec4(p,1.0)).xyz*.5+.5;vec2 edge=abs(s.xy-.5)*2.0;float outside=smoothstep(.80,.98,max(edge.x,edge.y));if(outside>=1.0||s.z>1.0)return 1.0;float lit=0.0;
 for(int i=0;i<3;i++){float a=turn+float(i)*2.0944;vec2 q=s.xy+vec2(cos(a),sin(a))*1.4*u_sunTexel;lit+=step(s.z-.0022,unpackDepth(texture2D(u_sunShadow,vec2(.5+q.x*.5,q.y))));}return mix(lit/3.0,1.0,outside);
#endif
}
float sunLit(vec3 p,vec3 n){
 if(u_sunShadowOn<.5)return 1.0;vec3 s=(u_sunMatrix*vec4(p+n*.09,1.0)).xyz*.5+.5;vec2 edge=abs(s.xy-.5)*2.0,tile=vec2(u_farOn>.5?.5:1.0,1.0);float outside=smoothstep(.82,.98,max(edge.x,edge.y)),turn=hash(gl_FragCoord.xy)*6.2832,lit=0.0;if(outside>=1.0||s.z>1.0)return farLit(p,turn);
 for(int i=0;i<SUN_TAPS;i++){float r=sqrt((float(i)+.5)/float(SUN_TAPS))*2.6*u_sunTexel,a=turn+float(i)*2.39996;lit+=step(s.z-.0011,unpackDepth(texture2D(u_sunShadow,(s.xy+vec2(cos(a),sin(a))*r)*tile)));}
 lit/=float(SUN_TAPS);return outside>0.0?mix(lit,farLit(p,turn),outside):lit;
}
// One model for every surface: microfacets (GGX) with the shadowing between them, and a
// mirror that grows toward grazing angles from f0: 4% for stone, cloth, skin, wood and
// water, the metal's own color for steel. rough and metal are measured, not looks.
vec3 gloss(vec3 n,vec3 v,vec3 l,float rough,vec3 f0){vec3 h=normalize(v+l);float a=max(rough*rough,.025),a2=a*a,nh=max(dot(n,h),0.0),nl=max(dot(n,l),0.0),nv=max(dot(n,v),.02),k=nh*nh*(a2-1.0)+1.0;
 return min((f0+(1.0-f0)*pow(1.0-max(dot(l,h),0.0),5.0))*(a2/(k*k)*.5/max(mix(2.0*nl*nv,nl+nv,a),.02)),vec3(12.0));}
// The same mirror for light from all around, after Karis.
vec3 mirror(vec3 f0,float rough,float nv){vec4 r=rough*vec4(-1.0,-.0275,-.572,.022)+vec4(1.0,.0425,1.04,-.04);float k=min(r.x*r.x,exp2(-9.28*nv))*r.x+r.y;vec2 q=vec2(-1.04,1.04)*k+r.zw;return f0*q.x+q.y;}
// Filip's lasting wounds, in the place of his body as he stands (his left is +x, his
// front +z). Three claw lines with blood running down; state 2 is a rag tied over.
uniform float u_wounds[6];uniform float u_grime;uniform float u_stump;
void wound(float state,vec3 r,vec3 at,vec3 reach,vec3 along,vec3 across,vec3 axis,float wide,inout vec4 mark){
 if(state<.5)return;vec3 d=r-at,q=abs(d)/reach;float inside=1.0-smoothstep(.75,1.0,max(q.x,max(q.y,q.z)));vec2 grain=vec2(r.x*31.0+r.z*17.0,r.y*31.0-r.z*13.0);
 float rag=noise(grain*1.3),t=dot(d,along)/(length(reach)*.72),s=dot(d,across)+(rag-.5)*.016,line=min(abs(s),abs(abs(s)-.034)),w=.0095*max(0.0,1.0-t*t);
 float run=noise(vec2((r.x+r.z*.8)*75.0,r.y*5.0)),fall=1.0-smoothstep(0.0,.30,at.y-r.y),near=max(abs(d.x)/reach.x,abs(d.z)/reach.z),drip=step(r.y,at.y)*fall*smoothstep(1.15,.8,near)*smoothstep(.50,.68,run+.18*fall);
 float cut=inside*(1.0-smoothstep(w*.55,w+.0005,line)),torn=inside*(1.0-smoothstep(w,w+.013,line)),soak=max(drip,inside*smoothstep(.30,.85,rag+.45-length(d)/length(reach)*.95));
 if(state>1.5){float b=dot(d,axis)+(rag-.5)*.010,tie=step(abs(b),wide)*step(near*step(.5,axis.y)+max(q.x,q.y)*step(.5,axis.z),1.25);mark.w=max(mark.w,tie*(.72+.28*smoothstep(-.6,.3,sin((b+(r.x-at.x)*.22)*210.0))));mark.z=max(mark.z,mix(soak*.55,smoothstep(.55,.85,rag*.7+.55-length(d)/length(reach)*.75),tie));return;}
 mark=max(mark,vec4(cut,torn,soak,0.0));}
// How much a value changes from one point of the picture to the next.
#ifdef GL_OES_standard_derivatives
float softness(float v){return min(.25,fwidth(v));}
#else
float softness(float v){return 0.0;}
#endif
void main(){
 // Walking closer, the real tree comes in behind its picture first and only then the picture goes, so it never turns thin.
 float sift=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));if(u_material>10.5&&u_material<11.5?v_pictured*2.0<=sift:v_pictured*2.0-1.0>sift)discard;
 vec3 n=normalize(v_normal),ray=v_world-u_eye;float dist=length(ray);vec3 rayDir=ray/max(dist,.001),toEye=-rayDir;
 if(u_hairCut>.5&&texture2D(u_assetTexture,v_uv).a*(1.0+dist*.02)<.4)discard;
 if(u_material<8.5||u_material>9.5)if(u_assetMode>.5&&dot(n,toEye)<-.25)n=-n;
 vec3 color=toLinear(v_color)*u_tint;float rough=.85,shine=.25,occlusion=1.0,through=0.0,metal=u_metal;
 float broad=0.0,fine=0.0;if(u_material<8.5){broad=noise(v_world.xz*.043);fine=noise(v_world.xz*.29);}
 if(u_assetMode>.5)color=toLinear(texture2D(u_assetTexture,v_uv).rgb)*u_tint;
 // 1 is Filip: worn cloth that takes the rain. 2 mutes the clothes of everyone
 // else to weathered wool, told from skin and hair by color. 3 is fur.
 if(u_outfit>.5){vec3 worn=texture2D(u_assetTexture,v_uv).rgb;float l=dot(color,vec3(.3,.55,.15)),skin=smoothstep(.08,.15,worn.r-worn.b);
  if(u_outfit<1.5){float hair=skin*(1.0-smoothstep(.05,.13,l))*step(1.5,v_local.y);color*=mix(5.0-1.8*u_wet,.85,skin);color=mix(color,vec3(l)*vec3(.80,.62,.48),hair*.8);rough=mix(.62-.2*u_wet,.55,skin);shine=.3+.8*u_wet;
   if(u_material<.5&&u_grime+u_stump>0.0){vec3 r=v_color;vec4 mark=vec4(0.0);
    // Mud and old blood first, thickest on the legs, hands and one cheek.
    float mud=noise(vec2(r.x*9.0+r.z*7.0,r.y*8.0-r.z*5.0))*.55+noise(vec2(r.x*37.0-r.z*23.0,r.y*33.0+r.z*11.0))*.45;mud=smoothstep(.72-.24*u_grime,.90-.20*u_grime,mud+.26*(1.0-smoothstep(.1,.95,r.y)));
    color=mix(color,vec3(.062,.043,.027)*(.5+.9*noise(r.xy*61.0+r.z*47.0)),mud*(.40+.40*u_grime)*mix(1.0,.55,skin));rough=mix(rough,.95,mud*.7);
    wound(u_wounds[2],r,vec3(-.285,1.06,.16),vec3(.09,.12,.11),vec3(0.0,.35,.94),vec3(.55,.80,-.24),vec3(0.0,-.45,.89),.055,mark);
    wound(u_wounds[1],r,vec3(.115,.74,.05),vec3(.11,.13,.16),vec3(.35,.90,.25),vec3(.62,-.35,.70),vec3(0.0,1.0,0.0),.065,mark);
    wound(u_wounds[0],r,vec3(-.255,1.47,.02),vec3(.09,.12,.15),vec3(-.2,.92,.32),vec3(.60,.30,.74),vec3(0.0,1.0,0.0),.052,mark);
    wound(u_wounds[3],r,vec3(.030,1.965,.09),vec3(.09,.09,.12),vec3(.45,.89,0.0),vec3(.89,-.45,0.0),vec3(0.0,.95,-.30),.026,mark);
    wound(u_wounds[4],r,vec3(.080,1.24,.12),vec3(.17,.15,.16),vec3(.80,-.60,0.0),vec3(.60,.80,0.0),vec3(0.0,1.0,0.0),.075,mark);
    wound(u_wounds[5],r,vec3(-.120,.36,.02),vec3(.10,.13,.13),vec3(-.3,.90,.3),vec3(.60,.36,.70),vec3(0.0,1.0,0.0),.060,mark);
    // Blood dries on the hand that pressed the wounds shut.
    if(r.x<-.15&&r.z>.235&&r.y<1.15)mark.z=max(mark.z,min(1.0,.55+u_grime)*step(.01,u_grime)*smoothstep(.56-.24*u_grime,.64-.18*u_grime,noise(r.xz*41.0+r.y*37.0)*.6+noise(vec2(r.x-r.y,r.z)*113.0)*.4));
    if(u_stump>.5&&r.x>.165){float low=smoothstep(1.50,1.48,r.y+(mud-.5)*.012);mark.w=max(mark.w,low*(.82+.18*smoothstep(-.6,.3,sin((r.y+r.x*.35+(mud-.5)*.02)*150.0))));mark.z=max(mark.z*(1.0-low),low*smoothstep(1.43,1.34,r.y+(noise(r.xz*52.0+r.y*20.0)-.5)*.13));}
    // Bare skin through the torn cloth, the cut itself, then blood and the rag over them.
    color=mix(color,vec3(.24,.125,.085),mark.y*(1.0-skin)*.85);color=mix(color,vec3(.062,.0045,.0035),max(mark.z*.80*(1.0-mark.w),mark.y*.45));color=mix(color,vec3(.115,.005,.004),mark.x);
    if(mark.w>0.0)color=mix(color,mix(vec3(.27,.24,.19)*(1.0-.45*mud*u_grime),vec3(.085,.007,.005),mark.z*.92)*mark.w,step(.01,mark.w));
    rough=mix(rough,.30,max(mark.x,mark.z*.5*(1.0-mark.w)));shine=mix(shine,.9,max(mark.x,mark.z*.5*(1.0-mark.w)));}}
  // His hand seen through his own eyes: the blood of every bad blow dries on it.
  else if(u_outfit<2.5){float dried=smoothstep(.78-.42*u_grime,.86-.36*u_grime,noise(v_local.xy*61.0+v_local.z*47.0)*.6+noise(v_local.zy*173.0+v_local.x*90.0)*.4)*step(.01,u_grime);color=mix(color*.62,vec3(.05,.006,.004),dried*.85);rough=.5-.12*u_wet;shine=.35+.5*u_wet;}
  else color=mix(vec3(l),color,.55)*.42;}
 if(u_actorMode>.5){vec2 uv=u_uvA.xy+vec2(clamp(v_local.x+.5,0.0,1.0),1.0-clamp(v_local.y,0.0,1.0))*u_uvB.xy;vec4 texel=u_actorMode<1.5?texture2D(u_hiker,uv):texture2D(u_creature,uv);color=mix(color,toLinear(texel.rgb),texel.a*.72);}
#ifdef GL_OES_standard_derivatives
 if(u_assetNormalOn>.5&&dist<90.0){vec3 dp1=dFdx(v_world),dp2=dFdy(v_world);vec2 du1=dFdx(v_uv),du2=dFdy(v_uv);vec3 p2=cross(dp2,n),p1=cross(n,dp1),t=p2*du1.x+p1*du2.x,b=p2*du1.y+p1*du2.y;float m=inversesqrt(max(max(dot(t,t),dot(b,b)),1e-12));vec3 q=texture2D(u_assetNormal,v_uv).rgb*2.0-1.0;n=normalize(t*m*q.x-b*m*q.y+n*q.z);}
#endif
 if(u_material>.5&&u_material<1.5){
  // Terrain: v_color holds the trail, the undergrowth and the forest floor. Each of the
  // three photographed soils has its relief beside it: normal in xy, height in z.
  vec3 w=blendWeights(n);vec2 p=v_world.xz;float far=smoothstep(12.0,90.0,dist),close=1.0-smoothstep(9.0,22.0,dist);
  float cliff=smoothstep(.90,.76,n.y+(fine-.5)*.10),trail=smoothstep(.45,.95,v_color.r+(fine-.5)*.55),wood=smoothstep(.36,.62,v_color.b+(noise(p*.11+3.0)-.5)*.5+(fine-.5)*.22)*(1.0-trail);
  // Stones stand out of the ground: the eye sees over the near edge of each hollow.
  vec2 slide=rayDir.xz/max(-rayDir.y,.28)*.050*close;
  vec2 turned=vec2(p.x*.83-p.y*.56,p.x*.56+p.y*.83);
  vec3 soil=vec3(0.0),relief=vec3(0.0,0.0,.5);float level=-1.0,lean=0.0;vec3 rock=vec3(0.0);
  if(cliff<1.0){
   vec3 sum=vec3(0.0),up=vec3(0.0);float total=0.0;
   if(trail>.001){vec2 at=p*.36;vec3 h=texture2D(u_groundNormal,at).xyz;RAISE(at+=slide*.36*(h.z-.6)*2.0;h=texture2D(u_groundNormal,at).xyz;)vec3 c=toLinear(TWICE(u_grass,at,turned*.071,.25+.35*far));float k=trail*(.35+h.z);k*=k*k;c=mix(vec3(dot(c,vec3(.33))),c,.45)*vec3(.66,.70,.72);sum+=c*k;up+=h*k;total+=k;}
   if(wood>.001){vec2 at=turned*.33;vec3 h=texture2D(u_surfaceNormal,at).xyz;RAISE(at+=mat2(.83,.56,-.56,.83)*slide*.33*(h.z-.6)*1.6;h=texture2D(u_surfaceNormal,at).xyz;)vec3 c=toLinear(TWICE(u_surface,at,p*.063,.25+.35*far));float k=wood*(.35+h.z);k*=k*k;c=mix(vec3(dot(c,vec3(.33))),c,.62)*vec3(.50,.50,.44);sum+=c*k;up+=h*k;total+=k;}
   float open=(1.0-trail)*(1.0-wood);if(open>.001||total<=0.0){vec2 at=p*.30;vec3 h=texture2D(u_meadowNormal,at).xyz;vec3 c=toLinear(TWICE(u_meadow,at,turned*.049,.30+.35*far));float k=max(open,.001)*(.35+h.z);k*=k*k;c=mix(vec3(dot(c,vec3(.33))),c,.50)*mix(vec3(.50,.43,.33),vec3(.36,.37,.25),clamp(v_color.g*1.3*(.4+broad),0.0,1.0));sum+=c*k;up+=h*k;total+=k;}
   soil=sum/total;relief=up/total;}
  // Trodden to mud where the crowd was; boards on the stage, laid over the ground as it lies.
  {float mire=atStage(p)*trail;if(mire>0.0){float churned=noise(p*5.3)*.5+noise(p*17.0)*.3+noise(p*43.0)*.2;soil=mix(soil,mix(vec3(.034,.026,.018),vec3(.090,.070,.050),churned)*(.6+.8*relief.z),mire*.88);relief=mix(relief,vec3(.5+(noise(p*6.1)-.5)*.35,.5+(noise(p*6.1+9.0)-.5)*.35,.35+.5*churned),mire*.62);
   vec2 q=p-vec2(${RAVE.x}.0,${RAVE.z}.0);if(abs(q.x)<29.0&&abs(q.y)<11.0){float row=q.y/.19,id=floor(row),gap=abs(fract(row)-.5)*2.0,joint=abs(fract(q.x/3.7+hash(vec2(id,3.0)))-.5)*2.0,grain=noise(vec2(q.x*2.3+id*7.0,q.y*61.0))*.6+noise(vec2(q.x*9.0,q.y*190.0+id))*.4,dirt=noise(p*.8)*.6+noise(p*4.1)*.4,cut=max(smoothstep(.93,.985,gap),smoothstep(.994,.998,joint))*(1.0-.85*smoothstep(7.0,30.0,dist));
    soil=mix(vec3(.105,.086,.066)*(.55+.9*grain)*(.75+.5*hash(vec2(id,11.0))),vec3(.045,.036,.026),smoothstep(.42,.72,dirt)*.75)*(1.0-.85*cut);relief=vec3(.5,.5+(grain-.5)*.12,.85-.5*cut);}}}
  if(cliff>0.0){rock=rockColor(toLinear(mix(triplanar(u_rock,v_world*.11,w),triplanar(u_rock,v_world*.019,w),.3+.45*far)));
  float carved=dot(triplanar(u_rock,v_world*.0061,w),vec3(.33))+dot(triplanar(u_rock,v_world*vec3(.021,.010,.021),w),vec3(.33));rock*=clamp(pow(carved*1.9,2.2),.22,2.2);}
  color=mix(soil*(.62+.55*broad)*mix(1.0,.55+.75*relief.z,1.0-.7*far),rock*(.42+.35*broad),cliff);
  vec2 bump=relief.xy*2.0-1.0;vec3 bumpy=normalize(n+vec3(bump.x,0.0,-bump.y)*1.35*(1.0-.75*far));
  if(cliff<=0.0)n=bumpy;else n=normalize(mix(bumpy,normalize(triplanarNormal(u_rockNormal,v_world*.11,w,n,.8)+triplanarNormal(u_rockNormal,v_world*.017,w,n,1.5)+triplanarNormal(u_rockNormal,v_world*.0043,w,n,1.3)*.8),cliff));
  occlusion=mix(mix(.45+.6*relief.z,1.0,far*.6),1.0,cliff);
  float wetness=clamp(u_wet+trail*.40+wood*.15,0.0,1.0);color*=1.0-.42*wetness;rough=mix(.90,.40,wetness*(.55+.45*fine));shine=(.20+.75*wetness)*(1.0-.6*far);
  // Rain water fills the trail from its lowest hollows up, and the stones stand clear of it.
  float flood=trail<=0.0?0.0:(1.0-cliff)*trail*smoothstep(.44,.74,noise(p*.16+7.0)*.65+noise(p*.55)*.35+u_wet*.10-.04)*(1.0-.9*atStage(p)),depth=flood*1.05-relief.z-.02,rim=softness(depth),pool=smoothstep(-rim,.10+rim,depth);
  if(pool>0.0){n=normalize(mix(n,normalize(v_normal)+vec3(noise(p*3.0+u_time*.6)-.5,0.0,noise(p*3.0-u_time*.5)-.5)*(.02+.10*u_wet),min(1.0,pool*4.0)));color*=1.0-.72*pool;rough=mix(rough,.10,pool);shine=mix(shine,1.8,pool)*(1.0-3.2*pool*(1.0-pool));occlusion=mix(occlusion,1.0,pool);}
  float white=max(smoothstep(135.0,240.0,v_world.y+(broad-.5)*90.0)*smoothstep(.62,.80,n.y)*smoothstep(.35,.6,fine*.5+broad*.5+.12),u_snow*smoothstep(.45,.85,n.y)*(.35+.65*fine)*1.1*(1.0-.55*trail));color=mix(color,vec3(.36,.40,.45),clamp(white,0.0,.90));rough=mix(rough,.8,white);
 }else if(u_material>1.5&&u_material<2.5){
  vec3 w=blendWeights(normalize(v_normal));vec3 rock=rockColor(toLinear(triplanar(u_rock,v_world*.24,w)));
  color=u_assetMode>.5?mix(stoneColor(color)*.55,rock,.55):mix(color,rock*v_color.g*1.35,u_textureReady*.95);
  if(u_assetNormalOn<.5)n=triplanarNormal(u_rockNormal,v_world*.24,w,n,.8);
  float lichen=smoothstep(.62,.78,noise(v_world.xz*2.3+v_world.y*1.9)*.6+noise(v_world.zy*7.0)*.4);color=mix(color,vec3(.19,.215,.19),lichen*.45);
  float moss=smoothstep(.35,.85,n.y)*smoothstep(.42,.70,noise(v_world.xz*.9+v_world.y)*.7+fine*.3);color=mix(color,vec3(.030,.043,.016)*(.6+.9*noise(v_world.xz*9.0)),moss*.85);
  float wetness=clamp(.35+u_wet,0.0,1.0)*(1.0-moss*.7);color*=1.55-.35*wetness;rough=mix(.88,.60,wetness);shine=.18+.26*wetness;
  color=mix(color,vec3(.50,.55,.60),u_snow*smoothstep(.45,.85,n.y)*.8);
 }else if(u_material>2.5&&u_material<7.5){
  // Walls, roofs and timber are laid on each side as a mason would, never blended: the courses stay straight.
  // Corners of a building carry sky, brightness and how the picture lies (buildings.js) in place of a color.
  float scale=u_material<3.1?.27:u_material<3.5?.13:u_material<4.5?.30:u_material<5.5?.62:u_material<6.5?.25:.42;vec3 p=v_world*scale;
  if(u_material>6.5){vec3 w=blendWeights(n);color=stoneColor(toLinear(triplanar(u_surface,p,w)))*.55;n=triplanarNormal(u_surfaceNormal,p,w,n,1.0);}
  else{vec3 a=abs(n),side=a.x>a.z?vec3(0.0,0.0,n.x>0.0?-1.0:1.0):vec3(n.z>0.0?1.0:-1.0,0.0,0.0),rise;vec2 at;bool laid=v_color.r>1.5;
   if(a.y>.95){side=vec3(1.0,0.0,0.0);rise=vec3(0.0,0.0,-1.0);at=vec2(p.x,-p.z);}
   else{rise=normalize(vec3(0.0,1.0,0.0)-n*n.y);at=vec2(dot(p,side),p.y/max(rise.y,.3));}
   float tone=1.0;
   if(laid){occlusion=clamp(v_color.r-2.0,0.0,1.0);tone=v_color.g;float lie=v_color.b;if(lie>1.5){lie-=2.0;if(u_material>4.5){at=vec2(at.y,at.x);vec3 t=side;side=rise;rise=t;}}at+=vec2(lie*7.31,lie*3.17);}
   vec3 h=texture2D(u_surfaceNormal,at).xyz;
#ifndef PLAIN
   if(u_material<4.5&&dist<30.0){vec2 slide=vec2(dot(toEye,side),dot(toEye,rise))/max(dot(toEye,n),.35);at+=slide*(h.z-.7)*.075*scale*(1.0-dist/30.0);h=texture2D(u_surfaceNormal,at).xyz;}
#endif
   vec3 s=toLinear(texture2D(u_surface,at).rgb);
   if(u_material<3.1)s=stoneColor(s)*.36;else if(u_material<3.5)s=stoneColor(s)*1.75;else if(u_material<4.5)s=stoneColor(s)*.72;else if(u_material<5.5)s=mix(vec3(dot(s,vec3(.33))),s,.62)*.82;else s=stoneColor(s);
   color=s*tone;
   vec2 tilt=h.xy*2.0-1.0;tilt*=1.25;n=normalize(n*sqrt(max(.1,1.0-dot(tilt,tilt)))+side*tilt.x+rise*tilt.y);
   if(u_material<5.5)occlusion*=.42+.58*smoothstep(.10,.62,h.z);
   if(u_material<4.5){float damp=smoothstep(.42,.72,noise(v_world.xz*.21+v_world.y*.13)*.65+fine*.35);damp*=u_material<3.5?.45+.45*(1.0-h.z):.65;color=mix(color,vec3(.036,.046,.020)*(.5+.9*noise(at*31.0)),damp*(laid?1.0:.6));}}
  // Damp climbing from the ground, dark streaks running down.
  float streak=noise(vec2((v_world.x+v_world.z)*1.6,v_world.y*.11));if(u_material<6.5)color*=.62+.5*smoothstep(.15,.75,streak)*(.75+.35*noise(v_world.xy*.4+v_world.z*.4));
  float wetness=clamp(.2+u_wet,0.0,1.0);color*=1.0-.35*wetness;rough=mix(.85,.45,wetness);shine=.3+.8*wetness;
  if(u_material>6.5){float green=smoothstep(.55,.8,noise(v_world.xy*1.3+v_world.z)+.25*n.x);color=mix(color,vec3(.028,.036,.016),green*.6);}
  color=mix(color,vec3(.50,.55,.60),u_snow*smoothstep(.5,.85,n.y)*.85);
 }else if(u_material>8.5&&u_material<9.5){
  // Photographed twigs and grass. The cut-off eases with distance, so nothing thins out.
  vec4 leaf=texture2D(u_foliage,v_uv,-.8);if(leaf.a*(1.0+min(dist,60.0)*.006)<.50)discard;
  color=toLinear(leaf.rgb)*v_color*u_tint;vec3 q=texture2D(u_surfaceNormal,v_uv).rgb;occlusion=v_color.g*mix(.35,1.0,q.b);through=.55;rough=.62-.12*u_wet;shine=.07+.13*u_wet;
#if defined(GL_OES_standard_derivatives)&&!defined(PLAIN)
  if(dist<45.0){vec3 dp1=dFdx(v_world),dp2=dFdy(v_world);vec2 du1=dFdx(v_uv),du2=dFdy(v_uv);float w=sign(du1.x*du2.y-du2.x*du1.y);vec3 t=(dp1*du2.y-dp2*du1.y)*w,b=(dp2*du1.x-dp1*du2.x)*w;q.xy=q.xy*2.0-1.0;n=normalize(n+(t*inversesqrt(max(dot(t,t),1e-14))*q.x-b*inversesqrt(max(dot(b,b),1e-14))*q.y)*.75*(1.0-dist/60.0));}
#endif
  color*=1.0-.30*u_wet;color=mix(color,vec3(.42,.47,.52),u_snow*smoothstep(.3,.9,n.y)*.42);
 }
 if(u_material>10.5&&u_material<11.5){vec4 leaf=texture2D(u_assetTexture,v_uv,-.7);if(leaf.a*(1.0+min(dist,500.0)*.0016)<.50)discard;vec3 lie=texture2D(u_assetNormal,v_uv).rgb;vec3 q=vec3(lie.xy*2.0-1.0,0.0);q.z=sqrt(max(.05,1.0-dot(q.xy,q.xy)));vec3 to=normalize(v_normal);
  n=normalize(vec3(to.z*q.x,q.y+.12,-to.x*q.x)+to*q.z);color=toLinear(leaf.rgb)*v_color*u_tint;occlusion=mix(.25,1.0,lie.b);through=.45;rough=.75;shine=.05+.08*u_wet;color*=1.0-.30*u_wet;color=mix(color,vec3(.42,.47,.52),u_snow*smoothstep(.2,.8,n.y)*.5);}
 // Bark: damp and dark, green on one side and near the ground.
#ifdef GL_OES_standard_derivatives
 // 14: hand-made things of plain color. Brown is wood and gets its grain, cloth and paper get stains.
 if(u_material>13.5&&u_material<14.5){vec3 ln=cross(dFdx(v_local),dFdy(v_local)),a=abs(ln),q=v_local*.9;vec2 at=a.y>max(a.x,a.z)?q.zx:a.x>a.z?q.zy:q.xy;at+=vec2(floor(v_color.r*97.0)*.37,floor(v_color.g*61.0)*.23);
  float woody=smoothstep(.16,.40,(v_color.r-v_color.b)/max(v_color.r,.02)),grain=dot(toLinear(texture2D(u_surface,at).rgb),vec3(.33))/.085,stain=.62+.55*noise(v_local.xy*5.0+v_local.z*7.0)*(.6+.8*noise(v_local.zx*23.0));
  color=v_color*u_tint*mix(stain,grain*(.55+.45*stain),woody);color=mix(vec3(dot(color,vec3(.33))),color,.8);vec2 h=texture2D(u_surfaceNormal,at).xy*2.0-1.0;vec3 up=abs(n.y)>.9?vec3(1.0,0.0,0.0):vec3(0.0,1.0,0.0),t=normalize(cross(up,n));n=normalize(n+(t*h.x+cross(n,t)*h.y)*.9*woody);rough=.75;shine=.25+.4*u_wet;}
#endif
// 16: the inside of the plane. Old primer over aluminium: seams, rows of rivets, scuffs down to the metal, grime from below. 17: its canvas and webbing.
if(u_material>15.5&&u_material<16.5){vec3 p=v_local;float away_=length(u_eye-v_world),near_=1.0-smoothstep(2.5,6.0,away_),a=atan(p.y-1.05,p.x)*1.3,flat_=step(.75,abs(n.y))*step(p.y,.05);vec2 at=flat_>.5?p.xz:abs(n.z)>.8?p.xy:vec2(a,p.z);
 float patch_=noise(at*vec2(2.1,1.7)+3.0)*.6+noise(at*7.0)*.4,fine_=noise(at*vec2(34.0,46.0))*.6+noise(at*150.0)*.4,run_=noise(vec2(p.z*13.0,p.y*1.1+p.x))*.7+noise(vec2(p.z*41.0,p.y*2.3))*.3;
 vec2 row=vec2(fract(at.x/.2553+.5)-.5,fract(at.y*2.0+.5)-.5)*vec2(.2553,.5);float seam=max(1.0-smoothstep(.0015,.004,abs(abs(row.y)-.034)),0.0)*(1.0-flat_);
 vec2 dotA=vec2(fract(at.x/.045)-.5,0.0)*.045;dotA.y=abs(row.y)-.024;vec2 dotB=vec2(row.x,(fract(at.y/.045)-.5)*.045);dotB.x=abs(row.x)-.016;vec2 dot_=dot(dotA,dotA)<dot(dotB,dotB)?dotA:dotB;float r_=length(dot_),rivet=(1.0-smoothstep(.0045,.0065,r_))*(1.0-flat_)*near_;
 float lane_=flat_*(1.0-smoothstep(.0,.55,abs(p.x))),scratch_=smoothstep(.70,.80,noise(at*vec2(9.0,120.0)+at.yx*vec2(30.0,4.0)))*smoothstep(.45,.7,patch_),worn_=clamp(smoothstep(.68,.80,patch_*.45+fine_*.55+.20*lane_)*.8+scratch_*.5,0.0,1.0)*(.35+.65*max(lane_,1.0-smoothstep(.2,1.3,p.y))),dirt=smoothstep(.35,.85,run_*.6+(1.0-smoothstep(-.1,1.5,p.y))*.5);
 color*=.80+.34*patch_;color=mix(color,vec3(dot(v_color,vec3(.37)))*1.15,worn_*.55);color*=1.0-.55*dirt;color*=1.0-.6*seam;color=mix(color,color*1.25,rivet);
 if(flat_>.5){vec2 g_=abs(fract(vec2(p.x+p.z,p.x-p.z)*11.0)-.5);float tread=smoothstep(.40,.46,max(g_.x,g_.y))*near_;color*=1.0+.35*tread*(1.0-dirt);n=normalize(n+vec3(fine_-.5,0.0,patch_-.5)*.10);}
 vec3 around_=normalize(cross(vec3(0.0,0.0,1.0),n)+vec3(1e-4));n=normalize(n+(around_*dot_.x+vec3(0.0,0.0,1.0)*dot_.y)*rivet*90.0+(around_*(noise(at*3.3)-.5)+vec3(0.0,0.0,1.0)*(noise(at*2.9+7.0)-.5))*.16);
 rough=mix(.62,.34,worn_)+.2*dirt;shine=.55*(1.0-.6*dirt);metal=worn_*.85*(1.0-dirt);occlusion=.62+.38*(1.0-seam);}
if(u_material>16.5&&u_material<17.5){vec3 p=v_local;float weave=(sin(p.x*900.0)*sin(p.z*900.0+p.y*900.0))*(1.0-smoothstep(.8,2.2,length(u_eye-v_world))),stain_=noise(p.xz*5.0+p.y*3.0)*.6+noise(p.zy*17.0+p.x*9.0)*.4;color*=(.62+.62*stain_)*(1.0+.16*weave);color=mix(color,vec3(dot(color,vec3(.33)))*.6,smoothstep(.62,.80,stain_)*.6);rough=.92;shine=.12;}
if(u_material>14.5&&u_material<15.5){color=mix(vec3(dot(color,vec3(.33))),color,.72);float grime=smoothstep(.30,.75,noise(v_world.xy*3.1+v_world.z*2.3)*.6+noise(v_world.zx*11.0)*.4);color*=v_color*(.44+.30*grime);rough=.55;shine=.35+.4*u_wet;occlusion=.55+.45*smoothstep(-.02,.35,v_local.y);}
 else if(u_material>12.5&&u_material<13.5){color*=v_color*.72;occlusion=v_color.g;float green=smoothstep(.50,.80,noise(v_world.xz*1.7+v_world.y*.9)*.5+noise(v_world.zy*5.0)*.25+.22*n.x+.45*exp(-max(v_local.y,0.0)*22.0));color=mix(color,vec3(.034,.046,.016)*(.6+.8*noise(v_world.xy*13.0+v_world.z*9.0)),green*.70);
  float wetness=clamp(.25+u_wet,0.0,1.0);color*=1.0-.40*wetness;rough=mix(.85,.45,wetness);shine=.3+.6*wetness;}
 // The creature's skin is black and running wet. What is blue in its picture is dry cloth, what is bright is metal (tools/people/remains.py).
 if(u_wetSkin>.5){float slick=smoothstep(.35,.75,noise(vec2(v_uv.x*46.0,v_uv.y*17.0))*.6+noise(v_uv*130.0)*.4);float rag=smoothstep(.35,.60,(color.b-color.r)/(color.b+.0005)),wire=smoothstep(.30,.50,color.b);
  color=mix(color*.75+vec3(.0008),vec3(dot(color,vec3(.33)))*vec3(1.35,1.42,1.62),rag);rough=mix(mix(.50,.24,slick),.93,rag);shine=mix(.28+.75*slick,.10,rag);metal=wire;rough=mix(rough,.28,wire);}
 // Steel, worn bright where hands and stones have been. The leather of the grip is not steel.
 if(u_material>11.5&&u_material<12.5){metal=smoothstep(.45,.55,v_color.r);float worn=noise(vec2(v_local.x*90.0,v_local.y*14.0))*.6+noise(vec2(v_local.x*31.0+v_local.y*70.0,v_local.y*5.0))*.4;color=mix(color,v_color*(.55+.55*worn),metal);rough=mix(.72,.46-.26*worn,metal);shine=.5;}
 // 18: blood, by how thick it lies: a brown film at the edge, nearly black and still wet where it stood. 19: those who lie in it.
 float stain=1.0;
 if(u_material>17.5&&u_material<18.5){float thick=texture2D(u_assetTexture,v_uv).r*mix(.55,1.0,v_color.r),crust=noise(v_world.xz*31.0+v_world.y*23.0)*.6+noise(v_world.zx*97.0)*.4;stain=smoothstep(.07,.24,thick)*mix(.55,1.0,v_color.r)*mix(.72,1.0,crust);if(stain<.02)discard;
  color=mix(vec3(.050,.0062,.0042),vec3(.017,.0012,.0011),smoothstep(.25,.80,thick))*(.7+.6*crust);float standing=smoothstep(.55,.9,thick);rough=mix(.66,.24,max(standing,.6*u_wet));shine=mix(.22,.62,standing);occlusion=mix(.8,.45,standing);n=normalize(n+vec3(noise(v_world.xz*47.0)-.5,0.0,noise(v_world.zx*43.0)-.5)*mix(.35,.10,standing));}
 else if(u_material>18.5){float bloody=smoothstep(2.2,4.5,color.r/max(color.g+color.b,.001)*2.0)*smoothstep(.001,.004,color.r),weave=noise(v_uv*1900.0);vec2 q=vec2(v_world.x+v_world.y,v_world.z-v_world.y);color*=v_color.r*mix(.72+.5*weave,.9,bloody*.6);n=normalize(n+vec3(noise(q*11.0)-.5,0.0,noise(q*11.0+5.0)-.5)*.55+vec3(noise(q*31.0)-.5,0.0,noise(q*31.0+5.0)-.5)*.30);rough=mix(.82-.25*u_wet,.55,bloody);shine=mix(.22+.4*u_wet,.38,bloody);occlusion=.70;}
 if(u_metal>0.0){float dull=smoothstep(.35,.75,noise(v_world.xy*9.0+v_world.z*7.0)*.6+noise(v_world.zx*31.0)*.4);metal*=1.0-.75*dull;rough=mix(rough,.34+.3*dull,u_metal);}
 // Lights: sun or moon with its shadow, the sky, bounce, lightning, fires, the torch.
#if defined(GL_OES_standard_derivatives)&&!defined(PLAIN)
 // Relief finer than a pixel becomes roughness, or wet ground would glitter.
 {vec3 nx=dFdx(n),ny=dFdy(n);rough=sqrt(sqrt(clamp(rough*rough*rough*rough+min(.5*(dot(nx,nx)+dot(ny,ny)),.18),0.0,1.0)));}
#endif
 float ndl=dot(n,u_lightDir),lit=sunLit(v_world,normalize(v_normal)),nv=max(dot(n,toEye),0.0);
 // shine is how open the small hollows of a surface are to a reflection.
 vec3 f0=mix(vec3(.04),color,metal),matte=color*(1.0-metal);float open=mix(min(shine*1.35,1.2),1.0,metal);
 float direct=mix(max(ndl,0.0),max(ndl*.6+.4,0.0),through)+through*.6*pow(max(dot(rayDir,u_lightDir),0.0),5.0);
 vec3 ambient=mix(u_groundLight,u_skyLight,n.y*.5+.5)*occlusion*mix(.80,1.0,lit)+vec3(.55,.65,.80)*u_flash*(.35+.65*max(n.y,0.0));
 float dark=mix(1.0,.42,u_dread);
 vec3 result=matte*(u_lightColor*direct*lit+ambient)*dark;
 if(ndl>0.0&&lit>0.0)result+=u_lightColor*lit*ndl*gloss(n,toEye,u_lightDir,rough,f0)*open*(1.0-through*1.5)*dark;
 // At a low angle wet ground mirrors the dark woods at the foot of the sky.
 {float lift=reflect(rayDir,n).y,blur=.05+.55*rough;vec3 around=mix(u_groundLight*.5,(u_skyLight*.8+u_fogColor*.5)*mix(.30,1.0,smoothstep(.03,.34+.4*rough,lift+RIPPLE)),smoothstep(-blur,blur,lift))*mix(1.75,1.0,smoothstep(.05,.45,rough))+vec3(.55,.65,.80)*u_flash*.4*max(lift,0.0);
  vec3 seen=mirror(f0,rough,nv)*open;if(u_wetSkin>.5)seen+=(.03+.40*pow(1.0-nv,3.0))*shine*(1.0-rough);result+=around*seen*occlusion*dark;}
 if(u_glowAt[0].w>0.0)for(int i=0;i<LIGHTS;i++){vec4 at=u_glowAt[i];if(at.w>0.0){vec3 l=at.xyz-v_world;float q=dot(l,l),r=at.w*at.w;if(q<r){float f=1.0-q*q/(r*r);vec3 to=l*inversesqrt(max(q,1e-4));float nl=dot(n,to),facing=max(mix(nl,.35+.65*nl,through),0.0);
  result+=u_glowTint[i].rgb*(f*f/(q+.12)*glowRoom(u_glowRoom[i],at.xyz,v_world)*mix(.55,1.0,occlusion))*(matte*facing+gloss(n,toEye,to,max(rough,.2),f0)*max(nl,0.0)*open);}}}
 if(u_lampOn>.01){vec3 l=v_world-u_lampPos;float d=length(l),cone=lampCone(l);if(d<70.0&&cone>.001){vec3 toLamp=-l/max(d,.01);float facing=max(dot(n,toLamp),0.0),straight=facing;facing=mix(facing,.35+.65*facing,through);
  float seen=0.0;for(int i=0;i<LAMP_TAPS;i++){float a=hash(gl_FragCoord.xy+float(i))*6.2832;seen+=lampLit(v_world+normalize(v_normal)*.05+vec3(cos(a),sin(a*1.7),sin(a))*.018*(1.0+d*.12),.0014);}
  float power=cone*u_lampOn*seen/float(LAMP_TAPS)/(1.0+.05*d+.0034*d*d)*mix(.36,1.0,smoothstep(.7,4.5,d));
  // The eye closes a little on what the torch hits hard, so pale stone keeps its cracks.
  vec3 beam=power*2.7*matte*facing,glint=power*1.5*gloss(n,toEye,toLamp,max(rough,.22),f0)*straight*open;result+=vec3(1.0,.96,.88)*(beam/(1.0+(6.0+9.0*exp(-.55*d))*dot(beam,vec3(.3,.5,.2)))+glint/(1.0+1.2*dot(glint,vec3(.33))));}}
 if(u_material>9.5&&u_material<10.5)result=color;
 float fog=fogAmount(v_world);result=mix(result,fogTint(rayDir),fog);result=mix(result,fogTint(rayDir)*.05,u_silhouette*(1.0-fog*.75));
 result+=lampMist(rayDir,dist)+glowMist(rayDir,dist);{float black=blackAmount(rayDir,dist);result=mix(result,u_fogColor*mix(.16,.018,black),black);}
 float alpha=u_opacity*stain;
 if(u_smoke>0.0){float smokeEdge=pow(clamp(abs(dot(normalize(v_normal),toEye)),0.0,1.0),1.8),smokeNoise=noise(v_world.xz*2.6+v_world.y*.45+u_time*.7)*.65+noise(v_world.zy*3.5-u_time*.4)*.35;alpha=mix(u_opacity,u_opacity*smokeEdge*smokeNoise,u_smoke);result=mix(result,fogTint(rayDir)*.03,u_smoke);}
 if(u_groundMist>0.0){float shape=1.0-smoothstep(.08,.5,length(v_local.xz)),drift=noise(v_world.xz*.24+vec2(u_time*.15,-u_time*.1));alpha=mix(alpha,u_opacity*shape*(.22+.78*drift),u_groundMist);result=mix(result,fogTint(rayDir)*.03,u_groundMist);}
 gl_FragColor=vec4(toneMap(result),alpha);
}`;

export const SKY_VS=`attribute vec2 a_pos;varying vec2 v_ndc;void main(){v_ndc=a_pos;gl_Position=vec4(a_pos,1.0,1.0);}`;
export const SKY_FS=PRECISION+`varying vec2 v_ndc;`+COMMON+`
uniform vec3 u_right;uniform vec3 u_up;uniform vec3 u_forward;uniform vec2 u_lens;uniform float u_cloud;uniform float u_day;uniform vec3 u_zenith;uniform vec3 u_moonDir;uniform vec3 u_skyLight;uniform sampler2D u_veil;
float ridge(float a,float seed,float freq){float x=a*freq+seed;float peaks=1.0-abs(noise(vec2(x,seed))*2.0-1.0);return peaks*.55+noise(vec2(x*2.7,seed+3.0))*.28+noise(vec2(x*7.3,seed+9.0))*.11+noise(vec2(x*23.0,seed))*.035;}
void main(){
 vec3 d=normalize(u_forward+u_right*v_ndc.x*u_lens.x+u_up*v_ndc.y*u_lens.y);float h=max(d.y,0.0);
 vec3 horizon=fogTint(d),color=mix(horizon,u_zenith,smoothstep(0.0,.55,h));
 // Heavy cloud: a dark underside with torn, brighter edges.
 vec2 veil=texture2D(u_veil,v_ndc*.5+.5).rg;float cover=veil.x,thick=veil.y;
 float glow=pow(max(dot(d,u_lightDir),0.0),6.0);vec3 bright=horizon*1.55+u_lightColor*(.10+.55*glow),under=mix(horizon,u_zenith,.4)*.42;
 vec3 cloud=mix(bright,under,thick*.95);
 float night=1.0-u_day,md=max(dot(d,u_moonDir),0.0);
 // The moon, its stains and its halo behind passing cloud.
 vec3 side=normalize(cross(u_moonDir,vec3(0.0,1.0,0.0)));vec2 face=vec2(dot(d,side),dot(d,cross(side,u_moonDir)))*52.0;
 float disc=smoothstep(1.0,.90,length(face))*step(.5,md),stains=.62+.38*noise(face*1.7+4.0)+.12*noise(face*5.0);
 vec2 cell=floor(d.xz/(h+.25)*170.0);float stars=step(.9965,hash(cell))*hash(cell+9.0)*smoothstep(.12,.5,h);
 color+=night*stars*.10*(1.0-u_dread);
 color=mix(color,cloud,cover*smoothstep(.015,.16,h)*.96);
 color+=night*(1.0-u_dread*.7)*(vec3(.85,.92,1.0)*disc*stains*.95*(1.0-cover*.80)+vec3(.30,.40,.52)*(pow(md,220.0)*.16+pow(md,24.0)*.030)*(1.0-cover*.35));
 color+=u_day*u_lightColor*pow(max(dot(d,u_lightDir),0.0),260.0)*.6*(1.0-cover*.9);
 // Mountains beyond the map, each range paler than the one before it.
 float az=atan(d.x,-d.z);
 if(d.y<.26)for(int i=0;i<3;i++){float f=float(i),line=ridge(az,11.0+f*17.0,3.2-f*.7)*(.30-f*.055)-.055+f*.018;float inside=smoothstep(.0,.004,line-d.y);float haze=.62-f*.22;haze=clamp(1.0-haze*(1.0-u_dread)*smoothstep(-.02,.13,d.y+.02)*exp(-u_fogDensity*32.0),0.0,1.0);
  float snow=smoothstep(.10,.19,d.y)*smoothstep(.42,.62,noise(vec2(az*34.0,d.y*85.0+az*20.0)));vec3 stone=mix(u_skyLight*.10,u_skyLight*.42+u_lightColor*.06,snow);color=mix(color,mix(stone,horizon,haze),inside*step(f,2.5));if(inside>.99)break;}
 color=mix(color,horizon,(1.0-smoothstep(-.02,.09,d.y))*.85);
 color=mix(color,horizon*.8,u_dread*.85);color+=vec3(.42,.50,.62)*u_flash*(.25+cover*(1.0-thick)*1.2);
 color+=lampMist(d,38.0)+glowMist(d,60.0);{float black=blackAmount(d,900.0);color=mix(color,u_fogColor*mix(.16,.018,black),black);}gl_FragColor=vec4(toneMap(color),1.0);
}`;

// Clouds are soft, so they are worked out on a small picture: red is how much
// they cover, green how thick they are. The noise hides the steps of 8 bits.
export const CLOUD_FS=PRECISION+`varying vec2 v_ndc;`+COMMON+`
uniform vec3 u_right;uniform vec3 u_up;uniform vec3 u_forward;uniform vec2 u_lens;uniform float u_cloud;
float fbm(vec2 p){float s=0.0,a=.5;for(int i=0;i<5;i++){s+=a*noise(p);p=mat2(1.62,1.18,-1.18,1.62)*p;a*=.5;}return s;}
void main(){
 vec3 d=normalize(u_forward+u_right*v_ndc.x*u_lens.x+u_up*v_ndc.y*u_lens.y);float h=max(d.y,0.0);if(d.y<-.05){gl_FragColor=vec4(0.0,0.0,0.0,1.0);return;}
 vec2 q=d.xz/(h+.27)*1.25+vec2(u_time*.0065,u_time*.0025);vec2 warp=vec2(fbm(q*.8+3.0),fbm(q*.8-5.0));float c=fbm(q+warp*1.5),detail=fbm(q*2.7+warp*2.0-u_time*.006);
 float cover=smoothstep(.62-u_cloud*.38,.86-u_cloud*.22,c*.86+detail*.24),thick=smoothstep(.40,.80,c*.7+detail*.35);
 gl_FragColor=vec4(vec2(cover,thick)+(hash(gl_FragCoord.xy)-.5)/255.0,0.0,1.0);
}`;

export const MIST_VS=`attribute vec2 a_corner;uniform mat4 u_viewproj;uniform vec3 u_center;uniform vec2 u_size;uniform vec3 u_side;varying vec2 v_uv;varying vec3 v_world;void main(){v_uv=a_corner;vec3 p=u_center+u_side*a_corner.x*u_size.x+vec3(0.0,1.0,0.0)*(a_corner.y*.5+.5)*u_size.y;v_world=p;gl_Position=u_viewproj*vec4(p,1.0);}`;
export const MIST_FS=PRECISION+`varying vec2 v_uv;varying vec3 v_world;uniform float u_seed;uniform float u_strength;`+COMMON+`
void main(){vec3 ray=v_world-u_eye;float dist=length(ray);vec3 dir=ray/dist;vec2 p=v_uv*vec2(2.1,1.1)+u_seed*7.0;float n=noise(p*1.4+vec2(u_time*.045,-u_time*.02))*.6+noise(p*3.7-vec2(u_time*.03,u_time*.05))*.3+noise(p*8.0)*.1;
 float edge=(1.0-smoothstep(.35,1.0,abs(v_uv.x)))*(1.0-smoothstep(-.35,1.0,v_uv.y))*smoothstep(-1.0,-.45,v_uv.y);float a=edge*smoothstep(.30,.75,n)*u_strength*smoothstep(3.0,13.0,dist)*(1.0-smoothstep(70.0,120.0,dist));
 gl_FragColor=vec4(toneMap(fogTint(dir)*1.18+lampMist(dir,min(dist,38.0))*1.3+glowMist(dir,dist)),a*(1.0-blackAmount(dir,dist)));}`;

export const POST_VS=`attribute vec2 a_pos;varying vec2 v_uv;void main(){v_uv=a_pos*.5+.5;gl_Position=vec4(a_pos,0.0,1.0);}`;
// Dusk in the corners: how much of the sky each spot has lost to what stands close
// to it, read from the depth of the finished world. Then softened and laid over it.
const DEPTH_READ=`uniform sampler2D u_depth;uniform vec2 u_range;float away(vec2 uv){return 2.0*u_range.x*u_range.y/(u_range.y+u_range.x-(texture2D(u_depth,uv).r*2.0-1.0)*(u_range.y-u_range.x));}`;
export const CORNER_FS=`#ifdef GL_OES_standard_derivatives
#extension GL_OES_standard_derivatives : enable
#endif
`+PRECISION+`varying vec2 v_uv;uniform vec2 u_lens;uniform vec2 u_texel;uniform sampler2D u_sunShadow;uniform mat4 u_sunMatrix;uniform float u_farOn;uniform float u_shafts;uniform vec3 u_eye;uniform vec3 u_right;uniform vec3 u_up;uniform vec3 u_forward;uniform float u_fogDensity;
`+DEPTH_READ+`
float unpackDepth(vec4 c){return dot(c,vec4(1.0,1.0/255.0,1.0/65025.0,1.0/16581375.0));}
// Sun or moon falling through the mist between the trees: how much of the way to what
// is seen lies in the light.
float shafts(float far,float jitter){if(u_shafts<.01)return 0.0;vec2 q=v_uv*2.0-1.0;vec3 d=u_forward+u_right*q.x*u_lens.x+u_up*q.y*u_lens.y;float reach=min(far,44.0),sum=0.0;
 for(int i=0;i<12;i++){float t=(float(i)+jitter)/12.0*reach;vec3 s=(u_sunMatrix*vec4(u_eye+d*t,1.0)).xyz*.5+.5;vec2 edge=abs(s.xy-.5)*2.0;float lit=step(s.z-.001,unpackDepth(texture2D(u_sunShadow,vec2(clamp(s.x,.002,.998)*(u_farOn>.5?.5:1.0),s.y))));sum+=mix(lit,.6,smoothstep(.75,.98,max(edge.x,edge.y)));}
 return 1.0-exp(-sum/12.0*reach*u_fogDensity*1.5);}
vec3 place(vec2 uv){return vec3((uv*2.0-1.0)*u_lens,-1.0)*away(uv);}
void main(){vec3 p=place(v_uv);float far=-p.z,turn=6.2832*fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584)))),shaft=shafts(far,turn/6.2832);if(far>70.0){gl_FragColor=vec4(1.0,shaft,0.0,1.0);return;}
 vec3 r=place(v_uv+vec2(u_texel.x,0.0)),l=place(v_uv-vec2(u_texel.x,0.0)),t=place(v_uv+vec2(0.0,u_texel.y)),b=place(v_uv-vec2(0.0,u_texel.y));
 vec3 dx=abs(r.z-p.z)<abs(p.z-l.z)?r-p:p-l,dy=abs(t.z-p.z)<abs(p.z-b.z)?t-p:p-b,n=normalize(cross(dx,dy));
 float sum=0.0,reach=min(1.1/far,.55);
 for(int i=0;i<10;i++){float f=(float(i)+.6)/10.0,a=turn+float(i)*2.3999;vec3 v=place(v_uv+vec2(cos(a),sin(a))*f*reach/(2.0*u_lens))-p;float d=dot(v,v);sum+=max(0.0,dot(v,n)-.02-.004*far)/(d+.03)*max(0.0,1.0-d/1.6)*.55;}
 float open=clamp(1.0-sum*.24,0.0,1.0);gl_FragColor=vec4(mix(open,1.0,smoothstep(30.0,70.0,far)),shaft,0.0,1.0);}`;
export const CORNER_LAY_FS=PRECISION+`varying vec2 v_uv;uniform sampler2D u_image;uniform vec2 u_texel;uniform float u_strength;uniform float u_shafts;uniform vec3 u_shaftColor;uniform vec3 u_lightView;uniform vec2 u_lens;
`+FILM+DEPTH_READ+`
void main(){float here=away(v_uv),t=0.0;vec2 sum=vec2(0.0);for(int y=0;y<4;y++)for(int x=0;x<4;x++){vec2 at=v_uv+(vec2(float(x),float(y))-1.5)*u_texel;float w=1.0/(.02+abs(away(at)-here)/here);sum+=texture2D(u_image,at).rg*w;t+=w;}
 sum/=t;float open=mix(1.0,sum.x,u_strength),c=dot(normalize(vec3((v_uv*2.0-1.0)*u_lens,-1.0)),u_lightView),toward=.05+.30*pow(max(c,0.0),4.0)+.50*pow(max(c,0.0),20.0);vec3 shaft=u_shaftColor*(sum.y*u_shafts*toward);
#ifdef HDR
 gl_FragColor=vec4(shaft,pow(open,2.2));}
#else
 gl_FragColor=vec4(film(shaft)*.6,open);}
#endif`;
// Bloom as in a lens: the picture is halved again and again, then added back up with a
// soft tent, so a small flame has a tight halo and a wide faint one at once.
export const HALVE_FS=PRECISION+`varying vec2 v_uv;uniform sampler2D u_image;uniform vec2 u_step;uniform float u_cut;
vec3 tap(vec2 o){vec3 c=texture2D(u_image,v_uv+o*u_step).rgb;if(u_cut<=0.0)return c;float l=max(c.r,max(c.g,c.b));
#ifdef HDR
 c*=smoothstep(u_cut*.35,u_cut*1.6,l);return c/(1.0+.08*l);
#else
 return max(c-u_cut,0.0)/(1.0-u_cut);
#endif
}
void main(){gl_FragColor=vec4((tap(vec2(0.0))*4.0+tap(vec2(-1.0))+tap(vec2(1.0))+tap(vec2(1.0,-1.0))+tap(vec2(-1.0,1.0)))/8.0,1.0);}`;
export const RAISE_FS=PRECISION+`varying vec2 v_uv;uniform sampler2D u_image;uniform vec2 u_step;uniform float u_share;vec3 tap(float x,float y){return texture2D(u_image,v_uv+vec2(x,y)*u_step).rgb;}
void main(){gl_FragColor=vec4((tap(-2.0,0.0)+tap(2.0,0.0)+tap(0.0,2.0)+tap(0.0,-2.0)+2.0*(tap(-1.0,1.0)+tap(1.0,1.0)+tap(1.0,-1.0)+tap(-1.0,-1.0)))/12.0*u_share,1.0);}`;
// Leaves, branches and roofs end in hard steps. This walks along each edge to where its step
// ends and moves the sample by that much, so a long slanting edge becomes a line again.
export const EDGE_FS=PRECISION+`varying vec2 v_uv;uniform sampler2D u_image;uniform sampler2D u_glow;uniform vec2 u_texel;uniform float u_veil;
`+FILM+`
vec3 halo;
#ifdef HDR
vec3 look(vec2 uv){return film(texture2D(u_image,uv).rgb+halo);}
#else
vec3 look(vec2 uv){return texture2D(u_image,uv).rgb;}
#endif
float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}float at(vec2 uv){return luma(look(uv));}
vec3 smoothEdges(vec2 uv){vec3 m=look(uv);vec2 t=u_texel;float c=luma(m),n=at(uv+vec2(0.0,t.y)),s=at(uv-vec2(0.0,t.y)),e=at(uv+vec2(t.x,0.0)),w=at(uv-vec2(t.x,0.0)),lo=min(c,min(min(n,s),min(e,w))),hi=max(c,max(max(n,s),max(e,w))),range=hi-lo;
 if(range<max(.02,hi*.09))return m;
 float ne=at(uv+t),sw=at(uv-t),nw=at(uv+vec2(-t.x,t.y)),se=at(uv+vec2(t.x,-t.y));
 bool level=abs(nw+sw-2.0*w)+2.0*abs(n+s-2.0*c)+abs(ne+se-2.0*e)>abs(sw+se-2.0*s)+2.0*abs(e+w-2.0*c)+abs(nw+ne-2.0*n);
 float up=level?n:e,down=level?s:w,side=abs(up-c)>=abs(down-c)?1.0:-1.0,other=side>0.0?up:down,middle=.5*(c+other),steep=.25*max(abs(up-c),abs(down-c));
 vec2 across=level?vec2(0.0,t.y*side):vec2(t.x*side,0.0),along=level?vec2(t.x,0.0):vec2(0.0,t.y),line=uv+across*.5;
 float left=0.0,right=0.0,dl=0.0,dr=0.0,stride=1.0;bool l=false,r=false;
 for(int i=0;i<EDGE_STEPS;i++){if(!l){left+=stride;dl=at(line-along*left)-middle;l=abs(dl)>=steep;}if(!r){right+=stride;dr=at(line+along*right)-middle;r=abs(dr)>=steep;}if(l&&r)break;if(i>1)stride=i>3?4.0:1.5;}
 float nearest=min(left,right),ending=left<right?dl:dr,move=(ending<0.0)==(c-middle<0.0)?0.0:.5-nearest/(left+right);
 // Something thinner than a point, such as a twig, is shared out among its neighbours.
 float around=(2.0*(n+s+e+w)+ne+nw+se+sw)/12.0,lone=clamp(abs(around-c)/range,0.0,1.0);lone=lone*lone*(3.0-2.0*lone);
 return look(uv+across*max(move,lone*lone*.75));}
void main(){halo=texture2D(u_glow,v_uv).rgb*u_veil;vec3 c=smoothEdges(v_uv);
#ifndef HDR
 c+=halo;
#endif
 gl_FragColor=vec4(c,1.0);}`;
export const POST_FS=PRECISION+`varying vec2 v_uv;uniform sampler2D u_image;uniform vec2 u_texel;uniform float u_enlarged;uniform float u_time;uniform float u_vision;uniform float u_dread;uniform float u_night;uniform vec3 u_shade;uniform vec3 u_light;uniform float u_color;uniform float u_contrast;
vec3 look(vec2 uv){return texture2D(u_image,uv).rgb;}
float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
// A smaller picture is laid over the screen along smooth curves; plain stretching would show its squares.
vec3 enlarge(vec2 uv){vec2 p=uv/u_texel,m=floor(p-.5)+.5,f=p-m,a=f*(-.5+f*(1.0-.5*f)),b=1.0+f*f*(-2.5+1.5*f),c=f*(.5+f*(2.0-1.5*f)),d=f*f*(-.5+.5*f),bc=b+c;vec2 u0=(m-1.0)*u_texel,u1=(m+c/bc)*u_texel,u3=(m+2.0)*u_texel;
 vec4 s=vec4(look(vec2(u1.x,u0.y)),1.0)*(bc.x*a.y)+vec4(look(vec2(u0.x,u1.y)),1.0)*(a.x*bc.y)+vec4(look(u1),1.0)*(bc.x*bc.y)+vec4(look(vec2(u3.x,u1.y)),1.0)*(d.x*bc.y)+vec4(look(vec2(u1.x,u3.y)),1.0)*(bc.x*d.y);return clamp(s.rgb/s.a,0.0,1.0);}
void main(){vec2 off=v_uv-.5;float edge=dot(off,off);vec3 c=u_enlarged>.5?enlarge(v_uv):look(v_uv);
 // A trace of lens colour error in the corners only.
 vec2 shift=off*edge*.010;float bend=.8*smoothstep(.04,.16,edge);c.r=mix(c.r,look(v_uv-shift).r,bend);c.b=mix(c.b,look(v_uv+shift).b,bend);
 // The grade: shadows and lights are tinted apart, by the weather and the hour (atmosphere.js).
 float l=luma(c);c=mix(vec3(l),c,u_color);c=mix(c*u_shade,c*u_light,smoothstep(.12,.72,l));c=mix(c,c*c*(3.0-2.0*c),u_contrast);
 if(u_vision>1.5){l=pow(l,u_vision>2.5?.52:.8);c=vec3(l*.34,l*1.12+.03,l*.42);}
 c*=1.0-edge*mix(.25,.45,max(u_night,u_dread));
 // Grain belongs to the screen: on a smaller picture it would grow into squares.
 float grain=hash(floor(gl_FragCoord.xy)+fract(u_time*.37)*917.0)-.5;c+=grain*mix(.026,.042,u_night)*(u_vision>1.5?2.4:1.0)*(1.0-l*.6);gl_FragColor=vec4(c,1.0);}`;

// Small things in the air. Rain, snow, dust and needles are worked out here from a fixed
// list of places that repeats around the eye, so thousands of them cost the game nothing.
// u_kind: 0 rain, 1 snow, 2 dust, 3 needles and dead leaves.
export const AIR_VS=`attribute vec2 a_corner;attribute vec4 a_place;uniform mat4 u_viewproj;uniform highp vec3 u_eye;uniform highp float u_time;uniform vec3 u_right;uniform vec3 u_up;uniform vec3 u_span;uniform vec3 u_drift;uniform highp vec3 u_shift;uniform float u_kind;uniform vec3 u_roof;
varying vec2 v_uv;varying vec3 v_world;varying float v_near;varying float v_turn;
void main(){v_uv=a_corner;float own=a_place.w,q=own*40.0,t=u_time;vec3 p=a_place.xyz*u_span+u_shift*(4.0+floor(fract(own*7.0)*3.0))*.2;
 if(u_kind>.5)p+=vec3(sin(t*.8+q),sin(t*.5+q*1.7)*.35,cos(t*.7+q*2.3))*(u_kind>2.5?.55:u_kind>1.5?.10:.30);
 p=u_eye+mod(p-u_eye+.5*u_span,u_span)-.5*u_span;vec3 ray=p-u_eye;float dist=length(ray),fade=(u_kind<.5?smoothstep(1.0,3.2,dist):smoothstep(.35,1.1,dist))*(1.0-smoothstep(.34,.5,max(abs(ray.x)/u_span.x,abs(ray.z)/u_span.z)));
 if(u_roof.z>-900.0&&abs(p.x-u_roof.x)<4.5&&abs(p.z-u_roof.y)<4.5&&p.y<u_roof.z)fade=u_kind>1.5&&u_kind<2.5?fade:0.0;
 float size=u_kind<.5?.0042:u_kind<1.5?.011+.012*own:u_kind<2.5?.0024+.003*own:.030+.022*own,least=dist*(u_kind<.5?.00075:.0011),drawn=max(size,least);v_near=fade*(size/drawn)*(size/drawn>.99?1.0:1.35);v_turn=0.0;
 vec3 at;if(u_kind<.5){vec3 axis=normalize(u_drift),side=normalize(cross(axis,ray));at=p+side*a_corner.x*drawn+axis*a_corner.y*(.20+.16*own);}
 else if(u_kind>2.5){float a=t*(1.1+own)+q,b=t*(.8+own*1.4)+q*2.0;vec3 s=vec3(cos(a),sin(b)*.5,sin(a)),f=normalize(cross(s,vec3(sin(b),cos(b),.3)));v_turn=abs(f.y);at=p+(s*a_corner.x*mix(.22,1.0,step(.55,fract(q)))+f*a_corner.y)*drawn;}
 else at=p+(u_right*a_corner.x+u_up*a_corner.y)*drawn;
 v_world=at;gl_Position=fade<=0.0?vec4(2.0,2.0,2.0,1.0):u_viewproj*vec4(at,1.0);}`;
// What falls on a thing in the air: the sky, the torch with its shadows, every fire.
const AIR_LIGHT=`uniform vec3 u_skyLight;
vec3 airLight(vec3 p,vec3 dir){vec3 sum=u_skyLight*.75+u_lightColor*(.20+.9*pow(max(dot(dir,u_lightDir),0.0),6.0))+vec3(.55,.65,.80)*u_flash+glowOn(p);
 if(u_lampOn>.01){vec3 l=p-u_lampPos;float d=length(l),cone=lampCone(l);if(cone>.001)sum+=vec3(1.0,.96,.88)*(1.5*cone*u_lampOn*lampLit(p,.004)/(1.0+.10*d+.012*d*d)*smoothstep(.2,1.6,d));}return sum;}
`;
export const AIR_FS=PRECISION+`varying vec2 v_uv;varying vec3 v_world;varying float v_near;varying float v_turn;uniform float u_kind;uniform float u_strength;`+COMMON+AIR_LIGHT+`
void main(){vec3 ray=v_world-u_eye;float dist=length(ray);vec3 dir=ray/dist,light=airLight(v_world,dir);float r=length(v_uv),a=v_near*u_strength;vec3 c;float cover=1.0;
 if(u_kind<.5){a*=(1.0-abs(v_uv.x))*(1.0-v_uv.y*v_uv.y)*.62;c=light*.85;cover=.35;}
 else if(u_kind<1.5){a*=1.0-smoothstep(.35,1.0,r);c=light*.95;}
 else if(u_kind<2.5){a*=1.0-smoothstep(.2,1.0,r);c=max(light-u_skyLight*.70,0.0)*.30;cover=0.0;}
 else{float leaf=1.0-smoothstep(.75,.95,abs(v_uv.x)+v_uv.y*v_uv.y*.55);a*=leaf;if(a<.02)discard;c=vec3(.060,.040,.018)*(.5+v_turn)*light;}
 float fog=fogAmount(v_world);a*=1.0-blackAmount(dir,dist);c=mix(c,fogTint(dir),fog*cover);gl_FragColor=vec4(toneMap(c)*a,a*cover);}`;
// Puffs that the game itself lets go (particles.js): x,y,z,size and kind, age 0 to 1, seed, strength.
// 0 flame, 1 ember, 2 smoke, 3 breath, 4 splash, 5 mud and grit, 6 blood, 7 a flame on a wick, 8 coals.
export const PUFF_VS=`attribute vec2 a_corner;attribute vec4 a_place;attribute vec4 a_turn;uniform mat4 u_viewproj;uniform vec3 u_eye;uniform vec3 u_right;uniform vec3 u_up;varying vec2 v_uv;varying vec3 v_world;varying vec4 v_kind;varying float v_thin;
void main(){v_uv=a_corner;v_kind=a_turn;float k=a_turn.x,dist=distance(a_place.xyz,u_eye),least=k>6.5&&k<7.5?dist*.0030:k<1.5&&k>.5||k>3.5&&k<6.5?dist*.0009:0.0,size=max(a_place.w,least);v_thin=k>6.5?1.0:min(1.0,a_place.w/size);
 vec2 q=a_corner;if(k>1.5&&k<3.5){float a=a_turn.z*6.28+a_turn.y*(a_turn.z-.5)*2.0,c=cos(a),s=sin(a);q=vec2(q.x*c-q.y*s,q.x*s+q.y*c);}
 vec3 up=k<.5||k>6.5&&k<7.5?normalize(mix(u_up,vec3(0.0,1.0,0.0),.8)):u_up;if(k<.5)q.y*=1.55;if(k>6.5&&k<7.5)q.y*=1.9;if(k>7.5)q.y*=.35;
 v_world=a_place.xyz+(u_right*q.x+up*q.y)*size;gl_Position=u_viewproj*vec4(v_world,1.0);}`;
export const PUFF_FS=PRECISION+`varying vec2 v_uv;varying vec3 v_world;varying vec4 v_kind;varying float v_thin;`+COMMON+AIR_LIGHT+`
void main(){float k=v_kind.x,age=v_kind.y,seed=v_kind.z*37.0,a=v_kind.w*v_thin,r=length(v_uv),cover=1.0;vec3 ray=v_world-u_eye;float dist=length(ray);vec3 dir=ray/dist,c;
 if(k<.5){float n=noise(v_uv*vec2(2.2,1.3)+vec2(seed,seed-u_time*3.2))*.6+noise(v_uv*vec2(5.0,3.0)+vec2(seed*2.0,-u_time*5.0))*.4;float body=1.0-smoothstep(.10,.95,length(vec2(v_uv.x*(1.1+.7*max(v_uv.y,0.0)),v_uv.y))+(n-.45)*.75+age*.35);a*=body*smoothstep(0.0,.12,age);
  c=mix(vec3(2.6,1.05,.26),vec3(1.1,.16,.018),smoothstep(.05,.85,age+.35*(1.0-body)))*1.5;cover=.12;}
 else if(k<1.5){a*=1.0-smoothstep(.25,1.0,r);c=mix(vec3(4.2,1.5,.32),vec3(1.0,.10,.01),age)*(1.0-age*age);cover=0.0;}
 else if(k<3.5){float n=noise(v_uv*1.6+seed+u_time*.12)*.62+noise(v_uv*4.1-seed)*.38;a*=(1.0-smoothstep(.25,1.0,r))*smoothstep(.18,.72,n)*smoothstep(0.0,.12,age)*(1.0-age)*(1.0-age);a*=smoothstep(.25,1.2,dist);c=airLight(v_world,dir)*(k<2.5?.035:.80);}
 else if(k<4.5){a*=(1.0-smoothstep(.3,1.0,r))*(1.0-age);c=airLight(v_world,dir)*.8;cover=.4;}
 else if(k<6.5){a*=(1.0-smoothstep(.55,1.0,r))*(1.0-age*age);c=airLight(v_world,dir)*(k<5.5?vec3(.055,.043,.030):vec3(.050,.003,.002));}
 else if(k<7.5){float w=v_uv.y*.5+.5,wide=.52*sqrt(max(w,0.0))*(1.0-w*w)*1.35,x=abs(v_uv.x+.10*sin(u_time*2.3+seed)*w*w);float body=1.0-smoothstep(wide*.45,wide+.10,x);a*=body*step(.02,w);c=mix(vec3(.25,.35,.9),vec3(5.2,2.7,.80),smoothstep(.02,.30,w))*(.55+.45*smoothstep(0.0,.5,w));cover=.1;}
 else{float n=noise(v_uv*4.0+seed+u_time*.25)*.6+noise(v_uv*9.0-u_time*.4)*.4;a*=(1.0-smoothstep(.45,1.0,r))*smoothstep(.35,.75,n);c=vec3(1.7,.30,.03);cover=0.0;}
 float fog=fogAmount(v_world);a*=1.0-blackAmount(dir,dist);c=mix(c,fogTint(dir)*cover,cover>.3?fog:fog*.75);gl_FragColor=vec4(toneMap(c)*a,a*cover);}`;
