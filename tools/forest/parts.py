import json,numpy as np,sys
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
CT={5126:'<f4',5125:'<u4',5123:'<u2'};NC={'VEC3':3,'VEC2':2,'SCALAR':1,'VEC4':4}
def prims(name,node):
    g=json.load(open(f'm/{name}/{name}.gltf'));buf=np.fromfile(f"m/{name}/{g['buffers'][0]['uri']}",'u1')
    def acc(i):
        a=g['accessors'][i];b=g['bufferViews'][a['bufferView']];n=NC[a['type']];o=b.get('byteOffset',0)+a.get('byteOffset',0);d=np.dtype(CT[a['componentType']])
        st=b.get('byteStride',0)
        assert st in(0,n*d.itemsize);return buf[o:o+a['count']*n*d.itemsize].view(d).reshape(-1,n) if n>1 else buf[o:o+a['count']*d.itemsize].view(d)
    nd=next(n for n in g['nodes'] if n['name']==node)
    return {g['materials'][p['material']]['name']:dict(p=acc(p['attributes']['POSITION']),n=acc(p['attributes']['NORMAL']),uv=acc(p['attributes']['TEXCOORD_0']) if 'TEXCOORD_0' in p['attributes'] else None,i=acc(p['indices']).reshape(-1,3)) for p in g['meshes'][nd['mesh']]['primitives']}
def weld(p):
    q=np.round(p*2000).astype('i8');_,inv=np.unique(q,axis=0,return_inverse=True);return inv.reshape(-1)
def comps(m):
    w=weld(m['p']);n=w.max()+1;t=w[m['i']];r=np.r_[t[:,0],t[:,1]];c=np.r_[t[:,1],t[:,2]]
    k,l=connected_components(coo_matrix((np.ones(len(r),'u1'),(r,c)),(n,n)),False);return k,l[w]
if __name__=='__main__':
    for name,node in [a.split(':') for a in sys.argv[1:]]:
        for k,m in prims(name,node).items():
            n,l=comps(m);cnt=np.bincount(l);o=np.argsort(-cnt)[:6]
            print(node,k,len(m['i']),'comps',n,[(int(cnt[j]),np.round(m['p'][l==j].min(0),1).tolist(),np.round(m['p'][l==j].max(0),1).tolist()) for j in o])
