// The crop and the picture have separate transforms so the worker keeps their
// proportions while the wide view narrows to the example's portrait frame.
(() => {
  if (!window.ResizeObserver || !CSS.supports('width', '1cqh')) return;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const phone = matchMedia('(max-width: 679px)');
  const hero = document.querySelector('.hero');
  const backdrop = hero.querySelector('.backdrop');
  const crop = backdrop.querySelector('.crop');
  const scene = crop.querySelector('.scene');
  const ladder = scene.querySelector('.rungs');
  const screen = document.querySelector('.sample-hero');
  const device = document.querySelector('.device');
  const print = document.querySelector('.print');
  const blend = (from, to, p) => from + (to - from) * p;
  const clamp = value => Math.max(0, Math.min(1, value));
  const dockAt = .86;
  let box, frame, last;

  function measure() {
    const start = backdrop.getBoundingClientRect();
    const end = screen.getBoundingClientRect();
    box = {
      w: start.width, h: start.height,
      x: end.left - start.left, y: end.top - start.top,
      width: end.width, height: end.height,
      travel: hero.offsetHeight,
      mobile: phone.matches
    };
    last = undefined;
    requestPaint();
  }

  function framePhoto(p) {
    const {w, h, x, y, width, height, mobile} = box;
    // On narrow screens the copy passes over the picture before the frame closes.
    const close = mobile ? clamp((p - .42) / .58) : 1 - (1 - p) ** 4;
    const left = x * close;
    const top = y * p * blend(mobile ? .53 : .64, 1, p);
    const right = blend(w, x + width, mobile ? close : p);
    const sx = (right - left) / w;
    const sy = blend(h, height, p) / h;
    const full = Math.max(w, 2 * h);
    const scaled = Math.max(w * sx, 2 * h * sy);
    const zoom = scaled / full;
    const offset = (w * sx - scaled) * blend(mobile ? .89 : .63, .82, p);
    crop.style.transform = `translate3d(${left}px,${top}px,0) scale(${sx},${sy})`;
    scene.style.transform = `translate3d(${offset / sx}px,0,0) scale(${zoom / sx},${zoom / sy})`;
  }

  function paint() {
    frame = 0;
    const p = clamp(window.scrollY / box.travel);
    if (last === p) return;
    last = p;
    const travel = clamp(p / dockAt);
    framePhoto(travel);
    ladder.style.transform = `skewX(-17deg) translateY(${-p * 380}px)`;
    ladder.style.opacity = clamp(1 - p * 1.8);
    print.style.transform = `translateY(${(1 - travel) * 20}%)`;
    // Swap both layers together so the ladder never shows through the phone.
    if (box.mobile) {
      const docked = p >= dockAt;
      device.style.opacity = docked ? 1 : 0;
      backdrop.style.opacity = docked ? 0 : 1;
      return;
    }
    device.style.opacity = clamp((travel - .72) / .28);
    backdrop.style.opacity = clamp((1 - p) / (1 - dockAt));
  }

  function requestPaint() {
    if (!frame && motion.matches) frame = requestAnimationFrame(paint);
  }

  const observer = new ResizeObserver(measure);
  function configure() {
    if (motion.matches) {
      measure();
      [hero, screen, document.querySelector('.features')].forEach(el => observer.observe(el));
      window.addEventListener('scroll', requestPaint, {passive: true});
    } else {
      observer.disconnect();
      window.removeEventListener('scroll', requestPaint);
      cancelAnimationFrame(frame);
      frame = 0;
      [crop, scene, ladder, print, device, backdrop]
        .forEach(el => el.removeAttribute('style'));
    }
  }
  motion.addEventListener('change', configure);
  configure();
})();
