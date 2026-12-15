# aasthaverma27.github.io

Personal portfolio: plain HTML, CSS and JavaScript with no framework. Only the 3D robot is bundled.

## Run it locally

```bash
npm run serve        # or: python3 -m http.server 8000
# open http://localhost:8000
```

## Edit content

| What | Where |
|---|---|
| Add or edit a project | `assets/js/projects.js` (one block per project; the comment at the top explains the fields) |
| Hero text, experience, honors, contact | `index.html` |
| Videos and images | `assets/media/` (keep clips short, H.264 MP4, ideally under 1 MB) |
| CV | replace `assets/cv/Aastha_Verma_CV.pdf` |
| Styles | `assets/css/site.css` |

## The 3D robot

`src/robot.js` is bundled into `assets/js/robot.js`:

```bash
npm install
npm run build
```

`assets/model/g1.glb` is the Unitree G1 (with Dex3 hands) from
[MuJoCo Menagerie](https://github.com/google-deepmind/mujoco_menagerie/tree/main/unitree_g1),
merged per body and decimated to about 1.2 MB. It is © Unitree Robotics and used under the BSD-3-Clause license.

## Deploy (GitHub Pages)

Push this folder to a public repo named `aasthaverma27.github.io` and enable Pages.
The built `assets/js/robot.js` is committed, so Pages needs no build step.

## Helpers

- `tools/shot.sh out.png URL [W,H]` takes a headless-Chrome screenshot.
- `tools/og.html` is the source of the link-preview image `assets/img/og.png`.
- `tools/robot-test.html` shows the robot on its own. Debug params: `?wave=1.3`, `?px=-1.4`, `?j=right_elbow_joint:0.5`.
