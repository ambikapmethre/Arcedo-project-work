"""Tile screenshots into review sheets: python tools/sheet.py <dir> <cols> <scale>"""
import sys, glob
from PIL import Image

d, cols, scale = sys.argv[1], int(sys.argv[2]), float(sys.argv[3])
files = sorted(glob.glob(d + "/s*.jpg"))
ims = [Image.open(f) for f in files]
w, h = int(ims[0].width * scale), int(ims[0].height * scale)
per = cols * 2
for k in range(0, len(ims), per):
    batch = ims[k:k + per]
    rows = -(-len(batch) // cols)
    sheet = Image.new("RGB", (cols * w + (cols - 1) * 6, rows * h + (rows - 1) * 6), "red")
    for i, im in enumerate(batch):
        sheet.paste(im.resize((w, h)), ((i % cols) * (w + 6), (i // cols) * (h + 6)))
    sheet.save(f"{d}/sheet_{k // per:02d}.jpg", quality=80)
print(len(files), "shots")
