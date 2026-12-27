"""Paints what is left of a jacket, a cord and a wire on the creature's skin.

Usage: python3 tools/people/remains.py assets/actors/creature
Reads actor.bin (where every spot of the picture lies on the body) and color.jpg.
Blue in the picture means cloth to the shader, light grey means metal. Run it once
on a clean color.jpg; git keeps the clean one.
"""
import json,sys
import numpy as np
from PIL import Image,ImageFilter
SIZE,IDLE=2048,8
folder=sys.argv[1].rstrip('/')+'/'
meta=json.load(open(folder+'actor.json'));raw=open(folder+'actor.bin','rb').read();n=meta['vertices'];frame=n*16
where=np.frombuffer(raw,np.float32,n*4,frame*IDLE).reshape(n,4)[:,:3]
uv=np.frombuffer(raw,np.float32,n*2,frame*meta['frames']).reshape(n,2);tris=np.frombuffer(raw,np.uint16,meta['count'],frame*meta['frames']+n*8).reshape(-1,3)
place=np.zeros((SIZE,SIZE,3),np.float32)
for t in tris:
    a,b,c=uv[t]*SIZE;area=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
    if abs(area)<1e-9:continue
    low=np.maximum(np.floor(np.minimum(np.minimum(a,b),c)).astype(int)-1,0);high=np.minimum(np.ceil(np.maximum(np.maximum(a,b),c)).astype(int)+1,SIZE-1)
    x,y=np.meshgrid(np.arange(low[0],high[0]+1)+.5,np.arange(low[1],high[1]+1)+.5)
    k1=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/area;k2=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/area;k0=1-k1-k2
    inside=(k0>-.04)&(k1>-.04)&(k2>-.04);at=k0[...,None]*where[t[0]]+k1[...,None]*where[t[1]]+k2[...,None]*where[t[2]]
    place[low[1]:high[1]+1,low[0]:high[0]+1][inside]=at[inside]
rng=np.random.default_rng(7)
def cloud(cells):
    small=Image.fromarray((rng.random((cells,cells))*255).astype(np.uint8));return np.asarray(small.resize((SIZE,SIZE),Image.BICUBIC),np.float32)/255-.5
rough=cloud(14)*.6+cloud(40)*.35+cloud(130)*.2
X,Y,Z=place[...,0],place[...,1],place[...,2]
px,py=np.meshgrid(np.arange(SIZE),np.arange(SIZE));body=(py<1700)&(px<1345)&(Y>0)
arm=body&(py>195)&(py<530)&((px<400)|(px>1165));torso=body&~arm&(Y>.9)
# The jacket hangs open. One sleeve ends at the elbow, the other below it.
open_front=(np.abs(X)<.055+.05*np.clip(1.5-Y,0,1)+rough*.05)&(Z>.02)
keep=np.zeros((SIZE,SIZE),np.float32)
keep[torso]=np.minimum((Y-1.17)*5,(1.66-Y)*9)[torso]
sleeve=np.where(px<800,(px-120)/200,(1330-px)/200);keep[arm]=np.minimum(sleeve,1)[arm]
cloth=(np.minimum(keep,.42)+rough*1.5>.08)&(arm|torso)&~open_front
edge=np.asarray(Image.fromarray((cloth*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5)),np.float32)/255
image=np.asarray(Image.open(folder+'color.jpg').convert('RGB'),np.float32).copy()
weave=.86+.14*np.sin(px*1.9)*np.sin(py*1.9)+rough*.5
fabric=np.array([30,43,66],np.float32)*weave[...,None]*(.55+.6*np.clip(edge*2-1,0,1))[...,None]
image[cloth]=fabric[cloth]
# Frayed ends and the dark line where skin has grown over the hem.
hem=(~cloth)&(edge>.12);image[hem]*=.55
fray=cloth&(edge<.80)&(cloud(420)>.12);image[fray]=[70,86,112]
# The zip, still on one side.
zip_=cloth&torso&(X>0)&(Z>.02)&(np.abs(np.abs(X)-(.055+.05*np.clip(1.5-Y,0,1)+rough*.05)-.004)<.0035)&((py//4)%2==0);image[zip_]=[176,180,184]
# A cord round the left wrist, tied in a knot.
wrist=body&(px>92)&(px<110)&(py>230)&(py<480);image[wrist]=np.array([120,104,74])*(.7+.3*((px+py)//5%2))[wrist][:,None]
# The mouth lies on its side in the picture: down the face is +x. Teeth with a wire.
cx,cy,half=1863,1058,62
u,v=px-cx,py-cy;span=np.sqrt(np.clip(1-(v/half)**2,0,1));mouth=(np.abs(u)<25*span)&(np.abs(v)<half);lips=(np.abs(u)<33*np.sqrt(np.clip(1-(v/(half+9))**2,0,1)))&(np.abs(v)<half+9)
image[lips]=[13,9,9]
gap=np.abs((v+100*13)%13-6.5)>5.6;tooth=mouth&(np.abs(u)>3)&~gap;shade=(1-(np.abs(u)-3)/42)*(1-.45*(np.abs(v)/half)**2)
image[tooth]=(np.array([150,136,104])*shade[...,None]*(1+cloud(300)[...,None]*.4))[tooth]
bend=np.where((v>-34)&(v<-14),5*np.sin((v+34)/20*np.pi),0);wire=mouth&(np.abs(u+12+bend)<1.7);bracket=mouth&~gap&(np.abs(u+12+bend)<4.6)&(np.abs((v+100*13)%13-6.5)<2.9)
image[bracket]=[168,174,180];image[wire]=[228,234,240]
Image.fromarray(np.clip(image,0,255).astype(np.uint8)).save(folder+'color.jpg',quality=93,subsampling=0)
print('painted',int(cloth.sum()),'spots of cloth')
