"""Dependency-free offline URDF transforms. Never connects to robot hardware."""
import math
import xml.etree.ElementTree as ET
from pathlib import Path


def identity():
    return [[float(i == j) for j in range(4)] for i in range(4)]


def multiply(a, b):
    return [[sum(a[i][k] * b[k][j] for k in range(4)) for j in range(4)] for i in range(4)]


def rotation(axis, angle):
    length = math.sqrt(sum(v*v for v in axis))
    x, y, z = [v/length for v in axis]
    c, s, t = math.cos(angle), math.sin(angle), 1-math.cos(angle)
    return [[t*x*x+c, t*x*y-s*z, t*x*z+s*y, 0],
            [t*x*y+s*z, t*y*y+c, t*y*z-s*x, 0],
            [t*x*z-s*y, t*y*z+s*x, t*z*z+c, 0], [0, 0, 0, 1]]


def vector(element, key, default='0 0 0'):
    return [float(v) for v in (element.get(key, default) if element is not None else default).split()]


def origin(element):
    result = identity()
    if element is None:
        return result
    r, p, y = vector(element, 'rpy')
    result = multiply(rotation([0, 0, 1], y), multiply(rotation([0, 1, 0], p), rotation([1, 0, 0], r)))
    for i, v in enumerate(vector(element, 'xyz')):
        result[i][3] = v
    return result


class Model:
    def __init__(self, package):
        self.package = Path(package)
        self.robot = ET.parse(self.package/'urdf/miniarm.urdf').getroot()
        self.links = {e.get('name'): e for e in self.robot.findall('link')}
        self.joints = {e.get('name'): e for e in self.robot.findall('joint')}
        children = [e.find('child').get('link') for e in self.joints.values()]
        roots = set(self.links)-set(children)
        if len(roots) != 1 or len(children) != len(set(children)):
            raise ValueError('URDF must have one root and one parent per child')
        self.root = roots.pop()

    def transforms(self, positions=None):
        positions = positions or {}
        unknown = set(positions)-set(self.joints)
        if unknown:
            raise ValueError(f'Unknown joint positions: {unknown}')

        def value(name, stack=()):
            if name in stack:
                raise ValueError('Cyclic mimic joints')
            joint = self.joints[name]
            mimic = joint.find('mimic')
            if mimic is not None:
                return value(mimic.get('joint'), stack+(name,))*float(mimic.get('multiplier', 1))+float(mimic.get('offset', 0))
            return positions.get(name, 0)

        result = {self.root: identity()}
        pending = list(self.joints.values())
        while pending:
            progressed = False
            for joint in pending[:]:
                parent, child = joint.find('parent').get('link'), joint.find('child').get('link')
                if parent not in result:
                    continue
                transform = origin(joint.find('origin'))
                if joint.get('type') in ('revolute', 'continuous'):
                    transform = multiply(transform, rotation(vector(joint.find('axis'), 'xyz', '1 0 0'), value(joint.get('name'))))
                elif joint.get('type') != 'fixed':
                    raise ValueError('Unsupported joint type')
                result[child] = multiply(result[parent], transform)
                pending.remove(joint)
                progressed = True
            if not progressed:
                raise ValueError('Disconnected or cyclic URDF graph')
        if set(result) != set(self.links):
            raise ValueError('Disconnected links')
        return result

    def visuals(self, positions=None):
        transforms = self.transforms(positions)
        for name, link in self.links.items():
            for visual in link.findall('visual'):
                mesh = visual.find('geometry/mesh')
                if mesh is None:
                    continue
                filename = mesh.get('filename')
                prefix = 'package://miniarm_description/'
                if not filename.startswith(prefix):
                    raise ValueError('Unexpected mesh package')
                path = self.package/filename[len(prefix):]
                if not path.is_file():
                    raise FileNotFoundError(path)
                scale = identity()
                for i, v in enumerate(vector(mesh, 'scale', '1 1 1')):
                    scale[i][i] = v
                yield name, path, multiply(multiply(transforms[name], origin(visual.find('origin'))), scale)
