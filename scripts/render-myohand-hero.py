"""Render a presentation excerpt from existing saved CAD/bone transforms.
No model fitting, firmware, live EMG, or hardware commands are run.
Use the source checkout's isolated Python environment.
"""
import argparse,base64,gzip,hashlib,json,sys,time,os
from pathlib import Path
import numpy as np
from PIL import Image

p=argparse.ArgumentParser()
p.add_argument('--repo',type=Path,required=True)
p.add_argument('--output',type=Path,required=True)
p.add_argument('--frames',type=int,default=144)
args=p.parse_args()
args.repo=args.repo.resolve();args.output=args.output.resolve()
os.chdir(args.repo)
sys.path.insert(0,str(args.repo))
from physics_pipeline.physical_geometry import Geometry
from physics_pipeline.hand_attachment import reference_only
from physics_pipeline.render_physical_mounting import rasterize
source=args.repo/'build/physical_mounting_20261026/candidate.json.gz'
data=json.loads(gzip.decompress(source.read_bytes()))
geometry=Geometry(data);m=geometry.m
U=np.array(data['physical_model']['mounting_proposal']['forearm_axis'])
D=np.array(data['physical_model']['mounting_proposal']['forearm_dorsal'])
L=-U;X=np.cross(L,D);B=np.column_stack((X,L,D))
view=B@np.array([[.866,0,-.5],[-.25,.866,-.433],[.433,.5,.75]])
angle=np.deg2rad(-25)
view=view@np.array([[np.cos(angle),-np.sin(angle),0],[np.sin(angle),np.cos(angle),0],[0,0,1]])
bones=[]
for j,g in enumerate(data['hand']['parts']):
    if j<2:continue
    bones.append((j,m.hand[g['start']:g['start']+g['count'],:3].reshape(-1,3,3).astype(float)*1000))
parts=[]
for j,g in enumerate(data['cad']['groups']):
    name=g['name']
    if reference_only(data,name) or '/exo_hand:1/' not in name or 'wrist palm connector' in name:continue
    v=m.vertices[g['start']:g['start']+g['count'],:3].reshape(-1,3,3).astype(float)
    color=g.get('color',[.3,.65,.8])
    parts.append((j,v,color))
def scene(i):
    frame=data['splay']['frames'][i]
    q=dict(data['pad_alignment']['states'][i]['passive_parameters'])
    matrices=geometry.matrices(q,frame)
    triangles=[];colors=[]
    for j,v in bones:
        T=np.array(frame['transforms'][j]).reshape(4,4).T
        triangles.append((v@T[:3,:3].T+T[:3,3])@view)
        colors.append(np.tile([.88,.87,.81,1.],(len(v),1)))
    for j,v,c in parts:
        T=matrices[j];triangles.append((v@T[:3,:3].T+T[:3,3])@view)
        colors.append(np.tile([*c,1.],(len(v),1)))
    return np.concatenate(triangles),np.concatenate(colors)
frames=data['splay']['frames']
indices=np.unique(np.linspace(0,min(300,len(frames)-1),args.frames).round().astype(int))
# Fixed framing across the full excerpt; no per-frame auto-zoom.
bounds=np.vstack([scene(int(i))[0].reshape(-1,3) for i in indices[::max(1,len(indices)//12)]])
lo=bounds.min(0);hi=bounds.max(0)
# Transparent sentinel triangles fix the existing renderer's bounding box.
span=hi-lo;lo-=span*.05;hi+=span*.05
args.output.mkdir(parents=True,exist_ok=True)
started=time.time()
for n,i in enumerate(indices):
    tri,colors=scene(int(i))
    tri=np.concatenate((tri,np.tile(lo,(1,3,1)),np.tile(hi,(1,3,1))))
    colors=np.vstack((colors,[0,0,0,1],[0,0,0,1]))
    image=rasterize(tri,colors,960,720)
    # Match the site's background; retain all geometry and material colors.
    background=np.all(np.abs(image-np.array([16/255,27/255,39/255]))<1e-7,axis=2)
    image[background]=[5/255,9/255,13/255]
    Image.fromarray(np.uint8(np.clip(image,0,1)*255)).save(args.output/f'{n:04d}.png')
    if n%24==0:print(f'{n+1}/{len(indices)} frames, {time.time()-started:.1f}s',flush=True)
codes=['physics_pipeline/physical_geometry.py','physics_pipeline/hand_attachment.py','physics_pipeline/render_physical_mounting.py','physics_pipeline/docs/myohand_demo.md']
manifest={'type':'local-research-render','sourceRepository':'Neuro-Mechatronics-Interfaces/NML_Hand_Exo','input':str(source.relative_to(args.repo)).replace('\\','/'),'inputSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'code':{code:hashlib.sha256((args.repo/code).read_bytes()).hexdigest() for code in codes},'frameIndices':[int(i) for i in indices],'sourceTimeSeconds':[frames[int(indices[0])]['t'],frames[int(indices[-1])]['t']],'presentationFps':12,'dimensions':[960,720],'description':'Saved fitted CAD linkage and native bone transforms. Offline kinematic replay, not live hardware or a validated tissue-force simulation. No raw EMG or participant identifiers exported.','credits':['MyoSuite / MyoHand anatomy (Apache-2.0)','MuJoCo','NML shared exoskeleton CAD','Jonathan Shulgach: local integration and replay visualization']}
(args.output/'render-manifest.json').write_text(json.dumps(manifest,indent=2))
print('Finished',flush=True)

