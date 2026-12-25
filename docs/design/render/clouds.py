"""Cuts the painted clouds out of the garden artwork and stacks them into a bank for the first and last transition.

python clouds.py <day|night> <out.webp> [width]
"""
import os
import sys
import cv2
import numpy as np
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__))
name, out = sys.argv[1], sys.argv[2]
width = int(sys.argv[3]) if len(sys.argv) > 3 else 1600
src = cv2.imread(os.path.join(here, f"../../../public/study/garden/{name}.webp"))[..., ::-1].astype(np.float32)
W, H = 1600, 560
day = name == "day"
fill = np.array([255, 233, 214] if day else [118, 96, 176], np.float32)
# One hand-drawn outline per cloud keeps hills and leaves out; colour decides the fluffy edge inside it.
if day:
    pieces = [((262, 80, 640, 330), 0), ((560, 192, 800, 352), 1), ((1072, 246, 1390, 352), 1)]
else:
    pieces = [((208, 152, 470, 330), 0), ((566, 232, 845, 352), 1), ((1080, 256, 1390, 356), 1)]


def cut(box):
    a, b, c, d = box
    p = src[b:d, a:c]
    lum = p @ np.array([0.45, 0.4, 0.15], np.float32)
    sky = np.median(lum[:6]) if day else np.percentile(lum, 12)
    m = np.clip((p[..., 0] - (176 if day else 72)) / (46 if day else 40), 0, 1)
    ph, pw = m.shape
    ramp = lambda n, k: np.clip(np.linspace(0, 1, n) * k, 0, 1)
    m = m * ramp(pw, 9)[None] * ramp(pw, 9)[::-1][None] * ramp(ph, 14)[:, None] * ramp(ph, 3.2)[::-1][:, None]
    del lum, sky
    return p, m


canvas = np.zeros((H, W, 3), np.float32) + fill
alpha = np.zeros((H, W), np.float32)
rng = np.random.default_rng(5)
cuts = [cut(b) for b, _ in pieces]
rows = [(40, 1.18, 7), (150, 1.35, 6), (270, 1.5, 6)]
for y, scale, n in rows:
    for i in range(n):
        p, m = cuts[(i * 2 + (y // 100)) % (len(cuts) if y > 100 else 2)]
        s = scale * (0.9 + 0.35 * rng.random()) * (1.0 if p.shape[1] > 300 else 1.35)
        p2 = cv2.resize(p, None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC)
        m2 = np.clip(cv2.resize(m, None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC), 0, 1)
        if rng.random() > 0.5:
            p2, m2 = p2[:, ::-1], m2[:, ::-1]
        ph, pw = m2.shape
        x0 = int((i + 0.5) / n * W - pw / 2 + rng.integers(-50, 50))
        y0 = int(y + rng.integers(-24, 40))
        for dx in (-W, 0, W):
            X0, X1 = max(0, x0 + dx), min(W, x0 + dx + pw)
            Y0, Y1 = max(0, y0), min(H, y0 + ph)
            if X1 <= X0 or Y1 <= Y0:
                continue
            sy, sx = slice(Y0 - y0, Y1 - y0), slice(X0 - x0 - dx, X1 - x0 - dx)
            mm = m2[sy, sx]
            view = canvas[Y0:Y1, X0:X1]
            view[:] = view * (1 - mm[..., None]) + p2[sy, sx] * mm[..., None]
            alpha[Y0:Y1, X0:X1] = 1 - (1 - alpha[Y0:Y1, X0:X1]) * (1 - mm)
# Everything under the ridge is cloud too, ending in the flat fill colour the page continues with.
ridge = np.zeros(W)
solid = alpha > 0.6
top = np.where(solid.any(0), solid.argmax(0), H * 0.5)
top = cv2.blur(np.concatenate([top[-60:], top, top[:60]]).astype(np.float32)[None], (61, 1))[0][60:-60]
yy = np.arange(H)[:, None]
body = np.clip((yy - (top[None] + 34)) / 40, 0, 1)
alpha = np.maximum(alpha, body)
k = np.clip((yy - H * 0.62) / (H * 0.3), 0, 1)[..., None]
canvas = canvas * (1 - k) + fill * k
im = np.dstack([canvas, alpha * 255]).clip(0, 255).astype(np.uint8)
im = Image.fromarray(im).resize((width, round(H * width / W)), Image.LANCZOS)
im.save(out, quality=78, alpha_quality=80, method=6)
print(out, im.size, "fill", "#%02x%02x%02x" % tuple(int(v) for v in fill), os.path.getsize(out) // 1024, "KB")
