// Real-kit stage engine (from the R&R "real" build, 2026-12-05).
// One pinned WebGL stage: a ChatGPT-made model in a ChatGPT-made panorama, PBR maps derived from colour textures,
// GTAO (desktop) + bloom + ACES. Scroll drives it: h (0..1) lifts the finished model apart as the hero leaves,
// b (0..1) puts it back together in STEPS order, then an optional dusk with glowing parts.
// Copy this file and ../vendor/ into the site. The page owns layout and copy; this file only draws.
import * as THREE from '../vendor/three.module.min.js';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import { MeshoptDecoder } from '../vendor/jsm/libs/meshopt_decoder.module.js';
import { GroundedSkybox } from '../vendor/jsm/objects/GroundedSkybox.js';
import { EffectComposer } from '../vendor/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from '../vendor/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from '../vendor/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from '../vendor/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '../vendor/jsm/postprocessing/OutputPass.js';

const NORMAL_RES = 512;
const img = (src) => new Promise((ok, fail) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => fail(new Error('image ' + src)); i.src = src; });
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;

function derivedMaps(image, strength, rough, ramp) {
  const w = NORMAL_RES, h = NORMAL_RES, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(image, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data, L = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) L[i] = (d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114) / 255;
  const g = (i, j) => L[((j + h) % h) * w + ((i + w) % w)];
  const nCv = document.createElement('canvas'), rCv = document.createElement('canvas'); nCv.width = rCv.width = w; nCv.height = rCv.height = h;
  const nCtx = nCv.getContext('2d'), rCtx = rCv.getContext('2d'); const n = nCtx.createImageData(w, h), r = rCtx.createImageData(w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const dx = (g(i + 1, j - 1) + 2 * g(i + 1, j) + g(i + 1, j + 1)) - (g(i - 1, j - 1) + 2 * g(i - 1, j) + g(i - 1, j + 1));
    const dy = (g(i - 1, j + 1) + 2 * g(i, j + 1) + g(i + 1, j + 1)) - (g(i - 1, j - 1) + 2 * g(i, j - 1) + g(i + 1, j - 1));
    const nx = -dx * strength, ny = -dy * strength, l = Math.hypot(nx, ny, 1), k = (j * w + i) * 4;
    n.data[k] = (nx / l * 0.5 + 0.5) * 255; n.data[k + 1] = (ny / l * 0.5 + 0.5) * 255; n.data[k + 2] = (1 / l * 0.5 + 0.5) * 255; n.data[k + 3] = 255;
    const v = clamp01(rough + (0.5 - L[j * w + i]) * ramp) * 255; r.data[k] = r.data[k + 1] = r.data[k + 2] = v; r.data[k + 3] = 255;
  }
  nCtx.putImageData(n, 0, 0); rCtx.putImageData(r, 0, 0);
  return [new THREE.CanvasTexture(nCv), new THREE.CanvasTexture(rCv)];
}

function filtered(image, filter) {
  if (!filter) return image;
  const cv = document.createElement('canvas'); cv.width = image.width; cv.height = image.height;
  const x = cv.getContext('2d'); x.filter = filter; x.drawImage(image, 0, 0); return cv;
}

/** Tiling PBR material in world metres. scale = metres per tile; filter = CSS filter baked into the colour map. */
function pbr(image, { scale = 1, nstr = 4, rough = 0.85, ramp = 0.3, color = 0xffffff, nscale = 1, vertexColors = false, filter = '' } = {}) {
  const map = new THREE.Texture(filtered(image, filter)); map.colorSpace = THREE.SRGBColorSpace; map.needsUpdate = true;
  const [normalMap, roughnessMap] = derivedMaps(image, nstr, rough, ramp);
  for (const t of [map, normalMap, roughnessMap]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.repeat.set(1 / scale, 1 / scale); }
  return new THREE.MeshStandardMaterial({ map, normalMap, roughnessMap, roughness: 1, color, vertexColors, normalScale: new THREE.Vector2(nscale, nscale) });
}

