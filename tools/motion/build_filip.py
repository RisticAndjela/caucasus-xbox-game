"""Step 2: Filip's movements for the game, from recordings of real people (CMU) and the CC0
Universal Animation Libraries, and his skin for the skeleton in src/skeleton.js.

    CMU_DATA=cmu-mocap/data MOTION_WORK=work python tools/motion/build_filip.py <models>/filip assets/actors/filip

Writes actor.bin/json (two baked poses: the arm held out, standing), skin.bin (24 bytes
a vertex) and motion.bin/json (per pose a quaternion for every joint and the place of the
hips, as int16). Textures are left alone. A new clip: add it to `clips` below.
"""
import sys,json,numpy as np
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent.parent))
from scipy.spatial.transform import Rotation as R,Slerp
from rig import *
import pack_actor as pa
MODEL=Path(sys.argv[1])
Y=lambda a:R.from_euler('y',a).as_matrix()
q=lambda M:R.from_matrix(M)
def fingers(D):
    D=dict(D);D.setdefault('fingers_l',D['hand_l']);D.setdefault('tips_l',D['hand_l']);return D
def face(D,p,a):
    M=Y(a);return {j:M@D[j] for j in D},p@M.T
def heading(D,p):
    m=D['pelvis'][:,:,2].mean(0);return -np.arctan2(m[0],m[2])
def level(D,p,h):p=p.copy();p[:,1]-=h;return D,p
def resample(D,p,at):
    t=np.arange(len(p));at=np.clip(at,0,len(p)-1);return {j:Slerp(t,q(D[j]))(at).as_matrix() for j in D},np.stack([np.interp(at,t,p[:,k]) for k in range(3)],1)
