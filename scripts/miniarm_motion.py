"""Periodic presentation trajectory in URDF radians; never hardware commands."""
import math


def positions(phase):
    angle = 2 * math.pi * phase
    return {
        'miniarm_joint1': .40 * math.sin(angle),
        'miniarm_joint2': .10 * math.sin(angle),
        'miniarm_joint3': .09 * (1 - math.cos(angle)),
        'miniarm_joint4': .12 * math.sin(angle),
        'miniarm_joint5': .16 * math.sin(2 * angle),
        'miniarm_joint6': .18 * math.sin(angle),
        'miniarm_gripper_joint': 0.0,
    }
