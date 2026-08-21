import numpy as np
import trimesh
from PIL import Image, ImageDraw
import os
import math

def create_velocity_sneaker():
    print("Building SNEAKSTORE VELOCITY 3D Sneaker Model...")
    
    # -------------------------------------------------------------
    # Helper: Lofting Parametric Cross-Sections
    # -------------------------------------------------------------
    def loft_sections(sections_data):
        """
        sections_data: list of 2D loop arrays (N_points, 3) along Z axis.
        Connects consecutive sections into a watertight triangulated quad mesh.
        """
        all_verts = []
        all_faces = []
        
        num_sections = len(sections_data)
        num_pts = len(sections_data[0])
        
        for sec in sections_data:
            all_verts.extend(sec)
        all_verts = np.array(all_verts, dtype=np.float64)
        
        # Side quad faces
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
                
        # Front cap (last section)
        cap_last_offset = (num_sections - 1) * num_pts
        center_last = np.mean(sections_data[-1], axis=0)
        c_last_idx = len(all_verts)
        all_verts = np.vstack([all_verts, center_last])
        for j in range(num_pts):
            j_next = (j + 1) % num_pts
            all_faces.append([cap_last_offset + j, cap_last_offset + j_next, c_last_idx])
            
        # Back cap (first section)
        center_first = np.mean(sections_data[0], axis=0)
        c_first_idx = len(all_verts)
        all_verts = np.vstack([all_verts, center_first])
        for j in range(num_pts):
            j_next = (j + 1) % num_pts
            all_faces.append([j_next, j, c_first_idx])
            
        mesh = trimesh.Trimesh(vertices=all_verts, faces=np.array(all_faces), process=True)
        mesh.fix_normals()
        return mesh

    # -------------------------------------------------------------
    # Parametric Shoe Geometry Profile Functions
    # -------------------------------------------------------------
    # Length Z from -0.14 (heel) to +0.14 (toe tip)
    z_samples = np.linspace(-0.14, 0.14, 60)

    def foot_width(z):
        # Heel (-0.14 to -0.07): width ~ 0.042
        # Midfoot (-0.07 to +0.02): width ~ 0.036
        # Forefoot/Ball (+0.02 to +0.09): width ~ 0.048
        # Toe tip (+0.09 to +0.14): tapers to 0.012
        t = max(0.0, min(1.0, (z + 0.14) / 0.28))
        if t < 0.25:
            w = 0.040 + 0.004 * math.sin(t / 0.25 * math.pi)
        elif t < 0.6:
            w = 0.038 - 0.004 * math.sin((t - 0.25) / 0.35 * math.pi)
        elif t < 0.85:
            w = 0.048 * math.sin((t - 0.6) / 0.25 * math.pi * 0.5 + 0.5)
        else:
            w = 0.048 * max(0.0, (1.0 - (t - 0.85) / 0.15)) ** 0.7
        return max(w, 0.008)

    def sole_bottom_y(z):
        # Toe spring upward tilt
        t = max(0.0, min(1.0, (z + 0.14) / 0.28))
        if t > 0.65:
            return 0.002 + 0.025 * ((t - 0.65) / 0.35) ** 2.2
        return 0.002

    def sole_top_y(z):
        # High stack heel, midfoot arch, sleek forefoot
        t = max(0.0, min(1.0, (z + 0.14) / 0.28))
        if t < 0.35: # Heel stack
            y = 0.048 - 0.010 * (t / 0.35)
        elif t < 0.7: # Midfoot to forefoot
            y = 0.038 - 0.012 * ((t - 0.35) / 0.35)
        else: # Toe spring top curve
            y = 0.026 + 0.018 * ((t - 0.7) / 0.3) ** 1.8
        return y

    def upper_top_y(z):
        # Heel collar high back -> Ankle opening -> Vamp -> Toe box
        t = max(0.0, min(1.0, (z + 0.14) / 0.28))
        if t < 0.15: # Heel collar & Achilles back notch
            y = 0.125 - 0.030 * (t / 0.15)
        elif t < 0.40: # Ankle opening dip
            y = 0.095 - 0.025 * math.sin((t - 0.15) / 0.25 * math.pi * 0.5)
        elif t < 0.75: # Vamp / instep slope
            y = 0.082 - 0.040 * ((t - 0.40) / 0.35)
        else: # Low sleek toe box
            y = 0.042 - 0.014 * ((t - 0.75) / 0.25)
        return max(y, sole_top_y(z) + 0.005)

    # -------------------------------------------------------------
    # 1. MIDSOLE MESH (Sculpted AEROFORM Foam)
    # -------------------------------------------------------------
    midsole_sections = []
    num_angle = 32
    
    for z in z_samples:
        w = foot_width(z) * 1.15
        y_bot = sole_bottom_y(z)
        y_top = sole_top_y(z)
        y_mid = (y_bot + y_top) * 0.5
        
        sec = []
        for a in range(num_angle):
            ang = a * 2 * math.pi / num_angle
            cos_a = math.cos(ang)
            sin_a = math.sin(ang)
            
            x = cos_a * w
            if sin_a < 0: # Bottom half
                y = y_mid + sin_a * (y_mid - y_bot)
            else: # Top half
                flare = 1.0 + 0.08 * math.sin(ang)
                x *= flare
                y = y_mid + sin_a * (y_top - y_mid)
                
            sec.append([x, y, z])
        midsole_sections.append(sec)
        
    midsole_mesh = loft_sections(midsole_sections)
    
    # -------------------------------------------------------------
    # 2. ELECTRIC CYAN MIDSOLE ACCENT RIBBON
    # -------------------------------------------------------------
    cyan_ribbon_sections = []
    
    for z in z_samples:
        t = (z + 0.14) / 0.28
        w = foot_width(z) * 1.165
        y_bot = sole_bottom_y(z)
        y_top = sole_top_y(z)
        
        y_center = y_bot + (y_top - y_bot) * (0.65 - 0.25 * math.sin(t * math.pi))
        ribbon_h = 0.006
        ribbon_w = 0.004
        
        sec = []
        # Right side (+X)
        sec.append([w, y_center - ribbon_h*0.5, z])
        sec.append([w + ribbon_w, y_center, z])
        sec.append([w, y_center + ribbon_h*0.5, z])
        # Left side (-X)
        sec.append([-w, y_center + ribbon_h*0.5, z])
        sec.append([-w - ribbon_w, y_center, z])
        sec.append([-w, y_center - ribbon_h*0.5, z])
        
        cyan_ribbon_sections.append(sec)
        
    cyan_ribbon_mesh = loft_sections(cyan_ribbon_sections)

    # -------------------------------------------------------------
    # 3. SECOND CYAN ACCENT: Rear Heel Counter Ring
    # -------------------------------------------------------------
    heel_ring_sections = []
    z_heel_ring = np.linspace(-0.142, -0.10, 20)
    for z in z_heel_ring:
        t = (z + 0.142) / 0.042
        w = foot_width(z) * (1.12 + 0.04 * math.sin(t * math.pi))
        y_base = sole_top_y(z) + 0.002
        y_c = y_base + 0.012 * math.sin(t * math.pi)
        
        sec = []
        for a in range(16):
            ang = a * 2 * math.pi / 16
            x = math.cos(ang) * w * 1.02
            y = y_c + math.sin(ang) * 0.004
            sec.append([x, y, z])
        heel_ring_sections.append(sec)
    cyan_heel_ring_mesh = loft_sections(heel_ring_sections)

    # -------------------------------------------------------------
    # 4. UPPER MESH (Engineered Carbon Mesh)
    # -------------------------------------------------------------
    upper_sections = []
    
    for z in z_samples:
        t = (z + 0.14) / 0.28
        w = foot_width(z) * 1.0
        y_bot = sole_top_y(z) - 0.004
        y_top = upper_top_y(z)
        
        sec = []
        for a in range(num_angle):
            ang = a * 2 * math.pi / num_angle
            cos_a = math.cos(ang)
            sin_a = math.sin(ang)
            
            x = cos_a * w
            if sin_a < 0:
                y = y_bot
            else:
                y = y_bot + sin_a * (y_top - y_bot)
                
            sec.append([x, y, z])
        upper_sections.append(sec)
        
    upper_mesh = loft_sections(upper_sections)

    # -------------------------------------------------------------
    # 5. SYNTHETIC OVERLAY FRAME & EYELET STAY (TPU Overlays)
    # -------------------------------------------------------------
    overlay_sections = []
    z_overlay = np.linspace(-0.10, 0.12, 40)
    
    for z in z_overlay:
        t = (z + 0.14) / 0.28
        w = foot_width(z) * 1.015
        y_base = sole_top_y(z) - 0.002
        y_top = upper_top_y(z)
        
        h_overlay = (y_top - y_base) * 0.38
        
        sec = []
        for a in range(20):
            ang = a * 2 * math.pi / 20
            cos_a = math.cos(ang)
            sin_a = math.sin(ang)
            
            x = cos_a * w
            if sin_a < 0:
                y = y_base
            else:
                y = y_base + sin_a * h_overlay
            sec.append([x, y, z])
        overlay_sections.append(sec)
        
    overlay_mesh = loft_sections(overlay_sections)

    # -------------------------------------------------------------
    # 6. TPU HEEL COUNTER
    # -------------------------------------------------------------
    heel_sections = []
    z_heel = np.linspace(-0.141, -0.07, 24)
    for z in z_heel:
        t = (z + 0.141) / 0.071
        w = foot_width(z) * 1.025
        y_base = sole_top_y(z) - 0.003
        y_h = y_base + (0.055 - 0.025 * t)
        
        sec = []
        for a in range(20):
            ang = a * 2 * math.pi / 20
            x = math.cos(ang) * w
            sin_a = math.sin(ang)
            y = y_base if sin_a < 0 else y_base + sin_a * (y_h - y_base)
            sec.append([x, y, z])
        heel_sections.append(sec)
    heel_counter_mesh = loft_sections(heel_sections)

    # -------------------------------------------------------------
    # 7. ANKLE COLLAR & PADDED INTERIOR LINING
    # -------------------------------------------------------------
    collar_sections = []
    z_collar = np.linspace(-0.10, -0.02, 20)
    for z in z_collar:
        t = (z + 0.10) / 0.08
        w = foot_width(z) * 0.92
        y_top = upper_top_y(z)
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
    # 8. TONGUE & BRANDING PANEL
    # -------------------------------------------------------------
    tongue_sections = []
    z_tongue = np.linspace(-0.04, 0.07, 25)
    for z in z_tongue:
        t = (z + 0.04) / 0.11
        w = foot_width(z) * 0.65
        y_base = upper_top_y(z) - 0.005
        y_t = y_base + 0.012 + 0.008 * math.sin(t * math.pi)
        
        sec = []
        for a in range(16):
            ang = a * 2 * math.pi / 16
            x = math.cos(ang) * w
            y = y_base + (math.sin(ang) * 0.5 + 0.5) * (y_t - y_base)
            sec.append([x, y, z])
        tongue_sections.append(sec)
    tongue_mesh = loft_sections(tongue_sections)

    # -------------------------------------------------------------
    # 9. CYAN EYELET LOOPS & LACING SYSTEM
    # -------------------------------------------------------------
    eyelet_loops_list = []
    laces_list = []
    
    z_eyelets = np.linspace(-0.02, 0.07, 6)
    
    for idx, ze in enumerate(z_eyelets):
        w = foot_width(ze) * 0.72
        y_e = upper_top_y(ze) + 0.003
        
        for side in [-1, 1]:
            loop_center = [side * w, y_e, ze]
            loop_torus = trimesh.creation.torus(major_radius=0.004, minor_radius=0.0015)
            loop_torus.apply_translation(loop_center)
            eyelet_loops_list.append(loop_torus)
            
        if idx < len(z_eyelets) - 1:
            ze_next = z_eyelets[idx + 1]
            w_next = foot_width(ze_next) * 0.72
            y_e_next = upper_top_y(ze_next) + 0.003
            
            p1 = np.array([w, y_e + 0.002, ze])
            p2 = np.array([-w_next, y_e_next + 0.002, ze_next])
            lace_cyl1 = trimesh.creation.cylinder(radius=0.0022, segment=np.array([p1, p2]), sections=10)
            laces_list.append(lace_cyl1)
            
            p3 = np.array([-w, y_e + 0.002, ze])
            p4 = np.array([w_next, y_e_next + 0.002, ze_next])
            lace_cyl2 = trimesh.creation.cylinder(radius=0.0022, segment=np.array([p3, p4]), sections=10)
            laces_list.append(lace_cyl2)

    cyan_loops_mesh = trimesh.util.concatenate(eyelet_loops_list)
    laces_mesh = trimesh.util.concatenate(laces_list)

    cyan_accents_combined = trimesh.util.concatenate([cyan_ribbon_mesh, cyan_heel_ring_mesh, cyan_loops_mesh])

    # -------------------------------------------------------------
    # 10. OUTSOLE TREAD & RUBBER TOE BUMPER
    # -------------------------------------------------------------
    outsole_sections = []
    for z in z_samples:
        w = foot_width(z) * 1.155
        y_bot = sole_bottom_y(z) - 0.004
        y_top = sole_bottom_y(z) + 0.003
        
        sec = []
        for a in range(num_angle):
            ang = a * 2 * math.pi / num_angle
            cos_a = math.cos(ang)
            sin_a = math.sin(ang)
            
            x = cos_a * w
            y = y_bot if sin_a < 0 else y_top
            sec.append([x, y, z])
        outsole_sections.append(sec)
        
    outsole_base_mesh = loft_sections(outsole_sections)
    
    toe_bumper = trimesh.creation.icosphere(subdivisions=2, radius=0.022)
    toe_bumper.apply_scale([1.6, 0.9, 1.2])
    toe_bumper.apply_translation([0, sole_top_y(0.138), 0.136])
    
    outsole_combined = trimesh.util.concatenate([outsole_base_mesh, toe_bumper])

    # -------------------------------------------------------------
    # 11. PBR MATERIAL ASSIGNMENT & GLTF SCENE EXPORT
    # -------------------------------------------------------------
    mat_upper = trimesh.visual.material.PBRMaterial(
        name="EngineeredMeshCarbon",
        baseColorFactor=[0.11, 0.12, 0.14, 1.0], # Charcoal/carbon black #1c1e22
        roughnessFactor=0.75,
        metallicFactor=0.05
    )
    
    mat_overlay = trimesh.visual.material.PBRMaterial(
        name="MatteTPUSynthetic",
        baseColorFactor=[0.08, 0.08, 0.09, 1.0], # Matte deep black #141417
        roughnessFactor=0.45,
        metallicFactor=0.10
    )
    
    mat_cyan = trimesh.visual.material.PBRMaterial(
        name="ElectricCyanAccent",
        baseColorFactor=[0.0, 0.90, 1.0, 1.0], # Vibrant Cyan #00e5ff
        roughnessFactor=0.20,
        metallicFactor=0.15,
        emissiveFactor=[0.0, 0.25, 0.35]
    )
    
    mat_midsole = trimesh.visual.material.PBRMaterial(
        name="AEROFORM_MidsoleFoam",
        baseColorFactor=[0.13, 0.14, 0.16, 1.0], # Dark foam graphite #222429
        roughnessFactor=0.60,
        metallicFactor=0.00
    )
    
    mat_outsole = trimesh.visual.material.PBRMaterial(
        name="TractionRubberOutsole",
        baseColorFactor=[0.06, 0.06, 0.07, 1.0], # High traction black rubber #101012
        roughnessFactor=0.85,
        metallicFactor=0.00
    )
    
    mat_laces = trimesh.visual.material.PBRMaterial(
        name="WovenLacesBlack",
        baseColorFactor=[0.10, 0.10, 0.11, 1.0],
        roughnessFactor=0.80,
        metallicFactor=0.00
    )
    
    mat_collar = trimesh.visual.material.PBRMaterial(
        name="AnkleCollarLining",
        baseColorFactor=[0.14, 0.15, 0.17, 1.0],
        roughnessFactor=0.90,
        metallicFactor=0.00
    )

    upper_mesh.visual.material = mat_upper
    overlay_mesh.visual.material = mat_overlay
    heel_counter_mesh.visual.material = mat_overlay
    cyan_accents_combined.visual.material = mat_cyan
    midsole_mesh.visual.material = mat_midsole
    outsole_combined.visual.material = mat_outsole
    laces_mesh.visual.material = mat_laces
    tongue_mesh.visual.material = mat_upper
    collar_mesh.visual.material = mat_collar

    scene = trimesh.Scene()
    scene.add_geometry(upper_mesh, node_name="UpperMesh_Carbon")
    scene.add_geometry(overlay_mesh, node_name="SyntheticOverlays_TPU")
    scene.add_geometry(heel_counter_mesh, node_name="HeelCounter_Shell")
    scene.add_geometry(cyan_accents_combined, node_name="ElectricCyan_RibbonAndAccents")
    scene.add_geometry(midsole_mesh, node_name="AEROFORM_MidsoleFoam")
    scene.add_geometry(outsole_combined, node_name="Outsole_TractionRubber")
    scene.add_geometry(laces_mesh, node_name="LacingSystem_Woven")
    scene.add_geometry(tongue_mesh, node_name="Tongue_EngineeredMesh")
    scene.add_geometry(collar_mesh, node_name="AnkleCollar_Lining")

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
        
    print(f"SUCCESS: SNEAKSTORE VELOCITY 3D Model generated and saved to '{output_path}'!")
    print(f"File size: {len(glb_data) / 1024 / 1024:.2f} MB")
    print(f"Total Triangles: {sum(len(g.faces) for g in scene.geometry.values())}")
    print(f"Bounding box min: {scene.bounds[0]}, max: {scene.bounds[1]}")

if __name__ == "__main__":
    create_velocity_sneaker()
