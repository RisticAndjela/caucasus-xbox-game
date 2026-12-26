"""Puts the seven and three lost shoes into assets/dead: fallen.bin (as tools/forest/trees.py writes it), fallen.webp, fallen_n.webp.

    python pack.py <work folder of bodies.py>
"""
import json, struct, sys
from pathlib import Path
import bpy, pickle, numpy as np
from PIL import Image
from bodies import DEAD, SIZE
def write(path, meshes):
    head={};blob=b''
    for n,v in meshes.items():
        v=np.asarray(v,'f8');lo=v[:,:3].min(0);hi=v[:,:3].max(0);u0=v[:,6:8].min(0);u1=v[:,6:8].max(0);k=np.zeros(len(v),dtype=[('p','<u2',3),('c','<u2'),('uv','<u2',2),('n','i1',3),('x','i1')])
        k['p']=np.round((v[:,:3]-lo)/(hi-lo)*65535);k['c']=np.round(np.clip(v[:,8],0,1)*65535);k['uv']=np.round((v[:,6:8]-u0)/np.maximum(u1-u0,1e-6)*65535);k['n']=np.round(v[:,3:6]/np.linalg.norm(v[:,3:6],axis=1,keepdims=True)*127)
        head[n]=dict(at=len(blob),count=len(v),lo=lo.round(5).tolist(),hi=hi.round(5).tolist(),uv0=u0.round(5).tolist(),uv1=u1.round(5).tolist());blob+=k.tobytes()
    h=json.dumps(head).encode();h+=b' '*(-(len(h)+4)%4);open(path,'wb').write(struct.pack('<I',len(h))+h+blob);print(path,len(blob)//1024,'KB',{n:len(v)//3 for n,v in meshes.items()})
def corners(p, t, uv, cell, tris):
    used, i = np.unique(t, return_inverse=True); i = i.reshape(-1, 3); me = bpy.data.meshes.new('m'); me.from_pydata(p[used].tolist(), [], i.tolist()); l = me.uv_layers.new(); l.data.foreach_set('uv', uv.reshape(-1).astype('f4')); o = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(o)
    if len(t) > tris: d = o.modifiers.new('d', 'DECIMATE'); d.ratio = tris / len(t); d.use_collapse_triangulate = True; me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    me.calc_loop_triangles(); co = np.array([x.co for x in me.vertices]); T = np.array([x.vertices for x in me.loop_triangles]); L = np.array([x.loops for x in me.loop_triangles]); U = np.array([x.uv for x in me.uv_layers[0].data])[L]
    f = np.cross(co[T[:, 1]] - co[T[:, 0]], co[T[:, 2]] - co[T[:, 0]]); n = np.zeros_like(co)
    for c in range(3): np.add.at(n, T[:, c], f)
    n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9); a = co[T].reshape(-1, 3); b = n[T].reshape(-1, 3); U = U.reshape(-1, 2).clip(.001, .999); x, y = cell
    return np.column_stack([a[:, 0], a[:, 2], -a[:, 1], b[:, 0], b[:, 2], -b[:, 1], (x + U[:, 0]) / 4, (y + U[:, 1]) / 2, np.ones(len(a))])
G = str(Path(__file__).parent.parent.parent / 'assets/dead') + '/'; work = sys.argv[1]; C = Image.new('RGB', (4096, 2048)); N = Image.new('RGB', (4096, 2048), (128, 128, 255)); out = {}
for i, name in enumerate(DEAD):
    v, t, uv, p, nm = pickle.load(open(f'{work}/{name}.pkl', 'rb')); cell = i % 4, i // 4; C.paste(Image.open(f'{work}/{name}.png'), (cell[0] * SIZE, cell[1] * SIZE)); N.paste(nm, (cell[0] * SIZE, cell[1] * SIZE))
    out[name] = corners(p, t, uv, cell, 5200); out[name + '_lite'] = corners(p, t, uv, cell, 1900)
    if name in ('dj', 'prone', 'camera'):
        q = v[t]; k = (q[:, :, 2].max(1) < .125) & (q[:, :, 0].min(1) > .015); s = v - np.array([*((q[k].reshape(-1, 3).min(0) + q[k].reshape(-1, 3).max(0)) / 2)[:2], 0]); out['shoe_' + name] = corners(s, t[k], uv[k], cell, 420)
write(G + 'fallen.bin', out); C.save(G + 'fallen.webp', quality=82, method=6); N.resize((2048, 1024), 3).save(G + 'fallen_n.webp', quality=82, method=6)
