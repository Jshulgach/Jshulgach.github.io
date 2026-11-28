"""Render an offline URDF motion loop using the existing cinematic Blender scene.

python render-miniarm-motion.py --repo ../Mini-Arm --scene SCENE.blend --output DIR
The scene comes from render-miniarm-cinematic.py. No hardware or firmware runs.
"""
import argparse
import hashlib
import json
import sys
from pathlib import Path
import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Matrix, Vector
from miniarm_motion import positions

p = argparse.ArgumentParser()
p.add_argument('--repo', type=Path, required=True)
p.add_argument('--scene', type=Path, required=True)
p.add_argument('--output', type=Path, required=True)
p.add_argument('--width', type=int, default=960)
p.add_argument('--samples', type=int, default=32)
p.add_argument('--fps', type=int, default=24)
p.add_argument('--seconds', type=int, default=5)
p.add_argument('--preview', action='store_true')
p.add_argument('--engine', choices=['cycles','eevee'], default='eevee')
args = p.parse_args()
repo, output = args.repo.resolve(), args.output.resolve()
output.mkdir(parents=True, exist_ok=True)
sys.path.insert(0, str(repo/'tools'))
from urdf_model import Model
model = Model(repo/'ros2/miniarm_description')
sha = lambda path: hashlib.sha256(Path(path).read_bytes()).hexdigest()
bpy.ops.wm.open_mainfile(filepath=str(args.scene.resolve()))
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = args.samples
scene.cycles.use_denoising = True
scene.cycles.use_adaptive_sampling = False
if args.engine == 'eevee':
    scene.render.engine = 'BLENDER_EEVEE_NEXT'
    scene.eevee.taa_render_samples = args.samples
    scene.camera.data.dof.use_dof = False
    scene.use_nodes = True
    nodes = scene.node_tree.nodes
    nodes.clear()
    layers = nodes.new('CompositorNodeRLayers')
    denoise = nodes.new('CompositorNodeDenoise')
    composite = nodes.new('CompositorNodeComposite')
    scene.node_tree.links.new(layers.outputs['Image'], denoise.inputs['Image'])
    scene.node_tree.links.new(denoise.outputs['Image'], composite.inputs['Image'])
scene.render.use_persistent_data = True
scene.render.resolution_x = args.width
scene.render.resolution_y = round(args.width * .7)
scene.render.resolution_percentage = 100
scene.render.fps = args.fps
scene.camera.data.lens = 52
objects = {name: bpy.data.objects.get(name) for name in model.links}
if any(obj is None for obj in objects.values()):
    raise ValueError('Scene does not contain every registered URDF link')
offset = Matrix.Translation((0, 0, .008))
count = args.seconds * args.fps
frames = []
maximum_velocity = 0
previous = None
for i in range(count+1):
    q = positions(i/count)
    for name, value in q.items():
        limit = model.joints[name].find('limit')
        if not float(limit.get('lower')) <= value <= float(limit.get('upper')):
            raise ValueError(f'Joint limit exceeded: {name}')
        if previous:
            velocity = abs(value-previous[name])*args.fps
            maximum_velocity = max(maximum_velocity, velocity)
            if velocity > float(limit.get('velocity')):
                raise ValueError(f'Velocity limit exceeded: {name}')
    frames.append(q)
    previous = q
if max(abs(frames[0][name]-frames[-1][name]) for name in frames[0]) > 1e-10:
    raise ValueError('Loop does not close')

def pose(q):
    for link, path, transform in model.visuals(q):
        objects[link].matrix_world = offset @ Matrix(transform)
    bpy.context.view_layer.update()

# Fit every trajectory sample, including the bounds of the fingers, in the camera.
bpy.context.view_layer.update()
corners = {name: [Vector(corner) for corner in obj.bound_box] for name, obj in objects.items()}
for attempt in range(12):
    bounds = [1., 1., 0., 0.]
    for q in frames:
        for name, path, transform in model.visuals(q):
            world = offset @ Matrix(transform)
            for corner in corners[name]:
                v = world_to_camera_view(scene, scene.camera, world @ corner)
                bounds = [min(bounds[0], v.x), min(bounds[1], v.y), max(bounds[2], v.x), max(bounds[3], v.y)]
    if min(bounds[:2]) >= .035 and max(bounds[2:]) <= .965:
        break
    scene.camera.data.lens *= .95
else:
    raise ValueError('Unable to frame the full trajectory')
print(f'Preflight: {count} frames; joint limits, velocity, loop closure and framing passed. Bounds: {bounds}', flush=True)
indices = [0, count//4, count//2, 3*count//4] if args.preview else range(count)
for i in indices:
    pose(frames[i])
    scene.render.filepath = str(output/f'{i:04d}.png')
    bpy.ops.render.render(write_still=True)
    print(f'Completed frame {i+1}/{count}', flush=True)

manifest = {
    'type': 'offline-urdf-animation', 'renderer': 'Blender '+bpy.app.version_string, 'engine': scene.render.engine,
    'inputSha256': sha(args.scene), 'rendererSha256': sha(__file__),
    'trajectorySha256': sha(Path(__file__).with_name('miniarm_motion.py')),
    'urdfSha256': sha(repo/'ros2/miniarm_description/urdf/miniarm.urdf'),
    'transformHelperSha256': sha(repo/'tools/urdf_model.py'),
    'sourceRepository': 'Jshulgach/Mini-Arm',
    'frames': count, 'fps': args.fps, 'durationSeconds': args.seconds,
    'dimensions': [scene.render.resolution_x, scene.render.resolution_y],
    'samples': args.samples, 'jointPositions': frames,
    'validation': {'limitsPassed': True, 'velocityPassed': True, 'maximumRadiansPerSecond': maximum_velocity,
                   'loopClosed': True, 'projectedBounds': bounds, 'cameraLensMm': scene.camera.data.lens},
    'localSourceNote': 'Repaired URDF and historical registered ROS meshes. Six-axis presentation motion with a fixed gripper; studio lighting and plinth. Kinematic CAD animation, not a hardware recording or dynamics/collision validation.',
    'credits': ['Jonathan Shulgach: Mini-Arm firmware, control and integration',
                'Original arm and kinematics inspirations credited in the Mini-Arm README'],
}
(output/'manifest.json').write_text(json.dumps(manifest, indent=2)+'\n')
