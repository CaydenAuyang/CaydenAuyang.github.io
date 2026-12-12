# Renders a figure .bin like the site's shader (gold/blue dots, key light, back-facing fade), at three yaws.
import json, sys, numpy as np
from PIL import Image
def load(folder, name):
    meta = json.load(open(f'{folder}/figure-{name}.json')); N = meta['count']
    buf = open(f'{folder}/{meta["file"]}', 'rb').read()
    p = np.frombuffer(buf, np.int16, 3 * N, 0).reshape(N, 3) * meta['posScale']
    n = np.frombuffer(buf, np.int8, 3 * N, 6 * N).reshape(N, 3) / 127
    b = np.frombuffer(buf, np.uint8, N, 9 * N) / 255
    return meta, p, n, b
KEY = np.array([-0.3392, 0.4361, 0.8338])
GOLD = np.array([1.0, 0.72, 0.38]); BLUE = np.array([0.82, 0.9, 1.0])
def render(meta, p, n, b, yaw, S=900):
    hT = np.clip((p[:, 1] - meta['yNeckBase']) / (meta['yChin'] - meta['yNeckBase']), 0, 1); hT = hT * hT * (3 - 2 * hT)
    a = np.radians(yaw) * (0.85 + 0.15 * hT)
    c, s = np.cos(a), np.sin(a)
    qx = p[:, 0] * c + p[:, 2] * s; qz = -p[:, 0] * s + p[:, 2] * c
    nx = n[:, 0] * c + n[:, 2] * s; nz = -n[:, 0] * s + n[:, 2] * c
    lam = np.clip(nx * KEY[0] + n[:, 1] * KEY[1] + nz * KEY[2], 0, 1)
    alpha = np.clip((nz + 0.2) / 0.45, 0, 1); alpha = alpha * alpha * (3 - 2 * alpha)
    h = (np.sin(p[:, 0] * 12.9898 + p[:, 1] * 78.233 + p[:, 2] * 37.719) * 43758.5453) % 1
    col = np.where((h < 0.2)[:, None], BLUE, GOLD) * (b * (0.35 + 0.65 * lam))[:, None] * alpha[:, None]
    im = np.zeros((S, S, 3)); X = ((qx + 0.6) * S / 1.2).astype(int); Y = ((1.05 - p[:, 1]) * S / 1.1).astype(int)
    ok = (X >= 0) & (X < S) & (Y >= 0) & (Y < S)
    order = np.argsort(qz)
    for i in order[ok[order]]:
        im[Y[i], X[i]] = np.minimum(1, im[Y[i], X[i]] * 0.3 + col[i])
    return im
folder, name, out = sys.argv[1], sys.argv[2], sys.argv[3]
meta, p, n, b = load(folder, name)
ims = [render(meta, p, n, b, y) for y in (-28, 0, 28)]
Image.fromarray((np.concatenate(ims, 1) * 255).astype(np.uint8)).save(out)
