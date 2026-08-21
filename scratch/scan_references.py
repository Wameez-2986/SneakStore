import os
import re

image_files = [
    "assets/images/about/about-craft.webp",
    "assets/images/about/about-story.webp",
    "assets/images/hero/hero-fallback.webp",
    "assets/images/hero/hero-main.webp",
    "assets/images/hero/hero-poster.webp",
    "assets/images/hero/hero-sneaker.png",
    "assets/images/product-details/aero-detail.webp",
    "assets/images/product-details/shift-detail.webp",
    "assets/images/product-details/terrain-detail.webp",
    "assets/images/product-details/titan-detail.webp",
    "assets/images/product-details/vector-detail.webp",
    "assets/images/product-details/velocity-detail.webp",
    "assets/images/products/aero-hybrid.png",
    "assets/images/products/aero.jpg",
    "assets/images/products/aero.webp",
    "assets/images/products/cyberglide.png",
    "assets/images/products/kinetic-matrix.png",
    "assets/images/products/lumina-spectre.png",
    "assets/images/products/nebula-x.png",
    "assets/images/products/quantum-core.png",
    "assets/images/products/shift.jpg",
    "assets/images/products/shift.webp",
    "assets/images/products/terrain.jpg",
    "assets/images/products/terrain.webp",
    "assets/images/products/titan.jpg",
    "assets/images/products/titan.webp",
    "assets/images/products/vector.jpg",
    "assets/images/products/vector.webp",
    "assets/images/products/velocity.jpeg",
    "assets/images/products/velocity.jpg",
    "assets/images/products/velocity.webp",
    "assets/images/technology/adaptive-mesh.webp",
    "assets/images/technology/engineering-lab.webp",
    "assets/images/technology/foam-detail.jpeg",
    "assets/images/technology/midsole-tech.png",
    "assets/images/technology/response-foam.webp",
    "assets/images/technology/vector-grip.webp"
]

project_root = "c:/Syed Wameez Ahmed/Backend projects/SneakStore"

# Scan all files except .git, node_modules, scratch
scanned_files = []
for root, dirs, files in os.walk(project_root):
    if ".git" in root or "scratch" in root or "node_modules" in root:
        continue
    for file in files:
        if file.endswith(".py"):
            continue
        rel_path = os.path.relpath(os.path.join(root, file), project_root).replace("\\", "/")
        scanned_files.append(rel_path)

print(f"Scanning {len(scanned_files)} files across repository...")

references = {img: [] for img in image_files}

for sfile in scanned_files:
    full_p = os.path.join(project_root, sfile)
    try:
        with open(full_p, "r", encoding="utf-8", errors="ignore") as f:
            content = f.read()
            for img in image_files:
                basename = os.path.basename(img)
                name_no_ext = os.path.splitext(basename)[0]
                ext = os.path.splitext(basename)[1]
                
                # Check exact path or filename or relative path
                if img in content or basename in content:
                    references[img].append(sfile)
    except Exception as e:
        print(f"Error reading {sfile}: {e}")

print("\n=== REFERENCE SEARCH RESULTS ===")
for img, refs in sorted(references.items()):
    status = "USED" if len(refs) > 0 else "UNUSED"
    print(f"[{status}] {img}")
    for r in refs:
        print(f"    - Referenced in: {r}")
