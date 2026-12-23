import sys;from bake import *;import time
from PIL import Image
from scipy.ndimage import distance_transform_edt,gaussian_filter
VIEWS=8;half=.27;low=-.02;high=1.03;cw,ch=512,1024
key,name,node,H,fat=sys.argv[1:];H=float(H);fat=float(fat)
clear();o=load(name)
for n,q in list(o.items()):
    if n!=node:bpy.data.objects.remove(q)
q=o[node];q.location=(0,0,0)
me=q.data;ti=[i for i,m in enumerate(me.materials) if 'trunk' in m.name]
if ti and fat!=1:
    n=len(me.vertices);co=np.empty(n*3,'f4');me.vertices.foreach_get('co',co);co=co.reshape(-1,3);mi=np.empty(len(me.polygons),'i4');me.polygons.foreach_get('material_index',mi);lv=np.empty(len(me.loops),'i4');me.loops.foreach_get('vertex_index',lv);v=np.unique(lv.reshape(-1,3)[mi==ti[0]])
    up=2 if np.ptp(co[:,2])>np.ptp(co[:,1]) else 1;ho=[k for k in range(3) if k!=up];z=co[v,up];b=np.linspace(z.min(),z.max(),60);c=np.array([co[v][np.abs(z-x)<.4][:,ho].mean(0) if (np.abs(z-x)<.4).any() else (0,0) for x in b])
    for a,h in enumerate(ho):cc=np.interp(z,b,c[:,a]);co[v,h]=cc+(co[v,h]-cc)*fat
    me.vertices.foreach_set('co',co.ravel());me.update()
s,cam=setup(cw,ch,12)
C=np.zeros((ch,cw*VIEWS,4),'f4');N=np.zeros((ch,cw*VIEWS,4),'f4');t=time.time()
yy=(np.arange(ch)[::-1]+.5)/ch*(high-low)+low;xx=((np.arange(cw)+.5)/cw*2-1)*half
for k in range(VIEWS):
    a=k/VIEWS*2*np.pi
    # the cell is wider than the picture is tall would suggest: squeeze with pixel aspect
    s.render.pixel_aspect_x=(2*half/cw)/((high-low)/ch);s.render.pixel_aspect_y=1
    r=shot(s,cam,(0,0,(low+high)/2*H),(np.sin(a),-np.cos(a),0),1,1);break
print('aspect',s.render.pixel_aspect_x)
s.render.pixel_aspect_x=1;q.scale=(1,1,1)
for k in range(VIEWS):
    a=k/VIEWS*2*np.pi
    cam.data.sensor_fit='VERTICAL'
    s.render.pixel_aspect_x=max(1,(2*half/cw)/((high-low)/ch));s.render.pixel_aspect_y=max(1,((high-low)/ch)/(2*half/cw))
    r=shot(s,cam,(0,0,(low+high)/2*H),(np.sin(a),-np.cos(a),0),1,(high-low)*H,ao=.5)
    al=np.clip(r[0][...,3],0,1);f=lambda q:q[...,:3]/np.maximum(q[...,3:],.02)
    c=np.clip(f(r[0]),0,1)**(1/2.2);n=f(r[1])*2-1;n=np.stack([n[...,0],n[...,2],-n[...,1]],-1);ao=f(r[2])[...,0]
    d=gaussian_filter(al,14);inside=np.clip(d,0,1)
    wid=.20 if key!='young' else .26;u=np.clip(xx/wid,-1,1)[None,:].repeat(ch,0);w=np.sqrt(1-u*u*.9);puff=np.stack([u*np.cos(a)+w*np.sin(a),np.full_like(u,.45),-u*np.sin(a)+w*np.cos(a)],-1);puff/=np.linalg.norm(puff,axis=-1,keepdims=True)
    n=n*.55+puff*.75;n/=np.maximum(np.linalg.norm(n,axis=-1,keepdims=True),1e-3)
    m=al>.3;j=distance_transform_edt(~m,return_indices=True)[1];c=c[j[0],j[1]];n=n[j[0],j[1]];ao=ao[j[0],j[1]]
    nv=np.stack([n[...,0]*np.cos(a)-n[...,2]*np.sin(a),n[...,1]],-1)
    al[:,:3]=al[:,-3:]=0;al[:2]=0
    C[:,k*cw:(k+1)*cw]=np.concatenate([c,al[...,None]],-1);N[:,k*cw:(k+1)*cw]=np.concatenate([nv*.5+.5,ao[...,None],ao[...,None]*0+1],-1)
np.savez_compressed(f'far_{key}.npz',C=(C*255).astype('u1'),N=(np.clip(N,0,1)*255).astype('u1'));print(key,round(time.time()-t))
