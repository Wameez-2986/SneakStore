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

# Source code extensions: .html, .css, .js, .json
code_files = []
for root, dirs, files in os.walk(project_root):
    if ".git" in root or "scratch" in root or "node_modules" in root:
        continue
    for file in files:
        ext = os.path.splitext(file)[1].lower()
        if ext in [".html", ".css", ".js", ".json"]:
            rel_path = os.path.relpath(os.path.join(root, file), project_root).replace("\\", "/")
            code_files.append(rel_path)

print(f"Analyzing {len(code_files)} source code files (HTML, CSS, JS, JSON)...")

code_references = {img: [] for img in image_files}
doc_references = {img: [] for img in image_files}

doc_files = ["README.md", "DESIGN.md", "assets/ASSET_MANIFEST.md"]

for cfile in code_files:
    full_p = os.path.join(project_root, cfile)
    with open(full_p, "r", encoding="utf-8", errors="ignore") as f:
        lines = f.readlines()
        for idx, line in enumerate(lines, 1):
            for img in image_files:
                basename = os.path.basename(img)
                name_no_ext = os.path.splitext(basename)[0]
                
                # Check for exact basename or exact relative path in line
                if basename in line or img in line:
                    code_references[img].append((cfile, idx, line.strip()))

for dfile in doc_files:
    full_p = os.path.join(project_root, dfile)
    if os.path.exists(full_p):
        with open(full_p, "r", encoding="utf-8", errors="ignore") as f:
            lines = f.readlines()
            for idx, line in enumerate(lines, 1):
                for img in image_files:
                    basename = os.path.basename(img)
                    if basename in line or img in line:
                        doc_references[img].append((dfile, idx, line.strip()))

print("\n================ CODE REFERENCES ANALYSIS ================")
for img in image_files:
    c_refs = code_references[img]
    d_refs = doc_references[img]
    
    print(f"\nAsset: {img}")
    if c_refs:
        print(f"  [CODE REFS: {len(c_refs)}]")
        for f, l_num, text in c_refs:
            print(f"    - {f}:{l_num} => {text[:100]}")
    else:
        print("  [CODE REFS: 0]")
        
    if d_refs:
        print(f"  [DOC REFS: {len(d_refs)}]")
        for f, l_num, text in d_refs:
            print(f"    - {f}:{l_num} => {text[:100]}")

