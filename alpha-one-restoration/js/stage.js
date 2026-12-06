// One WebGL renderer for the whole page. Each [data-view] element is drawn into its own box with the scissor
// test, so the page holds a single GL context. Views share one scene; each view poses it before it renders.
import * as THREE from '../vendor/three.module.min.js';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';

export { THREE };

export function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.autoClear = false;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const views = [];
  const loader = new GLTFLoader();
  const tex = new THREE.TextureLoader();

  const resize = () => {
    const cap = innerWidth < 760 ? 1.5 : 2;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, cap));
    renderer.setSize(innerWidth, innerHeight, false);
  };

  const loadModel = async (url) => {
    const gltf = await loader.loadAsync(url);
    gltf.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return gltf.scene;
  };
  const loadTexture = async (url, { srgb = true, repeat = true } = {}) => {
    const t = await tex.loadAsync(url);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return t;
  };

  const addView = (el, camera, update) => { const v = { el, camera, update, on: false }; views.push(v); return v; };

  let running = false;
  const frame = (t) => {
    let any = false;
    renderer.setScissorTest(false);
    renderer.clear();
    renderer.setScissorTest(true);
    for (const v of views) {
      const r = v.el.getBoundingClientRect();
      v.on = !(r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth || r.width < 2);
      if (!v.on) continue;
      any = true;
      const y = innerHeight - r.bottom;
      renderer.setViewport(r.left, y, r.width, r.height);
      renderer.setScissor(r.left, y, r.width, r.height);
      v.camera.aspect = r.width / r.height;
      v.update(t / 1000, r);
      v.camera.updateProjectionMatrix();
      renderer.render(v.scene || scene, v.camera);
      if (!v.drawn) { v.drawn = true; v.el.classList.add('ready'); }
    }
  };
  let scene = null;
  const start = (s) => {
    scene = s;
    resize();
    addEventListener('resize', resize);
    const go = () => renderer.setAnimationLoop(document.hidden ? null : frame);
    document.addEventListener('visibilitychange', go);
    go();
  };
  return { renderer, env, addView, start, loadModel, loadTexture, THREE };
}

/** Puts a model's base on y=0, centred on x/z, and returns its size. */
export function seat(obj) {
  const box = new THREE.Box3().setFromObject(obj);
  const c = box.getCenter(new THREE.Vector3());
  obj.position.x -= c.x;
  obj.position.z -= c.z;
  obj.position.y -= box.min.y;
  return box.getSize(new THREE.Vector3());
}
