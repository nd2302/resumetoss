# ResumeToss

A small 3D office arcade game for recruiters and job seekers, styled like a late-90s PlayStation title.

Read a resume, then **Shortlist** or **Reject** it. A shortlisted resume folds into a paper plane for the open filing drawer. A rejected one crumples into a ball for the wire bin. A desk fan blows your throws off course, and the office chat app keeps interrupting.

## Play

It is a static site with no build step. Serve the folder and open `index.html`:

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

ES modules need a real web server; opening the file straight from disk will not work.

## How it plays

- **Title:** pick START (sample resumes) or LOAD RESUMES (PDF, DOCX, TXT or images; they never leave the browser), and a difficulty.
- **Hiring brief:** Random (a role and a shuffled checklist) or Custom (one item per line; start a line with `NO` for a red flag). Each resume is scanned against it.
- **Throw:** drag up from the paper. The drag direction aims, and the drag length sets the power. Keyboard: the arrows aim and set power, then Space throws.
- **Difficulty:**
  - **Intern:** light breeze, full aim arc, wide targets and quiet chat.
  - **Senior:** gusty wind, half the arc and x2 points.
  - **Head of TA:** strong gusts and no arc. The bin moves, each resume has 15 seconds, points are x3, and Gary never stops messaging.

## Tech

- three.js 0.170, with a hand-written PS1-style shader: vertex snapping, affine texture mapping and flat shading. It renders to a low-resolution target, then a dither and 15-bit colour pass.
- All textures are procedural canvas textures with nearest filtering.
- The paper fold is a sequence of rigid rotations on a subdivided sheet. The crumple morphs it to a noisy sphere.
- Physics is hand-rolled: plane lift and drag, gusty lateral wind, and bin and drawer collisions.
- Uploads are parsed in the browser with pdf.js 4.4 and mammoth 1.8.
- Libraries are vendored in `lib/`, so the game runs offline.

## Devlog videos

- `tools/devlog-reel.js` renders one 15-second reel that shows every prop one by one for about a second each. Each prop starts in a Blender-style solid viewport (grey shading, wireframe, grid and axes) and cuts mid-spin to the textured PS1 render.
- `tools/devlog-export.js` renders a longer separate clip for each asset.

Both scripts drive the game's `#devlog` hooks (`window.__rt.show`) with Playwright, and both need ffmpeg and Pillow.
