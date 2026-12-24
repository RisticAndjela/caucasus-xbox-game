"""Step 1, needs bpy: Filip's joints and weights, and the clips of the Universal Animation
Libraries as plain numbers.

    python tools/motion/extract.py filip_source.blend AnimationLibrary_Godot_Standard.glb UAL2_Standard.glb work/
"""
import bpy,json,numpy as np,sys
from mathutils import Matrix
C=lambda v:[v[0],v[2],-v[1]]
SOURCE,FIRST,SECOND,WORK=sys.argv[1:5]
bpy.ops.wm.open_mainfile(filepath=SOURCE)
F=bpy.data.objects['Filip'];rig=bpy.data.objects['Human.rig']
F.data.calc_loop_triangles();lt=np.array([tuple(t.loops) for t in F.data.loop_triangles]);tv=np.array([tuple(t.vertices) for t in F.data.loop_triangles])
bones=[b.name for b in rig.data.bones];W=np.zeros((len(F.data.vertices),len(bones)),'f4');G={g.index:g.name for g in F.vertex_groups}
for v in F.data.vertices:
  for g in v.groups:
    if G[g.group] in bones:W[v.index,bones.index(G[g.group])]+=g.weight
W/=np.maximum(W.sum(1,keepdims=True),1e-6)
co=np.array([v.co[:] for v in F.data.vertices]);co=co@np.array(F.matrix_world)[:3,:3].T+np.array(F.matrix_world)[:3,3];co=np.stack([co[:,0],co[:,2],-co[:,1]],1)
arm={'lowerarm_l','hand_l'}|{n for n in bones if n.endswith('_l') and n.split('_')[0] in('index','middle','ring','pinky','thumb')}
isarm=W[:,[bones.index(b) for b in arm]].sum(1)[tv].mean(1)>.5;idx=np.concatenate([np.where(~isarm)[0],np.where(isarm)[0]])
uv=np.empty(len(F.data.loops)*2,'f4');F.data.uv_layers.active.data.foreach_get('uv',uv);uv=uv.reshape(-1,2)[lt[idx].ravel()]
np.savez(WORK+'/filip.npz',W=W,co=co,corner=tv[idx].ravel(),uv=uv,bones=np.array(bones),head=np.array([C(rig.matrix_world@b.head_local) for b in rig.data.bones]),tail=np.array([C(rig.matrix_world@b.tail_local) for b in rig.data.bones]))
Q=np.array([[1,0,0],[0,0,1],[0,-1,0]])
def clips(path,want,out):
  bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=path);sr=next(o for o in bpy.data.objects if o.type=='ARMATURE');S=bpy.context.scene;S.render.fps=30;res={}
  if not want:want=[a.name for a in bpy.data.actions]
  names=[b.name for b in sr.data.bones];w=sr.matrix_world;res['names']=np.array(names);res['rest']=np.array([C(w@b.head_local) for b in sr.data.bones]);r0=[(w@b.matrix_local).to_3x3().normalized() for b in sr.data.bones]
  for t in sr.animation_data.nla_tracks if sr.animation_data else []:t.mute=True
  for a in bpy.data.actions:
    n=a.name.split('.')[0]
    if a.name not in want and n not in want:continue
    if not sr.animation_data:sr.animation_data_create()
    sr.animation_data.action=a
    try:sr.animation_data.action_slot=a.slots[0]
    except Exception as e:print(e)
    s,e=a.frame_range;fs=np.arange(int(round(s)),int(round(e))+1);D=np.zeros((len(fs),len(names),3,3));P=np.zeros((len(fs),len(names),3))
    for k,f in enumerate(fs):
      S.frame_set(int(f))
      for j,b in enumerate(sr.pose.bones):
        m=w@b.matrix;D[k,j]=Q@np.array(m.to_3x3().normalized()@r0[j].transposed())@Q.T;P[k,j]=C(m.translation)
    res[n+'|D']=D;res[n+'|P']=P;print(n,len(fs),S.render.fps)
  np.savez(WORK+'/'+out,**res)
clips(FIRST,['Crouch_Fwd_Loop','Crouch_Idle_Loop','Jump_Start','Jump_Loop','Jump_Land','Sword_Attack','Hit_Chest','Fixing_Kneeling'],'ual1.npz')
clips(SECOND,['ClimbUp_1m_RM','Sword_Regular_A','Sword_Regular_A_Rec'],'ual2.npz')
