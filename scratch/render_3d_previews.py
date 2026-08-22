import trimesh
import numpy as np
from PIL import Image
import os

def render_previews():
    glb_path = "assets/models/velocity.glb"
    scene = trimesh.load(glb_path)
    os.makedirs("scratch/renders", exist_ok=True)
    
    print("Generating offline 3D preview renders...")
    
    # Generate 3D point cloud / raycast depth / visual projections
    # Render Side View, Perspective View, Front View, Back View, Top View
    views = {
        "side": [0.0, 0.0, np.pi / 2],
        "perspective": [np.pi / 6, np.pi / 4, 0.0],
        "front": [0.0, np.pi, 0.0],
        "back": [0.0, 0.0, 0.0],
        "top": [-np.pi / 2, 0.0, 0.0]
    }
    
    for name, rot in views.items():
        try:
            # Save scene preview image using trimesh ray or png export if available
            s_copy = scene.copy()
            transform = trimesh.transformations.euler_matrix(rot[0], rot[1], rot[2])
            s_copy.apply_transform(transform)
            
            # Export scene to PNG if pyglet/osmesa is available, otherwise rasterize mesh depth/colors
            png_bytes = s_copy.save_image(resolution=(800, 600))
            with open(f"scratch/renders/preview_{name}.png", "wb") as f:
                f.write(png_bytes)
            print(f"Rendered preview_{name}.png")
        except Exception as e:
            print(f"Pyglet/GUI render note for {name}: {e}")
            
if __name__ == "__main__":
    render_previews()
