// Interactive Unitree G1 for the hero. Bundled by `npm run build` into assets/js/robot.js.
//
// Contract with the page (see assets/js/main.js):
//   mount:   <div id="robot" data-model="..." data-joints="..."> with a <canvas> inside
//   status:  #robot-status gets a short live status line
//   clicks:  each limb plays its own move (see MOVES); head, torso and background wave
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const mount = document.getElementById('robot');
const statusEl = document.getElementById('robot-status');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const debug = new URLSearchParams(location.search);

const setStatus = (t) => { if (statusEl) statusEl.textContent = t; };

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch { return false; }
}

// Which clickable part a body belongs to. Left/right are the robot's own.
function partOf(bodyName) {
  const side = bodyName.startsWith('left') ? 'left' : 'right';
  if (/shoulder|elbow|wrist|hand/.test(bodyName)) return `${side}_arm`;
  if (/hip|knee|ankle/.test(bodyName)) return `${side}_leg`;
  return 'body';
}

// MuJoCo "stand" keyframe plus a softer knee bend.
const BASE_POSE = {
  left_hip_pitch_joint: -0.12, left_knee_joint: 0.26, left_ankle_pitch_joint: -0.14,
  right_hip_pitch_joint: -0.12, right_knee_joint: 0.26, right_ankle_pitch_joint: -0.14,
  left_shoulder_pitch_joint: 0.2, left_shoulder_roll_joint: 0.2, left_elbow_joint: 1.28,
  right_shoulder_pitch_joint: 0.2, right_shoulder_roll_joint: -0.2, right_elbow_joint: 1.28,
  left_hand_thumb_1_joint: 1.05, right_hand_thumb_1_joint: -1.05,
};
// Finger curl: 0 = open, 1 = fist.
const fist = (side, c) => {
  const k = side === 'left' ? -c : c;
  return {
    [`${side}_hand_index_0_joint`]: 1.2 * k, [`${side}_hand_index_1_joint`]: 1.4 * k,
    [`${side}_hand_middle_0_joint`]: 1.2 * k, [`${side}_hand_middle_1_joint`]: 1.4 * k,
  };
};
// Bent leg that keeps the foot flat: hip and ankle each take half of the knee angle.
const bend = (side, knee) => ({
  [`${side}_hip_pitch_joint`]: -knee / 2, [`${side}_knee_joint`]: knee, [`${side}_ankle_pitch_joint`]: -knee / 2,
});

// One move per clickable part. pose(t) returns joint targets t seconds in; they are
// blended over the idle pose, so a move only lists the joints it uses.
// On the G1, elbow 0 holds the forearm at 90 degrees and positive values straighten it.
const MOVES = {
  body: {
    dur: 2.6, hint: 'head & body · click to wave', status: 'waving 👋',
    pose: (t) => ({
      right_shoulder_pitch_joint: 0, right_shoulder_roll_joint: -1.3,
      right_shoulder_yaw_joint: -1.57, right_elbow_joint: Math.sin(t * 10) * 0.36,
    }),
  },
  right_arm: {
    dur: 3.0, hint: 'right arm · click to reach and grasp', status: 'reach and grasp',
    pose: (t) => ({
      right_shoulder_pitch_joint: -0.75, right_shoulder_roll_joint: -0.75, right_elbow_joint: 0.75,
      ...fist('right', t > 1.1 ? 1 : 0),
    }),
  },
  left_arm: {
    dur: 4.6, hint: 'left arm · click for a robot dance', status: 'dancing 🤖',
    // one forearm up, the other down, swapping sides on the beat with a small bounce
    pose: (t) => {
      const beat = Math.tanh(3 * Math.sin(t * 4.2)), knee = 0.42 + 0.16 * Math.cos(t * 8.4);
      return {
        left_shoulder_pitch_joint: 0, left_shoulder_roll_joint: 1.2,
        left_shoulder_yaw_joint: 1.5 * beat, left_elbow_joint: 0,
        right_shoulder_pitch_joint: 0, right_shoulder_roll_joint: -1.2,
        right_shoulder_yaw_joint: 1.5 * beat, right_elbow_joint: 0,
        waist_yaw_joint: 0.22 * beat, waist_roll_joint: 0.07 * beat,
        ...bend('left', knee), ...bend('right', knee),
      };
    },
  },
  left_leg: {
    dur: 3.6, hint: 'left leg · click to march', status: 'marching',
    pose: (t) => {
      const s = Math.sin(t * 5.2), l = Math.max(0, s), r = Math.max(0, -s);
      return {
        left_hip_pitch_joint: -0.12 - 1.05 * l, left_knee_joint: 0.26 + 1.25 * l,
        right_hip_pitch_joint: -0.12 - 1.05 * r, right_knee_joint: 0.26 + 1.25 * r,
        left_shoulder_pitch_joint: 0.2 - 0.55 * r, right_shoulder_pitch_joint: 0.2 - 0.55 * l,
      };
    },
  },
  right_leg: {
    dur: 3.0, hint: 'right leg · click to squat', status: 'squat',
    pose: () => ({
      ...bend('left', 1.75), ...bend('right', 1.75), waist_pitch_joint: 0.3,
      left_shoulder_pitch_joint: -0.9, right_shoulder_pitch_joint: -0.9,
      left_elbow_joint: 0.9, right_elbow_joint: 0.9,
    }),
  },
};

