import json, os, shutil, sys
from datetime import datetime

SRC = sys.argv[1]
OUT = "public"
EXTS = (".jpg", ".jpeg", ".png", ".gif")

def human_size(n):
    for unit in ["B", "K", "M", "G"]:
        if n < 1024:
            return f"{n:.1f}{unit}" if unit != "B" else f"{int(n)}{unit}"
        n /= 1024
    return f"{n:.1f}T"

def fmt(ts):
    return datetime.fromtimestamp(ts).strftime("%b %d %H:%M")

shutil.rmtree(f"{OUT}/gallery", ignore_errors=True)
shutil.rmtree(f"{OUT}/gallery-images", ignore_errors=True)
os.makedirs(f"{OUT}/gallery")

folders = []
for folder in sorted(os.listdir(SRC)):
    fpath = os.path.join(SRC, folder)
    if not os.path.isdir(fpath):
        continue
    folders.append({"name": folder, "modified": fmt(os.stat(fpath).st_mtime)})
    files = []
    os.makedirs(f"{OUT}/gallery-images/{folder}")
    for f in sorted(os.listdir(fpath)):
        if f.lower().endswith(EXTS):
            p = os.path.join(fpath, f)
            st = os.stat(p)
            shutil.copy2(p, f"{OUT}/gallery-images/{folder}/{f}")
            files.append({"name": f, "size": human_size(st.st_size), "modified": fmt(st.st_mtime)})
    with open(f"{OUT}/gallery/{folder}.json", "w") as fh:
        json.dump(files, fh)

with open(f"{OUT}/gallery.json", "w") as fh:
    json.dump(folders, fh)
print(f"{len(folders)} folders built")