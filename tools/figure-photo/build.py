# Builds the figure of light (figure-{hi,lo,phone}.bin + .json) from the lantern photo
# (public/intro/photos/cayden-vertical-1024.webp). See README.md here.
#   python -I build.py <work folder with src.webp, mask.png, depth.npy> <out folder>
import json, sys, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from skimage import exposure, filters

WORK, OUT = sys.argv[1], sys.argv[2]
SRC, MASK, DEPTH = WORK + '/src.webp', WORK + '/mask.png', WORK + '/depth.npy'
DBOX = (240, 360)
os.makedirs(OUT, exist_ok=True)
YB = 826          # crop line (mid-chest) in photo px
Y_CHIN, Y_NECK = 612, 656

img = np.asarray(Image.open(SRC).convert('RGB'), dtype=np.float32) / 255
mask_full = np.asarray(Image.open(MASK).convert('L'), dtype=np.float32) / 255
Hh, Ww = mask_full.shape
depth = np.zeros((Hh, Ww), np.float32)
d = np.load(DEPTH)
depth[DBOX[1]:DBOX[1] + d.shape[0], DBOX[0]:DBOX[0] + d.shape[1]] = d

# soft mask, smoothed outline
ms = filters.gaussian(mask_full, 1.5)
m = ms > 0.5
m[YB:] = False
lab, n = ndi.label(m)
m = lab == (1 + int(np.argmax(ndi.sum(m, lab, range(1, n + 1)))))
m = ndi.binary_fill_holes(m)
yT = int(np.where(m.any(axis=1))[0][0])
H = YB - yT
xs = np.where(m[Y_CHIN + 5])[0]
xc = 0.5 * (xs[0] + xs[-1])
print('yT', yT, 'H', H, 'xc', xc)

yy, xx = np.mgrid[0:Hh, 0:Ww].astype(np.float32)
# ---- height field, in photo px ----
dt = ndi.distance_transform_edt(m)
def quarter(R):
    u = np.clip(dt / R, 0, 1)
    return R * np.sqrt(1 - (1 - u) ** 2)
# head round (its half width is ~90 px), body a flatter front with rounded sides
w_head = np.clip((Y_NECK - yy) / 40.0, 0, 1)  # 1 above the neck, 0 below
infl = w_head * quarter(92.0) * 1.45 + (1 - w_head) * quarter(80.0) * 1.1
# the body's sides wrap back further (deltoids and upper arms are round), the chest stays forward
# depth detail from the depth model: features at face scale
Dm = depth[m]
lo, hi = np.percentile(Dm, 1), np.percentile(Dm, 99.7)
Dn = np.clip((depth - lo) / (hi - lo), 0, 1)
Dsmall = filters.gaussian(Dn, 1.2)
Dbig = filters.gaussian(np.where(m, Dn, 0), 25) / np.maximum(filters.gaussian(m.astype(np.float32), 25), 1e-3)
detail = Dsmall - Dbig  # local relief: nose out, eye sockets in, chin over neck
# head forward of the neck, as the depth model says at large scale
z = infl * 0.95 + detail * 190.0 + Dbig * 40.0
# the neck sits back behind the jaw
neckband = np.exp(-((yy - (Y_CHIN + 22)) / 26.0) ** 2) * (np.abs(xx - xc) < 70)
z -= neckband * 18.0
z = np.where(m, z, 0)
z = filters.gaussian(z, 1.0)
# figure units: height 1
s = 1.0 / H
Z = z * s
# shift so the outline sits at z = -0.06
Z = Z - 0.06
gy, gx = np.gradient(Z / s)  # dz per px, in px units
# normals: x right, y up, z toward the viewer
nx, ny, nz = -gx, gy, np.ones_like(gx)
nl = np.sqrt(nx ** 2 + ny ** 2 + nz ** 2)
nx, ny, nz = nx / nl, ny / nl, nz / nl
# at the outline, lean the normal outward (the side of the body)
edge = np.clip(1 - dt / 4.0, 0, 1)

# ---- tone: the photo's luminance, equalised inside the figure ----
L = 0.2126 * img[..., 0] + 0.7152 * img[..., 1] + 0.0722 * img[..., 2]
ys, ye = yT - 5, YB + 5
Lin = L[m]
l0, l1 = np.percentile(Lin, 3), np.percentile(Lin, 98)
Lg = np.clip((L - l0) / (l1 - l0), 0, 1)
Lc = Lg[ys:ye]
Le = exposure.equalize_adapthist(Lc, kernel_size=160, clip_limit=0.008)
Lfull = np.zeros_like(L); Lfull[ys:ye] = 0.6 * Lc + 0.4 * Le
Lfull = filters.gaussian(Lfull, 0.8)
# feature lines (brows, eyes, mouth, hair strands): darker than their surroundings
dog = filters.gaussian(L, 1.0) - filters.gaussian(L, 4.0)
tone = np.clip(Lfull, 0, 1)

