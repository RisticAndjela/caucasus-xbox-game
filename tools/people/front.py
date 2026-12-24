# straight front views of the heads, 26 cm wide, to read where eyes, nose and mouth are
import bpy,sys,json,math,os,numpy as np
root,out=sys.argv[1:3];N=sys.argv[3].split(',');W=.26;PX=400
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;info={}
for k,n in enumerate(N):
    c=json.load(open(f'{root}/{n}/meta.json'))['count'];a=np.fromfile(f'{root}/{n}/frames.bin','<f4').reshape(-1,c,8)[8]
    top=a[:,1].max();head=a[(a[:,1]>top-.24)];cx=float(np.median(head[:,0]));front=head[(abs(head[:,0]-cx)<.05)];cx=float(cx);cy=top-.17
    info[n]=(cx,float(cy));keep=np.repeat(a.reshape(-1,3,8)[:,:,1].max(1)>top-.36,3);a=a[keep]
    v=np.column_stack([a[:,0]-cx,-a[:,2],a[:,1]-cy]);me=bpy.data.meshes.new('m');me.from_pydata(v.tolist(),[],np.arange(len(v)).reshape(-1,3).tolist());u=me.uv_layers.new();u.data.foreach_set('uv',np.column_stack([a[:,6],1-a[:,7]]).astype('f4').ravel())
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;q=t.nodes.new('ShaderNodeTexImage');q.image=bpy.data.images.load(f'{root}/{n}/color.jpg');p=t.nodes['Principled BSDF'];t.links.new(q.outputs[0],p.inputs['Base Color']);p.inputs['Roughness'].default_value=.7;me.materials.append(m)
    me.normals_split_custom_set(np.column_stack([a[:,3],-a[:,5],a[:,4]]).tolist());o=bpy.data.objects.new('o',me);S.collection.objects.link(o);o.location=((k%4)*W*1.0,(k//4)*0,-(k//4)*W)
json.dump(info,open(out+'.json','w'))
C=min(4,len(N));R=-(-len(N)//4)
S.render.engine='CYCLES';S.cycles.samples=16;S.cycles.use_denoising=False;w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.8,.8,.8,1)
l=bpy.data.lights.new('l','SUN');l.energy=1.5;o=bpy.data.objects.new('l',l);S.collection.objects.link(o);o.rotation_euler=(.8,0,0)
c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=max(C,R)*W;o=bpy.data.objects.new('c',c);S.collection.objects.link(o);o.location=(W*(C-1)/2,-5,-W*(R-1)/2);o.rotation_euler=(math.pi/2,0,0);S.camera=o
S.render.resolution_x=PX*C;S.render.resolution_y=PX*R;S.view_settings.view_transform='Standard';S.render.image_settings.file_format='JPEG';S.render.filepath=out;bpy.ops.render.render(write_still=True)
from PIL import Image,ImageDraw
im=Image.open(out);d=ImageDraw.Draw(im)
for i in range(C*R):
    x,y=i%4*PX,i//4*PX
    if i<len(N):d.text((x+4,y+4),N[i],fill=(255,0,0))
    for g in range(0,PX,50):
        d.line([(x+g,y),(x+g,y+PX)],fill=(0,160,0) if g%100 else (255,0,0));d.line([(x,y+g),(x+PX,y+g)],fill=(0,160,0) if g%100 else (255,0,0))
im.save(out)
