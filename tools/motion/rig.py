"""Filip's joints, and other skeletons' movements put onto them."""
import numpy as np
from scipy.spatial.transform import Rotation as R
from bvh import load
import glob
import os
WORK=os.environ.get('MOTION_WORK','.')
CMU_DATA=os.environ.get('CMU_DATA','cmu-mocap/data')
f=np.load(f'{WORK}/filip.npz');OB=[str(b) for b in f['bones']];HEAD=dict(zip(OB,f['head']));TAIL=dict(zip(OB,f['tail']))
J=['pelvis','spine_01','spine_02','spine_03','neck_01','head']+[f'{b}_{s}' for s in 'lr' for b in('clavicle','upperarm','lowerarm','hand')]+['fingers_l','tips_l']+[f'{b}_{s}' for s in 'lr' for b in('thigh','calf','foot','ball')]
PAR={'pelvis':None,'spine_01':'pelvis','spine_02':'spine_01','spine_03':'spine_02','neck_01':'spine_03','head':'neck_01','fingers_l':'hand_l','tips_l':'fingers_l'}
for s in 'lr':PAR.update({f'clavicle_{s}':'spine_03',f'upperarm_{s}':f'clavicle_{s}',f'lowerarm_{s}':f'upperarm_{s}',f'hand_{s}':f'lowerarm_{s}',f'thigh_{s}':'pelvis',f'calf_{s}':f'thigh_{s}',f'foot_{s}':f'calf_{s}',f'ball_{s}':f'foot_{s}'})
REST={j:HEAD[j] for j in J if j in HEAD};REST['fingers_l']=np.mean([HEAD[f'{x}_01_l'] for x in('index','middle','ring','pinky')],0);REST['tips_l']=np.mean([HEAD[f'{x}_02_l'] for x in('index','middle','ring','pinky')],0)
REST['toe_l'],REST['toe_r']=TAIL['ball_l'],TAIL['ball_r']
def unit(v):v=np.asarray(v,float);return v/np.linalg.norm(v,axis=-1,keepdims=True)
def frame(d,n):d=unit(d);n=unit(n-np.sum(n*d,-1,keepdims=True)*d);return np.stack([d,n,np.cross(d,n)],-1)
def fk(D,p):
    """D: joint -> (T,3,3) turn from rest; p: pelvis place (T,3)."""
    P={}
    for j in J:P[j]=p if PAR[j] is None else P[PAR[j]]+np.einsum('tij,j->ti',D[PAR[j]],REST[j]-REST[PAR[j]])
    for s in 'lr':P[f'toe_{s}']=P[f'ball_{s}']+np.einsum('tij,j->ti',D[f'ball_{s}'],REST[f'toe_{s}']-REST[f'ball_{s}'])
    return P
CMU={'pelvis':'Hips','spine_01':'LowerBack','spine_02':'Spine','spine_03':'Spine1','neck_01':'Neck','head':'Head'}
for s,t in(('l','Left'),('r','Right')):CMU.update({f'clavicle_{s}':t+'Shoulder',f'upperarm_{s}':t+'Arm',f'lowerarm_{s}':t+'ForeArm',f'hand_{s}':t+'Hand',f'thigh_{s}':t+'UpLeg',f'calf_{s}':t+'Leg',f'foot_{s}':t+'Foot',f'ball_{s}':t+'ToeBase'})
UAL={'pelvis':'DEF-hips','spine_01':'DEF-spine.001','spine_02':'DEF-spine.002','spine_03':'DEF-spine.003','neck_01':'DEF-neck','head':'DEF-head'}
for s,t in(('l','L'),('r','R')):UAL.update({f'clavicle_{s}':'DEF-shoulder.'+t,f'upperarm_{s}':'DEF-upper_arm.'+t,f'lowerarm_{s}':'DEF-forearm.'+t,f'hand_{s}':'DEF-hand.'+t,f'thigh_{s}':'DEF-thigh.'+t,f'calf_{s}':'DEF-shin.'+t,f'foot_{s}':'DEF-foot.'+t,f'ball_{s}':'DEF-toe.'+t})
UAL2={j:('Head' if j=='head' else j) for j in UAL}
def retarget(rest,D,hips,floor=0):
    """rest: joint -> place; D: joint -> (T,3,3); both in the source's own skeleton."""
    out={};n=len(hips)
    for j in J:
        if j in('fingers_l','tips_l'):continue
        A=np.eye(3);s=j[-1];b=j.split('_')[0]
        if b in('upperarm','lowerarm','hand') and j!='head':
            u,l,h=f'upperarm_{s}',f'lowerarm_{s}',f'hand_{s}'
            td,sd=[(r[l]-r[u],r[h]-r[l]) for r in(REST,rest)]
            hinge=lambda a,b_:np.cross(a,b_) if np.linalg.norm(np.cross(unit(a),unit(b_)))>.12 else np.cross(a,[0,0,1.])
            tn,sn=hinge(*td),hinge(*sd);k=0 if b=='upperarm' else 1
            A=frame(sd[k],sn)@frame(td[k],tn).T
        elif b in('thigh','calf'):
            c,e=(('calf','foot')if b=='calf' else('thigh','calf'));t,q=REST[f'{e}_{s}']-REST[f'{c}_{s}'],rest[f'{e}_{s}']-rest[f'{c}_{s}'];A=frame(q,np.array([0,0,1.]))@frame(t,np.array([0,0,1.])).T
        out[j]=D[j]@A
    leg=lambda r:np.linalg.norm(r['thigh_l']-r['calf_l'])+np.linalg.norm(r['calf_l']-r['foot_l'])
    k=leg(REST)/leg(rest);p=(hips-[0,rest['pelvis'][1],0])*k+REST['pelvis']*[0,1,0]
    for j in('fingers_l','tips_l'):out[j]=out['hand_l']
    return out,p,k
def cmu(name,a=1,b=None):
    m=load(glob.glob(f'{CMU_DATA}/*/{name}.bvh')[0]);par,off,names=m['par'],m['off'],m['names'];pl=[]
    for i in range(len(names)):pl.append(np.zeros(3) if par[i]<0 else pl[par[i]]+off[i])
    rest={j:pl[names.index(CMU[j])] for j in CMU};low=min(rest['ball_l'][1],rest['ball_r'][1]);D={j:m['G'][CMU[j]].as_matrix()[a:b] for j in CMU}
    rest={j:v-[0,low,0] for j,v in rest.items()};o,p,k=retarget(rest,D,m['P']['Hips'][a:b]);return o,p
def lib(file,name,M):
    z=np.load(f'{WORK}/{file}');names=[str(x) for x in z['names']];rest={j:z['rest'][names.index(M[j])] for j in M};D={j:z[name+'|D'][:,names.index(M[j])] for j in M};o,p,k=retarget(rest,D,z[name+'|P'][:,names.index(M['pelvis'])]);return o,p
def ground(D,p):
    """Put the lowest point of his soles where the floor is."""
    P=fk(D,p);h=[]
    for s in 'lr':
        h+=[P[f'ball_{s}'][:,1]-REST[f'ball_{s}'][1],P[f'toe_{s}'][:,1]-REST[f'toe_{s}'][1],P[f'foot_{s}'][:,1]-np.einsum('tij,j->ti',D[f'foot_{s}'],[0,REST[f'foot_{s}'][1],.05])[:,1]]
    return np.min(h,0)
