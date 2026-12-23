import bpy,sys,math,mathutils,numpy as np,os,OpenEXR
def clear():bpy.ops.wm.read_factory_settings(use_empty=True)
def load(name):
    bpy.ops.import_scene.gltf(filepath=f'm/{name}/{name}.gltf');rig(0);return {o.name:o for o in bpy.data.objects if o.type=='MESH'}
SW=[]
def rig(ao_dist):
    """each material: emission of [color, normal, ao] chosen by a value node, cut by alpha"""
    SW.clear()
    for m in bpy.data.materials:
        if not m.node_tree:continue
        t=m.node_tree;N=t.nodes;L=t.links;p=next((n for n in N if n.type=='BSDF_PRINCIPLED'),None);out=next((n for n in N if n.type=='OUTPUT_MATERIAL'),None)
        if not p:continue
        def src(i):
            s=p.inputs[i];return s.links[0].from_socket if s.links else None
        col,al,nor=src('Base Color'),src('Alpha'),src('Normal')
        em=[N.new('ShaderNodeEmission') for _ in range(3)]
        if col:L.new(col,em[0].inputs[0])
        else:em[0].inputs[0].default_value=p.inputs['Base Color'].default_value
        g=N.new('ShaderNodeNewGeometry');ns=nor or g.outputs['Normal']
        a=N.new('ShaderNodeVectorMath');a.operation='MULTIPLY_ADD';a.inputs[1].default_value=(.5,)*3;a.inputs[2].default_value=(.5,)*3;L.new(ns,a.inputs[0]);L.new(a.outputs[0],em[1].inputs[0])
        ao=N.new('ShaderNodeAmbientOcclusion');ao.samples=8;ao.name='AOX';ao.inputs['Distance'].default_value=.6;L.new(ao.outputs['AO'],em[2].inputs[0])
        v=N.new('ShaderNodeValue');v.name='SW';SW.append(v.outputs[0])
        def mix(f_thr,s1,s2):
            c=N.new('ShaderNodeMath');c.operation='GREATER_THAN';c.inputs[1].default_value=f_thr;L.new(v.outputs[0],c.inputs[0]);x=N.new('ShaderNodeMixShader');L.new(c.outputs[0],x.inputs[0]);L.new(s1,x.inputs[1]);L.new(s2,x.inputs[2]);return x.outputs[0]
        sh=mix(1.5,mix(.5,em[0].outputs[0],em[1].outputs[0]),em[2].outputs[0])
        if al:
            cut=N.new('ShaderNodeMath');cut.operation='GREATER_THAN';cut.inputs[1].default_value=.4;L.new(al,cut.inputs[0]);tr=N.new('ShaderNodeBsdfTransparent');x=N.new('ShaderNodeMixShader');L.new(cut.outputs[0],x.inputs[0]);L.new(tr.outputs[0],x.inputs[1]);L.new(sh,x.inputs[2]);sh=x.outputs[0]
        L.new(sh,out.inputs['Surface'])
def setup(w,h,spp=16):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=spp;s.cycles.use_denoising=False;s.cycles.max_bounces=0;s.cycles.transparent_max_bounces=64;s.cycles.use_adaptive_sampling=False
    s.render.film_transparent=True;size(s,w,h);s.view_settings.view_transform='Raw';s.cycles.filter_width=1.2
    s.render.image_settings.media_type='IMAGE';s.render.image_settings.file_format='OPEN_EXR';s.render.image_settings.color_mode='RGBA'
    s.render.use_persistent_data=True
    c=bpy.data.cameras.new('c');c.type='ORTHO';o=bpy.data.objects.new('c',c);s.collection.objects.link(o);s.camera=o;return s,o
def size(s,w,h):s.render.resolution_x=int(w);s.render.resolution_y=int(h);s.render.resolution_percentage=100
def shot(s,cam,center,direction,width,height,up=(0,0,1),kinds=(0,1,2),ao=.6):
    d=mathutils.Vector(direction).normalized();cam.data.ortho_scale=max(width,height);cam.data.clip_end=1000
    x=mathutils.Vector(up).cross(d).normalized();y=d.cross(x);m=mathutils.Matrix((x,y,d)).transposed().to_4x4();m.translation=mathutils.Vector(center)+d*100;cam.matrix_world=m
    out=[]
    for k in kinds:
        for v in SW:v.default_value=k
        for mt in bpy.data.materials:
            if mt.node_tree and 'AOX' in mt.node_tree.nodes:mt.node_tree.nodes['AOX'].inputs['Distance'].default_value=ao
        s.render.filepath='/tmp/bake%d.exr'%os.getpid();bpy.ops.render.render(write_still=True)
        c=OpenEXR.File(s.render.filepath,separate_channels=True).channels();n=lambda q:next(v.pixels for a,v in c.items() if a.split('.')[-1]==q)
        out.append(np.stack([n(q) for q in 'RGBA'],-1).astype('f4'))
    return out  # premultiplied; normals in world space *.5+.5
