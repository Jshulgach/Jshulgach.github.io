"""Offline Blender product study from Mini-Arm's actual printable meshes.

Part placements come from the registered URDF mesh frames and joint chain. No hardware, robot controller, or firmware is accessed.
Run with the isolated bpy 4.2 LTS environment; dimensions are converted mm -> m.
"""
import argparse, hashlib, json, math, struct
from pathlib import Path
import bpy
from mathutils import Matrix, Vector

p=argparse.ArgumentParser()
p.add_argument('--repo',type=Path,required=True)
p.add_argument('--output',type=Path,required=True)
p.add_argument('--width',type=int,default=2000)
p.add_argument('--samples',type=int,default=128)
args=p.parse_args()
args.repo=args.repo.resolve();args.output=args.output.resolve()
args.output.parent.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
scene.render.engine='CYCLES';scene.cycles.samples=args.samples
scene.cycles.use_denoising=True
scene.cycles.use_adaptive_sampling=True;scene.cycles.adaptive_threshold=.025
scene.render.resolution_x=args.width;scene.render.resolution_y=round(args.width*.7)
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGB'
scene.render.film_transparent=False
scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs['Color'].default_value=(.006,.012,.018,1)
scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.12
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=-.35

def material(name,color,metallic=0,roughness=.3):
 m=bpy.data.materials.new(name);m.use_nodes=True
 bs=m.node_tree.nodes.get('Principled BSDF')
 bs.inputs['Base Color'].default_value=(*color,1)
 bs.inputs['Metallic'].default_value=metallic
 bs.inputs['Roughness'].default_value=roughness
 return m
graphite=material('Graphite polymer',(.028,.038,.048),.18,.3)
teal=material('Cyan graphite polymer',(.035,.13,.16),.28,.26)
silver=material('Satin gripper',(.35,.43,.46),.62,.27)
servo_black=material('Servo housing',(.012,.016,.022),.12,.32)
servo_blue=material('Micro servo housing',(.012,.055,.19),.25,.25)
floor_material=material('Black studio floor',(.009,.014,.02),.32,.27)
stage_material=material('Black presentation plinth',(.018,.025,.035),.65,.24)
sources=[];placements=[]
upright=Matrix.Rotation(math.pi/2,4,'X')

def part(name,pivot,position,angle=0,mat=teal,rotation=None,mirror=False,converted=None,original=None):
 source=converted or args.repo/'hardware/stl'/f'{name}.STL'
 b=source.read_bytes();count=struct.unpack_from('<I',b,80)[0]
 vertices=[];faces=[]
 for i in range(count):
  values=struct.unpack_from('<12f',b,84+50*i)
  face=[]
  for j in range(3):
   face.append(len(vertices));vertices.append(values[3+3*j:6+3*j])
  faces.append(face)
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(vertices,[],faces);mesh.update()
 obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
 local_rotation=rotation or Matrix.Rotation(math.radians(angle),4,'Z')
 if mirror:local_rotation=local_rotation @ Matrix.Diagonal((-1,1,1,1))
 transform=(upright @ Matrix.Translation(Vector(position)*.001) @ local_rotation @ Matrix.Translation(-Vector(pivot)*.001) @ Matrix.Scale(.001,4))
 obj.matrix_world=Matrix.Translation((0,0,.008)) @ transform
 obj.data.materials.append(mat)
 # Merge STL triangle seams, then preserve flat faces with weighted normals.
 bpy.context.view_layer.objects.active=obj;obj.select_set(True)
 bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=.0001);bpy.ops.object.mode_set(mode='OBJECT')
 obj.select_set(False)
 for poly in mesh.polygons:poly.use_smooth=True
 bevel=obj.modifiers.new('Soft manufacturing edges','BEVEL');bevel.width=.3;bevel.segments=3
 bevel.limit_method='ANGLE'
 normals=obj.modifiers.new('Weighted surface normals','WEIGHTED_NORMAL');normals.keep_sharp=True
 placements.append({'mesh':source.name,'pivotMm':pivot,'positionMm':list(position),'rotationDegrees':angle,'matrix':[[float(v) for v in row] for row in obj.matrix_world]})
 evidence=original or source;source_bytes=evidence.read_bytes()
 if not any(s['path']==str(evidence.relative_to(args.repo)).replace('\\','/') for s in sources):
  sources.append({'path':str(evidence.relative_to(args.repo)).replace('\\','/'),'sha256':hashlib.sha256(source_bytes).hexdigest(),'gitBlob':hashlib.sha1(f'blob {len(source_bytes)}\0'.encode()+source_bytes).hexdigest(),'tessellationSha256':hashlib.sha256(b).hexdigest() if converted else None})
 return obj

