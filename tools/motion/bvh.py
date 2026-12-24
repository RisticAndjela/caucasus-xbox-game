"""Reads a BVH recording at 30 pictures a second: how every joint is turned, and where it is."""
import numpy as np
from scipy.spatial.transform import Rotation as R
def load(path):
    T=open(path).read().split('\n');names=[];par=[];off=[];chan=[];st=[];i=0;end=False
    while 'MOTION' not in T[i]:
        w=T[i].split()
        if not w: i+=1;continue
        if w[0] in('ROOT','JOINT'):names.append(w[1]);par.append(st[-1] if st else -1);cur=len(names)-1;chan.append([])
        elif w[0]=='End':cur=-2
        elif w[0]=='{':st.append(cur)
        elif w[0]=='}':st.pop()
        elif w[0]=='OFFSET' and st[-1]>=0:off.append([float(x) for x in w[1:4]])
        elif w[0]=='CHANNELS':chan[-1]=w[2:]
        i+=1
    n=int(T[i+1].split()[1]);dt=float(T[i+2].split()[2])
    D=np.array([[float(x) for x in l.split()] for l in T[i+3:i+3+n] if l.strip()]);step=max(1,round((1/30)/dt));D=np.concatenate([D[:1],D[1::step]])
    off=np.array(off);k=0;G=[];P=[]
    for j,c in enumerate(chan):
        v=D[:,k:k+len(c)];k+=len(c);pos=np.tile(off[j],(len(D),1));rc=[a for a in range(len(c)) if 'rot' in c[a]]
        if len(c)==6 and par[j]<0:pos=v[:,:3]
        q=R.from_euler(''.join(c[a][0] for a in rc),v[:,rc],degrees=True)
        if par[j]>=0:P.append(P[par[j]]+G[par[j]].apply(pos));G.append(G[par[j]]*q)
        else:P.append(pos);G.append(q)
    return dict(names=names,par=par,off=off,G={n:G[i] for i,n in enumerate(names)},P={n:P[i] for i,n in enumerate(names)},n=len(D))
