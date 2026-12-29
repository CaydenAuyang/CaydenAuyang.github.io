# Sky lanterns

The hero's lanterns are rendered images, not CSS shapes. `render.html` is a three.js model of a sky
lantern: rice-paper panels on a lathe, pulled in at the glued seams, crumpled into creases, a bamboo
ring with cross wires and a burning fuel cell, lit from a tall flame inside. The paper shader lets
light through by distance to the flame and by how each crease faces it, and shows the flame
glowing through the front of the bag. The camera sits a little below, so the mouth and flame show.

    node tools/lanterns/render.mjs --out /tmp/lan     # four papers, plus the big one that opens
    python3 tools/lanterns/pack.py /tmp/lan           # crop and write public/world/lantern*

It writes `public/world/lanterns.webp` (four papers side by side, used by every lantern in the
sky), `lantern-lamp.webp` (the one that opens into the photo) and `lantern-mask.png` (its paper's
silhouette, the shape the photo shows through). All three are cropped to the paper's box at
1 : 1.34, the shape Hero.astro and hero-lantern.ts lay them out in. If Playwright isn't
installed in this repo, set `PW_GLOBAL=$(npm root -g)`.
