---
title: ArUco Pose Estimation Toolkit
excerpt: >-
  Estimate a printed target’s 3D position and orientation in real units,
  using calibrated cameras and multi-marker geometry.
image: /demos/aruco-dodecahedron.jpg
tags:
  - Computer Vision
  - OpenCV
  - Python
  - Pose Estimation
  - ArUco
category: Research tools
order: 6
github: 'https://github.com/Jshulgach/ArUco_Pose_Estimation'
---

## What it does

- Single-marker and grouped-marker pose-estimation workflows.
- Custom dodecahedron geometry, camera calibration, and visualization utilities.
- Examples and tools for pose refinement, optical-flow experiments, and recording results.

## Scope & context

The lead demo shows a synthetic 12-face target with detected markers and estimated pose axes. Its rendered input is separate from the tracker overlay; it is a software demonstration, not a physical accuracy benchmark. The repository also provides camera-free calibration, a four-marker starter, and CSV pose export.

[Try the dodecahedron print and replay kit](https://github.com/Jshulgach/aruco-pose/blob/69303580e4e370be573d40a007edcc5885bbd2dd/docs/DODECAHEDRON_KIT.md).

The earlier physical marker clip remains available as [archived repository footage](/demos/aruco-tracking.mp4). Tracking quality and speed depend on calibration, the camera, the scene, and the host hardware.

[Explore the source and current documentation](https://github.com/Jshulgach/ArUco_Pose_Estimation)
