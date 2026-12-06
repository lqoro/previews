// Alpha One Restoration preview: scroll progress, plates, and the two 3D views of one shared scene.
import { createStage, hasWebGL, THREE } from './stage.js';
import { buildDiorama } from './diorama.js';

const root = document.documentElement;
const $ = (s, r = document) => r.querySelector(s);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const state = { p: 0, px: 0, py: 0 };

// ---- header offsets (the banner may wrap on narrow phones) ----------------------------------------
const banner = $('#banner'), bar = $('.bar');
const measure = () => {
  root.style.setProperty('--banner-h', banner.offsetHeight + 'px');
  root.style.setProperty('--bar-h', bar.offsetHeight + 'px');
};
measure();
addEventListener('resize', measure);
document.fonts?.ready.then(measure);

// ---- the job: progress of the pinned act, and which plate is on -----------------------------------
const job = $('#job');
const plates = [...document.querySelectorAll('.plate')];
const count = $('.jobhead .count');
const STEPS = [0, 0.255, 0.545, 0.665, 0.83];
const sstep = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
let stepNow = -1;
const setStep = (i) => {
  if (i === stepNow) return;
  stepNow = i;
  plates.forEach((el, k) => { el.classList.toggle('on', k === i); });
  if (count) count.textContent = '0' + (i + 1) + ' / 05';
};
// plates fade with scroll, not with time: the same picture at the same scroll position, every time
const fadePlates = (p) => {
  const W = 0.014;
  plates.forEach((el, k) => {
    const a = k === 0 ? -1 : STEPS[k], b = k + 1 < STEPS.length ? STEPS[k + 1] : 9;
    const o = sstep((p - a + W) / (2 * W)) * (1 - sstep((p - b + W) / (2 * W)));
    el.style.opacity = o.toFixed(3);
    el.style.transform = `translateY(${((1 - o) * 14).toFixed(1)}px)`;
  });
};
const progress = () => {
  const r = job.getBoundingClientRect();
  const p = clamp01(-r.top / Math.max(1, r.height - innerHeight));
  state.p = p;
  root.style.setProperty('--p', p.toFixed(4));
  let s = 0;
  STEPS.forEach((t, k) => { if (p >= t) s = k; });
  setStep(s);
  fadePlates(p);
};

const live = !reduced && hasWebGL();
if (!live) {
  // static page: every plate is shown with its still, nothing is pinned
  plates.forEach((el) => el.classList.add('on'));
} else {
  root.classList.add('live');
  addEventListener('scroll', progress, { passive: true });
  addEventListener('resize', progress);
  progress();
  boot().catch((e) => {
    console.error('3D boot failed, showing stills:', e);
    root.classList.remove('live');
    plates.forEach((el) => { el.classList.add('on'); el.style.opacity = ''; el.style.transform = ''; });
  });
}

async function boot() {
  const stage = createStage($('#stage'));
  const d = await buildDiorama(stage);
  const phone = () => innerWidth <= 860;

  const heroCam = new THREE.PerspectiveCamera(30, 1.5, 0.1, 60);
  const jobCam = new THREE.PerspectiveCamera(30, 1.5, 0.1, 60);
  const eye0 = new THREE.Vector3(), tgt0 = new THREE.Vector3();

  addEventListener('pointermove', (e) => {
    state.px = (e.clientX / innerWidth - 0.5) * 2;
    state.py = (e.clientY / innerHeight - 0.5) * 2;
  }, { passive: true });
  let px = 0, py = 0;

  const shift = (cam, r, frac) => {
    // push the scene to the right on desktop so the copy has the left side
    const off = phone() ? 0 : -frac * r.width;
    cam.setViewOffset(r.width, r.height, off, 0, r.width, r.height);
  };

  stage.addView($('[data-view="hero"]'), heroCam, (t, r) => {
    const ph = phone();
    heroCam.fov = ph ? 40 : 29;
    d.setState(0, t);
    d.pose(heroCam, 0, { k: ph ? 0.96 : 1.12 });
    // pointer parallax (hero only, up to ~0.1 rad)
    px += (state.px - px) * 0.05; py += (state.py - py) * 0.05;
    eye0.copy(heroCam.position); tgt0.set(0.1, 1.3, -0.25);
    eye0.sub(tgt0).applyAxisAngle(new THREE.Vector3(0, 1, 0), -px * 0.1).applyAxisAngle(new THREE.Vector3(1, 0, 0), py * 0.04);
    heroCam.position.copy(tgt0).add(eye0);
    heroCam.lookAt(tgt0);
    shift(heroCam, r, 0.17);
  });
  d.scene.updateMatrixWorld(true);

  stage.addView($('[data-view="job"]'), jobCam, (t, r) => {
    jobCam.fov = phone() ? 40 : 29;
    d.setState(state.p, t);
    d.pose(jobCam, state.p, { k: phone() ? (r.width / r.height > 1.2 ? 1.25 : 1.0) : 1.2 });
    shift(jobCam, r, 0.17);
  });

  stage.start(d.scene);
  window.__alpha = { d, stage, state };
}
