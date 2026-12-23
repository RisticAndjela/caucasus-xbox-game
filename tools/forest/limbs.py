import numpy as np,sys,pickle;from parts import prims,comps
from scipy.spatial import cKDTree
def split(name,node,trunkR=.3,minlen=.3):
    P=prims(name,node);keys=list(P);tr=next((k for k in keys if 'trunk' in k),None);bark=next(k for k in keys if k.endswith('bark') or k.endswith('branches') );tw=next(k for k in keys if 'twig' in k);dead=next(k for k in keys if 'dead' in k)
    b=P[bark];n,l=comps(b)
    if tr is None: # sapling: trunk is the biggest part
        big=np.argmax([np.ptp(b['p'][l==j,1]) for j in range(n)]);trunk=dict(p=b['p'],n=b['n'],uv=b['uv'],i=b['i'][l[b['i'][:,0]]==big]);tl=big
    else:trunk=P[tr];tl=-1
    tp=trunk['p'][np.unique(trunk['i'])];ys=np.linspace(tp[:,1].min(),tp[:,1].max(),40);ax=np.array([tp[np.abs(tp[:,1]-y)<.35][:,[0,2]].mean(0) if (np.abs(tp[:,1]-y)<.35).any() else (np.nan,np.nan) for y in ys])
    axis=lambda y:np.stack([np.interp(y,ys,ax[:,0]),np.interp(y,ys,ax[:,1])],-1)
    rad=lambda q:np.linalg.norm(q[:,[0,2]]-axis(q[:,1]),axis=1)
    C=[np.where(l==j)[0] for j in range(n)];parent=-np.ones(n,int);prim=[]
    for j,v in enumerate(C):
        if j==tl:continue
        r=rad(b['p'][v])
        if r.min()<trunkR*np.interp(b['p'][v][:,1].mean(),[ys[0],ys[-1]],[1.3,.45]):prim.append(j);parent[j]=j
    for _ in range(5):
        own=np.concatenate([C[j] for j in range(n) if parent[j]>=0]);lab=np.concatenate([np.full(len(C[j]),parent[j]) for j in range(n) if parent[j]>=0]);T=cKDTree(b['p'][own])
        for j in range(n):
            if parent[j]<0 and j!=tl:
                d,i=T.query(b['p'][C[j]]);k=np.argmin(d)
                if d[k]<.12:parent[j]=lab[i[k]]
    own=np.concatenate([C[j] for j in range(n) if parent[j]>=0]);lab=np.concatenate([np.full(len(C[j]),parent[j]) for j in range(n) if parent[j]>=0]);T=cKDTree(b['p'][own])
    t=P[tw];cen=t['p'][t['i']].mean(1);d,i=T.query(cen,workers=-1);tl_=lab[i]
    out=[]
    order=np.argsort(tl_,kind='stable');st=np.searchsorted(tl_[order],np.arange(n+1))
    for j in prim:
        ti=t['i'][order[st[j]:st[j+1]]];kids=[k for k in range(n) if parent[k]==j];bi=b['i'][np.isin(l[b['i'][:,0]],kids)]
        q=b['p'][C[j]];r=rad(q);base=q[r<=r.min()+.05].mean(0);
        pts=np.concatenate([t['p'][ti.reshape(-1)],b['p'][bi.reshape(-1)]]);dist=np.linalg.norm(pts-base,axis=1);far=pts[dist>np.quantile(dist,.985)].mean(0)
        if np.linalg.norm(far-base)<minlen:continue
        out.append(dict(base=base,tip=far,len=float(np.linalg.norm(far-base)),twig=ti,bark=bi,spine=q))
    return P,dict(trunk=trunk,bark=b,twig=t,dead=P[dead],names=(bark,tw,dead,tr),axis=(ys,ax)),out
if __name__=='__main__':
    for a in sys.argv[1:]:
        name,node,R=a.split(':');P,S,L=split(name,node,float(R));print(node,'limbs',len(L),'twigs used',sum(len(x['twig']) for x in L)/len(S['twig']['i']),np.round(sorted(x['len'] for x in L)[::max(1,len(L)//12)],2),'tris/limb',int(np.median([len(x['twig']) for x in L])))
        pickle.dump((S,L),open(f'{node}.pkl','wb'))
