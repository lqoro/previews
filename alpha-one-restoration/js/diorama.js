// The one object on this page: a cut-away house corner that is restored in the order the reviews describe.
// p (0..1) is the progress of the pinned act. Windows of p:
//   tear-off 0.10-0.26 | courses 0.28-0.50 | ridge 0.50-0.54 | gutters 0.55-0.64 | siding 0.68-0.80 | paint 0.84-0.95
import { THREE, seat } from './stage.js';

const A = 0.489;            // roof pitch (28 deg)
const W = 3.2;              // roof width (m)
const L = 2.1;              // slope length
const N = 10;               // courses
const H = L / N;
const WALL_W = 3.0, WALL_H = 1.5;
const BOARDS = 8;

export const WIN = {
  tear: [0.10, 0.26], courses: [0.28, 0.50], ridge: [0.50, 0.545], gutter: [0.555, 0.645],
  siding: [0.68, 0.80], paint: [0.84, 0.955],
};

const sstep = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;
const win = (p, a, b) => sstep((p - a) / (b - a));
const outCubic = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const outBack = (x) => { x = Math.min(1, Math.max(0, x)); const c = 1.35; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const rnd = (seed) => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

function hailTexture() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 1024;
  const g = c.getContext('2d');
  const r = rnd(11);
  for (let i = 0; i < 150; i++) {
    const x = r() * 1024, y = r() * 1024, rad = 10 + r() * 20;
    const grad = g.createRadialGradient(x, y, 0, x, y, rad);
    grad.addColorStop(0, 'rgba(18,16,14,0.62)');
    grad.addColorStop(0.55, 'rgba(24,20,18,0.34)');
    grad.addColorStop(1, 'rgba(24,20,18,0)');
    g.fillStyle = grad;
    g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(255,248,235,0.22)';
    g.lineWidth = 2;
    g.beginPath(); g.arc(x - 2, y - 2, rad * 0.7, Math.PI * 0.9, Math.PI * 1.7); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export async function buildDiorama(stage) {
  const { loadModel, loadTexture } = stage;
  const [hammerM, crowbarM, gutterM, newSlate, oldSlate, deckTex] = await Promise.all([
    loadModel(new URL('../models/hammer.glb', import.meta.url).href),
    loadModel(new URL('../models/crowbar.glb', import.meta.url).href),
    loadModel(new URL('../models/gutter.glb', import.meta.url).href),
    loadTexture(new URL('../textures/new-slate.webp', import.meta.url).href),
    loadTexture(new URL('../textures/old-slate.webp', import.meta.url).href),
    loadTexture(new URL('../textures/deck.webp', import.meta.url).href),
  ]);

  const scene = new THREE.Scene();
  scene.environment = stage.env;
  scene.environmentIntensity = 0.5;

  const key = new THREE.DirectionalLight(0xbfcbd8, 2.0);
  key.position.set(-3.5, 6.5, 5.5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 24 });
  key.shadow.radius = 5;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  const rim = new THREE.DirectionalLight(0x9fc2e8, 1.1);
  rim.position.set(5, 3, -5);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.3 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(key, rim, ground);

  const holder = new THREE.Group();
  scene.add(holder);
  const mesh = (geo, mat, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; return m; };
  const texClone = (t, rx, ry, ox, oy, rot = 0) => { const c = t.clone(); c.repeat.set(rx, ry); c.offset.set(ox, oy); c.rotation = rot; c.center.set(0.5, 0.5); c.needsUpdate = true; return c; };

  // --- wall (sheathing) and gable cheeks -----------------------------------------------------------
  const sheath = new THREE.MeshStandardMaterial({ color: 0xd2c6a8, roughness: 0.92 });
  const wall = mesh(new THREE.BoxGeometry(WALL_W, WALL_H, 0.14), sheath);
  wall.position.set(0, WALL_H / 2, -0.07);
  holder.add(wall);


  // a window and a door on the front wall: colour and scale, and a reason for the paint to stop
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.6 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x5f93b8, roughness: 0.12, metalness: 0.4, envMapIntensity: 1.4 });
  const winG = new THREE.Group();
  const winFrame = mesh(new THREE.BoxGeometry(0.62, 0.78, 0.07), frameMat); winG.add(winFrame);
  const winGlass = mesh(new THREE.BoxGeometry(0.5, 0.66, 0.08), glassMat); winGlass.position.z = 0.01; winG.add(winGlass);
  const mull = mesh(new THREE.BoxGeometry(0.03, 0.66, 0.09), frameMat); mull.position.z = 0.012; winG.add(mull);
  const mull2 = mesh(new THREE.BoxGeometry(0.5, 0.03, 0.09), frameMat); mull2.position.z = 0.012; winG.add(mull2);
  winG.position.set(-0.8, 0.82, 0.095);
  holder.add(winG);
  const doorG = new THREE.Group();
  const door = mesh(new THREE.BoxGeometry(0.62, 1.12, 0.06), new THREE.MeshStandardMaterial({ color: 0x0f1729, roughness: 0.45 })); doorG.add(door);
  const knob = mesh(new THREE.SphereGeometry(0.035, 16, 12), new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 0.8, roughness: 0.3 })); knob.position.set(0.2, -0.02, 0.05); doorG.add(knob);
  doorG.position.set(0.85, 0.56, 0.095);
  holder.add(doorG);

  const eaveY = 1.55, eaveZ = 0.3;
  const prof = new THREE.Shape();
  const ridgeSx = -eaveZ + L * Math.cos(A), ridgeSy = eaveY + L * Math.sin(A);
  prof.moveTo(0, 0); prof.lineTo(0, WALL_H); prof.lineTo(-eaveZ, eaveY); prof.lineTo(ridgeSx, ridgeSy); prof.lineTo(ridgeSx, 0); prof.lineTo(0, 0);
  const cheekGeo = new THREE.ExtrudeGeometry(prof, { depth: 0.06, bevelEnabled: false });
  const cheekMat = new THREE.MeshStandardMaterial({ color: 0xcdbf9f, roughness: 0.92 });
  for (const sx of [-1, 1]) {
    const ch = mesh(cheekGeo, cheekMat);
    ch.rotation.y = Math.PI / 2;
    ch.position.set(sx * (WALL_W / 2 + 0.06) - (sx < 0 ? 0.06 : 0) + (sx < 0 ? 0 : 0), 0, 0);
    ch.position.x = sx > 0 ? WALL_W / 2 : -WALL_W / 2 - 0.06;
    holder.add(ch);
  }
  // a plinth the corner stands on
  const plinth = mesh(new THREE.BoxGeometry(WALL_W + 0.3, 0.05, 1.9 + 0.4), new THREE.MeshStandardMaterial({ color: 0xcfcabd, roughness: 0.95 }), false);
  plinth.position.set(0, -0.0, -0.5);
  plinth.scale.y = 0.0001; // shadow catcher only: the diorama sits on the page, not on a base
  // (kept out of the scene on purpose)

  // --- roof frame ------------------------------------------------------------------------------------
  const roof = new THREE.Group();
  roof.position.set(0, eaveY, eaveZ);
  roof.rotation.x = A;
  holder.add(roof);

  const deckMat = new THREE.MeshStandardMaterial({ map: texClone(deckTex, 1.7, 1.0, 0, 0), color: 0xefe3c9, roughness: 0.88 });
  const deck = mesh(new THREE.BoxGeometry(W, 0.05, L), deckMat);
  deck.position.set(0, 0.025, -L / 2);
  roof.add(deck);

  // fascia along the eave
  const fascia = mesh(new THREE.BoxGeometry(W, 0.16, 0.04), new THREE.MeshStandardMaterial({ color: 0xf1eee6, roughness: 0.7 }));
  fascia.position.set(0, eaveY - 0.065, eaveZ + 0.02);
  holder.add(fascia);

  // --- old roof: weathered courses with hail marks, peeling off ----------------------------------
  const hail = hailTexture();
  const oldMat = new THREE.MeshStandardMaterial({ map: texClone(oldSlate, 1.2, 0.13, 0, 0.1), color: 0xb9ada0, roughness: 0.95 });
  const olds = [];
  for (let i = 0; i < N; i++) {
    const hinge = new THREE.Group();
    hinge.position.set(0, 0.052 + i * 0.002, -(i + 1) * H);
    const m = oldMat.clone();
    m.map = texClone(oldSlate, 1.2, 0.13, 0.2 * (i % 3), 0.06 * i);
    const slab = mesh(new THREE.BoxGeometry(W, 0.03, H * 1.12), m);
    slab.position.set(0, 0.015, (H * 1.12) / 2 - 0.01);
    hinge.add(slab);
    const ht = hail.clone(); ht.repeat.set(1, 1 / N); ht.offset.set(0, i / N); ht.needsUpdate = true;
    const dents = new THREE.Mesh(new THREE.PlaneGeometry(W, H * 1.12), new THREE.MeshBasicMaterial({ map: ht, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, toneMapped: true }));
    dents.rotation.x = -Math.PI / 2;
    dents.position.set(0, 0.032, (H * 1.12) / 2 - 0.01);
    hinge.add(dents);
    roof.add(hinge);
    olds.push(hinge);
  }

  // --- new courses -----------------------------------------------------------------------------------
  const news = [];
  const rr = rnd(5);
  const newMat = (i) => new THREE.MeshStandardMaterial({
    map: texClone(newSlate, 1.4, 0.12, 0, 0.07 * i + rr() * 0.4), color: 0x69717b, roughness: 0.82, metalness: 0.0,
  });
  for (let i = 0; i < N; i++) {
    const g = new THREE.Group();
    g.position.set(0, 0.066 + i * 0.011, -(i + 0.5) * H);
    const slab = mesh(new THREE.BoxGeometry(W, 0.034, H * 1.24), newMat(i));
    slab.position.set(0, 0, 0);
    g.add(slab);
    roof.add(g);
    g.visible = false;
    news.push(g);
  }
  // ridge cap
  const ridge = new THREE.Group();
  ridge.position.set(0, 0.066 + N * 0.011 + 0.01, -L + 0.02);
  const ridgeSlab = mesh(new THREE.BoxGeometry(W + 0.04, 0.05, 0.2), new THREE.MeshStandardMaterial({ color: 0x3a4047, roughness: 0.8 }));
  ridge.add(ridgeSlab); roof.add(ridge); ridge.visible = false;

  // --- gutters -----------------------------------------------------------------------------------------
  const gutters = [];
  for (const sx of [-1, 1]) {
    const g = gutterM.clone(true);
    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    const wrap = new THREE.Group();
    wrap.add(g);
    const size = seat(g);
    const sc = (W / 2 + 0.03) / size.x;
    g.scale.setScalar(sc);
    seat(g);
    wrap.userData.sx = sx;
    wrap.userData.size = size.clone().multiplyScalar(sc);
    holder.add(wrap);
    gutters.push(wrap);
  }

  // --- siding boards + paint -------------------------------------------------------------------------
  const woodMat = new THREE.MeshStandardMaterial({ map: texClone(deckTex, 1.6, 0.18, 0, 0, Math.PI / 2), color: 0xd9d2c3, roughness: 0.85 });
  const paintCol = new THREE.Color(0x2889c2);  // Alpha One truck-wrap blue
  const paintMat = new THREE.MeshStandardMaterial({ color: paintCol, roughness: 0.5, metalness: 0.0, bumpMap: texClone(deckTex, 1.6, 0.18, 0, 0, Math.PI / 2), bumpScale: 1.4 });
  const boards = [];
  const bh = WALL_H / BOARDS;
  for (let i = 0; i < BOARDS; i++) {
    const grp = new THREE.Group();
    grp.position.set(0, bh * (i + 0.5) + 0.0, 0.03 + i * 0.0006);
    grp.rotation.x = -0.075;
    const b = mesh(new THREE.BoxGeometry(WALL_W - 0.02, bh + 0.022, 0.05), woodMat);
    grp.add(b);
    const pg = new THREE.BoxGeometry(WALL_W - 0.02, bh + 0.026, 0.058);
    pg.translate((WALL_W - 0.02) / 2, 0, 0);
    const paint = mesh(pg, paintMat);
    paint.position.x = -(WALL_W - 0.02) / 2;
    paint.scale.x = 0.0001;
    grp.add(paint);
    holder.add(grp);
    grp.visible = false;
    boards.push({ grp, paint });
  }

  // --- tools --------------------------------------------------------------------------------------------
  const HS = 3.4;                         // hammer scale (the diorama is a model: tools are drawn larger)
  const hammerGroup = new THREE.Group();
  holder.add(hammerGroup);
  const hammer = hammerM;
  const hs = seat(hammer);                // handle end on y=0, head at y = hs.y
  hammer.scale.setScalar(HS);
  const hammerBox = new THREE.Box3().setFromObject(hammer);
  const hammerLen = hammerBox.max.y - hammerBox.min.y;
  const hammerWrap = new THREE.Group();   // origin at the head centre
  hammerWrap.add(hammer);
  hammer.position.y -= hammerLen * 0.93;
  hammerGroup.add(hammerWrap);

  const crowGroup = new THREE.Group();
  const crow = crowbarM; seat(crow);
  crow.scale.setScalar(2.0);
  crow.traverse((o) => { if (o.isMesh && o.material) { o.material = o.material.clone(); o.material.metalness = Math.min(o.material.metalness, 0.35); o.material.roughness = Math.max(o.material.roughness, 0.6); } });
  crowGroup.add(crow);
  holder.add(crowGroup);

  // world helpers
  roof.updateMatrix();
  const roofPoint = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(roof.matrix);
  const hammerQ = new THREE.Quaternion();

  // lying pose: handle along +x, thin side down, head at the group origin
  const lyingQ = (yaw) => new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0, 'XYZ'))
    .multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0, 'XYZ')))
    .multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2, 'XYZ')));
  const poses = {
    restA: { pos: new THREE.Vector3(-1.25, 0.05, 1.3), quat: lyingQ(0.28) },
    restB: { pos: new THREE.Vector3(-1.3, 0.05, 1.5), quat: lyingQ(-0.12) },
  };

  const keys = [
    // p, eye, target
    [0.00, [3.4, 3.5, 6.3], [0.10, 1.35, -0.25]],
    [0.20, [2.9, 3.3, 6.0], [0.05, 1.7, -0.40]],
    [0.56, [1.9, 2.4, 6.4], [0.0, 1.45, 0.30]],
    [0.74, [-1.0, 1.7, 6.3], [0.0, 1.05, 0.10]],
    [0.90, [2.9, 1.8, 6.4], [0.1, 1.0, 0.0]],
    [1.00, [4.4, 2.9, 9.0], [0.05, 1.4, -0.35]],
  ];
  const camEye = new THREE.Vector3(), camTgt = new THREE.Vector3();
  const rideT = new THREE.Vector3(), rideE = new THREE.Vector3();
  const kpose = (p) => {
    let i = 0;
    while (i < keys.length - 2 && p > keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1];
    const t = sstep((p - a[0]) / (b[0] - a[0]));
    camEye.set(lerp(a[1][0], b[1][0], t), lerp(a[1][1], b[1][1], t), lerp(a[1][2], b[1][2], t));
    camTgt.set(lerp(a[2][0], b[2][0], t), lerp(a[2][1], b[2][1], t), lerp(a[2][2], b[2][2], t));
  };

  const lightCool = new THREE.Color(0xbcc9d8), lightWarm = new THREE.Color(0xffd3a3);
  const lc = new THREE.Color();

  const state = { p: 0, lead: 0 };

  function setState(p, t) {
    state.p = p;
    // light: overcast slate -> warm afternoon
    const lw = win(p, 0.05, 0.92);
    lc.copy(lightCool).lerp(lightWarm, lw);
    key.color.copy(lc);
    key.intensity = lerp(2.0, 3.1, lw);
    scene.environmentIntensity = lerp(0.46, 0.62, lw);
    rim.intensity = lerp(1.2, 0.9, lw);

    // tear-off: hinge strips peel from the ridge down, then slide away
    for (let i = 0; i < N; i++) {
      const j = N - 1 - i; // ridge strip first
      const a = WIN.tear[0] + j * 0.009, b = a + 0.07;
      const e = Math.min(1, Math.max(0, (p - a) / (b - a)));
      const h = olds[i];
      if (e <= 0) { h.visible = true; h.rotation.set(0, 0, 0); h.position.x = 0; continue; }
      if (e >= 1) { h.visible = false; continue; }
      h.visible = true;
      const up = sstep(e / 0.6);
      h.rotation.x = -up * 1.25;
      const sl = sstep((e - 0.45) / 0.55);
      h.position.x = sl * 5.5;
      h.rotation.z = -sl * 0.5;
    }

    // courses
    let lead = 0;
    for (let i = 0; i < N; i++) {
      const a = WIN.courses[0] + i * 0.0185, b = a + 0.05;
      const e = (p - a) / (b - a);
      const g = news[i];
      if (e <= 0) { g.visible = false; continue; }
      g.visible = true;
      const k = Math.min(1, e);
      const land = outCubic(k);
      g.position.y = 0.066 + i * 0.011 + (1 - land) * 0.7;
      g.position.z = -(i + 0.5) * H + (1 - land) * 0.25;
      g.rotation.x = (1 - land) * 0.5;
      lead = Math.max(lead, i + k);
    }
    state.lead = lead;
    const re = win(p, WIN.ridge[0], WIN.ridge[1]);
    ridge.visible = re > 0.001;
    ridge.position.y = 0.066 + N * 0.011 + 0.01 + (1 - outCubic(re)) * 0.5;

    // gutters slide in along the eave from both sides
    gutters.forEach((w, gi) => {
      const e = outBack((p - (WIN.gutter[0] + gi * 0.02)) / (WIN.gutter[1] - WIN.gutter[0] - 0.02));
      const vis = p > WIN.gutter[0] + gi * 0.02;
      w.visible = vis;
      const sx = w.userData.sx;
      const sz = w.userData.size;
      // the run sits in front of the fascia, open side up; its inner edge meets x=0
      w.position.set(sx * (sz.x / 2) + sx * (1 - e) * 4.2, eaveY - 0.19, eaveZ + 0.2);
    });

    // siding boards, bottom first, sliding in from the right
    boards.forEach((b, i) => {
      const a = WIN.siding[0] + i * 0.011, c = a + 0.05;
      const e = (p - a) / (c - a);
      b.grp.visible = e > 0;
      b.grp.position.x = (1 - outCubic(e)) * 3.6;
      const pe = (p - (WIN.paint[0] + i * 0.0105)) / 0.055;
      b.paint.scale.x = Math.max(0.0001, outCubic(pe));
      b.paint.visible = pe > 0;
    });

    // hammer: rests on the ground, picks up for the courses, then lies on the ridge
    const w1 = win(p, 0.20, 0.285), w2 = win(p, 0.545, 0.62);
    const lead01 = Math.min(N, Math.max(0, lead));
    const worldHead = roofPoint(Math.sin(lead01 * 2.6) * 1.0, 0.13, -(lead01 + 0.3) * H);
    const tap = Math.abs(Math.sin(lead01 * 3 * Math.PI));
    // working pose: head down on the course, handle up and leaning up-slope
    const workQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI + A - 0.55, 0, 0.3, 'XYZ'));
    const workPos = worldHead.clone().add(new THREE.Vector3(0, tap * 0.16 + 0.04, 0));
    const restBQ = poses.restB.quat, restBPos = poses.restB.pos;
    hammerGroup.position.copy(poses.restA.pos).lerp(workPos, w1).lerp(restBPos, w2);
    hammerGroup.position.y += Math.sin(w1 * Math.PI) * 0.5 * (1 - w2) + Math.sin(w2 * Math.PI) * 0.5;
    hammerQ.copy(poses.restA.quat).slerp(workQ, w1).slerp(restBQ, w2);
    hammerGroup.quaternion.copy(hammerQ);

    // crowbar leans on the wall, then is set down
    const cw = win(p, 0.10, 0.26);
    crowGroup.position.set(1.15 + cw * 0.9, 0.0, 0.5 + cw * 0.4);
    crowGroup.rotation.set(-0.42 + cw * 1.1, -0.5, 0.0);
    crowGroup.visible = p < 0.3;
    crowGroup.rotation.y = -0.5 + cw * 0.7;

    // idle life
    holder.rotation.y = Math.sin(t * 0.4) * 0.03;
  }

  /** place the camera for the pinned act (progress p), with a roof-riding blend through the courses */
  function pose(camera, p, { k = 1 } = {}) {
    kpose(p);
    const wr = win(p, 0.24, 0.31) * (1 - win(p, 0.5, 0.57));
    if (wr > 0) {
      const lead = Math.min(N - 0.3, Math.max(0, state.lead));
      rideT.copy(roofPoint(0, 0.1, -(lead + 0.2) * H));
      rideE.copy(rideT).add(new THREE.Vector3(3.6, 3.3, 6.3));
      camEye.lerp(rideE, wr);
      camTgt.lerp(rideT, wr);
    }
    camEye.sub(camTgt).multiplyScalar(k).add(camTgt);
    camera.position.copy(camEye);
    camera.lookAt(camTgt);
  }

  return { scene, holder, setState, pose, state };
}
