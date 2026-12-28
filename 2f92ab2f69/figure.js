// Original technical fashion outline. The cut affects the drawing only via the estimated dimensions.
const NS = 'http://www.w3.org/2000/svg';
const put = (tag, attrs) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
};
const groundY = 206, mid = 90, scale = .97;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const ease = t => 1 - (1 - t) ** 3;
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function outline({ cm, chest, waist, hip }) {
  const h = cm * scale, y = f => groundY - h + h * f;
  // For an elliptical cross-section use C ≈ pi * (width + depth)/2.
  // Assume width/(width+depth) = .59 chest, .55 waist, .62 hip.
  // Hence half of the real frontal width = C * share / pi (in cm), at a common scale.
  const C = chest * .59 / Math.PI * scale;
  const W = waist * .55 / Math.PI * scale;
  const H = hip * .62 / Math.PI * scale;
  // The other proportions are deliberately neutral: not additional body estimates.
  const head = h * .048, neck = h * .0275;
  const shoulder = Math.max(C, W * .95, H * .97) + h * .026;
  const arm = h * .027 + (C - h * .106) * .11;
  const elbow = Math.max(shoulder + h * .040, W + arm + h * .022);
  const wrist = Math.max(shoulder + h * .063, H + h * .050, W + h * .062);
  const wristHalf = h * .0118 + arm * .06;
  const handHalf = h * .015;
  const knee = H * .56 + h * .015;
  const calf = H * .57 + h * .023;
  const ankle = H * .52 + h * .013;
  const kneeIn = Math.max(h * .015, knee - h * .055);
  const calfIn = Math.max(h * .017, calf - h * .062);
  const ankleIn = ankle - h * .034;
  const toe = ankle + h * .023;
  const thighIn = Math.max(h * .013, H * .14);
  // Every segment has three cubic controls. Reverse and reflect the same
  // sequence for the other side, giving an uninterrupted, matching path.
  const a = [];
  let from = [0, 0];
  const curve = (x1, y1, x2, y2, x3, y3) => {
    const to = [x3, y3];
    a.push([from, [x1, y1], [x2, y2], to]); from = to;
  };
  // Small oval, narrowing jaw, then a real neck below the chin.
  curve(head * .67, 0, head, .022, head, .052);
  curve(head, .079, head * .76, .108, neck, .124);
  curve(neck * .95, .136, neck * .91, .148, neck * 1.14, .157);
  // Softly sloping shoulder and relaxed arm, with a subtle elbow.
  curve(neck * 1.58, .171, shoulder * .90, .176, shoulder, .201);
  curve(shoulder + arm * .40, .223, elbow + arm * .74, .303, elbow + arm * .68, .350);
  curve(elbow + arm * .91, .384, wrist + wristHalf * 1.18, .427, wrist + wristHalf, .462);
  curve(wrist + handHalf * 1.27, .478, wrist + handHalf * 1.16, .504, wrist + handHalf * .35, .516);
  curve(wrist - handHalf * .50, .521, wrist - handHalf * 1.08, .504, wrist - wristHalf, .467);
  curve(wrist - wristHalf * 1.24, .430, elbow - arm * .78, .388, elbow - arm * .76, .352);
  curve(elbow - arm * .60, .325, C + h * .035, .258, C + h * .016, .261);
  // Round the return below the shoulder; the chest width stays unchanged.
  curve(C + h * .005, .263, C, .292, C, .314);
  // Full chest, waist and hip use the estimated widths uncompressed.
  curve(C, .349, W, .368, W, .403);
  curve(W, .434, H, .458, H, .489);
  // Thigh to knee; calves gently turn in again at the ankle.
  curve(H, .533, H * .80, .612, knee + h * .006, .695);
  curve(knee, .716, knee - h * .001, .733, knee, .749);
  curve(knee + h * .004, .773, calf, .805, calf, .830);
  curve(calf - h * .002, .868, ankle, .910, ankle, .955);
  // Small feet splayed slightly, no clog-like extension.
  curve(ankle, .966, toe, .976, toe, .987);
  curve(toe, 1, ankleIn + h * .018, 1, ankleIn, 1);
  curve(ankleIn - h * .003, .985, ankleIn, .968, ankleIn, .955);
  curve(ankleIn, .910, calfIn, .863, calfIn, .830);
  curve(calfIn, .792, kneeIn, .779, kneeIn, .749);
  curve(kneeIn, .704, thighIn, .649, thighIn, .610);
  curve(thighIn, .576, h * .013, .549, 0, .548);
  // Relative coordinates, fixed command order, no path-string interpolation needed.
  // A very slight shoulder slope/weight shift keeps the stance from feeling mechanical.
  const p = ([x, f], sign) => {
    const center = mid + h * .0045 * Math.sin(Math.PI * f);
    const slope = sign * x * .035 * Math.sin(Math.PI * f) * (1 - f);
    return `${(center + sign * x).toFixed(2)} ${(y(f) + slope).toFixed(2)}`;
  };
  const commands = ['M ' + p(a[0][0], 1)];
  for (const [, u, v, to] of a) commands.push('C ' + [u, v, to].map(q => p(q, 1)).join(' '));
  for (const [from, u, v] of [...a].reverse()) commands.push('C ' + [v, u, from].map(q => p(q, -1)).join(' '));
  commands.push('Z');
  return commands.join(' ');
}

export function figure() {
  const node = put('svg', { viewBox: '0 0 180 218', 'aria-hidden': 'true', focusable: 'false', class: 'finder-figure' });
  const ground = put('path', { d: 'M 21 206 H 159', class: 'figure-ground' });
  const line = put('path', { class: 'figure-outline', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
  node.append(ground, line);
  let current = null, frame = 0, token = 0, everConnected = false;
  const cancel = () => {
    ++token;
    if (frame && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(frame);
    frame = 0;
  };
  const show = value => { current = value; line.setAttribute('d', outline(value)); };
  function draw(body, me) {
    cancel();
    if (node.isConnected) everConnected = true;
    if (everConnected && !node.isConnected) return; // removed by a step change
    if (!body || !me) { current = null; line.removeAttribute('d'); return; }
    const target = { cm: me.cm, chest: body.chest, waist: body.waist, hip: body.hip };
    if (!Object.values(target).every(v => Number.isFinite(v) && v > 0)) return;
    if (!current || !node.isConnected || reduced() || typeof requestAnimationFrame !== 'function') {
      show(target); return;
    }
    if (Object.keys(target).every(k => current[k] === target[k])) return;
    const start = { ...current }, keys = Object.keys(target), ticket = token;
    let began = null;
    function tick(now) {
      frame = 0;
      if (ticket !== token || !node.isConnected) return;
      if (began === null) began = now;
      const t = reduced() ? 1 : clamp((now - began) / 180, 0, 1);
      const k = ease(t);
      const value = {};
      for (const key of keys) value[key] = start[key] + (target[key] - start[key]) * k;
      show(t === 1 ? target : value);
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  return { node, draw };
}
