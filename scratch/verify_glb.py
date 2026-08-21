import trimesh
import pygltflib
import numpy as np

def verify_velocity_glb():
    glb_path = "assets/models/velocity.glb"
    print(f"Verifying GLB file at '{glb_path}'...")
    
    # 1. Check pygltflib parsing
    gltf = pygltflib.GLTF2.load(glb_path)
    print(f"[1/4] GLTF 2.0 structure valid. Nodes: {len(gltf.nodes)}, Meshes: {len(gltf.meshes)}, Materials: {len(gltf.materials)}")
    
    for mat in gltf.materials:
        pbr = mat.pbrMetallicRoughness
        print(f"  - Material '{mat.name}': baseColor={[round(c, 3) for c in pbr.baseColorFactor]}, roughness={pbr.roughnessFactor}, metallic={pbr.metallicFactor}")
        
    # 2. Check Trimesh scene hierarchy
    scene = trimesh.load(glb_path)
    print(f"[2/4] Trimesh scene loaded successfully. Geometries count: {len(scene.geometry)}")
    
    total_verts = 0
    total_faces = 0
    for name, geom in scene.geometry.items():
        n_v = len(geom.vertices)
        n_f = len(geom.faces)
        total_verts += n_v
        total_faces += n_f
        print(f"  - Mesh '{name}': {n_v} vertices, {n_f} triangles, watertight={geom.is_watertight}")
        
    print(f"[3/4] Geometry totals: {total_verts} vertices, {total_faces} faces.")
    
    # 3. Bounding box check
    bounds = scene.bounds
    extents = scene.extents
    print(f"[4/4] Bounding Box: min={bounds[0]}, max={bounds[1]}, dimensions={extents}")
    
    assert extents[0] > 0.08 and extents[0] < 0.15, "Width (X) out of range"
    assert extents[1] > 0.10 and extents[1] < 0.18, "Height (Y) out of range"
    assert extents[2] > 0.25 and extents[2] < 0.35, "Length (Z) out of range"
    assert np.isclose(bounds[0][1], 0.0, atol=1e-5), "Base Y is not ground level 0.0"
    
    print("\nALL AUTOMATED VERIFICATION CHECKS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    verify_velocity_glb()
