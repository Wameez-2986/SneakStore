import trimesh
import numpy as np

box = trimesh.creation.box(extents=[1, 1, 1])
mat = trimesh.visual.material.PBRMaterial(
    name="TestMat",
    baseColorFactor=[0.0, 0.9, 1.0, 1.0],
    roughnessFactor=0.2,
    metallicFactor=0.1
)
box.visual.material = mat

scene = trimesh.Scene()
scene.add_geometry(box, node_name="TestBox")

glb_bytes = scene.export(file_type="glb")
with open("c:/Syed Wameez Ahmed/Backend projects/SneakStore/scratch/test.glb", "wb") as f:
    f.write(glb_bytes)

print(f"Exported test.glb successfully, size: {len(glb_bytes)} bytes")
