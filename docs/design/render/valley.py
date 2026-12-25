"""Builds valley.webp: the garden painting without its framing tree, as the view outside every window."""
import os
import cv2
import numpy as np

here = os.path.dirname(os.path.abspath(__file__))
src = cv2.imread(os.path.join(here, "../../../public/study/garden/day.webp")).astype(np.float32)
x0, x1, y1 = 372, 1412, 572
plate = src[0:y1, x0:x1].copy()
h, w = plate.shape[:2]
# Clear sky: the painting's own blue at a few heights, away from leaves and clouds.
stops = [(0, src[10, 620]), (100, src[100, 640]), (200, src[205, 742]), (300, src[242, 790] * 0.6 + np.array([250, 236, 214]) * 0.4)]
sky = np.stack([np.interp(np.arange(h), [s[0] for s in stops], [s[1][c] for s in stops]) for c in range(3)], 1)
sky = np.repeat(sky[:, None], w, 1).astype(np.float32)
# Keep the painted land and clouds; clear everything the framing tree covered.
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
edge = np.interp(xx[0], [0, 195, 225, 330, 440, 640, 800, w], [0, 0, 120, 185, 235, 262, 306, 306])
keep = np.clip((yy - edge[None] + 14) / 28, 0, 1)
keep = cv2.GaussianBlur(keep, (0, 0), 4)
out = sky * (1 - keep[..., None]) + plate * keep[..., None]


def bank(img, box, at, size, flip):
    """Pastes a cloud bank, masked by how far it is from blue sky."""
    a, b, c, d = box
    piece = src[b:d, a:c]
    if flip:
        piece = piece[:, ::-1]
    piece = cv2.resize(piece, size, interpolation=cv2.INTER_CUBIC)
    m = np.clip((piece[..., 2] - 168) / 60, 0, 1)
    ph, pw = m.shape
    fy = np.clip(np.linspace(0, 1, ph) * 9, 0, 1) * np.clip((1 - np.linspace(0, 1, ph)) * 3, 0, 1)
    fx = np.clip(np.linspace(0, 1, pw) * 8, 0, 1) * np.clip((1 - np.linspace(0, 1, pw)) * 8, 0, 1)
    m = cv2.GaussianBlur(m * fy[:, None] * fx[None], (0, 0), 1.2)[..., None]
    x, y = at
    img[y : y + ph, x : x + pw] = img[y : y + ph, x : x + pw] * (1 - m) + piece * m


bank(out, (318, 84, 762, 330), (612, 112), (405, 224), True)
cv2.imwrite(os.path.join(here, "valley.webp"), np.clip(out, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])
print(out.shape)
