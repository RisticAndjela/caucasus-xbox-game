import sys;from bake_limbs import *;import struct,json
rng=np.random.default_rng(4)
cells,info,cat,sides=pickle.load(open('limb_cells.pkl','rb'))
def picks():
    k=0
    for name,node,kind,count in SRC:
        S,Ls=pickle.load(open(node+'.pkl','rb'));Ls=[l for l in Ls if np.isfinite(l['len']) and len(l['twig'])>800]
        full=[len(l['twig'])/l['len']**2 for l in Ls];q=np.quantile(full,.35);good=sorted([l for l,f in zip(Ls,full) if f>=q],key=lambda l:l['len'])
        for i in range(count):
            l=good[int(round((i+.5)/count*(len(good)-1)))];F=frame(l);p=(S['twig']['p'][l['twig'].reshape(-1)][::7]-l['base'])@F.T/l['len'];b=(S['bark']['p'][l['bark'].reshape(-1)]-l['base'])@F.T/l['len'];p=np.r_[p,b]
            q=info[k];gx=np.linspace(q['x0'],q['x1'],7);gz=np.zeros((7,3));lo=np.zeros((7,3))
            for a,x in enumerate(gx):
                for c,y in enumerate((-.66,0,.66)):
                    near=(np.abs(p[:,0]-x)<.12)&(np.abs(p[:,1]-y*q['hw'])<.4*q['hw']);pp=p[near,2]
                    if len(pp)<6:pp=p[np.abs(p[:,0]-x)<.14,2]
                    if len(pp)<3:pp=np.zeros(3)
                    gz[a,c]=np.quantile(pp,.62);lo[a,c]=np.quantile(pp,.2)
            q['gz']=gz;q['lo']=lo;q['spine']=[(b[np.abs(b[:,0]-x)<.1][:,1:].mean(0) if (np.abs(b[:,0]-x)<.1).any() else np.zeros(2)) for x in np.linspace(0,.8,5)];k+=1
picks()
def uvcell(c,u,v): # u along, v across 0..1 (v=1 is +y, the top of the cell)
    x,y=c%4*1024,c//4*682;return ((x+u*1024)/4096,(y+(1-v)*682)/4096)
class Mesh:
    def __init__(s):s.v=[]
    def grid(s,P,UV,N,C):
        n,m=len(P),len(P[0])
        for i in range(n-1):
            for j in range(m-1):
                for a,b in ((0,0),(1,0),(1,1),(0,0),(1,1),(0,1)):s.v.append((*P[i+a][j+b],*N[i+a][j+b],*UV[i+a][j+b],C[i+a][j+b]))
