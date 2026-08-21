import os
import re

project_root = "c:/Syed Wameez Ahmed/Backend projects/SneakStore"

code_extensions = [".html", ".css", ".js", ".json"]
img_pattern = re.compile(r'assets/images/[a-zA-Z0-9_\-/\.]+\.(webp|png|jpg|jpeg|svg|gif|avif)')

found_references = []
missing_references = []

for root, dirs, files in os.walk(project_root):
    if ".git" in root or "scratch" in root or "node_modules" in root:
        continue
    for file in files:
        if any(file.endswith(ext) for ext in code_extensions):
            full_p = os.path.join(root, file)
            rel_p = os.path.relpath(full_p, project_root).replace("\\", "/")
            
            with open(full_p, "r", encoding="utf-8", errors="ignore") as f:
                content = f.read()
                matches = img_pattern.findall(content)
                # findall returns extension group, let's find iter
                for m in img_pattern.finditer(content):
                    path = m.group(0)
                    disk_p = os.path.join(project_root, path)
                    if os.path.exists(disk_p):
                        found_references.append((rel_p, path))
                    else:
                        missing_references.append((rel_p, path))

print(f"=== BROKEN IMAGE REFERENCE CHECK ===")
print(f"Valid image references found in code: {len(found_references)}")
print(f"Missing / Broken image references in code: {len(missing_references)}")

if missing_references:
    print("\nBROKEN REFERENCES FOUND:")
    for ref_f, path in missing_references:
        print(f"  - In {ref_f}: '{path}' does NOT exist!")
    exit(1)
else:
    print("\nSUCCESS: 0 Broken image references! All code references point to existing active image files.")
