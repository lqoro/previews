/* Ladder Leads v7.
   The page works fully without this file. With it, and with motion allowed, one pinned stage plays:
   drone flight (canvas, v4) -> the crew narrows into the phone's photo slot (v5) -> the homepage assembles.
   Native scroll only; one rAF per scroll; transforms and opacity only. */
(function () {
  'use strict';

  var doc = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (x, a, b) { return x < a ? a : x > b ? b : x; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var ramp = function (x, a, b) { return clamp((x - a) / (b - a), 0, 1); };
  var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };
  var easeInOut = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var easeBack = function (t) { var c = 1.5; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

  var nav = $('.nav');
  var dock = $('.dock');
  var story = $('#story');
  var stage = $('.stage');
  var hero = $('.hero');
  var heroCopy = $('.hero__copy');
  var heroActions = $('.hero__actions');
  var still = $('.scene__still');
  var canvas = $('.scene__canvas');
  var shade = $('.scene__shade');
  var aiTag = $('.ai-tag');
  var beat1 = $('.beat--1');
  var beat2 = $('.beat--2');
  var build = $('.build');
  var copy = $('.build__copy');
  var bars = $$('.bars i');
  var items = $$('.pieces li');
  var tryBox = $('.try');
  var phone = $('.phone');
  var screen = $('.phone__screen');
  var slot = $('.m-photo');
  var pieces = $$('.mock [data-piece]');
  var ghosts = $$('.mock [data-ghost]');
  var ctx = canvas.getContext('2d');

  /* ---------------- Name field, trade status, Text links ---------------- */
  var SMS = 'sms:+16826838963?&body=';
  var ASK = "Hi Lenny, I'd like a free preview. My business name is: ";
  var field = $('#bizname');
  var status = $('#trade-status');
  function setName() {
    var name = (field.value || '').replace(/\s+/g, ' ').trim();
    $$('[data-bizname]').forEach(function (el) { el.textContent = name || 'Your Business'; });
    $$('[data-initial]').forEach(function (el) { el.textContent = (name.charAt(0) || 'Y').toUpperCase(); });
    $$('[data-sms]').forEach(function (a) { a.href = SMS + encodeURIComponent(ASK + name); });
  }
  if (field) field.addEventListener('input', setName);
  $$('.seg input').forEach(function (r) {
    r.addEventListener('change', function () {
      if (r.checked) status.textContent = 'Showing an example ' + (r.value === 'HVAC' ? 'HVAC' : r.value.toLowerCase()) + ' homepage.';
    });
  });

  /* Mock photos for the other trades load on first contact with the picker. */
  var build = $('.build'), seg = $('.seg');
  if (build && seg) ['pointerdown', 'focusin', 'change', 'mouseover'].forEach(function (ev) {
    seg.addEventListener(ev, function () { build.classList.add('is-picked'); }, { once: true, passive: true });
  });

  /* Typing: get the dock out of the keyboard's way. */
  document.addEventListener('focusin', function (e) {
    if (e.target.matches && e.target.matches('input[type="text"], textarea')) dock.classList.add('is-away');
  });
  document.addEventListener('focusout', function (e) {
    if (e.target.matches && e.target.matches('input[type="text"], textarea')) dock.classList.remove('is-away');
  });

  /* ---------------- Story state ---------------- */
  var motionQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var wideQ = window.matchMedia('(min-width: 900px)');
  var on = false;
  var T = {};                 // timeline, in screens of scroll
  var U = 1, W = 1, H = 1, dpr = 1;
  var slotRect = null;        // photo slot, in stage coordinates
  var ticking = false;
  var lastDone = null, lastActive = -2, lastTone = '', lastDock = null;

  function timeline() {
    var wide = wideQ.matches;
    var F = wide ? 2.0 : 1.5;     // flight
    var N = wide ? 0.65 : 0.5;     // narrowing
    var S = wide ? 0.38 : 0.3;   // one piece
    var D = wide ? 0.22 : 0.2;                 // piece entrance
    var hold = wide ? 0.4 : 0.32;
    var r0 = F + N;
    T = { F: F, N: N, S: S, D: D, r0: r0, done: r0 + 4 * S + 0.06, P: r0 + 4 * S + hold };
  }

  function measure() {
    timeline();
    doc.style.setProperty('--pin', T.P.toFixed(3));
    U = stage.offsetHeight || window.innerHeight;
    W = stage.clientWidth; H = U;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    pickSet();
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    var k = screen.clientWidth / 300;
    phone.style.setProperty('--k', k.toFixed(4));
    var s = stage.getBoundingClientRect();
    var r = slot.getBoundingClientRect();
    slotRect = { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height };
    lastActive = -2; lastDone = null; lastTone = ''; lastDock = null;
    // Phones in the story hide the label to save room, so the placeholder carries it.
    if (field) field.placeholder = wideQ.matches ? 'e.g. Cowtown Roofing…' : 'Try your business name…';
  }

  /* ---------------- Drone frames (Real-ESRGAN x4 masters) ---------------- */
  /* Two sets of the same 36 frames (every other frame + the last):
     fly/   1920x1080, full frame, for desktop and landscape screens;
     fly-m/ 1080x1080 square crop centred at x 0.6 of the frame, for portrait screens. It covers the
            whole 0.5 -> 0.7 focal drift on screens up to 0.64 wide-to-tall, at <= 1.6x upscale on DPR 2.
     The last frame always comes from fly/ (full frame), because the narrowing ends on the whole picture.
     Pass 1 (every 16th: 5 frames) loads when the page is idle; pass 2 brings the full-frame last frame,
     then every 8th, 4th, 2nd, on the first scroll or after 4 s idle. Save-Data and 2g get pass 1 only;
     their narrowing uses the mock's own roofing photo (the same picture) instead. */
  var COUNT = 72;
  var frames = new Array(COUNT);
  var set = '', gen = 0;
  function framePath(i) {
    return 'assets/' + (i === COUNT - 1 ? 'fly' : set) + '/f' + ('00' + i).slice(-3) + '.webp';
  }
  function pickSet() {
    var next = !wideQ.matches && W / H <= 0.64 ? 'fly-m' : 'fly';
    if (next === set) return;
    var had = !!set;
    set = next;
    if (!had) return;
    var last = frames[COUNT - 1];             // full frame either way, keep it
    frames = new Array(COUNT); frames[COUNT - 1] = last;
    gen++; queue = []; running = 0;
    var p1 = passDone[1], p2 = passDone[2];
    passDone = { 1: false, 2: false };
    if (p1) loadPass(1);
    if (p2) loadPass(2);
  }
  var conn = navigator.connection || {};
  var slow = !!conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '');
  var LAST = COUNT - 1;
  function passList(pass) {
    var list = [];
    if (pass === 1) { for (var i = 0; i < LAST; i += 16) list.push(i); }
    else { list.push(LAST); [8, 4, 2].forEach(function (st) { for (var i = 0; i < LAST - 1; i += st) if (i % 16) list.push(i); }); }
    return list.filter(function (i, n, arr) { return arr.indexOf(i) === n; });
  }
  var queue = [], running = 0, passDone = { 1: false, 2: false };
  function pump() {
    while (running < 4 && queue.length) {
      (function (i) {
        if (frames[i]) return;
        running++;
        var g = gen;
        var img = new Image();
        img.decoding = 'async';
        img.onload = function () {
          var ok = function () {
            if (g !== gen) return;               // the set changed (rotation); drop it
            frames[i] = img; running--; pump(); if (on) request();
          };
          if (img.decode) img.decode().then(ok, ok); else ok();
        };
        img.onerror = function () { if (g === gen) { running--; pump(); } };
        img.src = framePath(i);
      })(queue.shift());
    }
  }
  function loadPass(pass) {
    if (!on || passDone[pass] || (pass === 2 && slow)) return;
    passDone[pass] = true;
    if (pass === 2 && !passDone[1]) loadPass(1);
    queue = queue.concat(passList(pass));
    pump();
  }
  function loaded(i, dir) {   // nearest loaded frame index at or beyond i in direction dir
    for (var j = i; j >= 0 && j < COUNT; j += dir) if (frames[j]) return j;
    return -1;
  }
  function nearest(i) {
    if (frames[i]) return frames[i];
    for (var d = 1; d < COUNT; d++) {
      if (i - d >= 0 && frames[i - d]) return frames[i - d];
      if (i + d < COUNT && frames[i + d]) return frames[i + d];
    }
    return null;
  }
  function endFrame() {
    if (frames[COUNT - 1]) return frames[COUNT - 1];
    var roof = $('.tr--roofing', slot);           // same picture, smaller, already on the page
    return roof && roof.complete && roof.naturalWidth ? roof : nearest(COUNT - 1);
  }

  /* Cover-crop source rect for an image drawn into a w x h box, keeping focal point fx/fy.
     fx/fy are in full-frame (16:9) terms. A narrower image is a crop of that frame centred at CX
     (the fly-m frames and the portrait still), so the maths runs on the virtual full frame and
     shifts back into the crop. */
  var CX = 0.6;
  function cover(img, w, h, fx, fy) {
    var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    var vw = ih * 16 / 9, ox = 0;
    if (iw < vw * 0.98) ox = CX * vw - iw / 2; else vw = iw;
    var s = Math.max(w / vw, h / ih);
    var sw = w / s, sh = h / s;
    if (sw > iw) { s = Math.max(w / iw, h / ih); sw = w / s; sh = h / s; vw = iw; ox = 0; }
    var x = clamp(clamp(vw * fx - sw / 2, 0, vw - sw) - ox, 0, iw - sw);
    return { x: x, y: clamp(ih * fy - sh / 2, 0, ih - sh), w: sw, h: sh, iw: iw, ih: ih };
  }
  function draw(img, src, dx, dy, dw, dh, alpha) {
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, src.x, src.y, src.w, src.h, dx * dpr, dy * dpr, dw * dpr, dh * dpr);
  }
  var FX0 = 0.5, FX1 = 0.7;   // drift the crop toward the crew as the drone comes down
  function drawFlight(t) {
    var f = t * LAST;
    var fx = lerp(FX0, FX1, easeInOut(t));
    var lo = loaded(Math.floor(f), -1), hi = loaded(Math.ceil(f), 1);
    // One closest loaded frame at full opacity: any blend of two sharp frames reads as a ghost.
    var k = lo >= 0 ? lo : hi;   // never show a frame ahead of the scroll, so loading more frames can't jump backward
    var A = k >= 0 ? frames[k] : (still.complete ? still : null);
    if (!A) return false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    draw(A, cover(A, W, H, fx, 0.5), 0, 0, W, H, 1);
    ctx.globalAlpha = 1;
    return true;
  }
  function drawNarrow(g) {
    var img = endFrame();
    if (!img || !slotRect) return false;
    var c = cover(img, W, H, FX1, 0.5);
    var full = cover(img, slotRect.w, slotRect.h, 0.5, 0.5);
    var src = { x: lerp(c.x, full.x, g), y: lerp(c.y, full.y, g), w: lerp(c.w, full.w, g), h: lerp(c.h, full.h, g) };
    var dx = lerp(0, slotRect.x, g), dy = lerp(0, slotRect.y, g);
    var dw = lerp(W, slotRect.w, g), dh = lerp(H, slotRect.h, g);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    var rad = Math.sin(g * Math.PI) * 28 * dpr;   // a soft card corner mid-flight, square when it lands
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(dx * dpr, dy * dpr, dw * dpr, dh * dpr, rad); else ctx.rect(dx * dpr, dy * dpr, dw * dpr, dh * dpr);
    ctx.clip();
    draw(img, src, dx, dy, dw, dh, 1);
    ctx.restore();
    ctx.globalAlpha = 1;
    return true;
  }

  /* ---------------- Per-frame update ---------------- */
  function vis(el, o, y) {
    el.style.opacity = o.toFixed(3);
    el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
    if (y !== undefined) el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)';
  }
  function beat(x, a, b) {   // fade in over the first 0.14, out over the last 0.14
    return Math.min(ramp(x, a, a + 0.14), 1 - ramp(x, b - 0.14, b));
  }

  function update() {
    ticking = false;
    if (!on) return staticUpdate();
    var v = clamp(-story.getBoundingClientRect().top / U, 0, T.P + 0.5);
    var F = T.F, N = T.N;

    // 1. Hero copy leaves as the drone starts to move.
    var h = ramp(v, 0.04, 0.32);
    heroCopy.style.opacity = (1 - h).toFixed(3);   // opacity only: its links stay in the tab order
    heroCopy.style.transform = 'translate3d(0,' + (-h * 60).toFixed(1) + 'px,0)';
    heroCopy.style.pointerEvents = h > 0.5 ? 'none' : '';

    // 2. Two lines ride the flight.
    var b1 = beat(v, 0.36, 0.94), b2 = beat(v, 1.0, F + 0.1);
    vis(beat1, b1, (1 - b1) * 18);
    vis(beat2, b2, (1 - b2) * 18);

    // 3. Flight, then narrowing into the phone.
    var q = (v - F) / N;
    var g = easeInOut(clamp(q / 0.9, 0, 1));
    var drew;
    if (q <= 0) drew = drawFlight(clamp(v / F, 0, 1));
    else drew = drawNarrow(g);
    if (drew) still.classList.add('is-off');
    canvas.style.opacity = (1 - ramp(q, 0.9, 1)).toFixed(3);
    canvas.style.visibility = q >= 1 ? 'hidden' : 'visible';
    shade.style.opacity = (lerp(1, 0.7, ramp(v, 0.2, 0.6)) * (1 - ramp(q, 0, 0.35))).toFixed(3);
    if (aiTag) aiTag.style.opacity = (1 - ramp(q, 0, 0.3)).toFixed(3);
    phone.style.opacity = ramp(q, 0.3, 0.75).toFixed(3);

    // 4. The homepage assembles, one piece per step.
    var r0 = T.r0, S = T.S, D = T.D;
    for (var i = 1; i < pieces.length; i++) {
      var t = ramp(v, r0 + (i - 0.62) * S, r0 + (i - 0.62) * S + D);
      var p = pieces[i], tf;
      if (i === 4) tf = 'translate3d(0,' + ((1 - easeBack(t)) * 70).toFixed(1) + 'px,0)';
      else if (i === 1) tf = 'translate3d(0,' + ((1 - easeOut(t)) * -14).toFixed(1) + 'px,0)';
      else tf = 'translate3d(0,' + ((1 - easeOut(t)) * 26).toFixed(1) + 'px,0) scale(' + lerp(0.96, 1, easeOut(t)).toFixed(4) + ')';
      p.style.opacity = (i === 4 ? clamp(t * 2.5, 0, 1) : easeOut(t)).toFixed(3);
      if (ghosts[i - 1]) ghosts[i - 1].style.opacity = (1 - clamp(t * 1.6, 0, 1)).toFixed(3);
      p.style.transform = tf;
    }
    copy.style.opacity = ramp(q, 0.8, 1.05).toFixed(3);
    copy.style.pointerEvents = q < 0.8 ? 'none' : '';

    var active = q < 0.8 ? -1 : 0;
    for (var j = 1; j < 5; j++) if (v >= r0 + (j - 0.62) * S + D * 0.4) active = j;
    if (active !== lastActive) {
      lastActive = active;
      items.forEach(function (li, n) { li.classList.toggle('is-on', n === active); li.classList.toggle('is-past', n < active); });
      bars.forEach(function (bar, n) { bar.classList.toggle('on', n <= active); });
    }
    var done = v >= T.done;
    if (done !== lastDone) { lastDone = done; build.classList.toggle('is-done', done); }

    // Nav: transparent over the film, solid once the phone takes over.
    setTone(v > F ? 'light' : 'dark');   // solid bar as soon as the picture starts narrowing
    setDock(v > 0.26);
  }

  function staticUpdate() {
    var r = hero.getBoundingClientRect();
    setTone(r.bottom > 56 ? 'dark' : 'light');
    var a = heroActions.getBoundingClientRect();
    setDock(a.bottom < 0 || r.bottom < 0);
  }
  function setTone(t) { if (t !== lastTone) { lastTone = t; nav.setAttribute('data-tone', t); } }
  function setDock(show) { if (show !== lastDock) { lastDock = show; dock.classList.toggle('is-hidden', !show); nav.classList.toggle('has-cta', show); } }
  // The closing section has its own Text and Call buttons: step the dock aside while they are on screen.
  var closeActs = $('.close__actions');
  if (closeActs && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { dock.classList.toggle('is-near', es[0].isIntersecting); }, { rootMargin: '0px 0px 120px 0px' }).observe(closeActs.parentNode);
  }

  function request() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }

  /* ---------------- Turning the story on and off ---------------- */
  function clearInline() {
    [heroCopy, beat1, beat2, canvas, shade, aiTag, phone, copy].concat(pieces, ghosts).filter(Boolean).forEach(function (el) {
      el.style.opacity = ''; el.style.transform = ''; el.style.visibility = ''; el.style.pointerEvents = '';
    });
    items.forEach(function (li) { li.classList.remove('is-on', 'is-past'); });
    bars.forEach(function (b) { b.classList.remove('on'); });
    build.classList.remove('is-done');
    still.classList.remove('is-off');
    phone.style.removeProperty('--k');
    if (field) field.placeholder = 'e.g. Cowtown Roofing…';
  }
  function setMode() {
    var want = !motionQ.matches && !!ctx;
    if (want === on && on) { measure(); request(); return; }
    on = want;
    doc.classList.toggle('story-on', on);
    if (!on) { clearInline(); doc.style.removeProperty('--pin'); lastTone = ''; lastDock = null; request(); return; }
    measure();
    request();
    if (document.readyState === 'complete') loadPass(1);
  }

  function storyY(v) { return story.getBoundingClientRect().top + window.scrollY + v * U; }
  function jump(v) { window.scrollTo({ top: Math.round(storyY(v)), behavior: 'instant' }); }

  // "What you get" lands on the finished phone, not the start of the pin.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#what"]');
    if (!a || !on) return;
    e.preventDefault();
    jump(T.done + 0.12);
    history.replaceState(null, '', '#what');
  });
  // Keyboard: focusing something that is faded out brings its moment back.
  heroCopy.addEventListener('focusin', function () { if (on && -story.getBoundingClientRect().top / U > 0.04) jump(0); });
  tryBox.addEventListener('focusin', function () { if (on && !build.classList.contains('is-done')) jump(T.done + 0.12); });

  window.addEventListener('scroll', request, { passive: true });
  var rt;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (on) measure(); request(); }, 120); });
  var onChange = function () { setMode(); };
  if (motionQ.addEventListener) { motionQ.addEventListener('change', onChange); wideQ.addEventListener('change', onChange); }
  else if (motionQ.addListener) { motionQ.addListener(onChange); wideQ.addListener(onChange); }

  setMode();
  if (on && location.hash === '#what') requestAnimationFrame(function () { jump(T.done + 0.12); });

  // Frames after first paint: a coarse pass when idle, the rest only once the visitor scrolls,
  // touches or presses a key while the flight is on screen (skipped when they jump past it).
  var moreEv = ['scroll', 'touchstart', 'wheel', 'keydown'];
  var more = function () {
    if (!on) return;
    var v = (window.scrollY - storyY(0)) / U;
    if (v > T.F + T.N) return;
    loadPass(2);
    moreEv.forEach(function (e) { window.removeEventListener(e, more); });
  };
  moreEv.forEach(function (e) { window.addEventListener(e, more, { passive: true }); });
  window.addEventListener('load', function () {
    var idle = window.requestIdleCallback || function (fn) { return setTimeout(fn, 300); };
    idle(function () { loadPass(1); }, { timeout: 1500 });
    if (on) { measure(); request(); }
  });
})();
