import ctypes as c,json,sys,numpy as np
from pathlib import Path
from PIL import Image
E=c.CDLL('libEGL.so.1');G=c.CDLL('libGLESv2.so.2');P=c.c_void_p;I=c.c_int;U=c.c_uint;F=c.c_float
E.eglGetProcAddress.argtypes=[c.c_char_p];E.eglGetProcAddress.restype=P
get_display=c.CFUNCTYPE(P,U,P,c.POINTER(I))(E.eglGetProcAddress(b'eglGetPlatformDisplayEXT'));d=get_display(0x31DD,None,None)
E.eglInitialize.argtypes=[P,c.POINTER(I),c.POINTER(I)];E.eglInitialize.restype=U;assert E.eglInitialize(d,None,None)
E.eglBindAPI.argtypes=[U];assert E.eglBindAPI(0x30A0)
a=(I*15)(0x3033,1,0x3040,4,0x3024,8,0x3023,8,0x3022,8,0x3021,8,0x3025,16,0x3038);cfg=P();n=I();E.eglChooseConfig.argtypes=[P,c.POINTER(I),c.POINTER(P),I,c.POINTER(I)];assert E.eglChooseConfig(d,a,c.byref(cfg),1,c.byref(n))
pb=(I*5)(0x3057,960,0x3056,540,0x3038);E.eglCreatePbufferSurface.argtypes=[P,P,c.POINTER(I)];E.eglCreatePbufferSurface.restype=P;surf=E.eglCreatePbufferSurface(d,cfg,pb)
ca=(I*3)(0x3098,2,0x3038);E.eglCreateContext.argtypes=[P,P,P,c.POINTER(I)];E.eglCreateContext.restype=P;ctx=E.eglCreateContext(d,cfg,None,ca);E.eglMakeCurrent.argtypes=[P,P,P,P];assert E.eglMakeCurrent(d,surf,surf,ctx)
G.glCreateShader.argtypes=[U];G.glCreateShader.restype=U;G.glShaderSource.argtypes=[U,I,c.POINTER(c.c_char_p),c.POINTER(I)];G.glCompileShader.argtypes=[U];G.glGetShaderiv.argtypes=[U,U,c.POINTER(I)];G.glGetProgramInfoLog.argtypes=[U,I,c.POINTER(I),c.c_char_p];G.glCreateProgram.restype=U;G.glAttachShader.argtypes=[U,U];G.glLinkProgram.argtypes=[U];G.glGetProgramiv.argtypes=[U,U,c.POINTER(I)];G.glBindAttribLocation.argtypes=[U,U,c.c_char_p];G.glUseProgram.argtypes=[U];G.glGetUniformLocation.argtypes=[U,c.c_char_p];G.glGetUniformLocation.restype=I
G.glGenBuffers.argtypes=[I,c.POINTER(U)];G.glBindBuffer.argtypes=[U,U];G.glBufferData.argtypes=[U,c.c_ssize_t,P,U];G.glEnableVertexAttribArray.argtypes=[U];G.glVertexAttribPointer.argtypes=[U,I,U,U,I,P];G.glDrawArrays.argtypes=[U,I,I];G.glUniformMatrix4fv.argtypes=[I,I,U,c.POINTER(F)];G.glUniform3fv.argtypes=[I,I,c.POINTER(F)];G.glUniform1f.argtypes=[I,F];G.glUniform1i.argtypes=[I,I];G.glClear.argtypes=[U];G.glClearColor.argtypes=[F,F,F,F];G.glViewport.argtypes=[I,I,I,I];G.glEnable.argtypes=[U];G.glDisable.argtypes=[U];G.glDepthFunc.argtypes=[U];G.glDepthMask.argtypes=[U];G.glBlendFunc.argtypes=[U,U];G.glReadPixels.argtypes=[I,I,I,I,U,U,P]
root=Path('/tmp/caucasus-capture');v=json.loads((root/(sys.argv[1]+'.json')).read_text());compiled={}
for s in v['shaders']:
 h=G.glCreateShader(s['type']);b=c.c_char_p(s['src'].encode());G.glShaderSource(h,1,c.byref(b),None);G.glCompileShader(h);ok=I();G.glGetShaderiv(h,0x8B81,c.byref(ok));assert ok.value,s['id'];compiled[s['id']]=h
