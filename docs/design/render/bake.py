"""Bakes every shipped picture: python docs/design/render/bake.py [name filter]

Needs Chrome, Python with numpy, opencv-python and Pillow, and a real GPU (about 20 minutes on an RTX 3050 Ti).
Float layers go to a temp folder; finished webp files go to public/study/places.
"""
import os
import subprocess
import sys
import tempfile

from PIL import Image, ImageFilter

from grade import grade, load
import numpy as np

here = os.path.dirname(os.path.abspath(__file__))
out = os.path.normpath(os.path.join(here, "../../../public/study/places"))
tmp = os.environ.get("PLACES_TMP", os.path.join(tempfile.gettempdir(), "places"))
only = sys.argv[1:] or [""]

EXPOSURE = {"fnb": 1.5, "tech": 1.25, "ielts": 1.2, "pronunciation": 1.2, "travel": 1.0, "office": 0.92, "health": 0.95}
STORY = ["travel", "banking", "office", "health", "fnb"]
HEADS = ["office", "fnb"]  # framed again for the course page, where a title needs the left side
OTHERS = ["core", "pronunciation", "ielts", "tech", "sales"]


def trace(scene, view, layers, w, h, spp):
    subprocess.run(
        ["node", os.path.join(here, "render.mjs"), scene, "--view", view, "--layers", layers]
        + ["--w", str(w), "--h", str(h), "--spp", str(spp), "--out", tmp],
        check=True,
    )


def image(scene, view, layer, w, h, exposure=None):
    rgb, a = grade(load(os.path.join(tmp, f"{scene}-{view}-{layer}.f32"), w, h), exposure or EXPOSURE.get(scene, 1.0), 1)
    return Image.fromarray((np.concatenate([rgb, a], -1) * 255 + 0.5).astype(np.uint8), "RGBA")


def save(im, name, width=None, q=80, alpha=True):
    path = os.path.join(out, name)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if width and width != im.width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    (im if alpha else im.convert("RGB")).save(path, quality=q, alpha_quality=86, method=6)
    print(f"{name}  {im.width}x{im.height}  {os.path.getsize(path) / 1024:.0f} KB", flush=True)


def want(name):
    return any(o in name for o in only)


for s in STORY:
    if want(f"{s}/wide"):
        w, h = 1920, 1080
        trace(s, "wide", "back,cast,front", w, h, 420)
        back, cast, front = (image(s, "wide", l, w, h) for l in ("back", "cast", "front"))
        save(back, f"{s}/back.webp", q=80, alpha=False)
        save(cast, f"{s}/cast.webp", q=80)
        save(front, f"{s}/front.webp", 960, q=74)
        flat = back.copy()
        flat.alpha_composite(cast)
        flat.alpha_composite(front)
        if s not in HEADS:
            save(flat, f"{s}/scene.webp", 1600, q=80, alpha=False)
for s in HEADS:
    if want(f"{s}/head"):
        trace(s, "head", "flat", 1600, 900, 520)
        save(image(s, "head", "flat", 1600, 900), f"{s}/scene.webp", q=80, alpha=False)
for s in OTHERS:
    if want(f"{s}/wide"):
        trace(s, "wide", "flat", 1600, 900, 520)
        save(image(s, "wide", "flat", 1600, 900), f"{s}/scene.webp", q=80, alpha=False)
for s in STORY + OTHERS:
    if want(f"{s}/tall"):
        trace(s, "tall", "flat", 960, 1200, 560)
        tall = image(s, "tall", "flat", 960, 1200)
        save(tall, f"{s}/tall.webp", 880, q=78, alpha=False)
        save(tall, f"{s}/thumb.webp", 360, q=76, alpha=False)
for s, w, h, width, e, alpha in [
    ("jet", 1200, 600, 760, 1, True),
    ("bus", 2000, 960, 1900, 1, True),
    ("lift", 1000, 1166, 900, 1.05, False),
    ("curtain", 1600, 1120, 1400, 1, True),
    ("umbrella", 1300, 1300, 1200, 1, True),
]:
    if want(f"passing/{s}"):
        trace(s, "day", "cast", w, h, 420)
        save(image(s, "day", "cast", w, h, e), f"passing/{s}.webp", width, q=78, alpha=alpha)
for t in ("day", "night"):
    if want(f"passing/clouds-{t}"):
        os.makedirs(os.path.join(out, "passing"), exist_ok=True)
        subprocess.run([sys.executable, os.path.join(here, "clouds.py"), t, os.path.join(out, f"passing/clouds-{t}.webp")], check=True)
if want("garden/night"):
    # The closing scene covers all but the lawn with a 95% veil, so the upper half is blurred to save bytes.
    night = Image.open(os.path.join(out, "../garden/night.webp")).convert("RGB")
    w, h = night.size
    keep = Image.new("L", (1, h))
    keep.putdata([max(0, min(255, int((y / h - 0.40) / 0.14 * 255))) for y in range(h)])
    os.makedirs(os.path.join(out, "garden"), exist_ok=True)
    soft = Image.composite(night, night.filter(ImageFilter.GaussianBlur(5)), keep.resize((w, h)))
    soft.save(os.path.join(out, "garden/night.webp"), quality=62, method=6)