def tree(node,kind,rows=(7,4),sidecards=True):
    S,Ls=pickle.load(open(node+'.pkl','rb'));Ls=[l for l in Ls if np.isfinite(l['len']) and len(l['twig'])>300]
    ys,ax=S['axis'];tp=S['trunk']['p'][np.unique(S['trunk']['i'])];y0=max(0,0);top=max(tp[:,1].max(),max(S['twig']['p'][:,1].max(),0));H=top
    M=Mesh();wood=[];rad=max(np.hypot(*(l['tip']-l['base'])[[0,2]]) for l in Ls)
    for li,l in enumerate(sorted(Ls,key=lambda l:l['base'][1])):
        F=frame(l);best=sorted(cat[kind],key=lambda c:abs(np.log(info[c]['len']/l['len'])));c=best[int(rng.integers(0,min(3,len(best))))];alt=best[int(rng.integers(0,min(5,len(best))))]
        def card(c,z,n,flip,sc,roll,shade,zoff):
            q=info[c];g=q[z];t=np.linspace(0,1,n);P=[];U=[];N=[];C=[]
            cr,sr=np.cos(roll),np.sin(roll)
            for tt in t:
                x=q['x0']+(q['x1']-q['x0'])*tt;row=[],[],[],[]
                for v in ((-1,0,1) if n>4 else (-1,1)):
                    zz=np.interp((v*.66*1.0),(-.66,0,.66),[np.interp(tt*6,range(7),g[:,k]) for k in range(3)]);yy=v*q['hw']
                    y2,z2=yy*cr-(0)*sr,yy*sr+zz+zoff*tt
                    w=l['base']+F.T@np.array([x*sc*l['len'],y2*sc*l['len'],z2*sc*l['len']]);row[0].append(w/H)
                    row[1].append(uvcell(c,tt,((-v if flip else v)+1)/2))
                    out=np.array([w[0],0,w[2]])-np.array([np.interp(w[1],ys,ax[:,0]),0,np.interp(w[1],ys,ax[:,1])]);R=np.linalg.norm(out);out/=max(R,1e-3)
                    nn=F[2]*np.sign(F[2][1])*.75+out*.65+np.array([0,.25,0]);row[2].append(nn/np.linalg.norm(nn))
                    row[3].append(np.clip((.34+.66*min(1,R/(rad*.62)))*(.72+.28*(w[1]/H))*shade,0,1))
                for a,b in zip((P,U,N,C),row):a.append(b)
            M.grid(P,U,N,C)
        fl=rng.random()<.5
        card(c,'gz',rows[0],fl,1,0,1,0)
        if rows[1]:card(alt,'lo',rows[1],not fl,.88,(-1)**li*.45,.78,-.02)
        if sidecards:
            sk=[s for s in sides if s[0]==kind];s=sk[li%len(sk)];cc,hz,x1=s[1:];P=[];U=[];N=[];C=[]
            for tt in (0,.5,1):
                row=[],[],[],[]
                for v in (-1,1):
                    w=l['base']+F.T@np.array([(-.03+(x1+.03)*tt)*l['len'],0,v*hz*l['len']]);row[0].append(w/H);row[1].append(uvcell(cc,tt,(v+1)/2));out=F[0]*.5+np.array([0,.6,0])+F[1]*(.5 if li%2 else -.5);row[2].append(out/np.linalg.norm(out));row[3].append((.30+.5*tt)*(.75+.25*w[1]/H))
                for a,b in zip((P,U,N,C),row):a.append(b)
            M.grid(P,U,N,C)
        sp=[];q=info[c]
        for a,x in enumerate(np.linspace(0,.8,5)):
            y,z=q['spine'][a];sp.append(l['base']+F.T@(np.array([x,(-y if fl else y),z])*l['len']))
        r0=np.linalg.norm(l['spine']-l['base'],axis=1);wood.append((np.array(sp),.013*l['len']))
    return M,wood,S,H
def decimated(m,target):
    clear();u,inv=np.unique(m['i'].reshape(-1),return_inverse=True);me=bpy.data.meshes.new('t');me.from_pydata(m['p'][u].tolist(),[],inv.reshape(-1,3).tolist());uv=me.uv_layers.new();uv.data.foreach_set('uv',m['uv'][m['i'].reshape(-1)].astype('f4').ravel())
    o=bpy.data.objects.new('t',me);bpy.context.scene.collection.objects.link(o);bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=.0005);bpy.ops.object.mode_set(mode='OBJECT')
    d=o.modifiers.new('d','DECIMATE');d.ratio=target/len(me.polygons);bpy.ops.object.modifier_apply(modifier='d');bpy.ops.object.shade_smooth();me=o.data;me.calc_loop_triangles();out=[]
    for t in me.loop_triangles:
        for li in t.loops:
            v=me.vertices[me.loops[li].vertex_index];out.append((*v.co,*v.normal,*me.uv_layers[0].data[li].uv,1.0))
    return np.array(out)
