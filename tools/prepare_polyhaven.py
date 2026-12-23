"""Turn CC0 Poly Haven glTF scans into compact static meshes for our WebGL renderer.

Run with Blender: blender -b -t 2 --python tools/prepare_polyhaven.py
Each vertex is x,y,z,nx,ny,nz,u,v (little-endian float32). Meshes are
centered in X/Z, grounded at Y=0 and normalized to unit maximum dimension.
"""
import bpy, mathutils, os, struct
from array import array

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
ASSETS = os.path.join(ROOT, 'assets', 'polyhaven')

for name, target in [('rock_09', 4500), ('boulder_01', 6000),
                     ('mountainside', 12000), ('dead_tree_trunk_02', 5500)]:
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    bpy.ops.import_scene.gltf(filepath=os.path.join(ASSETS, name, name+'.gltf'))
    obj=next(o for o in bpy.context.scene.objects if o.type=='MESH')
    bpy.context.view_layer.objects.active=obj
    obj.select_set(True)
    tri_before=len(obj.data.polygons)
    if tri_before > target:
        modifier=obj.modifiers.new('game_lod','DECIMATE')
        modifier.ratio=target/tri_before
        bpy.ops.object.modifier_apply(modifier=modifier.name)
    mesh=obj.data
    mesh.calc_loop_triangles()
    uv=mesh.uv_layers.active.data
    normal_mat=obj.matrix_world.to_3x3().inverted().transposed()
    def world(v):
        p=obj.matrix_world @ v
        return (p.x,p.z,-p.y)
    pts=[world(v.co) for v in mesh.vertices]
    mins=[min(p[i] for p in pts) for i in range(3)]
    maxs=[max(p[i] for p in pts) for i in range(3)]
    scale=max(maxs[i]-mins[i] for i in range(3))
    center=((mins[0]+maxs[0])/2,mins[1],(mins[2]+maxs[2])/2)
    out=array('f')
    for tri in mesh.loop_triangles:
        for li in tri.loops:
            loop=mesh.loops[li]
            p=pts[loop.vertex_index]
            n=normal_mat @ mesh.corner_normals[li].vector
            n.normalize()
            tex=uv[li].uv
            out.extend(((p[0]-center[0])/scale,(p[1]-center[1])/scale,
                        (p[2]-center[2])/scale,n.x,n.z,-n.y,tex.x,1-tex.y))
    with open(os.path.join(ASSETS,name,'game_mesh.bin'),'wb') as f:out.tofile(f)
    print(name,'triangles',tri_before,'->',len(mesh.loop_triangles),'dimensions',tuple(round(maxs[i]-mins[i],3) for i in range(3)),flush=True)
