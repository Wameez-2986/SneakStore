import trimesh
import numpy as np
from PIL import Image, ImageDraw
import os

def render_model_software():
    glb_path = "assets/models/velocity.glb"
    scene = trimesh.load(glb_path)
    os.makedirs("scratch/renders", exist_ok=True)
    
    print("Rendering software 3D preview images...")
    
    # Extract all triangles with vertex colors / material colors
    triangles = []
    colors = []
    
    for name, geom in scene.geometry.items():
        mat = getattr(geom.visual, 'material', None)
        base_color = [0.2, 0.2, 0.2]
        if mat is not None and hasattr(mat, 'baseColorFactor'):
            base_color = list(mat.baseColorFactor[:3])
            
        verts = geom.vertices
        faces = geom.faces
        norms = geom.face_normals
        
        for f, n in zip(faces, norms):
            v0, v1, v2 = verts[f[0]], verts[f[1]], verts[f[2]]
            triangles.append([v0, v1, v2])
            colors.append((base_color, n))
            
    triangles = np.array(triangles, dtype=np.float32) # (N_tri, 3, 3)
    
    width, height = 800, 600
    
    views = {
        "side_reference": {"elev": 10, "azim": 90, "dist": 0.45},
        "perspective": {"elev": 25, "azim": 45, "dist": 0.45},
        "front": {"elev": 5, "azim": 0, "dist": 0.45},
        "back": {"elev": 5, "azim": 180, "dist": 0.45},
        "top": {"elev": 85, "azim": 90, "dist": 0.45}
    }
    
    # Directional light source
    light_dir = np.array([0.5, 0.8, 0.6], dtype=np.float32)
    light_dir /= np.linalg.norm(light_dir)
    
    for view_name, params in views.items():
        img = Image.new("RGB", (width, height), (15, 17, 22)) # Dark studio background #0f1116
        draw = ImageDraw.Draw(img)
        
        elev = np.radians(params["elev"])
        azim = np.radians(params["azim"])
        dist = params["dist"]
        
        # Camera position
        cam_x = dist * np.cos(elev) * np.sin(azim)
        cam_y = dist * np.sin(elev) + 0.05
        cam_z = dist * np.cos(elev) * np.cos(azim)
        cam_pos = np.array([cam_x, cam_y, cam_z], dtype=np.float32)
        
        target = np.array([0.0, 0.05, 0.0], dtype=np.float32)
        
        # Forward, right, up camera vectors
        forward = target - cam_pos
        forward /= np.linalg.norm(forward)
        
        right = np.cross(forward, np.array([0, 1, 0], dtype=np.float32))
        if np.linalg.norm(right) < 1e-4:
            right = np.array([1, 0, 0], dtype=np.float32)
        else:
            right /= np.linalg.norm(right)
            
        up = np.cross(right, forward)
        up /= np.linalg.norm(up)
        
        # Transform points to camera space & project
        projected_tris = []
        
        for tri, (b_col, norm) in zip(triangles, colors):
            # Triangle centroid in world
            c_world = np.mean(tri, axis=0)
            c_dist = np.linalg.norm(c_world - cam_pos)
            
            # Simple Lambert lighting
            dot = max(0.2, float(np.dot(norm, light_dir)))
            col_rgb = (
                int(min(255, max(0, b_col[0] * dot * 255))),
                int(min(255, max(0, b_col[1] * dot * 255))),
                int(min(255, max(0, b_col[2] * dot * 255)))
            )
            
            # Project 3 vertices
            pts_2d = []
            valid = True
            for v in tri:
                v_rel = v - cam_pos
                z_depth = np.dot(v_rel, forward)
                if z_depth <= 0.01:
                    valid = False
                    break
                x_cam = np.dot(v_rel, right)
                y_cam = np.dot(v_rel, up)
                
                # Perspective transform
                fov = 0.8
                px = int(width / 2 + (x_cam / z_depth) * (width * fov))
                py = int(height / 2 - (y_cam / z_depth) * (height * fov))
                pts_2d.append((px, py))
                
            if valid:
                projected_tris.append((c_dist, pts_2d, col_rgb))
                
        # Sort back-to-front (Painter's algorithm)
        projected_tris.sort(key=lambda item: item[0], reverse=True)
        
        # Draw triangles
        for _, pts, col in projected_tris:
            draw.polygon(pts, fill=col)
            
        save_path = f"scratch/renders/{view_name}.png"
        img.save(save_path)
        print(f"Saved render: '{save_path}'")
        
    print("All 3D views rendered successfully!")

if __name__ == "__main__":
    render_model_software()
