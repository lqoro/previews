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
 *  steps: [[RegExp on mesh name, start, end, dir]] dir +1 drops from above, -1 rises from below; numbered parts (_000) go in order
 *  dusk: [start, end] in b, or null for no dusk; lamps: [[x,y,z], ...] warm point lights that fade in at dusk
 *  focus: [x, y, z] the point the camera orbits and looks at; fitW: metres kept in frame
 *  cam: { a0, a1, heroA, elevHero, elevBuild, elevEnd, fovDesk, fovPhone, shareDesk, sharePhone, offsetPhone }
 *  recolor: [[RegExp on mesh name, [b0, b1], hex]] fades a mesh's colour (material cloned); steps may carry a 5th element: drop distance in metres;
 *  fitWPhone: metres in frame on portrait; domeGain/domeGainPhone: backdrop brightness (evans-horton extensions); lawn.y
 *  cam.modelLeft: true puts the model in the left third on desktop (default right) (j-town extension)
 *  lights: { at: [b0, b1], emit: [[RegExp on mesh name, hex, emissiveIntensity]], lamps: [[x,y,z,intensity,range]] } window glow + warm point lights that come on over b0..b1 without dimming the scene (rh-roofing extension)
 *  cam.deskSpan: desktop virtual-canvas width / W (default 1.5 puts the model centre at W - fullW/2 with modelLeft; 1.34 puts it at 0.33 W) (rh-roofing extension)
 *  hidePhone: [RegExp on mesh name] meshes hidden on phone only (j-town: roof_truss); clear: { at: [b0, b1], sun, env, dome, exposure } storm-to-clear lighting
 *  (starts at these multipliers of the day values and rises to 1 over b0..b1; j-town extension)
 *  flash: [[b, width, strength]] lightning pulses; steps dir 3 = strike (accelerating fall); cam.radHero/radHeroPhone (hero distance multiplier), cam.rad0/rad1 = camera distance multipliers at build start/end (thunderstorm-roofing extensions)
 *  lawn: { key: textureKey, radius, tint } or null; sun: { color, intensity, pos }; exposure, envIntensity
 */