programs={}
for p in v['programs']:
 h=G.glCreateProgram()
 for sh in p['shaders']:G.glAttachShader(h,compiled[sh])
 vertex=next(sh['src'] for sh in v['shaders'] if sh['id']==p['shaders'][0]);attr='a_position' if 'attribute vec3 a_position' in vertex else 'a_pos'
 for loc,name in [(0,attr),(1,'a_normal'),(2,'a_color'),(3,'a_uv'),(4,'a_nextPosition'),(5,'a_nextNormal')]:G.glBindAttribLocation(h,loc,name.encode())
 G.glLinkProgram(h);ok=I();G.glGetProgramiv(h,0x8B82,c.byref(ok));
 if not ok.value:
  buf=c.create_string_buffer(4096);G.glGetProgramInfoLog(h,4096,None,buf);raise RuntimeError('link: '+buf.value.decode())
 programs[p['id']]=h
buffers={}
for bid in v['buffers']:
 data=(root/f'{bid}.bin').read_bytes();arr=c.create_string_buffer(data);h=U();G.glGenBuffers(1,c.byref(h));G.glBindBuffer(0x8892,h);G.glBufferData(0x8892,len(data),arr,0x88E4);buffers[bid]=h
# Reproduce the texture loaded asynchronously by the game, without a browser window.
G.glGenTextures.argtypes=[I,c.POINTER(U)];G.glBindTexture.argtypes=[U,U];G.glTexParameteri.argtypes=[U,U,I];G.glTexImage2D.argtypes=[U,I,I,I,I,I,U,U,P];G.glActiveTexture.argtypes=[U];texture=U();G.glGenTextures(1,c.byref(texture));G.glActiveTexture(0x84C0);G.glBindTexture(0x0DE1,texture);G.glTexParameteri(0x0DE1,0x2802,0x2901);G.glTexParameteri(0x0DE1,0x2803,0x2901);G.glTexParameteri(0x0DE1,0x2801,0x2703);G.glTexParameteri(0x0DE1,0x2800,0x2601);im=Image.open('assets/polyhaven/rock_face_03_diff_1k.jpg').convert('RGBA');raw=im.tobytes();pixelbuf=c.create_string_buffer(raw);G.glTexImage2D(0x0DE1,0,0x1908,im.width,im.height,0,0x1908,0x1401,pixelbuf);G.glGenerateMipmap.argtypes=[U];G.glGenerateMipmap(0x0DE1)
# Character images are texture maps on 3D meshes; the environment is procedural 3D.
for unit,filename in [(2,'assets/hiker.png'),(3,'assets/creature.png'),(7,'assets/polyhaven/ground04_diff_1k.jpg')]:
 t=U();G.glGenTextures(1,c.byref(t));G.glActiveTexture(0x84C0+unit);G.glBindTexture(0x0DE1,t);G.glTexParameteri(0x0DE1,0x2802,0x2901 if unit==7 else 0x812F);G.glTexParameteri(0x0DE1,0x2803,0x2901 if unit==7 else 0x812F);G.glTexParameteri(0x0DE1,0x2801,0x2703 if unit==7 else 0x2601);G.glTexParameteri(0x0DE1,0x2800,0x2601);img=Image.open(filename).convert('RGBA');pixelsrc=c.create_string_buffer(img.tobytes());G.glTexImage2D(0x0DE1,0,0x1908,img.width,img.height,0,0x1908,0x1401,pixelsrc);
 if unit==7:G.glGenerateMipmap(0x0DE1)
