import bpy,sys,os,math,struct
from mathutils import Vector
name,src,dest=sys.argv[-3:];bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=src);bpy.context.view_layer.update()
obj=next(o for o in bpy.data.objects if o.type=='MESH' and len(o.data.vertices)>100)
arm=next((o for o in bpy.data.objects if o.type=='ARMATURE'),None)
if arm: arm.animation_data_create()
mat=obj.data.materials[0];tex=next(n.image for n in mat.node_tree.nodes if n.type=='TEX_IMAGE' and n.image and ('color' in n.image.name.lower() or 'diffuse' in n.image.name.lower()))
os.makedirs(dest,exist_ok=True)
with open(os.path.join(dest,'color.png'),'wb') as f:f.write(bytes(tex.packed_file.data))
scene=bpy.context.scene
frames=[]
if arm:
 for label,count in [('walk',8),('idle',4)]:
  action=next(a for a in bpy.data.actions if a.name.lower().startswith(label+'_'));arm.animation_data.action=action
  start,end=action.frame_range
  for j in range(count):frames.append((action,start+(end-start)*j/count,label,j,count))
else:
 for j in range(8):frames.append((None,j,'horse',j,8))
 for j in range(4):frames.append((None,0,'still',j,4))
base=None
with open(os.path.join(dest,'frames.bin'),'wb') as output:
 for action,frame,label,index,count in frames:
  if arm:arm.animation_data.action=action;scene.frame_set(int(frame),subframe=frame%1)
  deps=bpy.context.evaluated_depsgraph_get();ev=obj.evaluated_get(deps);mesh=ev.to_mesh();mesh.calc_loop_triangles();uv=mesh.uv_layers.active.data;matrix=ev.matrix_world;normalmatrix=matrix.to_3x3().inverted().transposed()
  points=[matrix@v.co for v in mesh.vertices]
  if base is None:base=min(p.z for p in points)
  # The static horse is given a small gait by bending lower-leg vertices about their hip line.
  if name=='horse' and label=='horse':
   a=math.sin(index/count*2*math.pi)
   for p in points:
    height=p.z-base
    if height<.82:
     w=max(0.,min(1.,(.82-height)/.48));front=1 if p.y<0 else -1;side=1 if p.x<0 else -1
     p.y+=a*front*side*.19*w;p.z+=abs(a)*.055*w
  # A simple procedural stride for the static CC0 creature, baked for the WebGL prototype.
  if name=='monster' and label=='horse':
   wave=math.sin(index/count*2*math.pi)
   for p in points:
    h=p.z-base
    if h<1.0:
     w=max(0.,min(1.,(1.0-h)/.65));side=1 if p.x>=0 else -1
     p.y+=wave*side*.16*w;p.z+=abs(wave)*.025*w
    elif abs(p.x)>.28:
     w=max(0.,min(1.,(abs(p.x)-.28)/.22));p.y-=wave*(1 if p.x>=0 else -1)*.09*w
  vals=[]
  for tri in mesh.loop_triangles:
   for li in tri.loops:
    loop=mesh.loops[li];p=points[loop.vertex_index];n=(normalmatrix@mesh.vertices[loop.vertex_index].normal).normalized();u,v=uv[li].uv
    vals.extend((p.x,p.z-base,-p.y,n.x,n.z,-n.y,u,1-v))
  output.write(struct.pack('<%sf'%len(vals),*vals));ev.to_mesh_clear()
  print('BAKED',name,label,index,'vertices',len(vals)//8,flush=True)