async function start() {
  if (!mount) return;
  if (!webglOK()) { mount.classList.add('robot--fallback'); return; }

  const canvas = mount.querySelector('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: debug.has('shot') });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
  camera.position.set(0, 0.95, 3.55);
  camera.lookAt(0, 0.7, 0);

  scene.add(new THREE.HemisphereLight(0xfff8ee, 0xcfc6b4, 1.25));
  const key = new THREE.DirectionalLight(0xffffff, 2.1);
  key.position.set(2.2, 4.2, 3.0);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -1.5, right: 1.5, top: 2, bottom: -0.5, near: 0.5, far: 12 });
  key.shadow.radius = 6;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffe2c8, 1.1);
  rim.position.set(-3, 2.5, -2.5);
  scene.add(rim);

  // paper floor: catches the shadow, plus a faint MuJoCo-style grid that fades out
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: 0.16 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const grid = new THREE.GridHelper(4, 16, 0xc9bfae, 0xddd5c6);
  grid.material.transparent = true;
  grid.material.opacity = 0.55;
  grid.material.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(position,1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;')
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a *= smoothstep(1.9, 0.4, length(vW.xz));');
  };
  scene.add(grid);

  // follow the site's light/dark theme: darker shadow and a quieter grid on dark paper
  const applyTheme = () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    floor.material.opacity = dark ? 0.5 : 0.16;
    grid.material.opacity = dark ? 0.16 : 0.55;
    renderer.toneMappingExposure = dark ? 0.98 : 1.05;
  };
  addEventListener('themechange', applyTheme);
  applyTheme();

  setStatus('unitree_g1 · loading model…');
  const [gltf, jointsByBody] = await Promise.all([
    new GLTFLoader().loadAsync(mount.dataset.model),
    fetch(mount.dataset.joints).then((r) => r.json()),
  ]);

  // MuJoCo is z-up and the G1 faces +x: stand it up and turn it to face the camera.
  const outer = new THREE.Group();
  const inner = new THREE.Group();
  inner.rotation.x = -Math.PI / 2;
  outer.rotation.y = -Math.PI / 2;
  inner.add(gltf.scene);
  outer.add(inner);
  scene.add(outer);

  const shell = new THREE.MeshStandardMaterial({ color: 0xefebe3, roughness: 0.52, metalness: 0.0 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2c2b29, roughness: 0.6, metalness: 0.05 });

  const joints = {};      // joint name -> { node, axis, base }
  const meshes = [];
  gltf.scene.traverse((o) => {
    const j = jointsByBody[o.name];
    if (j) joints[j.joint] = { node: o, axis: new THREE.Vector3(...j.axis).normalize(), base: o.quaternion.clone() };
    if (o.isMesh) {
      const [body, mat] = o.name.split('__');
      o.material = (mat === 'black' ? dark : shell).clone();
      o.castShadow = true;
      o.userData.part = partOf(body);
      meshes.push(o);
    }
  });

  const q = new THREE.Quaternion();
  const setJoint = (name, angle) => {
    const j = joints[name];
    if (!j) return;
    j.node.quaternion.copy(j.base).multiply(q.setFromAxisAngle(j.axis, angle));
  };

  // ---- interaction state ----
  const pointer = { x: 0, y: 0 };        // -1..1 relative to the canvas centre
  const look = { yaw: 0, pitch: 0 };     // smoothed
  let hoverPart = null;
  let move = null;                        // { name, t } while a move is playing
  const current = {};                     // joint angles on screen, eased toward the target pose
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  const aim = (e) => {
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 2 - 1, y = ((e.clientY - r.top) / r.height) * 2 - 1;
    pointer.x = THREE.MathUtils.clamp(x, -2.5, 2.5);
    pointer.y = THREE.MathUtils.clamp(y, -2.5, 2.5);
    ndc.set(x, -y);
    return Math.abs(x) <= 1 && Math.abs(y) <= 1;
  };
  addEventListener('pointermove', (e) => setHover(aim(e) ? pick() : null), { passive: true });

  function pick() {
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects(meshes, false)[0];
    return hit ? hit.object.userData.part : null;
  }
  function setHover(part) {
    if (part === hoverPart) return;
    hoverPart = part;
    canvas.style.cursor = part ? 'pointer' : 'default';
    for (const m of meshes) {
      m.material.emissive.setHex(part && m.userData.part === part ? 0xc2512a : 0x000000);
      m.material.emissiveIntensity = 0.35;
    }
    refreshStatus();
  }
  function refreshStatus() {
    setStatus(move ? `unitree_g1 · ${MOVES[move.name].status}`
      : hoverPart ? MOVES[hoverPart].hint : 'unitree_g1 · click my arms, legs or head');
  }
  function play(name) { move = { name, t: 0 }; refreshStatus(); }

  // aim again on click: touch screens send no pointermove first
  canvas.addEventListener('click', (e) => { aim(e); play(pick() || 'body'); });
  window.__robot = { play, setJoint };

  // ---- sizing & render loop ----
  function resize() {
    const w = mount.clientWidth, h = mount.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(mount);
  resize();

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(mount);

  if (debug.has('px')) { pointer.x = +debug.get('px'); pointer.y = +(debug.get('py') || 0); }
  if (debug.has('move')) move = { name: debug.get('move'), t: +(debug.get('t') || 1) };  // freeze a move

  // keep the lower foot on the floor, so squats and steps do not float or sink
  const feet = ['left_ankle_roll_link', 'right_ankle_roll_link'].map((n) => gltf.scene.getObjectByName(n)).filter(Boolean);
  const v = new THREE.Vector3();
  const lowestFoot = () => {
    outer.updateMatrixWorld(true);
    return Math.min(...feet.map((f) => f.getWorldPosition(v).y)) - outer.position.y;
  };
  for (const [n, a] of Object.entries(BASE_POSE)) setJoint(n, a);
  const footRest = feet.length ? lowestFoot() : 0;

  const timer = new THREE.Timer();
  let t = 0;
  function frame() {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05);
    if (!visible || document.hidden) return;
    t += reduceMotion ? 0 : dt;

    // look toward the cursor: waist yaw + pitch, smoothed
    const ty = THREE.MathUtils.clamp(pointer.x, -1.6, 1.6) * 0.42;
    const tp = THREE.MathUtils.clamp(pointer.y, -1.5, 1.5) * 0.14;
    const k = reduceMotion ? 1 : 1 - Math.exp(-dt * 5);
    look.yaw += (ty - look.yaw) * k;
    look.pitch += (tp - look.pitch) * k;

    const breath = Math.sin(t * 1.6);
    const pose = { ...BASE_POSE };
    pose.waist_yaw_joint = look.yaw;
    outer.rotation.y = -Math.PI / 2 - 0.22 + look.yaw * 0.35;  // slight 3/4 turn toward the text
    pose.waist_pitch_joint = look.pitch + breath * 0.015;
    pose.left_shoulder_pitch_joint += breath * 0.03;
    pose.right_shoulder_pitch_joint += breath * 0.03;
    pose.left_shoulder_roll_joint += look.yaw * 0.15;
    pose.right_shoulder_roll_joint += look.yaw * 0.15;

    if (move) {
      const m = MOVES[move.name];
      if (!debug.has('move')) move.t += dt;
      const env = Math.sin(Math.min(move.t / m.dur, 1) * Math.PI);     // ease in, hold, ease out
      const blend = Math.min(1, env * 1.8);
      for (const [n, a] of Object.entries(m.pose(move.t))) pose[n] = THREE.MathUtils.lerp(pose[n] ?? 0, a, blend);
      if (move.t > m.dur) { move = null; refreshStatus(); }
    }
    if (debug.has('j')) for (const kv of debug.get('j').split(',')) { const [n, a] = kv.split(':'); pose[n] = +a; }

    // ease every joint, so clicking mid-move flows into the next one instead of snapping
    const ease = 1 - Math.exp(-dt * 18);
    for (const n of Object.keys(current)) if (!(n in pose)) pose[n] = 0;
    for (const [n, a] of Object.entries(pose)) {
      current[n] = n in current ? current[n] + (a - current[n]) * ease : a;
      setJoint(n, current[n]);
    }
    if (feet.length) outer.position.y = footRest - lowestFoot();
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(frame);
  mount.classList.add('robot--ready');
  refreshStatus();
}

start().catch((err) => {
  console.error(err);
  mount?.classList.add('robot--fallback');
  setStatus('');
});
