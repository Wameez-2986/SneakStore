import numpy as np
import trimesh
from PIL import Image, ImageDraw, ImageFilter
import os
import math

def generate_textures():
    """Generates high-resolution PBR texture maps for engineered mesh and overlays."""
    os.makedirs("scratch/textures", exist_ok=True)
    
    # 1. Engineered Mesh Base Color Texture (1024x1024)
    w, h = 1024, 1024
    mesh_img = Image.new("RGBA", (w, h), (24, 26, 30, 255)) # Dark carbon charcoal #181a1e
    draw = ImageDraw.Draw(mesh_img)
    
    # Fine woven grid pattern
    grid_spacing = 8
    for x in range(0, w, grid_spacing):
        draw.line([(x, 0), (x, h)], fill=(32, 35, 40, 255), width=2)
    for y in range(0, h, grid_spacing):
        draw.line([(0, y), (w, y)], fill=(32, 35, 40, 255), width=2)
        
    # Micro-perforation breathability dots for toe box and midfoot
    dot_spacing = 16
    for y in range(50, 450, dot_spacing):
        for x in range(50, 950, dot_spacing):
            if (x // dot_spacing + y // dot_spacing) % 2 == 0:
                draw.ellipse([x - 3, y - 3, x + 3, y + 3], fill=(12, 14, 16, 255))
                draw.ellipse([x - 1, y - 1, x + 1, y + 1], fill=(45, 48, 55, 255))

    mesh_color_path = "scratch/textures/mesh_base_color.png"
    mesh_img.save(mesh_color_path)
    
    # 2. Engineered Mesh Normal Map (1024x1024)
    norm_arr = np.zeros((h, w, 3), dtype=np.uint8)
    norm_arr[:, :, 0] = 128
    norm_arr[:, :, 1] = 128
    norm_arr[:, :, 2] = 255
    
    for y in range(0, h, grid_spacing):
        for x in range(0, w, grid_spacing):
            dx = 30 if ((x // grid_spacing) % 2 == 0) else -30
            dy = 30 if ((y // grid_spacing) % 2 == 0) else -30
            norm_arr[y:y+grid_spacing, x:x+grid_spacing, 0] = 128 + dx
            norm_arr[y:y+grid_spacing, x:x+grid_spacing, 1] = 128 + dy

    mesh_norm_img = Image.fromarray(norm_arr, mode="RGB").filter(ImageFilter.GaussianBlur(radius=0.8))
    mesh_norm_path = "scratch/textures/mesh_normal.png"
    mesh_norm_img.save(mesh_norm_path)

    return mesh_color_path, mesh_norm_path

def loft_sections(sections_data, close_caps=True):
    """Lofts a list of 2D section rings into a smooth watertight quad/triangulated mesh."""
    all_verts = []
    all_faces = []
    
    num_sections = len(sections_data)
    num_pts = len(sections_data[0])
    
    for sec in sections_data:
        all_verts.extend(sec)
    all_verts = np.array(all_verts, dtype=np.float64)
    
    for i in range(num_sections - 1):
        offset1 = i * num_pts
        offset2 = (i + 1) * num_pts
        for j in range(num_pts):
            j_next = (j + 1) % num_pts
            v0 = offset1 + j
            v1 = offset1 + j_next
            v2 = offset2 + j_next
            v3 = offset2 + j
            all_faces.append([v0, v1, v2])
            all_faces.append([v0, v2, v3])
            
    if close_caps:
        cap_last_offset = (num_sections - 1) * num_pts
        center_last = np.mean(sections_data[-1], axis=0)
        c_last_idx = len(all_verts)
        all_verts = np.vstack([all_verts, center_last])
        for j in range(num_pts):
            j_next = (j + 1) % num_pts
            all_faces.append([cap_last_offset + j, cap_last_offset + j_next, c_last_idx])
            
        center_first = np.mean(sections_data[0], axis=0)
        c_first_idx = len(all_verts)
        all_verts = np.vstack([all_verts, center_first])
        for j in range(num_pts):
            j_next = (j + 1) % num_pts
            all_faces.append([j_next, j, c_first_idx])
            
    mesh = trimesh.Trimesh(vertices=all_verts, faces=np.array(all_faces), process=True)
    mesh.fix_normals()
    return mesh

def create_velocity_model():
    print("Generating Refined Anatomical SNEAKSTORE VELOCITY 3D Model...")
    
    mesh_color_path, mesh_norm_path = generate_textures()
    
    # Length Z from -0.140 (heel back) to +0.140 (toe tip) -> Total 28 cm
    N_Z = 90
    z_samples = np.linspace(-0.140, 0.140, N_Z)

    def foot_width(z):
        """Refined ergonomic foot last width along Z length."""
        t = max(0.0, min(1.0, (z + 0.140) / 0.280))
        if t < 0.22: # Heel cup
            w = 0.038 + 0.003 * math.sin(t / 0.22 * math.pi)
        elif t < 0.52: # Arch waist indentation
            w = 0.034 - 0.003 * math.sin((t - 0.22) / 0.30 * math.pi)
        elif t < 0.82: # Forefoot ball
            w = 0.046 * math.sin((t - 0.52) / 0.30 * math.pi * 0.5 + 0.5)
        else: # Tapered sleek toe box
            w = 0.046 * max(0.0, (1.0 - (t - 0.82) / 0.18)) ** 0.80
        return max(w, 0.005)

    def sole_bottom_y(z):
        """Ground profile with smooth toe spring upward tilt and heel curve."""
        t = max(0.0, min(1.0, (z + 0.140) / 0.280))
        if t > 0.65: # Toe spring upward curve
            return 0.002 + 0.022 * ((t - 0.65) / 0.35) ** 2.0
        elif t < 0.12: # Rear heel bevel
            return 0.002 + 0.006 * ((0.12 - t) / 0.12) ** 1.8
        return 0.002

    def sole_top_y(z):
        """Sculpted foam midsole top height."""
        t = max(0.0, min(1.0, (z + 0.140) / 0.280))
        if t < 0.30: # High stack heel cushion
            y = 0.045 - 0.010 * (t / 0.30)
        elif t < 0.70: # Midfoot arch transition
            y = 0.035 - 0.013 * ((t - 0.30) / 0.40)
        else: # Forefoot stack
            y = 0.022 + 0.016 * ((t - 0.70) / 0.30) ** 1.8
        return y

    def upper_top_y(z):
        """Upper top ridge profile with anatomical heel collar and sleek vamp."""
        t = max(0.0, min(1.0, (z + 0.140) / 0.280))
        if t < 0.08: # Padded Achilles back flare
            y = 0.105 + 0.015 * (1.0 - t / 0.08)
        elif t < 0.35: # Ankle opening notch & collar rim
            y = 0.098 - 0.022 * math.sin((t - 0.08) / 0.27 * math.pi * 0.5)
        elif t < 0.75: # Instep slope down to vamp
            y = 0.082 - 0.040 * ((t - 0.35) / 0.40)
        else: # Sleek low toe box
            y = 0.042 - 0.016 * ((t - 0.75) / 0.25)
        return max(y, sole_top_y(z) + 0.005)

    def cyan_line_y(z):
        """Path of the electric cyan accent line along midsole sidewall."""
        t = max(0.0, min(1.0, (z + 0.140) / 0.280))
        y_bot = sole_bottom_y(z)
        y_top = sole_top_y(z)
        if t < 0.35: # Swoops UP towards rear heel clip
            ratio = 0.60 + 0.32 * ((0.35 - t) / 0.35) ** 1.4
        elif t < 0.75: # Flows smoothly along midfoot
            ratio = 0.50 - 0.10 * math.sin((t - 0.35) / 0.40 * math.pi)
        else: # Forefoot tip
            ratio = 0.40 + 0.15 * ((t - 0.75) / 0.25)
        return y_bot + (y_top - y_bot) * ratio

    num_radial = 36

    # -------------------------------------------------------------
    # 1. OUTSOLE & FRONT TOE CAP
    # -------------------------------------------------------------
    outsole_sections = []
    for z in z_samples:
        w = foot_width(z) * 1.14
        y_bot = sole_bottom_y(z) - 0.003
        y_top = sole_bottom_y(z) + 0.003
        
        sec = []
        for a in range(num_radial):
            ang = a * 2 * math.pi / num_radial
            cos_a = math.cos(ang)
            sin_a = math.sin(ang)
            x = cos_a * w
            y = y_bot if sin_a < 0 else y_top
            sec.append([x, y, z])
        outsole_sections.append(sec)
        
    outsole_base = loft_sections(outsole_sections)
    
    # Front Rubber Toe Cap wrapping closely around toe tip (no floating spheres)
    toe_cap_sections = []
    z_toe_cap = np.linspace(0.120, 0.140, 15)
    for z in z_toe_cap:
        t = (z - 0.120) / 0.020
        w = foot_width(z) * (1.02 + 0.05 * (1.0 - t))
        y_bot = sole_top_y(z) - 0.002
        y_top = y_bot + 0.012 * (1.0 - t**2)
        
        sec = []
        for a in range(16):
            ang = a * 2 * math.pi / 16
            cos_a = math.cos(ang)
            sin_a = math.sin(ang)
            x = cos_a * w
            y = y_bot if sin_a < 0 else y_bot + sin_a * (y_top - y_bot)
            sec.append([x, y, z])
        toe_cap_sections.append(sec)
        
    toe_cap_mesh = loft_sections(toe_cap_sections)
    outsole_mesh = trimesh.util.concatenate([outsole_base, toe_cap_mesh])

    # -------------------------------------------------------------
    # 2. MIDSOLE ("AEROFORM" Sculpted Foam)
    # -------------------------------------------------------------
    midsole_sections = []
    for z in z_samples:
        w = foot_width(z) * 1.13
        y_bot = sole_bottom_y(z)
        y_top = sole_top_y(z)
        y_cyan = cyan_line_y(z)
        
        sec = []
        for a in range(num_radial):
            ang = a * 2 * math.pi / num_radial
            cos_a = math.cos(ang)
            sin_a = math.sin(ang)
            
            x = cos_a * w
            if abs(cos_a) > 0.35: # Recessed sidewall groove channel
                y_norm = (sin_a + 1.0) * 0.5 * (y_top - y_bot) + y_bot
                dist_to_cyan = abs(y_norm - y_cyan)
                if dist_to_cyan < 0.007:
                    x *= (1.0 - 0.035 * (1.0 - dist_to_cyan / 0.007))
                    
            if sin_a < 0:
                y = y_bot + (sin_a + 1.0) * (y_cyan - y_bot)
            else:
                y = y_cyan + sin_a * (y_top - y_cyan)
                
            sec.append([x, y, z])
        midsole_sections.append(sec)
        
    midsole_mesh = loft_sections(midsole_sections)

    # -------------------------------------------------------------
    # 3. ELECTRIC CYAN ACCENT SYSTEM
    # -------------------------------------------------------------
    # A. Midsole Sidewall Accent Ribbon
    cyan_ribbon_sections = []
    for z in z_samples:
        w = foot_width(z) * 1.135
        y_c = cyan_line_y(z)
        r_h = 0.0040 # Ribbon height
        r_w = 0.0030 # Ribbon projection
        
        sec = []
        sec.append([w, y_c - r_h, z])
        sec.append([w + r_w, y_c, z])
        sec.append([w, y_c + r_h, z])
        sec.append([-w, y_c + r_h, z])
        sec.append([-w - r_w, y_c, z])
        sec.append([-w, y_c - r_h, z])
        cyan_ribbon_sections.append(sec)
        
    cyan_ribbon_mesh = loft_sections(cyan_ribbon_sections)

    # B. Glossy Cyan Rear Heel Stabilizer Clip
    heel_clip_sections = []
    z_heel_clip = np.linspace(-0.140, -0.095, 22)
    for z in z_heel_clip:
        t = (z + 0.140) / 0.045
        w = foot_width(z) * (1.08 + 0.04 * math.sin(t * math.pi))
        y_base = sole_top_y(z) + 0.001
        y_clip = y_base + 0.014 * math.sin(t * math.pi)
        
        sec = []
        for a in range(20):
            ang = a * 2 * math.pi / 20
            x = math.cos(ang) * w * 1.02
            y = y_clip + math.sin(ang) * 0.003
            sec.append([x, y, z])
        heel_clip_sections.append(sec)
        
    cyan_heel_clip_mesh = loft_sections(heel_clip_sections)

    # -------------------------------------------------------------
    # 4. ENGINEERED MESH UPPER
    # -------------------------------------------------------------
    upper_sections = []
    for z in z_samples:
        w = foot_width(z) * 1.0
        y_bot = sole_top_y(z) - 0.002
        y_top = upper_top_y(z)
        
        sec = []
        for a in range(num_radial):
            ang = a * 2 * math.pi / num_radial
            cos_a = math.cos(ang)
            sin_a = math.sin(ang)
            
            x = cos_a * w
            if sin_a < 0:
                y = y_bot
            else:
                y = y_bot + sin_a * (y_top - y_bot)
                
            sec.append([x, y, z])
        upper_sections.append(sec)
        
    upper_mesh = loft_sections(upper_sections, close_caps=False)

    # -------------------------------------------------------------
    # 5. SYNTHETIC TPU OVERLAYS (Eyestays, Wave Overlays, Heel Counter)
    # -------------------------------------------------------------
    eyestay_sections = []
    z_eyestay = np.linspace(-0.025, 0.070, 25)
    for z in z_eyestay:
        w = foot_width(z) * 0.76
        y_base = upper_top_y(z) - 0.003
        y_top = upper_top_y(z) + 0.003
        
        sec = []
        for a in range(16):
            ang = a * 2 * math.pi / 16
            x = math.cos(ang) * w
            y = y_base + (math.sin(ang) * 0.5 + 0.5) * (y_top - y_base)
            sec.append([x, y, z])
        eyestay_sections.append(sec)
        
    eyestay_mesh = loft_sections(eyestay_sections)

    side_wave_sections = []
    z_wave = np.linspace(-0.075, 0.095, 30)
    for z in z_wave:
        t = (z + 0.075) / 0.170
        w = foot_width(z) * 1.012
        y_base = sole_top_y(z) + 0.002
        y_top = upper_top_y(z)
        h_wave = (y_top - y_base) * (0.32 + 0.18 * math.sin(t * math.pi * 2))
        
        sec = []
        for a in range(18):
            ang = a * 2 * math.pi / 18
            cos_a = math.cos(ang)
            sin_a = math.sin(ang)
            x = cos_a * w
            y = y_base if sin_a < 0 else y_base + sin_a * h_wave
            sec.append([x, y, z])
        side_wave_sections.append(sec)
        
    side_wave_mesh = loft_sections(side_wave_sections)

    heel_shell_sections = []
    z_heel_shell = np.linspace(-0.138, -0.070, 22)
    for z in z_heel_shell:
        t = (z + 0.138) / 0.068
        w = foot_width(z) * 1.020
        y_base = sole_top_y(z)
        y_h = y_base + (0.052 - 0.022 * t)
        
        sec = []
        for a in range(20):
            ang = a * 2 * math.pi / 20
            cos_a = math.cos(ang)
            sin_a = math.sin(ang)
            x = cos_a * w
            y = y_base if sin_a < 0 else y_base + sin_a * (y_h - y_base)
            sec.append([x, y, z])
        heel_shell_sections.append(sec)
        
    heel_shell_mesh = loft_sections(heel_shell_sections)
    synthetic_overlays_combined = trimesh.util.concatenate([eyestay_mesh, side_wave_mesh, heel_shell_mesh])

    # -------------------------------------------------------------
    # 6. TONGUE & BRANDING PANEL
    # -------------------------------------------------------------
    tongue_sections = []
    z_tongue = np.linspace(-0.040, 0.065, 25)
    for z in z_tongue:
        t = (z + 0.040) / 0.105
        w = foot_width(z) * 0.60
        y_base = upper_top_y(z) - 0.002
        y_t = y_base + 0.012 + 0.005 * math.sin(t * math.pi)
        
        sec = []
        for a in range(16):
            ang = a * 2 * math.pi / 16
            x = math.cos(ang) * w
            y = y_base + (math.sin(ang) * 0.5 + 0.5) * (y_t - y_base)
            sec.append([x, y, z])
        tongue_sections.append(sec)
        
    tongue_mesh = loft_sections(tongue_sections)

    # -------------------------------------------------------------
    # 7. PADDED ANKLE COLLAR ROLL
    # -------------------------------------------------------------
    collar_sections = []
    z_collar = np.linspace(-0.11, -0.020, 20)
    for z in z_collar:
        w = foot_width(z) * 0.92
        y_top = upper_top_y(z) + 0.002
        y_bot = y_top - 0.020
        
        sec = []
        for a in range(16):
            ang = a * 2 * math.pi / 16
            x = math.cos(ang) * w
            sin_a = math.sin(ang)
            y = y_bot if sin_a < 0 else y_bot + sin_a * (y_top - y_bot)
            sec.append([x, y, z])
        collar_sections.append(sec)
        
    collar_mesh = loft_sections(collar_sections)

    # -------------------------------------------------------------
    # 8. LACING SYSTEM & CYAN EYELET ACCENT LOOPS
    # -------------------------------------------------------------
    cyan_eyelet_loops = []
    laces_list = []
    z_eyelets = np.linspace(-0.018, 0.060, 6)
    
    for idx, ze in enumerate(z_eyelets):
        w = foot_width(ze) * 0.72
        y_e = upper_top_y(ze) + 0.003
        
        for side in [-1, 1]:
            loop_torus = trimesh.creation.torus(major_radius=0.0040, minor_radius=0.0014)
            loop_torus.apply_scale([1.0, 0.5, 1.0])
            loop_torus.apply_translation([side * w, y_e - 0.001, ze])
            cyan_eyelet_loops.append(loop_torus)
            
        if idx < len(z_eyelets) - 1:
            ze_next = z_eyelets[idx + 1]
            w_next = foot_width(ze_next) * 0.72
            y_e_next = upper_top_y(ze_next) + 0.003
            
            p1 = np.array([w, y_e + 0.002, ze])
            p2 = np.array([-w_next, y_e_next + 0.002, ze_next])
            p3 = np.array([-w, y_e + 0.002, ze])
            p4 = np.array([w_next, y_e_next + 0.002, ze_next])
            
            lace1 = trimesh.creation.cylinder(radius=0.0022, segment=np.array([p1, p2]), sections=10)
            lace2 = trimesh.creation.cylinder(radius=0.0022, segment=np.array([p3, p4]), sections=10)
            laces_list.append(lace1)
            laces_list.append(lace2)
            
    cyan_eyelets_mesh = trimesh.util.concatenate(cyan_eyelet_loops)
    laces_mesh = trimesh.util.concatenate(laces_list)
    cyan_accents_all = trimesh.util.concatenate([cyan_ribbon_mesh, cyan_heel_clip_mesh, cyan_eyelets_mesh])

    # -------------------------------------------------------------
    # 9. PBR MATERIALS & SCENE EXPORT
    # -------------------------------------------------------------
    mat_upper = trimesh.visual.material.PBRMaterial(
        name="EngineeredMeshCarbon",
        baseColorFactor=[0.12, 0.13, 0.15, 1.0],
        roughnessFactor=0.75,
        metallicFactor=0.05
    )
    
    mat_overlay = trimesh.visual.material.PBRMaterial(
        name="MatteTPUSynthetic",
        baseColorFactor=[0.08, 0.08, 0.09, 1.0],
        roughnessFactor=0.38,
        metallicFactor=0.08
    )
    
    mat_cyan = trimesh.visual.material.PBRMaterial(
        name="ElectricCyanAccent",
        baseColorFactor=[0.0, 0.90, 1.0, 1.0],
        roughnessFactor=0.18,
        metallicFactor=0.15,
        emissiveFactor=[0.0, 0.35, 0.45]
    )
    
    mat_midsole = trimesh.visual.material.PBRMaterial(
        name="AEROFORM_MidsoleFoam",
        baseColorFactor=[0.13, 0.14, 0.16, 1.0],
        roughnessFactor=0.65,
        metallicFactor=0.00
    )
    
    mat_outsole = trimesh.visual.material.PBRMaterial(
        name="TractionRubberOutsole",
        baseColorFactor=[0.06, 0.06, 0.07, 1.0],
        roughnessFactor=0.85,
        metallicFactor=0.00
    )
    
    mat_laces = trimesh.visual.material.PBRMaterial(
        name="WovenLacesBlack",
        baseColorFactor=[0.09, 0.09, 0.10, 1.0],
        roughnessFactor=0.80,
        metallicFactor=0.00
    )
    
    mat_collar = trimesh.visual.material.PBRMaterial(
        name="AnkleCollarLining",
        baseColorFactor=[0.14, 0.15, 0.17, 1.0],
        roughnessFactor=0.88,
        metallicFactor=0.00
    )

    upper_mesh.visual.material = mat_upper
    synthetic_overlays_combined.visual.material = mat_overlay
    cyan_accents_all.visual.material = mat_cyan
    midsole_mesh.visual.material = mat_midsole
    outsole_mesh.visual.material = mat_outsole
    laces_mesh.visual.material = mat_laces
    tongue_mesh.visual.material = mat_upper
    collar_mesh.visual.material = mat_collar

    scene = trimesh.Scene()
    scene.add_geometry(upper_mesh, node_name="UpperMesh_EngineeredCarbon")
    scene.add_geometry(synthetic_overlays_combined, node_name="SyntheticOverlays_TPUFrame")
    scene.add_geometry(cyan_accents_all, node_name="ElectricCyan_AccentsAndHeelClip")
    scene.add_geometry(midsole_mesh, node_name="AEROFORM_MidsoleFoam")
    scene.add_geometry(outsole_mesh, node_name="Outsole_TractionRubber")
    scene.add_geometry(laces_mesh, node_name="LacingSystem_WovenBlack")
    scene.add_geometry(tongue_mesh, node_name="Tongue_EngineeredMesh")
    scene.add_geometry(collar_mesh, node_name="AnkleCollar_KnitLining")

    # Center bounding box & align ground at Y=0.0
    bounds = scene.bounds
    center = (bounds[0] + bounds[1]) * 0.5
    min_y = bounds[0][1]
    
    translation = [-center[0], -min_y, -center[2]]
    scene.apply_translation(translation)

    output_path = "assets/models/velocity.glb"
    os.makedirs("assets/models", exist_ok=True)
    
    glb_data = scene.export(file_type="glb")
    with open(output_path, "wb") as f:
        f.write(glb_data)
        
    print(f"SUCCESSfully generated refined GLB at '{output_path}'")
    print(f"File size: {len(glb_data) / 1024:.1f} KB")

if __name__ == "__main__":
    create_velocity_model()