def sub(D,p,a,b):return {j:D[j][a:b] for j in D},p[a:b]
def loop(name,lo,hi,n):
    """One full stride: the best matching pair of frames, closed smoothly, walked on the spot."""
    D,p=cmu(name);D=fingers(D);v=p[-1]-p[0];D,p=face(D,p,-np.arctan2(v[0],v[2]))
    X=np.concatenate([D[j].reshape(len(p),9) for j in J if j not in('fingers_l','tips_l')],1);best=min(((np.linalg.norm(X[a]-X[b])+np.linalg.norm((X[a+1]-X[a])-(X[b]-X[b-1]))*3,a,b) for a in range(1,len(p)) for b in range(a+lo,min(a+hi,len(p)-1))))
    _,a,b=best;D,p=sub(D,p,a,b+1);T=b-a;s=(np.arange(T+1)/T-.5);stride=np.linalg.norm((p[-1]-p[0])[[0,2]])
    # spread the difference between the ends over the whole stride
    out={}
    for j in J:
        d=(q(D[j][-1])*q(D[j][0]).inv()).as_rotvec();out[j]=(R.from_rotvec(-d*s[:,None])*q(D[j])).as_matrix()
    p=p-(p[-1]-p[0])*(s+.5)[:,None];p[:,[0,2]]-=p[:,[0,2]].mean(0);P=fk(out,p)
    # it begins where the left foot is farthest in front
    k=int(np.argmax((P['ball_l']-P['pelvis'])[:-1,2]));at=(k+np.arange(n)*T/n)%T;D,p=resample(out,p,at);D,p=level(D,p,np.sort(ground(D,p))[:max(2,n//4)].mean())
    print(name,'loop',a,b,'fit',round(best[0],2),'stride',round(stride,2),'seconds',round(T/30,2));return D,p,dict(loop=True,seconds=round(T/30,3),stride=round(float(stride),3))
def libloop(name,stride,n):
    D,p=lib('ual1.npz',name,UAL);D=fingers(D);D,p=face(D,p,heading(D,p));P=fk(D,p);T=len(p)-1
    if stride:
        z=P['ball_l'][:,2]-p[:,2];y=P['ball_l'][:,1];v=np.diff(P['ball_l'][:,2])*30;c=y[:-1]<np.quantile(y,.35);speed=-np.median(v[c]);stride=speed*T/30;k=int(np.argmax(z[:-1]))
    else:k=0
    D,p=resample(D,p,(k+np.arange(n)*T/n)%T);p[:,[0,2]]-=p[:,[0,2]].mean(0);D,p=level(D,p,np.median(ground(D,p)));print(name,'stride',stride);return D,p,dict(loop=True,seconds=round(T/30,3),**({'stride':round(float(stride),3)} if stride else {}))
clips={}
clips['walk']=loop('35_01',26,45,32)
clips['jog']=loop('35_17',16,28,24)
clips['run']=loop('09_01',14,26,22)
clips['crouch']=libloop('Crouch_Idle_Loop',0,24)
clips['creep']=libloop('Crouch_Fwd_Loop',1,32)
def once(D,p,air=False,**m):
    D=fingers(D);D,p=face(D,p,heading({k:v[:3] for k,v in D.items()},p));p=p.copy();p[:,[0,2]]-=p[0,[0,2]];return D,p,dict(loop=False,seconds=round((len(p)-1)/30,3),**m)
def onfeet(D,p):  # while he is in the air the game carries him: the soles stay at the bottom
    g=ground(D,p);p=p.copy();p[:,1]-=g;return D,p
def still(D,p):p=p.copy();p[:,[0,2]]=p[0,[0,2]];return D,p
# jumps: from the push to the touch
def span(name,a,b):
    D,p=cmu(name);g=ground(D,p);return D,p,g
D,p,g=span('16_01',1,None);air=np.where(g>g.min()+.09)[0];a,b=air[0],air[-1];print('stand jump',a,b,'of',len(p));clips['hop']=once(*onfeet(*still(*sub(D,p,a-2,b+2))));clips['land']=once(*onfeet(*still(*sub(D,p,b+1,b+17))))
D,p,g=span('49_04',1,None);air=np.where(g>g.min()+.12)[0];cut=np.split(air,np.where(np.diff(air)>1)[0]+1);air=max(cut,key=len);a,b=air[0],air[-1];print('leap',a,b,'of',len(p));clips['leap']=once(*onfeet(*still(*sub(D,p,a-1,b+2))))
D,p=lib('ual1.npz','Jump_Loop',UAL);clips['fall']=once(*onfeet(*still(*sub(D,p,0,60))))
D,p=lib('ual2.npz','ClimbUp_1m_RM',UAL2);g0=p[-1,1];clips['mantle']=once(D,p)
for n,f,s in(('slashA','ual2.npz','Sword_Regular_A'),('heavy','ual1.npz','Sword_Attack')):
    D,p=lib(f,s,UAL if '1' in f else UAL2);D,p=still(D,p)
    if n!='heavy':
        E,r=lib(f,s+'_Rec',UAL2);E,r=still(E,r);D={j:np.concatenate([D[j],E[j][1:]]) for j in D};p=np.concatenate([p,r[1:]])
    D,p=level(D,p,np.median(ground(D,p)));clips[n]=once(D,p)
D,p=lib('ual1.npz','Hit_Chest',UAL);clips['hit']=once(*onfeet(*still(D,p)))
D,p=lib('ual1.npz','Fixing_Kneeling',UAL);D,p=still(D,p);clips['tend']=once(*level(D,p,np.median(ground(D,p))));clips['tend'][2]['loop']=True
D,p=cmu('14_33',60,200);D,p=sub(D,p,38,39);clips['wall']=once(*onfeet(D,p))
# the skin
import rig;W,co,corner=(rig.f[n] for n in('W','co','corner'))
raw=pa.read(MODEL)
used=np.unique(corner);first=np.zeros(len(co),int);first[corner]=np.arange(len(corner))
h=np.concatenate([co,np.ones((len(co),1))],1);A=(W[:,:,None]*h[:,None,:]).reshape(len(co),-1)[used];keep=np.abs(A).sum(0)>0
def solve(frame):
    X=np.linalg.lstsq(A[:,keep],frame[first[used],:3],rcond=1e-7)[0];e=np.abs(A[:,keep]@X-frame[first[used],:3]).max();M=np.zeros((len(OB)*4,3));M[keep]=X;return M.reshape(-1,4,3).transpose(0,2,1),e
old=[];D={j:[] for j in J};p=[]
def parent(b):return {'fingers_l':'hand_l','tips_l':'fingers_l'}.get(b,b)
for k in range(12):
    M,e=solve(raw[k]);old.append(M)
    for j in J:
        b={'fingers_l':'middle_01_l','tips_l':'middle_02_l'}.get(j,j);u,s,v=np.linalg.svd(M[OB.index(b)][:,:3]);D[j].append(u@np.diag([1,1,np.linalg.det(u@v)])@v)
        if k in(0,8) and s.min()<.97:print('weak',k,j,s.round(3))
    i=OB.index('pelvis');p.append(M[i][:,:3]@HEAD['pelvis']+M[i][:,3])
print('old poses solved, worst',e);D={j:np.array(D[j]) for j in J};p=np.array(p)
D8={j:D[j][8:] for j in J};n=32;at=np.arange(n)*4/n;I={j:Slerp(np.arange(5),q(np.concatenate([D8[j],D8[j][:1]]))) for j in J};s=lambda t:np.floor(t)+(1-np.cos((t%1)*np.pi))/2
clips['idle']=({j:I[j](s(at)).as_matrix() for j in J},np.stack([np.interp(s(at),np.arange(5),np.append(p[8:,k],p[8,k])) for k in range(3)],1),dict(loop=True,seconds=5.0))
hang={j:np.einsum('ij,jk->ik',D['hand_l'][8].T,D[j][8]) for j in('fingers_l','tips_l')}
def relax(D):return {**D,**{j:D['hand_l']@hang[j] for j in hang}}
clips={k:((v[0] if k=='idle' else relax(v[0])),v[1],v[2]) for k,v in clips.items()}
# weights of the packed corners
frames,index=pa.weld(raw)
def weld_first(frames):
    c=frames.shape[1];keys=[np.round(frames[0,:,6:]*8192)]
    for pose in frames:keys+=[np.round(pose[:,:3]*20000),np.round(pose[:,3:6]*100)]
    keys=np.ascontiguousarray(np.concatenate(keys,1).astype(np.int32));_,fi,_=np.unique(keys.view(f'V{keys.shape[1]*4}').ravel(),return_index=True,return_inverse=True);return fi[np.argsort(fi)]
wf=weld_first(raw);assert (frames[0]==raw[0][wf]).all()
G=np.zeros((len(wf),len(J)),'f8');
def home(b):
    if b in J:return b
    s=b[-1];x=b.split('_')
    if x[0] in('index','middle','ring','pinky','thumb'):return 'hand_r' if s=='r' else 'hand_l' if x[0]=='thumb' else 'fingers_l' if x[1]=='01' else 'tips_l'
    if b=='Root':return 'pelvis'
    raise KeyError(b)
for i,b in enumerate(OB):G[:,J.index(home(b))]+=W[corner[wf]][:,i]
base=len(wf);parts=json.load(open(MODEL/'meta.json'))['parts'];body,arm=(np.arange(a,a+n) for a,n in(parts['body'],parts['leftForearm']))
frames,cap=pa.stump(frames,index,arm);extra=frames.shape[1]-base
rest0=frames[8,:base,:3].astype(float);hand=next(g for g in pa.groups(rest0,index) if rest0[g,0].mean()<-.2 and .7<rest0[g,1].mean()<1.25);G[hand]=0;G[hand,J.index('hand_r')]=1
grips=pa.close_right_hand(frames,index)
E=np.zeros((extra,len(J)));pts=frames[8,:base,:3];last=np.zeros(len(J))
for i in range(extra):
    if i<extra-1:E[i]=G[np.argmin(np.linalg.norm(pts-frames[8,base+i%((extra-1)//3),:3],axis=1))]
E[-1]=E[:(extra-1)//3].mean(0);G=np.concatenate([G,E])
top=np.argsort(-G,1)[:,:4];w=np.take_along_axis(G,top,1);w/=w.sum(1,keepdims=True);w8=np.round(w*255);w8[:,0]+=255-w8.sum(1);w=w8/255
M8=np.zeros((len(J),3,4));P8=fk({j:D[j][8:9] for j in J},p[8:9])
for i,j in enumerate(J):M8[i,:,:3]=D[j][8];M8[i,:,3]=P8[j][0]-D[j][8]@REST[j]
B=np.einsum('vk,vkab->vab',w,M8[top]);pos=np.einsum('vab,vb->va',np.linalg.inv(B[:,:,:3]),frames[8,:,:3]-B[:,:,3]);nor=np.einsum('vba,vb->va',B[:,:,:3],frames[8,:,3:6]);nor/=np.maximum(np.linalg.norm(nor,axis=1,keepdims=True),1e-6)
print('rest box',pos.min(0),pos.max(0))
# how well the new skeleton gives back an old walking pose
M=np.zeros((len(J),3,4));P=fk({j:D[j][2:3] for j in J},p[2:3])
for i,j in enumerate(J):M[i,:,:3]=D[j][2];M[i,:,3]=P[j][0]-D[j][2]@REST[j]
B=np.einsum('vk,vkab->vab',w,M[top]);e=np.linalg.norm(np.einsum('vab,vb->va',B[:,:,:3],pos)+B[:,:,3]-frames[2,:,:3],axis=1);print('old walk pose off by, median, 99%, worst',np.quantile(e,[.5,.99,1]).round(4))
k=J.index('hand_r');g8=np.array(grips[8]);inv=D['hand_r'][8].T;grip=[(inv@(g8[0]-P8['hand_r'][0])+REST['hand_r']).round(4).tolist(),(inv@g8[1]).round(4).tolist(),(inv@g8[2]).round(4).tolist()]
out=Path(sys.argv[2]);whole=np.concatenate([index[arm],index[body],cap]);n=len(index)
two=frames[[0,8]];pa.write(out,two,whole,{'parts':{'whole':[0,n],'armLost':[len(arm),len(body)+len(cap)]},'grip':[grips[0],grips[8]]})
v=np.zeros(len(pos),np.dtype([('p','<f4',3),('n','i1',4),('j','u1',4),('w','u1',4)]));v['p']=pos;v['n'][:,:3]=np.round(nor*127);v['j']=top;v['w']=w8;(out/'skin.bin').write_bytes(v.tobytes())
meta={'joints':[{'name':j,'parent':J.index(PAR[j]) if PAR[j] else -1,'at':np.round(REST[j],4).tolist()} for j in J],'toes':{s:np.round(REST['toe_'+s],4).tolist() for s in 'lr'},'grip':grip,'clips':{}}
buf=[];start=0
for name,(D,p,m) in clips.items():
    rows=[]
    for i,j in enumerate(J):
        l=q(D[j] if PAR[j] is None else np.swapaxes(D[PAR[j]],1,2)@D[j]).as_quat()
        for t in range(1,len(l)):
            if l[t]@l[t-1]<0:l[t]*=-1
        rows.append(l)
    a=np.concatenate([np.stack(rows,1).reshape(len(p),-1)*32767,p*8000],1);buf.append(np.round(a).astype('<i2'));meta['clips'][name]={'first':start,'frames':len(p),**m};start+=len(p)
data=np.concatenate(buf);(out/'motion.bin').write_bytes(data.tobytes());(out/'motion.json').write_text(json.dumps(meta,separators=(',',':'))+'\n');print(start,'poses',data.nbytes,'bytes');print(json.dumps(meta['clips']))
