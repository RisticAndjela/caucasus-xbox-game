"""Build compact top-surface collision maps from the bundled 3D render meshes.

Run with python3 and numpy. Samples are conservative: thin triangle edges also
mark cells. Heights are quantized; 0 means empty, 1..65535 represents [0,1].
"""
from pathlib import Path
import base64
import numpy as np

root = Path(__file__).resolve().parents[1]
size = 128
assets = ('rock_09', 'boulder_01', 'mountainside', 'dead_tree_trunk_02')
records = []
for asset in assets:
    triangles = np.fromfile(root / 'assets' / 'polyhaven' / asset / 'game_mesh.bin',dtype='<f4').reshape(-1,3,8)[:,:,:3]
    heights=np.full((size,size), -1., dtype=np.float32)
    for tri in triangles:
        coords=(tri[:,(0,2)]+.5)*size
        ax,ay=coords[0]; bx,by=coords[1]; cx,cy=coords[2]
        det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
        # Rasterize triangle centers with barycentric heights.
        if abs(det)>1e-7:
            x0=max(0,int(np.floor(min(ax,bx,cx)))); x1=min(size-1,int(np.floor(max(ax,bx,cx))))
            y0=max(0,int(np.floor(min(ay,by,cy)))); y1=min(size-1,int(np.floor(max(ay,by,cy))))
            if x0<=x1 and y0<=y1:
                x=np.arange(x0,x1+1,dtype=np.float32)+.5; y=np.arange(y0,y1+1,dtype=np.float32)+.5
                xx,yy=np.meshgrid(x,y)
                a=((by-cy)*(xx-cx)+(cx-bx)*(yy-cy))/det
                b=((cy-ay)*(xx-cx)+(ax-cx)*(yy-cy))/det
                c=1-a-b; mask=(a>=-1e-5)&(b>=-1e-5)&(c>=-1e-5)
                elevation=a*tri[0,1]+b*tri[1,1]+c*tri[2,1]
                view=heights[y0:y1+1,x0:x1+1]
                np.maximum(view,np.where(mask,elevation,-1),out=view)
        # Triangle edges ensure narrow and nearly vertical faces are represented.
        for start,end in ((0,1),(1,2),(2,0)):
            p,q=coords[start],coords[end]
            steps=max(2,int(np.ceil(np.max(np.abs(q-p))*2))+1)
            t=np.linspace(0,1,steps,dtype=np.float32)
            xx=np.clip((p[0]+(q[0]-p[0])*t).astype(np.int32),0,size-1)
            yy=np.clip((p[1]+(q[1]-p[1])*t).astype(np.int32),0,size-1)
            hh=tri[start,1]+(tri[end,1]-tri[start,1])*t
            np.maximum.at(heights,(yy,xx),hh)
    # One-cell dilation fills sub-pixel cracks in photogrammetry meshes.
    pad=np.pad(heights,1,constant_values=-1)
    filled=np.maximum.reduce([pad[1+dy:1+dy+size,1+dx:1+dx+size] for dy in (-1,0,1) for dx in (-1,0,1)])
    encoded=np.where(filled<0,0,1+np.rint(np.clip(filled,0,1)*65534)).astype('<u2')
    records.append((asset,base64.b64encode(encoded.tobytes()).decode('ascii')))
    print(asset, 'triangles=',len(triangles),'occupied=',np.count_nonzero(encoded),flush=True)
out=root/'src'/'collision-maps.js'
with out.open('w') as f:
    f.write('// Generated from the included Poly Haven meshes; see tools/build_collision_maps.py.\n')
    f.write('export const COLLISION_GRID_SIZE = 128;\nexport const COLLISION_MAPS = Object.freeze({\n')
    for name,data in records:f.write(f"  {name}: '{data}',\n")
    f.write('});\n')