export async function createStage(canvas, cfg, { phone, getState }) {
  const C = { skyMode: 'far', skyBlur: 0.02, skyHeight: 4, skyRadius: 90, skyRot: 0, dusk: null, lamps: [], focus: [0, 1.6, 0], fitW: 10, exposure: 1.45, envIntensity: 1.25, ...cfg };
  const cam0 = { a0: -0.55, a1: 0.6, heroA: 0.25, elevHero: 0.07, elevBuild: 0.24, elevEnd: 0.07, fovDesk: 34, fovPhone: 48, shareDesk: 0.5, sharePhone: 1.25, offsetPhone: 0.24, ...(cfg.cam || {}) };
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = C.exposure;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
  const scene = new THREE.Scene();

  const texKeys = Object.keys(C.textures || {});
  const [skyImg, root, ...texImgs] = await Promise.all([img(C.sky), loadModel(C.model), ...texKeys.map((k) => img(C.textures[k].src))]);
  const M = {}; for (const [i, k] of texKeys.entries()) { M[k] = pbr(texImgs[i], C.textures[k]); await new Promise((next) => setTimeout(next)); } // smooth-1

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
  const plain = new Map();
  scene.add(root);
  const parts = []; const recolors = []; const emits = []; let glowCount = 0;
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true;
    const nm = `${o.name} ${o.material?.name || ''}`.toLowerCase();
    const rule = (C.materials || []).find(([re]) => re.test(nm));
    if (rule && rule[1] === 'hide') { o.visible = false; return; }
    if (phone && (C.hidePhone || []).some((re) => re.test(o.name))) { o.visible = false; return; }
    prepGeometry(o);
    if (rule) {
      const r = rule[1];
      if (r === 'glow') { o.material = glowMat; o.castShadow = false; glowCount++; }
      else if (typeof r === 'string' && M[r]) o.material = (M[r].vertexColors && !o.geometry.attributes.color) ? M[r].clone() : M[r];
      else if (typeof r === 'object') { const key = JSON.stringify(r); if (!plain.has(key)) plain.set(key, new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0, ...r })); o.material = plain.get(key); }
    }
    const step = (C.steps || []).find(([re]) => re.test(o.name));
    if (C.lights) { const em = C.lights.emit.find(([re]) => re.test(o.name)); if (em && o.material) { o.material = o.material.clone(); o.material.emissive = new THREE.Color(em[1]); o.material.emissiveIntensity = 0; emits.push({ m: o.material, k: em[2] }); } }
    const rc = (C.recolor || []).find(([re]) => re.test(o.name));
    if (rc && o.material) { o.material = o.material.clone(); recolors.push({ m: o.material, c0: o.material.color.clone(), c1: new THREE.Color(rc[2]), b0: rc[1][0], b1: rc[1][1] }); }
    if (step) { o.userData.y0 = o.position.y; const idx = /_(\d+)/.exec(o.name); parts.push({ o, s: step[1], e: step[2], dir: step[3], drop: step[4], k: idx ? +idx[1] : 0, group: step[0] }); }
  });
  const byGroup = new Map(); parts.forEach((p) => { if (!byGroup.has(p.group)) byGroup.set(p.group, []); byGroup.get(p.group).push(p); });
  for (const list of byGroup.values()) {
    list.sort((a, b) => a.k - b.k || a.o.name.localeCompare(b.o.name));
    const n = list.length; list.forEach((p, i) => { const span = p.e - p.s; const w = Math.max(span / Math.max(n, 1) * 3, span * 0.25); p.s0 = p.s + (span - w) * (n > 1 ? i / (n - 1) : 0); p.e0 = p.s0 + w; });
  }
  const topY = new THREE.Box3().setFromObject(root).max.y;

  let lawn = null; const lawnTint = new THREE.Color((C.lawn && C.lawn.tint) || 0xffffff);
  if (C.lawn && M[C.lawn.key]) {
    const R = C.lawn.radius || (C.skyMode === 'ground' ? 26 : 70), fade = document.createElement('canvas'); fade.width = fade.height = 256;
    const fx = fade.getContext('2d'), grd = fx.createRadialGradient(128, 128, 0, 128, 128, 128);
    grd.addColorStop(0, '#fff'); grd.addColorStop(0.55, '#fff'); grd.addColorStop(1, '#000'); fx.fillStyle = grd; fx.fillRect(0, 0, 256, 256);
    const base = M[C.lawn.key], lm = base.clone(); lm.alphaMap = new THREE.CanvasTexture(fade); lm.transparent = true; lm.depthWrite = false;
    const tile = 1 / base.map.repeat.x;
    for (const k of ['map', 'normalMap', 'roughnessMap']) { lm[k] = base[k].clone(); lm[k].repeat.setScalar((2 * R) / tile); lm[k].needsUpdate = true; }
    lawn = new THREE.Mesh(new THREE.CircleGeometry(R, 96).rotateX(-Math.PI / 2), lm); lawn.position.set(C.focus[0], C.lawn.y ?? -0.01, C.focus[2]); lawn.receiveShadow = true; lawn.renderOrder = -1; scene.add(lawn);
  }
  const lamps = C.lamps.map(([x, y, z]) => { const l = new THREE.PointLight(0xffb062, 0, 8, 2); l.position.set(x, y, z); scene.add(l); return l; });
  const litLamps = ((C.lights && C.lights.lamps) || []).map(([x, y, z, k, r]) => { const l = new THREE.PointLight(0xffb868, 0, r || 9, 2); l.position.set(x, y, z); scene.add(l); return { l, k }; });

  const cam = new THREE.PerspectiveCamera(36, 1, 0.1, 400);
  const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, cam));
  const still = []; if (!phone) { const ao = new GTAOPass(scene, cam, 2, 2); ao.blendIntensity = 0.85; ao.updateGtaoMaterial({ radius: 0.5, distanceExponent: 1.5, thickness: 1, scale: 1 }); composer.addPass(ao); still.push(ao); }
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(2, 2), 0.5, 0.55, 0.85)); composer.addPass(new OutputPass());

  let W = 0, H = 0, fitD = 14;
  const resize = () => {
    W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return;
    const dpr = Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.75);
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); composer.setPixelRatio(dpr); composer.setSize(W, H);
    const portrait = H > W, fullW = portrait ? W : W * (cam0.deskSpan || 1.5), fullH = portrait ? H * 1.3 : H;
    cam.aspect = fullW / fullH; cam.fov = portrait ? cam0.fovPhone : cam0.fovDesk; cam.setViewOffset(fullW, fullH, !portrait && cam0.modelLeft ? fullW - W : 0, portrait ? cam0.offsetPhone * H : 0, W, H);
    const share = portrait ? cam0.sharePhone : Math.min(cam0.shareDesk, cam0.shareDesk * (W / H) / 1.6);
    fitD = (portrait ? (C.fitWPhone || C.fitW) : C.fitW) / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * (W / fullH) * share);
  };

  const flashLight = new THREE.DirectionalLight(0xd6e4ff, 0); flashLight.position.set(6, 24, 14); scene.add(flashLight);
  const dayC = new THREE.Color(S.color), duskC = new THREE.Color(0xff9a5a);
  const [fx0, fy0, fz0] = C.focus;
  const draw = ({ h, b, px = 0 }) => {
    const lift = clamp01(h);
    for (const p of parts) {
      const t = b > 0 ? clamp01((b - p.s0) / (p.e0 - p.s0)) : 1 - lift;
      const fall = p.dir === 3 ? 1 - t * t : 1 - ease(t); // dir 3 = strike: accelerates like a falling bolt and lands hard (thunderstorm-roofing extension)
      const off = fall * (p.dir > 0 ? (p.drop || Math.max(2.5, topY + 1.5 - p.o.userData.y0)) : -1.4);
      p.o.position.y = p.o.userData.y0 + off; p.o.visible = t > 0.001;
    }
    for (const r of recolors) r.m.color.copy(r.c0).lerp(r.c1, ease(clamp01((b - r.b0) / (r.b1 - r.b0))));
    const cl = C.clear ? ease(clamp01((b - C.clear.at[0]) / (C.clear.at[1] - C.clear.at[0]))) : 1;
    const cs = C.clear ? lerp(C.clear.sun, 1, cl) : 1, ce = C.clear ? lerp(C.clear.env, 1, cl) : 1, cd = C.clear ? lerp(C.clear.dome, 1, cl) : 1, cx = C.clear ? lerp(C.clear.exposure, 1, cl) : 1;
    const d = C.dusk ? ease(clamp01((b - C.dusk[0]) / (C.dusk[1] - C.dusk[0]))) : 0;
    sun.intensity = lerp(S.intensity * cs, 0.25, d); sun.color.copy(dayC).lerp(duskC, d);
    scene.environmentIntensity = lerp(C.envIntensity * ce, 0.2, d); dome.material.color.setScalar(lerp(((phone && C.domeGainPhone) || C.domeGain || 1.35) * cd, 0.3, d));
    if (lawn) lawn.material.color.setScalar(lerp(1, 0.6, d)).multiply(lawnTint);
    glowMat.emissiveIntensity = lerp(0, 4, d); lamps.forEach((l) => { l.intensity = lerp(0, 9, d); });
    renderer.toneMappingExposure = lerp(C.exposure * cx, C.exposure * 0.83, d);
    if (C.lights) { const li = ease(clamp01((b - C.lights.at[0]) / (C.lights.at[1] - C.lights.at[0]))); emits.forEach((e) => { e.m.emissiveIntensity = e.k * li; }); litLamps.forEach((x) => { x.l.intensity = x.k * li; }); }
    // lightning: flash = [[b, width, strength]] short white-blue pulses that lift exposure, sky and a cold key light (thunderstorm-roofing extension)
    let fl = 0; for (const [fb, fw, fk] of (C.flash || [])) { const x = 1 - Math.abs((b - fb) / fw); if (x > 0) fl = Math.max(fl, fk * x * x); }
    flashLight.intensity = fl * 2.6; renderer.toneMappingExposure *= 1 + 0.16 * fl; scene.environmentIntensity += 0.45 * fl; dome.material.color.setScalar(((phone && C.domeGainPhone) || C.domeGain || 1.35) * (1 + 0.4 * fl) * lerp(1, 0.3, d));
    const tb = b > 0 ? b : 0;
    const a = lerp(cam0.a0, cam0.a1, ease(tb)) + px * 0.06 + (b <= 0 ? lift * cam0.heroA : 0);
    const elev = b > 0 ? lerp(cam0.elevBuild, cam0.elevEnd, ease(clamp01((tb - 0.6) / 0.4))) : lerp(cam0.elevHero, cam0.elevBuild, lift);
    const rad = fitD * (b > 0 ? lerp(cam0.rad0 ?? 1.0, cam0.rad1 ?? 0.92, ease(tb)) : lerp(((phone && cam0.radHeroPhone) || cam0.radHero) ?? 0.95, cam0.rad0 ?? 1.0, lift));
    cam.position.set(fx0 + Math.sin(a) * rad * Math.cos(elev), rad * Math.sin(elev) + 1.0, fz0 + Math.cos(a) * rad * Math.cos(elev));
    cam.lookAt(fx0, fy0, fz0);
    clearTimeout(sharpen);
    for (const p of still) p.enabled = false;
    composer.render();
    if (still.length) sharpen = setTimeout(() => { for (const p of still) p.enabled = true; composer.render(); }, 160);
  };

  let last = '';
  let sharpen = 0, onScreen = true;
  new IntersectionObserver((es) => { onScreen = es[es.length - 1].isIntersecting; }, { rootMargin: '25% 0px' }).observe(canvas);
  const tick = () => { if (!onScreen) { requestAnimationFrame(tick); return; } const s = getState(); const key = `${s.h.toFixed(4)}|${s.b.toFixed(4)}|${(s.px || 0).toFixed(3)}|${W}x${H}`; if (key !== last) { last = key; draw(s); } requestAnimationFrame(tick); };
  resize(); addEventListener('resize', () => { resize(); last = ''; });
  renderer.setRenderTarget(composer.readBuffer); const ready = renderer.compileAsync(scene, cam); renderer.setRenderTarget(null); await ready;
  draw(getState());
  if (still.length) { clearTimeout(sharpen); for (const p of still) p.enabled = true; composer.render(); }
  requestAnimationFrame(tick);
  return { draw, parts: parts.length, glow: glowCount, scene };
}
