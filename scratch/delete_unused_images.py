import os

unused_files = [
    "assets/images/hero/hero-fallback.webp",
    "assets/images/hero/hero-main.webp",
    "assets/images/hero/hero-poster.webp",
    "assets/images/products/aero-hybrid.png",
    "assets/images/products/aero.jpg",
    "assets/images/products/cyberglide.png",
    "assets/images/products/kinetic-matrix.png",
    "assets/images/products/lumina-spectre.png",
    "assets/images/products/nebula-x.png",
    "assets/images/products/quantum-core.png",
    "assets/images/products/shift.jpg",
    "assets/images/products/terrain.jpg",
    "assets/images/products/titan.jpg",
    "assets/images/products/vector.jpg",
    "assets/images/products/velocity.jpeg",
    "assets/images/products/velocity.jpg",
    "assets/images/technology/adaptive-mesh.webp",
    "assets/images/technology/engineering-lab.webp",
    "assets/images/technology/foam-detail.jpeg",
    "assets/images/technology/response-foam.webp",
    "assets/images/technology/vector-grip.webp"
]

project_root = "c:/Syed Wameez Ahmed/Backend projects/SneakStore"

deleted_count = 0
for rel_p in unused_files:
    full_p = os.path.join(project_root, rel_p)
    if os.path.exists(full_p):
        os.remove(full_p)
        print(f"DELETED: {rel_p}")
        deleted_count += 1
    else:
        print(f"NOT FOUND (Already deleted): {rel_p}")

print(f"\nCompleted deletion. Total files deleted: {deleted_count}")