def tubes(wood,sides,uvspot):
    out=[]
    for sp,r in wood:
        n=len(sp);d=np.gradient(sp,axis=0);rings=[]
        for i in range(n):
            z=d[i]/max(np.linalg.norm(d[i]),1e-6);s=np.cross(z,[0.3,1,0.1]);s/=np.linalg.norm(s);t=np.cross(z,s);rr=r*(1-.8*i/(n-1));rings.append([(sp[i]+(np.cos(a)*s+np.sin(a)*t)*rr,np.cos(a)*s+np.sin(a)*t,(uvspot[0]+.05*k,uvspot[1]+.10*i)) for k,a in enumerate(np.arange(sides+1)*2*np.pi/sides)])
        for i in range(n-1):
            for k in range(sides):
                for a,b in ((0,0),(0,1),(1,1),(0,0),(1,1),(1,0)):p,nn,uv=rings[i+a][k+b];out.append((*p,*nn,*uv,.55))
    return np.array(out)
def deadwood(S,H):
    m=S['dead'];
    if not len(m['i']):return []
    n,l=comps(m);w=[]
    ys,ax=S['axis']
    for j in range(n):
        q=m['p'][l==j]
        if len(q)<12:continue
        c=np.array([np.interp(q[:,1].mean(),ys,ax[:,0]),q[:,1].mean(),np.interp(q[:,1].mean(),ys,ax[:,1])]);d=np.linalg.norm(q-c,axis=1);o=np.argsort(d);k=np.array_split(o,4);sp=np.array([q[i].mean(0) for i in k]);w.append((sp,.012 if H>10 else .006))
    return w
from parts import comps
FAT=dict(firA=1.7,firB=1.6,pine=1.6,young=1)
def fatten(t,S,k):
    ys,ax=S['axis']
    for a,b in ((0,0),(2,1)):c=np.interp(t[:,1],ys,ax[:,b]);t[:,a]=c+(t[:,a]-c)*k
    return t
def write(path,meshes):
    head={};blob=b''
    for n,v in meshes.items():
        v=np.asarray(v,'f8');lo=v[:,:3].min(0);hi=v[:,:3].max(0);u0=v[:,6:8].min(0);u1=v[:,6:8].max(0);k=np.zeros(len(v),dtype=[('p','<u2',3),('c','<u2'),('uv','<u2',2),('n','i1',3),('x','i1')])
        k['p']=np.round((v[:,:3]-lo)/(hi-lo)*65535);k['c']=np.round(np.clip(v[:,8],0,1)*65535);k['uv']=np.round((v[:,6:8]-u0)/np.maximum(u1-u0,1e-6)*65535);k['n']=np.round(v[:,3:6]/np.linalg.norm(v[:,3:6],axis=1,keepdims=True)*127)
        head[n]=dict(at=len(blob),count=len(v),lo=lo.round(5).tolist(),hi=hi.round(5).tolist(),uv0=u0.round(5).tolist(),uv1=u1.round(5).tolist());blob+=k.tobytes()
    h=json.dumps(head).encode();h+=b' '*(-(len(h)+4)%4);open(path,'wb').write(struct.pack('<I',len(h))+h+blob);print(path,len(blob)//1024,'KB',{n:len(v)//3 for n,v in meshes.items()})
if __name__=='__main__':
    allm={}
    for key,node,kind,tt in (('firA','fir_tree_01_a_LOD0','fir',1100),('firB','fir_tree_01_b_LOD0','fir',900),('pine','pine_tree_01_a_LOD0','pine',1000),('young','fir_sapling_medium_a_LOD0','young',500)):
        M,wood,S,H=tree(node,kind);tr=decimated(S['trunk'],tt);w=tubes(wood+deadwood(S,H),3,(.3,.3));tr=fatten(tr,S,FAT[key]);tr=np.r_[tr,w];tr[:,:3]/=H;allm[key]=np.array(M.v);L,_,_,_=tree(node,kind,(4,0),False);allm[key+'_lite']=np.array(L.v);lt=decimated(S['trunk'],140);lt=fatten(lt,S,FAT[key]);lt[:,:3]/=H;allm[key+'_trunk_lite']=lt;allm[key+'_trunk']=tr;print(key,H,'trunk radius at 1.2m',np.linalg.norm(tr[np.abs(tr[:,1]*H-1.2)<.5][:,[0,2]],axis=1).mean()*H,flush=True)
    write('trees.bin',allm);pickle.dump(allm,open('trees.pkl','wb'))
