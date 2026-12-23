import pickle,numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt
cells,info,cat,sides=pickle.load(open('limb_cells.pkl','rb'));W,H=1024,682
A=np.zeros((4096,4096,4),'f4');N=np.full((4096,4096,3),.5,'f4')
for i,(c,n) in enumerate(cells):
    x,y=i%4*W,i//4*H;m=c[...,3]>.35;j=distance_transform_edt(~m,return_indices=True)[1];c=c.copy();n=n.copy();lum=n[...,2:3];c[...,:3]*=np.clip(.40+.78*lum,0,1.2);k=np.clip((c[...,3]-.30)*1.75,0,1);c[...,3]=k;c[...,:3]=c[...,:3][j[0],j[1]];n=n[j[0],j[1]];c[:3,:,3]=c[-3:,:,3]=0;c[:,:2,3]=c[:,-2:,3]=0
    A[y:y+H,x:x+W]=c;N[y:y+H,x:x+W]=n
Image.fromarray((np.clip(A,0,1)*255).astype('u1')).save('limbs.png');Image.fromarray((np.clip(N,0,1)*255).astype('u1')).resize((2048,2048),3).save('limbs_n.png')
b=Image.new('RGB',(4096,4096),(150,150,150));b.paste(Image.open('limbs.png'),mask=Image.open('limbs.png').split()[3]);w=Image.new('RGB',(2000,1000));w.paste(b.resize((1000,1000)),(0,0));w.paste(Image.open('limbs_n.png').resize((1000,1000)),(1000,0));w.save('sheet.jpg')
