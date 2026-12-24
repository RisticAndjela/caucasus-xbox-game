# Static CC0 animal -> game frames with a procedural gait: in.glb out height triangles kind [belly height in m]
import bpy,sys,os,json,math,numpy as np
from PIL import Image
f,out,HT,TR,kind=sys.argv[sys.argv.index('--')+1:][:5];HT=float(HT);TR=int(TR);os.makedirs(out,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f);S=bpy.context.scene;S.view_layers[0].update()
F=max((o for o in S.objects if o.type=='MESH'),key=lambda o:len(o.data.vertices));F.data.transform(F.matrix_world);F.parent=None;F.matrix_world.identity();bpy.context.view_layer.objects.active=F;F.select_set(True)
import bmesh
b=bmesh.new();b.from_mesh(F.data);bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-5);b.to_mesh(F.data);b.free()
F.data.calc_loop_triangles();m=F.modifiers.new('d','DECIMATE');m.ratio=min(1,TR/len(F.data.loop_triangles));bpy.ops.object.modifier_apply(modifier='d');bpy.ops.object.shade_smooth()
for mat in F.data.materials:
  p=next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
  def img(sock):
    st=[l.from_node for l in p.inputs[sock].links];
    while st:
      n=st.pop()
      if n.type=='TEX_IMAGE':return n.image
      st+=[l.from_node for i in n.inputs for l in i.links]
  for sock,name in(('Base Color','color.png'),('Normal','normal.jpg')):
    i=img(sock)
    if i:
      t=out+'/_t';open(t,'wb').write(bytes(i.packed_file.data));im=Image.open(t).convert('RGB');print(name,im.size);im.save(out+'/'+name,**({'quality':93} if name[0]=='n' else {}));os.remove(t)
  break
me=F.data;me.calc_loop_triangles();V=np.array([v.co for v in me.vertices]);V[:,2]-=V[:,2].min();V*=HT/V[:,2].max();V[:,1]-=(V[:,1].min()+V[:,1].max())/2;V[:,0]-=np.median(V[:,0])
Ln=np.ptp(V[:,1]);T=np.array([tuple(t.vertices) for t in me.loop_triangles]);L=np.array([tuple(t.loops) for t in me.loop_triangles]).ravel();uv=np.empty(len(me.loops)*2,'f4');me.uv_layers.active.data.foreach_get('uv',uv);uv=uv.reshape(-1,2)[L]
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
bird=kind=='bird';TAIL=float(os.environ.get('TAIL','9'))
mid=V[(abs(V[:,1])<.10*Ln)];belly=mid[:,2].min() if not bird else HT*.24
A=sys.argv[sys.argv.index('--')+1:]
if len(A)>5:belly=float(A[5])
low=V[V[:,2]<belly*.35]
if bird:low=low[low[:,1]<.09*Ln]
yf=np.median(low[low[:,1]<=(low[:,1].mean() if bird else 0)][:,1]);yb=np.median(low[low[:,1]>=(low[:,1].mean() if bird else 0)][:,1]);yc=(yf+yb)/2;print('belly',round(float(belly),3),'legs',round(float(yf),2),round(float(yb),2),'len',round(float(Ln),2))
def frame(k,i,n):
  P=V.copy();w=2*math.pi*i/n
  if k=='walk':
    top=belly*(1.12 if not bird else 1.0)
    for s in(1,-1):
      for fr in((0,1) if not bird else (0,)):
        ph=w+(0 if s>0 else math.pi)+(math.pi if fr else 0)+(.5 if fr else 0);sel=(V[:,0]*s>=0)&((V[:,1]<yc) if fr==0 else (V[:,1]>=yc))&(V[:,1]<yb+TAIL) if not bird else (V[:,0]*s>=0)&(V[:,1]<.09*Ln)
        pv=(yf if fr==0 else yb) if not bird else np.median(low[:,1]);z=V[:,2];a=math.sin(ph)*(float(os.environ.get('STEP','.36')) if not bird else .32);lift=max(0,math.cos(ph))*(.75 if not bird else .6)
        g=ss(z,top,top*.62)*sel;kz=top*.48;y=P[:,1]-pv;zz=P[:,2]-kz;kk=ss(z,kz*1.25,kz*.75)*sel*lift*(1 if not bird else .0)
        y1=y*np.cos(kk)-zz*np.sin(kk);z1=y*np.sin(kk)+zz*np.cos(kk);y=y1*1.0;zq=z1+kz-top
        aa=a*g;P[:,1]=pv+y*np.cos(aa)+zq*np.sin(aa);P[:,2]=top-y*np.sin(aa)+zq*np.cos(aa)
    up=ss(V[:,2],belly*.7,belly*1.3);P[:,2]+=up*HT*.012*math.cos(2*w);P[:,0]+=up*HT*.010*math.sin(w)
  hy=V[:,1].min();hw=ss(V[:,1],hy+(.36 if not bird else .60)*Ln,hy+(.17 if not bird else .30)*Ln)*ss(V[:,2],HT*(.42 if not bird else .62),HT*(.62 if not bird else .80))
  yw=(.34 if bird else .24)*math.sin(w) if k=='idle' else .05*math.sin(w);pt=(.05 if k=='walk' else .03)*math.sin(2*w)
  py=hy+(.33 if not bird else .45)*Ln;x,y=P[:,0].copy(),P[:,1]-py;a=yw*hw;P[:,0]=x*np.cos(a)-y*np.sin(a);y=x*np.sin(a)+y*np.cos(a);P[:,1]=py+y;P[:,2]+=-y*pt*hw
  if k=='idle':P[:,0]*=1+.012*math.sin(w)*ss(V[:,2],belly*.8,belly*1.2)
  P[:,2]-=P[:,2].min();return P
B=[]
with open(out+'/frames.bin','wb') as o:
  for k,n in(('walk',8),('idle',4)):
    for i in range(n):
      P=frame(k,i,n);fn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);N=np.zeros_like(P)
      for c in range(3):np.add.at(N,T[:,c],fn)
      N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9);p=P[T.ravel()];q=N[T.ravel()];r=np.column_stack([p[:,0],p[:,2],-p[:,1],q[:,0],q[:,2],-q[:,1],uv[:,0],1-uv[:,1]]).astype('<f4');r.tofile(o);B.append([r[:,:3].min(0).round(2).tolist(),r[:,:3].max(0).round(2).tolist()])
      if (k,i) in(('walk',0),('walk',2),('idle',1)):
        me.vertices.foreach_set('co',P.ravel().astype('f4'));me.update();bpy.ops.wm.save_as_mainfile(filepath=f'{out}_{k}{i}.blend',copy=True)
json.dump({'count':len(L),'frames':{'walk':[0,8],'idle':[8,4]},'bounds':B[8]},open(out+'/meta.json','w'),indent=1);print('EXPORT',len(L),B[8])