function prepGeometry(mesh) {
  let g = mesh.geometry; if (g.index) g = g.toNonIndexed();
  if (!g.attributes.normal) g.computeVertexNormals();
  const p = g.attributes.position, nrm = g.attributes.normal, uv = new Float32Array(p.count * 2);
  mesh.updateWorldMatrix(true, false); const v = new THREE.Vector3(), nn = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).applyMatrix4(mesh.matrixWorld); nn.fromBufferAttribute(nrm, i).transformDirection(mesh.matrixWorld);
    const ax = Math.abs(nn.x), ay = Math.abs(nn.y), az = Math.abs(nn.z);
    let a, b; if (ay >= ax && ay >= az) { a = v.x; b = v.z; } else if (ax >= az) { a = v.z; b = v.y; } else { a = v.x; b = v.y; }
    uv[i * 2] = a; uv[i * 2 + 1] = b;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); mesh.geometry = g;
}

async function loadModel(url) {
  const { default: b64 } = await import(url);
  const bin = atob(b64), bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); await MeshoptDecoder.ready;
  return new Promise((ok, fail) => loader.parse(bytes.buffer, '', (g) => ok(g.scene), fail));
}

/**
 * cfg (all optional except model, sky):
 *  model: absolute URL of a models/<name>.glb.js module (use new URL('../models/x.glb.js', import.meta.url).href)
 *  sky: panorama URL; skyRot (radians); skyMode: 'far' (default: panorama at infinity, right for streets, lots, prairie)
 *    or 'ground' (GroundedSkybox: panorama projected on a nearby dome; only for close enclosed scenes like a fenced
 *    backyard; uses skyHeight m default 4, skyRadius default 90; large street panoramas look giant or smeared in it);
 *    skyBlur (0..0.3, 'far' only, default 0.02)
 *  textures: { key: { src, scale, nstr, rough, ramp, color, filter, nscale, vertexColors } }
 *  materials: [[RegExp on "meshName materialName" lowercased, textureKey | 'hide' | 'glow' | {color, roughness, metalness}]] first match wins
 *  steps: [[RegExp on mesh name, start, end, dir, drop?, out?]] (out = true: the part is there at the start and lifts away between start and end; pulido-ac addition) (drop = metres travelled, default from above the model / 1.4 below) dir +1 drops from above, -1 rises from below; numbered parts (_000) go in order
 *  dusk: [start, end] in b, or null for no dusk; lamps: [[x,y,z], ...] warm point lights that fade in at dusk
 *  focus: [x, y, z] the point the camera orbits and looks at; fitW: metres kept in frame
 *  cam: { a0, a1, heroA, elevHero, elevBuild, elevEnd, fovDesk, fovPhone, shareDesk, sharePhone, offsetPhone }
 *  cam.flip: true puts the model on the LEFT of a wide screen (copy on the right)
 *  cam.center: true centres the model on a wide screen, in the upper part (copy band under it); cam.offsetCenter (y, fraction of H, default .28), cam.shareCenter (width share, default .7) (cowboy-services addition)
 *  glowBase: colour of 'glow' meshes before dusk (they ease to warm white and emit at dusk); default keeps the warm white (cowboy-services addition)
 *  duskK: strength of the dusk at its end, 0..1 (default 1; texla-hvac addition for a gentle golden finish)
 *  focusEnd: [x, y, z] camera focus at b=1 (eased in with b; aire-comfort addition); cam.radEnd: orbit radius factor at b=1 (default 0.92)
 *  camPhone: same keys as cam, merged over it on phones; fitWPhone: metres kept in frame on phones (aire-comfort additions)
 *  domeLevel: brightness multiplier of the panorama backdrop (default 1.35; aire-comfort addition)
 *  coolSun: { color, from, to } sun colour eases to this between b=from and b=to, exposure by coolExp (fast-one-air addition: hot afternoon turns cool at power on)
 *  spin: { name: RegExp on mesh name, from: b where power comes on, rps: turns per second at full speed } (aire-comfort addition:
 *        the matched mesh spins about its own Y axis once b >= from, spinning up over 0.04 of b; the stage keeps drawing while it spins)
 *  Camera-path and power additions (pulido-ac copy): camKeys / camKeysPhone: [{ b, a, e, r, f:[x,y,z] }] camera path (Hermite spline over b); camLift metres.
 *  power: { from }: b where the system powers on (spin.name mesh spins about spin.axis, swing.name mesh swings, 'led' material lights; cfg.ledColor).
 *  lawn: { key: textureKey, radius, tint } or null; sun: { color, intensity, pos }; exposure, envIntensity
 */
