import sys;from bake import *;import pickle
from PIL import Image
W,H=1024,682;COLS=4
SRC=[('fir_tree_01','fir_tree_01_a_LOD0','fir',5),('fir_tree_01','fir_tree_01_b_LOD0','fir',4),('pine_tree_01','pine_tree_01_a_LOD0','pine',5),('fir_sapling_medium','fir_sapling_medium_a_LOD0','young',4),('fir_sapling_medium','fir_sapling_medium_c_LOD0','young',2)]
SIDE=[('fir',0),('fir',5),('pine',0),('young',0)]
def frame(L):
    x=(L['tip']-L['base'])/L['len'];up=np.array([0,1.,0]);y=np.cross(up,x);y/=np.linalg.norm(y);z=np.cross(x,y);return np.stack([x,y,z])
def tomesh(name,m,tri,img,F,base,scale):
    u,inv=np.unique(tri.reshape(-1),return_inverse=True);p=(m['p'][u]-base)@F.T/scale;n=m['n'][u]@F.T
    me=bpy.data.meshes.new(name);me.vertices.add(len(u));me.vertices.foreach_set('co',p.astype('f4').ravel());k=len(tri);me.loops.add(k*3);me.loops.foreach_set('vertex_index',inv.astype('i4').ravel());me.polygons.add(k);me.polygons.foreach_set('loop_start',np.arange(0,k*3,3,dtype='i4'))
    uv=me.uv_layers.new();uv.data.foreach_set('uv',(m['uv'][tri.reshape(-1)]*[1,-1]+[0,1]).astype('f4').ravel());me.update();me.validate()
    mt=bpy.data.materials.new(name);mt.use_nodes=True;t=mt.node_tree;pb=next(q for q in t.nodes if q.type=='BSDF_PRINCIPLED');im=t.nodes.new('ShaderNodeTexImage');im.image=bpy.data.images.load(img,check_existing=True);t.links.new(im.outputs[0],pb.inputs['Base Color'])
    me.materials.append(mt);o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);return p
def finish(r,up=1):
    a=np.clip(r[0][...,3:],0,1);c=np.where(a>.02,r[0][...,:3]/np.maximum(a,.02),0);n=np.where(a>.02,r[1][...,:3]/np.maximum(r[1][...,3:],.02),.5);ao=np.where(a>.02,r[2][...,:1]/np.maximum(r[2][...,3:],.02),1)
    return np.concatenate([np.clip(c,0,1)**(1/2.2),a],-1),np.concatenate([n[...,:1],n[...,up:up+1],ao],-1)
if __name__=='__main__':
    cells=[];info=[];cat={}
    for name,node,kind,count in SRC:
        S,Ls=pickle.load(open(node+'.pkl','rb'));Ls=[l for l in Ls if np.isfinite(l['len']) and len(l['twig'])>800]
        full=[len(l['twig'])/l['len']**2 for l in Ls];q=np.quantile(full,.35);good=sorted([l for l,f in zip(Ls,full) if f>=q],key=lambda l:l['len'])
        pick=[good[int(round((i+.5)/count*(len(good)-1)))] for i in range(count)]
        T=f'm/{name}/textures/{name}_';tw=T+('twigs' if 'sapling' in name else 'twig')+'_diff_1k.jpg';bk=T+('branches' if 'sapling' in name else 'bark')+'_diff_1k.jpg'
        for l in pick:
            clear();F=frame(l);p=tomesh('t',S['twig'],l['twig'],''+tw,F,l['base'],l['len']);tomesh('b',S['bark'],l['bark'],''+bk,F,l['base'],l['len']);rig(0);s,cam=setup(W,H,16)
            hw=float(np.quantile(np.abs(p[:,1]),.985));hz=float(np.quantile(np.abs(p[:,2]),.985));x1=float(np.quantile(p[:,0],.997))+.01
            def view(half,axis):
                # stretch the limb so that it fills its cell
                wx=x1+.03;k=(wx*H/W)/(2*half)
                for o in s.collection.objects:
                    if o.type=='MESH':o.scale=(1,k,1) if axis==1 else (1,1,k)
                bpy.context.view_layer.update()
                axis_=axis;d,u=((0,0,1),(0,1,0)) if axis==1 else ((0,-1,0),(0,0,1))
                return finish(shot(s,cam,(x1/2-.015,0,0),d,wx,wx*H/W,up=u,ao=.07),axis)
            cat.setdefault(kind,[]).append(len(cells));info.append(dict(kind=kind,len=l['len'],hw=hw,hz=hz,x0=-.03,x1=x1,ratio=hw));cells.append(view(hw,1));info[-1]['side_hz']=hz;info[-1]['sideview']=view(hz,2);print(node,round(l['len'],2),round(hw,2),round(hz,2),flush=True)
    sides=[]
    for kind,i in SIDE:
        c=cat[kind][i];sides.append((kind,len(cells),info[c]['side_hz'],info[c]['x1']));cells.append(info[c]['sideview'])
    for q in info:q.pop('sideview')
    pickle.dump((cells,info,cat,sides),open('limb_cells.pkl','wb'));print(len(cells))
