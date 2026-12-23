import numpy as np,sys,os
from PIL import Image
G='../../assets/nature/'
def save(im,n,q):im.save(G+n,quality=q,method=6,exact=True) if im.mode=='RGBA' else im.save(G+n,quality=q,method=6);print(n,im.size,os.path.getsize(G+n)//1024,'KB')
def surface(src,out,res=2048,rn=1024,q=80):
    d=Image.open(f't/{src}_Diffuse_2k.jpg').convert('RGB').resize((res,res),3);save(d,out+'.webp',q)
    n=np.asarray(Image.open(f't/{src}_nor_gl_2k.jpg').convert('RGB').resize((rn,rn),3)).copy();h=np.asarray(Image.open(f't/{src}_Displacement_2k.jpg').convert('L').resize((rn,rn),3)).astype('f4') if os.path.exists(f't/{src}_Displacement_2k.jpg') else np.full((rn,rn),128.)
    lo,hi=np.percentile(h,1),np.percentile(h,99);n[...,2]=np.clip((h-lo)/max(hi-lo,1)*255,0,255);save(Image.fromarray(n),out+'_nh.webp',88)
if __name__=='__main__':
    for a in sys.argv[1:]:surface(*a.split(':'))
