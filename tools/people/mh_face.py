"""Straight front picture of a MakeHuman face (skin, eyes, brows, lashes) in even light.
   python mh_face.py <name> <out folder> <folder with the unpacked MakeHuman packs>/"""
import bpy,sys,os,glob,math,json,addon_utils,numpy as np
from importlib import import_module as I
who,out,D=sys.argv[1:4];os.makedirs(out,exist_ok=True)
F={
'luka':dict(m=dict(gender=1,age=.56,muscle=.8,weight=.55,height=.6,proportions=.5),skin='mindfront_aksel_skin',brow='mhsys/eyebrows/eyebrow009',t={'nose/nose-hump-incr':.3,'head/head-square':.4}),
'ana':dict(m=dict(gender=0,age=.50,muscle=.6,weight=.45,height=.5,proportions=.6),skin='toigo_light_skin_female_freckles',brow='mhsys/eyebrows/eyebrow001',t={}),
'maia':dict(m=dict(gender=0,age=.47,muscle=.5,weight=.4,height=.5,proportions=.6),skin='young_caucasian_female2',brow='mhsys/eyebrows/eyebrow001',t={}),
'nino':dict(m=dict(gender=0,age=.66,muscle=.45,weight=.40,height=.5,proportions=.5),skin='middleage_caucasian_female',brow='mhsys/eyebrows/eyebrow001',t={'nose/nose-hump-incr':.3}),
'irakli':dict(m=dict(gender=1,age=.62,muscle=.5,weight=.5,height=.5,proportions=.4),skin='jartur69_middleage_slavic_male_with_genitals_and_beard',brow='mhsys/eyebrows/eyebrow009',t={'nose/nose-hump-incr':.4}),
'tamar':dict(m=dict(gender=0,age=.95,muscle=.4,weight=.45,height=.4,proportions=.3),skin='onlytheghosts_old_eurasian_female',brow='mhsys/eyebrows/eyebrow001',t={}),
'vakho':dict(m=dict(gender=1,age=.92,muscle=.42,weight=.36,height=.5,proportions=.3),skin='old_caucasian_male',brow='mhsys/eyebrows/eyebrow009',t={'nose/nose-hump-incr':.8}),
'dato':dict(m=dict(gender=1,age=.95,muscle=.4,weight=.4,height=.5,proportions=.3),skin='onlytheghosts_old_eurasian_male',brow='mhsys/eyebrows/eyebrow009',t={'nose/nose-hump-incr':.5}),
}[who]
bpy.ops.wm.read_factory_settings(use_empty=True);addon_utils.enable('bl_ext.user_default.mpfb',default_set=True)
P='bl_ext.user_default.mpfb.';HS=I(P+'services.humanservice').HumanService;TS=I(P+'services.targetservice').TargetService
d=TS.get_default_macro_info_dict();d.update(F['m']);d['race']={'asian':0,'caucasian':1.0,'african':0};h=HS.create_human(macro_detail_dict=d);T=I(P+'services.locationservice').LocationService.get_mpfb_data('targets')
for t,w in F['t'].items():TS.load_target(h,f'{T}/{t}.target.gz',weight=w)
sk=[g for g in glob.glob(D+'*/skins/'+F['skin']+'/*.mhmat')][0]
HS.set_character_skin(sk,h,skin_type='MAKESKIN')
e=HS.add_mhclo_asset(glob.glob(D+'mhsys/eyes/high-poly/*.mhclo')[0],h,asset_type='Eyes',subdiv_levels=0,material_type='MAKESKIN')
for p,t in((F['brow'],'Eyebrows'),('mhsys/eyelashes/eyelashes02','Eyelashes')):HS.add_mhclo_asset(glob.glob(D+p+'/*.mhclo')[0],h,asset_type=t,subdiv_levels=0,material_type='MAKESKIN')
s=h.modifiers.new('s','SUBSURF');s.levels=s.render_levels=2
S=bpy.context.scene;bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get()
def co(o):
  ev=o.evaluated_get(dg);m=ev.to_mesh();a=np.empty(len(m.vertices)*3,'f4');m.vertices.foreach_get('co',a);w=np.array(ev.matrix_world);a=a.reshape(-1,3)@w[:3,:3].T+w[:3,3];ev.to_mesh_clear();return a
E=co(e);L,R=E[E[:,0]<0].mean(0),E[E[:,0]>0].mean(0);mid=(L+R)/2
G={g.name:g.index for g in h.vertex_groups};base=np.array([v.co for v in h.data.vertices]) if not h.data.shape_keys else None
if h.data.shape_keys:
  k=h.shape_key_add(name='mix',from_mix=True);base=np.array([p.co for p in k.data]);h.shape_key_remove(k)
def grp(n):
  i=G[n];return base[[v.index for v in h.data.vertices if any(g.group==i for g in v.groups)]].mean(0)
print([n for n in G if 'mouth' in n or 'jaw' in n or 'head' in n or 'lip' in n][:20])
W=.26;cx,cz=mid[0],mid[2]-.055
S.render.engine='CYCLES';S.cycles.samples=96;S.cycles.use_denoising=False;w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1)
for m in bpy.data.materials:
  if m.node_tree:
    for n in m.node_tree.nodes:
      if n.type=='BSDF_PRINCIPLED':n.inputs['Roughness'].default_value=1;n.inputs['Specular IOR Level'].default_value=0;n.inputs['Subsurface Weight'].default_value=0
c=bpy.data.cameras.new('c');c.type='ORTHO';sc=mid[2]/1.6  # MPFB metres
c.ortho_scale=W;o=bpy.data.objects.new('c',c);S.collection.objects.link(o);o.location=(cx,-3,cz);o.rotation_euler=(math.pi/2,0,0);S.camera=o;S.render.film_transparent=True
S.render.resolution_x=S.render.resolution_y=1024;S.view_settings.view_transform='Standard';S.render.image_settings.file_format='PNG';S.render.filepath=f'{out}/{who}.png';bpy.ops.render.render(write_still=True)
px=lambda p:[float((p[0]-cx)/W*1024+512),float(512-(p[2]-cz)/W*1024)]
json.dump({'eyes':[px(L),px(R)]},open(f'{out}/{who}.json','w'));print(who,px(L),px(R),'height',base[:,2].max())
