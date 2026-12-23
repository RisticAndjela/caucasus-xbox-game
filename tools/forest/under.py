import sys;import bake;from bake import *;from bake_limbs import finish;import random
from PIL import Image
from scipy.ndimage import distance_transform_edt
def load2(name,dry=False):
    before=set(bpy.data.materials);bo=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f'm/{name}/{name}.gltf')
    for m in set(bpy.data.materials)-before:
        t=m.node_tree
        if not t:continue
        p=next((n for n in t.nodes if n.type=='BSDF_PRINCIPLED'),None)
        if not p:continue
        im=t.nodes.new('ShaderNodeTexImage');im.image=bpy.data.images.load(f'm/{name}/alpha.png');im.image.colorspace_settings.name='Non-Color';t.links.new(im.outputs[0],p.inputs['Alpha'])
        if dry:
            c=t.nodes.new('ShaderNodeTexImage');c.image=bpy.data.images.load(f'm/{name}/dry.jpg');t.links.new(c.outputs[0],p.inputs['Base Color'])
    out=[o for o in set(bpy.data.objects)-bo if o.type=='MESH']
    for o in out:o.location=(1000,0,0);o.name=('D' if dry else 'G')+o.name
    return sorted(out,key=lambda o:o.name)
def put(o,x,y,s,rz,tilt=0,ty=0):
    c=o.copy();bpy.context.scene.collection.objects.link(c);c.rotation_mode='XYZ';b=[mathutils.Vector(q) for q in o.bound_box];cx=(min(v.x for v in b)+max(v.x for v in b))/2;cy=(min(v.y for v in b)+max(v.y for v in b))/2;cz=(min(v.z for v in b)+max(v.z for v in b))/2
    return c,(cx,cy,cz)
def place(o,x,y,s,rz,tilt=0):
    c=o.copy();bpy.context.scene.collection.objects.link(c);me=[v.co for v in o.data.vertices];M0=o.matrix_world.to_3x3()
    P=[M0@v for v in me];cx=sum(p.x for p in P)/len(P);cy=sum(p.y for p in P)/len(P);z0=min(p.z for p in P)
    M=mathutils.Matrix.Translation((x,y,0))@mathutils.Matrix.Rotation(tilt,4,'Y')@mathutils.Matrix.Rotation(rz,4,'Z')@mathutils.Matrix.Scale(s,4)@mathutils.Matrix.Translation((-cx,-cy,-z0))@M0.to_4x4();c.matrix_world=M
R=random.Random(3);cells=[];S=512
def cell(build,w,h,top=False):
    clear();build();rig(0);s,cam=setup(S,S,32);wide=w
    s.render.pixel_aspect_x=max(1,w/h);s.render.pixel_aspect_y=max(1,h/w);cam.data.sensor_fit='VERTICAL' if h>=w else 'HORIZONTAL'
    r=shot(s,cam,(0,0,h/2 if not top else 0),(0,-1,.0) if not top else (0,0,1),w,h,up=(0,0,1) if not top else (0,1,0),ao=.12);cells.append(finish(r,1 if top else 2));print(len(cells),flush=True)
def grass(dryshare,tall,n,w,smin,smax):
    def f():
        a=load2('grass_medium_01')+load2('grass_medium_01',True);pick=lambda d:[o for o in a if o.name.startswith('D' if d else 'G') and any(k in o.name for k in tall)]
        for i in range(n):
            q=pick(R.random()<dryshare);x=(R.random()-.5);x=x*w*(.86);place(R.choice(q),x,(R.random()-.5)*.16,(smin+(smax-smin)*R.random())*(1-.55*abs(x/w*2)**2),R.random()*6.28,(R.random()-.5)*.5+x*.5)
    return f
cell(grass(.75,('tall','mid'),46,.9,.8,1.45),.9,.45)
cell(grass(.25,('tall','mid','large'),50,.9,.75,1.35),.9,.40)
def g2():
    a=load2('grass_medium_02',True)+load2('grass_medium_02')
    for i in range(34):x=(R.random()-.5)*.48;place(R.choice(a),x,(R.random()-.5)*.2,.5+R.random()*.5,R.random()*6.28,x*.5)
cell(g2,.62,.30)
def fern():
    a=load2('fern_02');big=[o for o in a if '_b' in o.name or '_c' in o.name];place(big[0],0,0,1,.6);place(big[1],.1,.1,.8,2.2)
cell(fern,1.3,.5)
def ferntop():
    a=load2('fern_02');place([o for o in a if '_b' in o.name][0],0,0,1,.3)
cell(ferntop,1.2,1.2,True)
def shrub():
    a=load2('shrub_04')
    for i in range(16):x=(R.random()-.5)*.5;place(R.choice(a),x,(R.random()-.5)*.25,.8+R.random()*.7,R.random()*6.28,x*.6)
cell(shrub,.85,.42)
def nettle():
    a=load2('nettle_plant')+load2('nettle_plant',True)
    for i in range(18):x=(R.random()-.5)*.62;place(R.choice(a),x,(R.random()-.5)*.25,.8+R.random()*.4,R.random()*6.28,x*.3)
cell(nettle,.75,.42)
def bents():
    a=load2('grass_medium_01',True);q=[o for o in a if 'tall' in o.name]
    for i in range(22):x=(R.random()-.5)*.5;place(R.choice(q),x,(R.random()-.5)*.2,1.2+R.random()*1.1,R.random()*6.28,x*.7+(R.random()-.5)*.3)
cell(bents,.8,.62)
A=np.zeros((1024,2048,4),'f4');N=np.full((1024,2048,3),.5,'f4')
for i,(c,n) in enumerate(cells):
    x,y=i%4*S,i//4*S;m=c[...,3]>.3;j=distance_transform_edt(~m,return_indices=True)[1];c=c.copy();c[...,:3]=c[...,:3][j[0],j[1]];n=n[j[0],j[1]];c[:3,:,3]=0;c[:,:3,3]=c[:,-3:,3]=0
    A[y:y+S,x:x+S]=c;N[y:y+S,x:x+S]=n
Image.fromarray((np.clip(A,0,1)*255).astype('u1')).save('under.png');Image.fromarray((np.clip(N,0,1)*255).astype('u1')).save('under_n.png')
b=Image.new('RGB',(2048,1024),(150,150,150));q=Image.open('under.png');b.paste(q,mask=q.split()[3]);b.save('sheet.jpg')