G.glActiveTexture(0x84C0)
# Texture names recorded by the mock correspond to the real texture binds.
texture_ids={}
for item in v.get('textures',[]):
 if '/polyhaven/' not in item.get('src','') and '/actors/' not in item.get('src',''): continue
 im=Image.open(item['src']).convert('RGBA'); pixelsrc=c.create_string_buffer(im.tobytes());tex=U();G.glGenTextures(1,c.byref(tex));G.glActiveTexture(0x84C0+4);G.glBindTexture(0x0DE1,tex);G.glTexParameteri(0x0DE1,0x2802,0x2901);G.glTexParameteri(0x0DE1,0x2803,0x2901);G.glTexParameteri(0x0DE1,0x2801,0x2703);G.glTexParameteri(0x0DE1,0x2800,0x2601);G.glTexImage2D(0x0DE1,0,0x1908,im.width,im.height,0,0x1908,0x1401,pixelsrc);G.glGenerateMipmap(0x0DE1);texture_ids[item['id']]=tex
G.glDisableVertexAttribArray.argtypes=[U];G.glVertexAttrib2f.argtypes=[U,F,F];G.glVertexAttrib3f.argtypes=[U,F,F,F]
main=programs[v['programs'][0]['id']];G.glUseProgram(main);fog=(F*3)(.105,.14,.14);G.glUniform3fv(G.glGetUniformLocation(main,b'u_fog'),1,fog);G.glDepthFunc(515);G.glClearColor(.105,.14,.14,1)
for op,*a in v['commands']:
 if op=='useProgram':G.glUseProgram(programs[a[0]])
 elif op=='bindBuffer':G.glBindBuffer(a[0],buffers[a[1]])
 elif op in ['uniform1f','uniform1i','uniform3fv','uniformMatrix4fv']:
  ref=a[0];loc=G.glGetUniformLocation(programs[ref['p']],ref['n'].encode())
  if op=='uniform1f':G.glUniform1f(loc,a[1])
  elif op=='uniform1i':G.glUniform1i(loc,a[1])
  elif op=='uniform3fv':vals=(F*len(a[1]))(*a[1]);G.glUniform3fv(loc,1,vals)
  else:vals=(F*len(a[2]))(*a[2]);G.glUniformMatrix4fv(loc,1,0,vals)
 elif op=='vertexAttribPointer':G.glVertexAttribPointer(a[0],a[1],a[2],a[3],a[4],P(a[5]))
 elif op=='enableVertexAttribArray':G.glEnableVertexAttribArray(*a)
 elif op=='disableVertexAttribArray':G.glDisableVertexAttribArray(*a)
 elif op=='vertexAttrib2f':G.glVertexAttrib2f(*a)
 elif op=='vertexAttrib3f':G.glVertexAttrib3f(*a)
 elif op=='activeTexture':G.glActiveTexture(*a)
 elif op=='bindTexture' and a[1] in texture_ids:G.glBindTexture(a[0],texture_ids[a[1]])
 elif op=='drawArrays':G.glDrawArrays(*a)
 elif op=='clear':G.glClear(*a)
 elif op=='viewport':G.glViewport(*a)
 elif op=='enable':G.glEnable(*a)
 elif op=='disable':G.glDisable(*a)
 elif op=='depthFunc':G.glDepthFunc(*a)
 elif op=='depthMask':G.glDepthMask(*a)
 elif op=='blendFunc':G.glBlendFunc(*a)
 elif op=='clearColor':G.glClearColor(*a)
G.glGetError.restype=U;error=G.glGetError();assert error==0,hex(error)
pixels=np.empty((540,960,4),dtype=np.uint8);G.glReadPixels(0,0,960,540,0x1908,0x1401,P(pixels.ctypes.data));path=Path('screenshots')/(sys.argv[1]+'.png');path.parent.mkdir(exist_ok=True);Image.fromarray(np.flipud(pixels)).convert('RGB').save(path);print(path,round(pixels[:,:,:3].std(),1))
