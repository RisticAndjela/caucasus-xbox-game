import sys;from trees import *;from pack import save
from parts import prims
def rot(m):return m
out={}
def add(key,name,node,tris,norm='width'):
    P=prims(name,node);m=list(P.values())[0];v=decimated(m,tris);p=v[:,:3];c=(p.min(0)+p.max(0))/2;size=max(np.ptp(p[:,0]),np.ptp(p[:,2]));p-= [c[0],p[:,1].min(),c[2]];p/=size;out[key]=v;print(key,len(v)//3,np.ptp(p,axis=0).round(2),flush=True)
for i,n in enumerate(('08','09','12','10')):add(f'stone{i}','rock_moss_set_02',f'rock_moss_set_02_rock{n}',260)
add('boulderA','rock_moss_set_02','rock_moss_set_02_rock11',1500);add('boulderB','rock_moss_set_02','rock_moss_set_02_rock07',1500)
P=prims('dry_branches_medium_01','dry_branches_medium_01_a')
for k in 'abc':add('branch_'+k,'dry_branches_medium_01','dry_branches_medium_01_'+k,520)
add('stump','tree_stump_01','tree_stump_01',1100);add('stump2','tree_stump_02','tree_stump_02',1100);add('roots','pine_roots','pine_roots_a',1300);add('roots2','root_cluster_01','root_cluster_01',2200)
write('litter.bin',out)
import os
for k,d in (('stones','rock_moss_set_02/textures/rock_moss_set_02'),('branches','dry_branches_medium_01/textures/dry_branches_medium_01'),('stump','tree_stump_01/textures/tree_stump_01'),('stump2','tree_stump_02/textures/tree_stump_02'),('roots','pine_roots/textures/pine_roots_a'),('roots2','root_cluster_01/textures/root_cluster_01')):
    save(Image.open(f'm/{d}_diff_1k.jpg').convert('RGB'),k+'.webp',82);save(Image.open(f'm/{d}_nor_gl_1k.jpg').convert('RGB'),k+'_n.webp',82)
import shutil;shutil.copy('litter.bin','../../assets/nature/litter.bin')
A=np.asarray(Image.open('under.png')).astype('f4').copy();r=np.random.default_rng(2)
from scipy.ndimage import gaussian_filter,zoom
for i in (0,1,2,5,6,7):
    x,y=i%4*512,i//4*512;n=gaussian_filter(r.random((512,512)),(10,2.2));n=(n-n.min())/np.ptp(n);h=(511-np.arange(512))/512
    k=np.clip((h[:,None]*7.5-n*1.0+.12)*3,0,1);A[y:y+512,x:x+512,3]*=k;A[y:y+512,x:x+512,:3]*=np.clip(.55+h[:,None,None]*3.2,0,1)
save(Image.fromarray(A.astype('u1')),'under.webp',84)