def build(N, seed):
    rng = np.random.default_rng(seed)
    area_w = np.sqrt(1 + gx ** 2 + gy ** 2)  # surface area per px
    dens = (0.22 + 0.78 * tone ** 1.2) * area_w
    rim = np.clip(1 - dt / 3.5, 0, 1)
    dens = dens * (1 + 0.8 * rim)
    dens = np.where(m, dens, 0)
    total = dens.sum()
    # jittered grid, accept by density, then trim to N
    # sample pixel cells proportional to density, then jitter inside the cell; blue-ish via stratification
    flat = dens.ravel() / total
    idx = rng.choice(flat.size, size=N, p=flat)
    py, px = np.divmod(idx, Ww)
    px = px + rng.random(N); py = py + rng.random(N)
    # relax: a few Lloyd-ish repulsion steps in image space to even out clumps
    from scipy.spatial import cKDTree
    pts = np.stack([px, py], 1)
    for _ in range(14):
        tree = cKDTree(pts)
        dd, ii = tree.query(pts, k=7)
        nb = pts[ii[:, 1:]]
        diff = pts[:, None, :] - nb
        dist = np.maximum(dd[:, 1:, None], 1e-3)
        r0 = np.median(dd[:, 1]) * 1.2
        push = (diff / dist) * np.clip(r0 - dist, 0, None) * 0.25
        pts = pts + push.sum(1)
        # stay inside
        ix = np.clip(pts[:, 0].astype(int), 0, Ww - 1); iy = np.clip(pts[:, 1].astype(int), 0, Hh - 1)
        bad = ~m[iy, ix]
        pts[bad] = pts[bad] - push.sum(1)[bad]
    px, py = pts[:, 0], pts[:, 1]
    def at(a):
        return ndi.map_coordinates(a, [py - 0.5, px - 0.5], order=1, mode='nearest')
    X = (px - xc) * s
    Y = (YB - py) * s
    Zp = at(Z)
    n = np.stack([at(nx), at(ny), at(nz)], 1)
    n /= np.linalg.norm(n, axis=1, keepdims=True)
    t = at(tone)
    g = at(dog)
    r = at(rim)
    # brightness: lit skin and highlights near 1, hair and shadows lower, the rim kept bright
    b = 0.58 + 0.42 * t ** 1.1
    b = b + np.clip(-g * 3.0, 0, 0.2) * 0  # (feature lines read from tone already)
    b = np.maximum(b, 0.75 * r + (1 - r) * 0)
    b = np.clip(b, 0.3, 1.0)
    order = np.argsort(-Y, kind='stable')
    X, Y, Zp, n, b = X[order], Y[order], Zp[order], n[order], b[order]
    return X, Y, Zp, n, b

meta_note = 'per-dot brightness from the photo\'s own light: 0.58 in the deepest shadow to 1 on the brightest skin, the outline at least 0.75'
for name, N, seed in [('hi', 60000, 1), ('lo', 30000, 2), ('phone', 16000, 3)]:
    X, Y, Zp, n, b = build(N, seed)
    posScale = 1 / 30000
    pos = np.stack([X, Y, Zp], 1)
    q = np.round(pos / posScale)
    # Int16 holds +-32767: a figure wider or taller than about 1.09 would wrap round silently.
    assert np.abs(q).max() <= 32767, f'positions out of Int16 range at posScale {posScale}: {np.abs(pos).max()}'
    assert np.isfinite(pos).all() and np.isfinite(n).all(), 'NaN or infinite position or normal'
    p16 = q.astype(np.int16)
    n8 = np.round(n * 127).astype(np.int8)
    b8 = np.round(b * 255).astype(np.uint8)
    buf = p16.tobytes() + n8.tobytes() + b8.tobytes()
    assert len(buf) == 10 * N
    open(f'{OUT}/figure-{name}.bin', 'wb').write(buf)
    meta = {
        'file': f'figure-{name}.bin', 'count': N, 'bytes': 10 * N, 'posScale': posScale,
        'layout': [
            {'name': 'position', 'type': 'Int16', 'itemSize': 3, 'byteOffset': 0, 'note': 'multiply by posScale'},
            {'name': 'normal', 'type': 'Int8', 'itemSize': 3, 'byteOffset': 6 * N, 'note': 'divide by 127'},
            {'name': 'brightness', 'type': 'Uint8', 'itemSize': 1, 'byteOffset': 9 * N, 'normalized': True, 'note': meta_note},
        ],
        'units': "figure height = 1.0. y = 0 at the crop line (mid-chest), y = 1 at the top of the hair. x to the viewer's right, z toward the viewer. Yaw axis at x = 0, z = 0.",
        'bbox': {k: [round(float(v.min()), 4), round(float(v.max()), 4)] for k, v in zip('xyz', [X, Y, Zp])},
        'yChin': round((YB - Y_CHIN) / H, 4),
        'yNeckBase': round((YB - Y_NECK) / H, 4),
        'torsoYawRatio': 0.85, 'maxYawDeg': 30, 'color': '#EEE9E1',
    }
    json.dump(meta, open(f'{OUT}/figure-{name}.json', 'w'), indent=1)
    print(name, meta['bbox'], meta['yChin'], meta['yNeckBase'])
