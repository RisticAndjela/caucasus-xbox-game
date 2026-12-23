import bpy,numpy as np,json,mathutils,sys
from PIL import Image
from trees import write
from pack import save
import pack
pack.G='../../assets/things/'
import os;os.makedirs(pack.G,exist_ok=True)
# key, model, triangles, which loose object names to keep, cell size
KIT=[('cabinet','GothicCabinet_01',2600,None,1024),('medical','medical_box',500,None,512),('radio','vintage_radio_transceiver',2400,None,512),('lantern','Lantern_01',1300,None,512),('camera','Camera_01',1300,None,512),('thermos','modified_thermos',700,None,512),('cans','russian_food_cans_01',400,None,512),('ammo','old_military_crate',1100,0,512),('chest','wooden_military_crate',1100,None,512),('bed','old_bed_frame',4200,None,512),('rack','worn_metal_rack',700,None,512),('stove','barrel_stove',900,None,512),('candle','wooden_candlestick',420,None,512),('bucket','wooden_bucket_01',700,None,512),('barrel','wine_barrel_01',700,None,512),('axe','wooden_axe',360,None,512),('basket','wicker_basket_01',900,None,512),('ladder','wooden_ladder_02',500,None,512),('crate','wooden_crate_01',600,None,512),('stool','wooden_stool_01',600,None,512),('chair','painted_wooden_chair_01',724,None,512),('table','wooden_table_02',196,None,512),('mask','old_gas_mask',800,None,512),('torch','small_plastic_torch',600,None,512),('plate','carved_wooden_plate',220,None,512),('spade','rusted_spade_01',360,None,512),('book','binder_notebook',700,0,512),('bag','hiking-backpack',2200,None,512),('cards','postcard_set_01',0,'one',512)]
W,H=4096,2048;C=np.zeros((H,W,3),'u1');N=np.full((H,W,3),128,'u1');used=np.zeros((H//512,W//512),bool);out={}
def place(size):
    k=size//512
    for y in range(used.shape[0]-k+1):
        for x in range(used.shape[1]-k+1):
            if not used[y:y+k,x:x+k].any():used[y:y+k,x:x+k]=1;return x*512,y*512
    raise SystemExit('full')
def tex(mat,sock):
    p=next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED');s=p.inputs[sock]
    seen=[l.from_node for l in s.links]
    while seen:
        n=seen.pop()
        if n.type=='TEX_IMAGE' and n.image.name.startswith('pack0'):return f'../bag/{n.image.name}.png' # its own pictures are KTX2
        if n.type=='TEX_IMAGE' and n.image.packed_file:
            f=f'/tmp/kit_{n.image.name}.png';open(f,'wb').write(bytes(n.image.packed_file.data));return f
        if n.type=='TEX_IMAGE':return bpy.path.abspath(n.image.filepath)
        seen+=[l.from_node for i in n.inputs for l in i.links]
for key,name,tris,keep,size in KIT:
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f'm/{name}/{name}.'+('gltf' if os.path.exists(f'm/{name}/{name}.gltf') else 'glb'));bpy.context.view_layer.update()
    obs=sorted([o for o in bpy.data.objects if o.type=='MESH'],key=lambda o:o.name)
    if keep==0:obs=obs[:1]
    for o in obs:o.data=o.data.copy();o.data.transform(o.matrix_world);
    for o in obs:o.parent=None;o.matrix_world=mathutils.Matrix()
    mats=[]
    for o in obs:
        for m in o.data.materials:
            if m not in mats:mats.append(m)
    # glass and other bare materials are left out
    info=[(tex(m,'Base Color'),tex(m,'Normal'),tex(m,'Roughness')) for m in mats];cells={}
    good=[i for i,t in enumerate(info) if t[0]]
    sub=size if len(good)==1 else size//2;x0,y0=place(size)
    for j,i in enumerate(good[:4]):
        x,y=x0+(j%2)*sub*(len(good)>1),y0+(j//2)*sub*(len(good)>1);c,n,r=info[i];im=np.asarray(Image.open(c).convert('RGB').resize((sub,sub),3)).astype('f4')
        if r:im=im*(.25+.75*np.asarray(Image.open(r).convert('RGB').resize((sub,sub),3))[...,:1].astype('f4')/255)
        C[y:y+sub,x:x+sub]=im.clip(0,255)
        if n:N[y:y+sub,x:x+sub]=np.asarray(Image.open(n).convert('RGB').resize((sub,sub),3))
        cells[mats[i].name]=(x,y,sub)
    total=sum(len(p.vertices)-2 for o in obs for p in o.data.polygons);V=[]
    for o in obs:
        if tris and total>tris:
            bpy.context.view_layer.objects.active=o;d=o.modifiers.new('d','DECIMATE');d.ratio=tris/total;d.use_collapse_triangulate=True;me=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
        else:me=o.data
        me.calc_loop_triangles();uv=me.uv_layers.active.data;cn=me.corner_normals
        for t in me.loop_triangles:
            m=o.data.materials[t.material_index] if o.data.materials else None
            if not m or m.name not in cells:continue
            x,y,s=cells[m.name];q=np.array([uv[l].uv for l in t.loops]);q-=np.floor(q.mean(0));q=q.clip(.002,.998)
            for k in range(3):
                p=me.vertices[t.vertices[k]].co;n=cn[t.loops[k]].vector;V.append((p.x,p.z,-p.y,n.x,n.z,-n.y,(x+q[k][0]*s)/W,(y+(1-q[k][1])*s)/H,1.))
    v=np.array(V,'f8')
    if keep=='one':
        t=v.reshape(-1,3,9);c=t[:,:,:3].mean(1);lo=c[:,[0,1]].min(0);v=t[(c[:,0]<lo[0]+.13)&(c[:,1]<lo[1]+.09)].reshape(-1,9)
    p=v[:,:3];c=(p.min(0)+p.max(0))/2;p-=[c[0],p[:,1].min(),c[2]];n=v[:,3:6];n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6)
    out[key]=v;print(key,len(v)//3,np.ptp(p,axis=0).round(2),len(good),flush=True)
write(pack.G+'things.bin',out);save(Image.fromarray(C),'things.webp',84);save(Image.fromarray(N).resize((2048,1024),3),'things_n.webp',84)
