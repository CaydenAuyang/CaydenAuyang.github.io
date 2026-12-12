# Depth Anything V2 Small (ONNX) on a crop around the bust.
#   python -I depth.py <work folder with src.webp and depth.onnx>
import sys
import numpy as np, onnxruntime as ort
WORK = sys.argv[1]
from PIL import Image
im = Image.open(WORK + '/src.webp').convert('RGB')
box = (240, 360, 800, 900)  # crop around the bust
c = im.crop(box)
W, H = 728, 700
x = np.asarray(c.resize((W, H), Image.BICUBIC), dtype=np.float32) / 255
x = (x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
x = x.transpose(2, 0, 1)[None].astype(np.float32)
s = ort.InferenceSession(WORK + '/depth.onnx')
d = s.run(None, {'pixel_values': x})[0][0]
print(d.shape, d.min(), d.max())
d = np.asarray(Image.fromarray(d).resize(c.size, Image.BICUBIC))
np.save(WORK + '/depth.npy', d)
v = (d - d.min()) / (d.max() - d.min())
Image.fromarray((v * 255).astype(np.uint8)).save(WORK + '/depth.png')
