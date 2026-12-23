import sys;from pack import *
C=np.zeros((4096,4096,4),'u1');N=np.full((4096,4096,3),128,'u1')
for i,k in enumerate(('firA','firB','pine','young')):
    f=f'far_{k}.npz'
    if not os.path.exists(f):print('missing',k);f='far_firA.npz'
    z=np.load(f);q=z['C'].astype('f4');ao=z['N'][...,3:]/255. if z['N'][...,3].min()<250 else z['N'][...,2:3]/255.;q[...,:3]*=np.clip(.50+.62*ao,0,1.1);q[...,3]=np.clip((q[...,3]-60)*1.55,0,255);C[i*1024:(i+1)*1024]=np.clip(q,0,255);n=z['N'].astype('f4')/255
    # older bakes hold tree-space normals; turn them to the viewer
    for v in range(8):
        a=v*np.pi/4;s=n[:,v*512:(v+1)*512];w=s*2-1
        if s[...,3].min()<.99:out=np.stack([(w[...,0]*np.cos(a)-w[...,2]*np.sin(a))*.5+.5,s[...,1],s[...,3]],-1)
        else:out=s[...,:3]
        N[i*1024:(i+1)*1024,v*512:(v+1)*512]=np.clip(out*255,0,255)
save(Image.fromarray(C),'far.webp',80);save(Image.fromarray(N).resize((2048,2048),3),'far_n.webp',84)
