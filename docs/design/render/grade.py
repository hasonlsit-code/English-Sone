"""Turns the linear float layers from render.mjs into graded webp files.

python grade.py <in.f32> <w> <h> <out.webp> [exposure] [quality] [paint] [crop x0,y0,x1,y1 as fractions] [out width]
"""
import sys
import cv2
import numpy as np
from PIL import Image


def tone(x):
    # Soft shoulder that keeps hue, close to the NeutralToneMapping the site already uses.
    peak = x.max(-1, keepdims=True)
    start = 0.62
    d = 1 - start
    new = np.where(peak < start, peak, 1 - d * d / (peak + d - start))
    y = x * new / np.maximum(peak, 1e-5)
    g = 1 - 1 / (0.12 * np.maximum(peak - new, 0) + 1)
    return y * (1 - g) + new * g


def paint(img, r):
    """Kuwahara filter: flattens noise and grain into small brush-like patches."""
    best = None
    k = r + 1
    f = img.astype(np.float32)
    lum = f.mean(-1)
    for oy, ox in ((0, 0), (0, r), (r, 0), (r, r)):
        a = (k - 1 - ox, k - 1 - oy)
        m = cv2.boxFilter(f, -1, (k, k), anchor=a, borderType=cv2.BORDER_REFLECT)
        lm = cv2.boxFilter(lum, -1, (k, k), anchor=a, borderType=cv2.BORDER_REFLECT)
        v = cv2.boxFilter(lum * lum, -1, (k, k), anchor=a, borderType=cv2.BORDER_REFLECT) - lm * lm
        if best is None:
            best, bv = m, v
        else:
            w = v < bv
            best = np.where(w[..., None], m, best)
            bv = np.minimum(v, bv)
    return best


def load(path, w, h):
    a = np.fromfile(path, np.float32).reshape(h, w, 4)[::-1].copy()
    return a


def grade(a, exposure=1.0, paint_radius=0, sat=1.08, bloom=0.10):
    alpha = np.clip(a[..., 3:], 0, 1)
    rgb = a[..., :3] / np.maximum(alpha, 1e-3) * exposure
    if bloom:
        hot = np.maximum(a[..., :3] * exposure - 0.9, 0)
        glow = cv2.GaussianBlur(np.minimum(hot, 3), (0, 0), a.shape[1] / 90)
        rgb = rgb + glow * bloom * 4
    x = tone(rgb)
    x = np.clip(x, 0, 1) ** (1 / 2.2)
    l = (x * [0.3, 0.59, 0.11]).sum(-1, keepdims=True)
    x = np.clip(l + (x - l) * sat, 0, 1)
    x = np.clip(x + 0.045 * np.sin((x - 0.5) * 2 * np.pi) * 0.6, 0, 1)
    if paint_radius:
        x = paint(x.astype(np.float32), paint_radius)
    return np.clip(x, 0, 1), alpha


if __name__ == "__main__":
    src, w, h, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
    exp = float(sys.argv[5]) if len(sys.argv) > 5 else 1
    q = int(sys.argv[6]) if len(sys.argv) > 6 else 80
    pr = int(sys.argv[7]) if len(sys.argv) > 7 else 0
    rgb, al = grade(load(src, w, h), exp, pr)
    im = np.concatenate([rgb, al], -1) if al.min() < 0.99 else rgb
    im = Image.fromarray((im * 255 + 0.5).astype(np.uint8))
    if len(sys.argv) > 8 and sys.argv[8] != "-":
        x0, y0, x1, y1 = map(float, sys.argv[8].split(","))
        im = im.crop((round(x0 * w), round(y0 * h), round(x1 * w), round(y1 * h)))
    if len(sys.argv) > 9:
        ow = int(sys.argv[9])
        im = im.resize((ow, round(im.height * ow / im.width)), Image.LANCZOS)
    im.save(out, quality=q, method=6, alpha_quality=85) if out.endswith("webp") else im.save(out)
    print(out, im.size)