export async function createStage(canvas, cfg, { phone, getState }) {
  const C = { skyMode: 'far', skyBlur: 0.02, skyHeight: 4, skyRadius: 90, skyRot: 0, dusk: null, lamps: [], focus: [0, 1.6, 0], fitW: 10, exposure: 1.45, envIntensity: 1.25, ...cfg };
  const cam0 = { a0: -0.55, a1: 0.6, heroA: 0.25, elevHero: 0.07, elevBuild: 0.24, elevEnd: 0.07, fovDesk: 34, fovPhone: 48, shareDesk: 0.5, sharePhone: 1.25, offsetPhone: 0.24, ...(cfg.cam || {}), ...(phone ? cfg.camPhone || {} : {}) };
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = C.exposure;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
  const scene = new THREE.Scene();

  const texKeys = Object.keys(C.textures || {});
  const [skyImg, root, ...texImgs] = await Promise.all([img(C.sky), loadModel(C.model), ...texKeys.map((k) => img(C.textures[k].src))]);
  const M = {}; texKeys.forEach((k, i) => { M[k] = pbr(texImgs[i], C.textures[k]); });

  const sky = new THREE.Texture(skyImg); sky.mapping = THREE.EquirectangularReflectionMapping; sky.colorSpace = THREE.SRGBColorSpace; sky.needsUpdate = true;
  scene.environment = sky; scene.environmentIntensity = C.envIntensity; scene.environmentRotation.y = C.skyRot;
  let dome;
  if (C.skyMode === 'ground') { dome = new GroundedSkybox(sky, C.skyHeight, C.skyRadius); dome.position.y = C.skyHeight - 0.03; dome.rotation.y = -C.skyRot; scene.add(dome); }
  else { scene.background = sky; scene.backgroundRotation.y = C.skyRot; scene.backgroundBlurriness = C.skyBlur;
    // Same API as the dome for the dusk fade below.
    dome = { material: { color: { setScalar: (v) => { scene.backgroundIntensity = v / 1.35; } } } }; }

  const S = { color: 0xffd2a1, intensity: 2.4, pos: [-14, 11, 12], ...(C.sun || {}) };
  const sun = new THREE.DirectionalLight(S.color, S.intensity); sun.position.set(...S.pos); sun.castShadow = true;
  sun.shadow.mapSize.setScalar(phone ? 1024 : 2048); sun.shadow.radius = 5; sun.shadow.blurSamples = 12; sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02;
  const sh = Math.max(9, C.fitW); Object.assign(sun.shadow.camera, { left: -sh, right: sh, top: sh, bottom: -sh, near: 1, far: 80 }); scene.add(sun);

  const glowMat = new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffb45e, emissiveIntensity: 0, roughness: 0.2 });
  const ledMat = new THREE.MeshStandardMaterial({ color: 0x0b2a30, emissive: new THREE.Color(C.ledColor || 0x35e6ff), emissiveIntensity: 0, roughness: 0.3 });
  const plain = new Map();
  scene.add(root);
  const parts = []; let glowCount = 0;
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true;
    const nm = `${o.name} ${o.material?.name || ''}`.toLowerCase();
    const rule = (C.materials || []).find(([re]) => re.test(nm));
    if (rule && rule[1] === 'hide') { o.visible = false; return; }
    prepGeometry(o);
    if (rule) {
      const r = rule[1];
      if (r === 'glow') { o.material = glowMat; o.castShadow = false; glowCount++; }
      else if (r === 'led') { o.material = ledMat; o.castShadow = false; }
      else if (typeof r === 'string' && M[r]) o.material = (M[r].vertexColors && !o.geometry.attributes.color) ? M[r].clone() : M[r];
      else if (typeof r === 'object') { const key = JSON.stringify(r); if (!plain.has(key)) plain.set(key, new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0, ...r })); o.material = plain.get(key); }
    }
    const step = (C.steps || []).find(([re]) => re.test(o.name));
    if (step) { o.userData.y0 = o.position.y; const idx = /_(\d+)/.exec(o.name); parts.push({ o, s: step[1], e: step[2], dir: step[3], drop: step[4], out: !!step[5], k: idx ? +idx[1] : 0, group: step[0] }); }
  });
  const byGroup = new Map(); parts.forEach((p) => { if (!byGroup.has(p.group)) byGroup.set(p.group, []); byGroup.get(p.group).push(p); });
  for (const list of byGroup.values()) {
    list.sort((a, b) => a.k - b.k || a.o.name.localeCompare(b.o.name));
    const n = list.length; list.forEach((p, i) => { const span = p.e - p.s; const w = Math.min(span, Math.max(span / Math.max(n, 1) * 3, span * 0.25)); p.s0 = p.s + (span - w) * (n > 1 ? i / (n - 1) : 0); p.e0 = p.s0 + w; });
  }
  const findAll = (re) => { const l = []; if (re) root.traverse((o) => { if (o.isMesh && re.test(o.name)) l.push(o); }); return l; };
  const spinMesh = findAll(C.spin && C.spin.name), swingMesh = findAll(C.swing && C.swing.name);
  let spinA = 0, spinT = performance.now(), pw = 0;
  const topY = new THREE.Box3().setFromObject(root).max.y;

  let lawn = null; const lawnTint = new THREE.Color((C.lawn && C.lawn.tint) || 0xffffff);
  if (C.lawn && M[C.lawn.key]) {
    const R = C.lawn.radius || (C.skyMode === 'ground' ? 26 : 70), fade = document.createElement('canvas'); fade.width = fade.height = 256;
    const fx = fade.getContext('2d'), grd = fx.createRadialGradient(128, 128, 0, 128, 128, 128);
    grd.addColorStop(0, '#fff'); grd.addColorStop(0.55, '#fff'); grd.addColorStop(1, '#000'); fx.fillStyle = grd; fx.fillRect(0, 0, 256, 256);
    const base = M[C.lawn.key], lm = base.clone(); lm.alphaMap = new THREE.CanvasTexture(fade); lm.transparent = true; lm.depthWrite = false;
    const tile = 1 / base.map.repeat.x;
    for (const k of ['map', 'normalMap', 'roughnessMap']) { lm[k] = base[k].clone(); lm[k].repeat.setScalar((2 * R) / tile); lm[k].needsUpdate = true; }
    lawn = new THREE.Mesh(new THREE.CircleGeometry(R, 96).rotateX(-Math.PI / 2), lm); lawn.position.set(C.focus[0], -0.01, C.focus[2]); lawn.receiveShadow = true; lawn.renderOrder = -1; scene.add(lawn);
  }
  const lamps = C.lamps.map(([x, y, z]) => { const l = new THREE.PointLight(0xffb062, 0, 8, 2); l.position.set(x, y, z); scene.add(l); return l; });

  const cam = new THREE.PerspectiveCamera(36, 1, 0.1, 400);
  const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, cam));
  if (!phone) { const ao = new GTAOPass(scene, cam, 2, 2); ao.blendIntensity = 0.85; ao.updateGtaoMaterial({ radius: 0.5, distanceExponent: 1.5, thickness: 1, scale: 1 }); composer.addPass(ao); }
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(2, 2), 0.5, 0.55, 0.85)); composer.addPass(new OutputPass());

  let W = 0, H = 0, fitD = 14;
  const resize = () => {
    W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return;
    const dpr = Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.75);
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); composer.setPixelRatio(dpr); composer.setSize(W, H);
    const portrait = H > W, tall = portrait || (cam0.center && !phone), fullW = tall ? W : W * 1.5, fullH = tall ? H * 1.3 : H;
    cam.aspect = fullW / fullH; cam.fov = portrait ? cam0.fovPhone : cam0.fovDesk; cam.setViewOffset(fullW, fullH, (!tall && cam0.flip) ? fullW - W : 0, portrait ? cam0.offsetPhone * H : tall ? (cam0.offsetCenter ?? 0.28) * H : 0, W, H);
    const share = portrait ? cam0.sharePhone : tall ? cam0.shareCenter ?? 0.7 : Math.min(cam0.shareDesk, cam0.shareDesk * (W / H) / 1.6);
    fitD = (portrait && C.fitWPhone ? C.fitWPhone : C.fitW) / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * (W / fullH) * share);
  };

  const glowOn = new THREE.Color(0xfff1d6);
  const dayC = new THREE.Color(S.color), duskC = new THREE.Color(0xff9a5a);
  const coolC = new THREE.Color((C.coolSun && C.coolSun.color) || 0xffffff);
  const [fx0, fy0, fz0] = C.focus;
  const draw = ({ h, b, px = 0 }) => {
    const lift = clamp01(h);
    for (const p of parts) {
      const t = p.out ? (b > 0 ? 1 - clamp01((b - p.s0) / (p.e0 - p.s0)) : lift) : b > 0 ? clamp01((b - p.s0) / (p.e0 - p.s0)) : 1 - lift;
      const off = (1 - ease(t)) * (p.drop != null ? p.dir * p.drop : p.dir > 0 ? Math.max(2.5, topY + 1.5 - p.o.userData.y0) : -1.4);
      p.o.position.y = p.o.userData.y0 + off; p.o.visible = t > 0.001;
    }
    const d = (C.dusk ? ease(clamp01((b - C.dusk[0]) / (C.dusk[1] - C.dusk[0]))) : 0) * (C.duskK ?? 1);
    sun.intensity = lerp(S.intensity, 0.25, d); sun.color.copy(dayC).lerp(duskC, d);
    const ck = C.coolSun ? ease(clamp01((b - C.coolSun.from) / (C.coolSun.to - C.coolSun.from))) : 0; if (ck) sun.color.copy(dayC).lerp(coolC, ck);
    scene.environmentIntensity = lerp(C.envIntensity, 0.2, d); dome.material.color.setScalar(lerp(C.domeLevel || 1.35, 0.3, d));
    if (lawn) lawn.material.color.setScalar(lerp(1, 0.6, d)).multiply(lawnTint);
    if (C.glowBase) glowMat.color.set(C.glowBase).lerp(glowOn, d); glowMat.emissiveIntensity = lerp(0, 4, d); lamps.forEach((l) => { l.intensity = lerp(0, 9, d); });
    renderer.toneMappingExposure = lerp(C.exposure, C.exposure * 0.83, d) * (1 - (C.coolExp || 0) * ck);
    const tb = b > 0 ? b : 0, keys = phone && C.camKeysPhone ? C.camKeysPhone : C.camKeys;
    let a, elev, rad, fx = fx0, fy = fy0, fz = fz0;
    if (keys && b > 0) {
      const K = keys, n = K.length; let i = 0; while (i < n - 2 && tb > K[i + 1].b) i++;
      const k0 = K[i], k1 = K[i + 1], dt = k1.b - k0.b, u = clamp01((tb - k0.b) / dt), u2 = u * u, u3 = u2 * u;
      const hs = [2 * u3 - 3 * u2 + 1, u3 - 2 * u2 + u, -2 * u3 + 3 * u2, u3 - u2];
      const val = (get) => { const v0 = get(k0), v1 = get(k1), p = i > 0 ? get(K[i - 1]) : v0, q = i < n - 2 ? get(K[i + 2]) : v1;
        const m0 = i > 0 ? (v1 - p) / (k1.b - K[i - 1].b) : (v1 - v0) / dt, m1 = i < n - 2 ? (q - v0) / (K[i + 2].b - k0.b) : (v1 - v0) / dt;
        return hs[0] * v0 + hs[1] * dt * m0 + hs[2] * v1 + hs[3] * dt * m1; };
      a = val((k) => k.a) + px * 0.05; elev = val((k) => k.e); rad = fitD * val((k) => k.r);
      fx = val((k) => k.f[0]); fy = val((k) => k.f[1]); fz = val((k) => k.f[2]);
    } else {
      a = lerp(cam0.a0, cam0.a1, ease(tb)) + px * 0.06 + (b <= 0 ? lift * cam0.heroA : 0);
      elev = b > 0 ? lerp(cam0.elevBuild, cam0.elevEnd, ease(clamp01((tb - 0.6) / 0.4))) : lerp(cam0.elevHero, cam0.elevBuild, lift);
      rad = fitD * (b > 0 ? lerp(1.0, cam0.radEnd ?? 0.92, ease(tb)) : lerp(0.95, 1.0, lift));
      const fe = C.focusEnd || C.focus, fk = ease(tb); fx = lerp(fx0, fe[0], fk); fy = lerp(fy0, fe[1], fk); fz = lerp(fz0, fe[2], fk);
    }
    cam.position.set(fx + Math.sin(a) * rad * Math.cos(elev), (keys ? fy + (C.camLift ?? 0) : 1.0) + rad * Math.sin(elev), fz + Math.cos(a) * rad * Math.cos(elev));
    cam.lookAt(fx, fy, fz);
    const now = performance.now(), sec = Math.min(0.1, (now - spinT) / 1000); spinT = now;
    pw = C.power ? clamp01((b - C.power.from) / 0.04) : C.spin ? clamp01((b - C.spin.from) / 0.04) : 0;
    if (spinMesh.length) { spinA += sec * (C.spin.rps || 2) * 2 * Math.PI * pw * pw; const ax = C.spin.axis || 'y'; spinMesh.forEach((o) => { o.rotation[ax] = spinA; }); }
    if (swingMesh.length) { const w = C.swing, ph = Math.sin(now / 1000 * (w.hz || 0.25) * 2 * Math.PI) * 0.5 + 0.5, ax = w.axis || 'x'; swingMesh.forEach((o) => { o.rotation[ax] = lerp(w.rest ?? w.min, lerp(w.min, w.max, ph), pw); }); }
    ledMat.emissiveIntensity = pw * 3.2;
    composer.render();
  };

  let last = '';
  const tick = () => { const s = getState(); const key = `${s.h.toFixed(4)}|${s.b.toFixed(4)}|${(s.px || 0).toFixed(3)}|${W}x${H}`; if (key !== last || ((C.power || C.spin) && s.b >= (C.power || C.spin).from && s.live !== false)) { last = key; draw(s); } requestAnimationFrame(tick); };
  resize(); addEventListener('resize', () => { resize(); last = ''; });
  draw(getState()); requestAnimationFrame(tick);
  // Screen-space boxes (px, canvas coordinates) of every visible model mesh at the current state: used by the card-vs-model test.
  const project = () => { cam.updateMatrixWorld(); const out = [], bb = new THREE.Box3(), v = new THREE.Vector3();
    root.traverse((o) => { if (!o.isMesh) return; for (let q = o; q; q = q.parent) if (!q.visible) return; o.updateWorldMatrix(true, false); bb.setFromObject(o); if (bb.isEmpty()) return;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, behind = false;
      for (let i = 0; i < 8; i++) { v.set(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z).project(cam); if (v.z > 1) behind = true; const x = (v.x * 0.5 + 0.5) * W, y = (-v.y * 0.5 + 0.5) * H; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (!behind) out.push({ n: o.name, x0, y0, x1, y1 }); });
    return out; };
  return { draw, project, parts: parts.length, glow: glowCount };
}
