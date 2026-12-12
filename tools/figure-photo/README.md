# figure-photo

Builds the hero's figure of light (`public/figure/figure-{hi,lo,phone}.bin` and `.json`) from the lantern photo that is already on the site (`public/intro/photos/cayden-vertical-1024.webp`). Only the point data is published; the mask, the depth map and the models stay in the work folder.

1. Work folder: `tools/figure-photo/work/` (git-ignored, so the mask, depth map and model can't be committed by accident), or any folder outside the repo. Copy the photo there as `src.webp`.
2. Mask: `rembg` with the `birefnet-portrait` model, mask only, saved as `mask.png` (`pip install "rembg[cpu]"`).
3. Depth: download Depth Anything V2 Small as ONNX (`onnx-community/depth-anything-v2-small`, `onnx/model.onnx`) to `depth.onnx`, then `python -I depth.py <work>`.
4. Points: `python -I build.py <work> <out>` (needs numpy, scipy, scikit-image, pillow). It crops the bust at photo row 826 (mid-chest), builds a height field from the outline (rounded off it) plus the depth model's local relief, samples 60,000, 30,000 and 16,000 dots by surface area and the photo's light, evens them out, and writes the three files with exactly the format `src/world/signal.ts` loads. Brightness comes from the photo's own light, so the face, brows and smile read; the outline is kept bright.
5. Check: `python -I preview.py <out> hi preview.png` renders three turns roughly as the shader does; then look at the real hero with `?tier=high`.