# Load the same joint-frame registered geometry and transforms as ROS.
import sys
sys.path.insert(0,str(args.repo/'tools'))
from urdf_model import Model
model=Model(args.repo/'ros2/miniarm_description')
joint_positions={f'miniarm_joint{i}':0.0 for i in range(1,7)}
for link,source,transform in model.visuals(joint_positions):
 obj=part(link,(0,0,0),(0,0,0),mat=graphite if link in ('miniarm_electronics','miniarm_base','miniarm_link1') else silver if 'knuckle' in link or 'finger' in link else teal,converted=source,original=source)
 obj.matrix_world=Matrix.Translation((0,0,.008)) @ Matrix(transform)
 obj.modifiers['Soft manufacturing edges'].width=.0003
 placements[-1]={'link':link,'mesh':str(source.relative_to(args.repo)).replace('\\','/'),'matrix':[[float(v) for v in row] for row in obj.matrix_world]}

bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.001))
floor=bpy.context.object;floor.name='Studio floor';floor.data.materials.append(floor_material)
bpy.ops.mesh.primitive_cylinder_add(vertices=128,radius=.09,depth=.007,location=(0,0,.0035))
plinth=bpy.context.object;plinth.name='Presentation plinth';plinth.data.materials.append(stage_material)
bevel=plinth.modifiers.new('Plinth edge','BEVEL');bevel.width=.001;bevel.segments=4
emission=material('Cyan presentation light',(.02,.8,1),.1,.2)
bs=emission.node_tree.nodes.get('Principled BSDF');bs.inputs['Emission Color'].default_value=(.01,.7,1,1);bs.inputs['Emission Strength'].default_value=4
bpy.ops.mesh.primitive_torus_add(major_segments=128,minor_segments=12,location=(0,0,.003),major_radius=.0903,minor_radius=.0007)
bpy.context.object.name='Stage light ring';bpy.context.object.data.materials.append(emission)

def aim(obj,target):obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
def area(name,pos,target,energy,color,size,size_y=None):
 d=bpy.data.lights.new(name,'AREA');d.energy=energy*.045;d.color=color;d.shape='RECTANGLE';d.size=size;d.size_y=size_y or size
 o=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(o);o.location=pos;aim(o,target)
area('Soft key',(.25,-.4,.7),(-.07,0,.16),220,(.72,.86,1),.45,.6)
area('Cyan rim',(-.22,.32,.48),(-.08,0,.18),270,(.02,.72,1),.08,.5)
area('Front fill',(-.5,-.22,.38),(-.1,0,.16),70,(.8,.95,1),.4)
area('White edge',(.3,.12,.46),(0,0,.14),100,(.8,.9,1),.05,.4)
bpy.ops.object.camera_add(location=(.52,-.7,.39))
camera=bpy.context.object;aim(camera,(.07,0,.145));camera.data.lens=58
camera.data.dof.use_dof=True;camera.data.dof.focus_distance=(Vector((.07,0,.17))-camera.location).length
camera.data.dof.aperture_fstop=7.1;scene.camera=camera
scene.render.filepath=str(args.output)
bpy.ops.wm.save_as_mainfile(filepath=str(args.output.with_suffix('.blend')))
bpy.ops.render.render(write_still=True)
manifest={'type':'cinematic-cad-render','renderer':'Blender '+bpy.app.version_string,'scriptSha256':hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),'sourceRepository':'Jshulgach/Mini-Arm','sources':sources,'placements':placements,'urdfSha256':hashlib.sha256((args.repo/'ros2/miniarm_description/urdf/miniarm.urdf').read_bytes()).hexdigest(),'jointPositions':joint_positions,'dimensions':[scene.render.resolution_x,scene.render.resolution_y],'samples':args.samples,'context':'Registered repository ROS meshes with forward kinematics from the repaired URDF. Studio materials, lighting and plinth are presentation choices, not additional robot hardware. Historical CAD assembly; no hardware execution or hardware calibration is represented.','credits':['Jonathan Shulgach: Mini-Arm firmware, control and integration','Robot-arm and kinematics inspirations acknowledged in the Mini-Arm README'],'outputSha256':hashlib.sha256(args.output.read_bytes()).hexdigest()}
args.output.with_suffix('.json').write_text(json.dumps(manifest,indent=2))
print('Saved cinematic CAD render:',args.output,flush=True)
