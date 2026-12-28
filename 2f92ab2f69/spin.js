// The garments in 3D: one drawing engine for all six. Plain WebGL2, no library.
import { GARMENTS } from './garments.js';
const SIZE = .81, HALF = 580, STEP = 28; // how much of its square a garment fills; half of that square, in units of the 1000 x 1250 picture; bytes a point
const VS = `#version 300 es
uniform vec2 turn, lens; uniform vec4 cam; uniform float size; layout(location=0) in vec4 p; layout(location=1) in vec3 n; layout(location=2) in vec2 a; layout(location=3) in vec2 b; layout(location=4) in vec4 c; layout(location=5) in vec4 w;
out vec3 N; out vec2 A, B, R; out vec4 C, W; out vec3 O;
vec3 spin(vec3 v) { v = vec3(turn.x*v.x - turn.y*v.z, v.y, turn.x*v.z + turn.y*v.x); float up = sqrt(1. - lens.y*lens.y); return vec3(v.x, up*v.y - lens.y*v.z, lens.y*v.y + up*v.z); } // turn, then look down on it a little
void main() { vec3 q = spin(p.xyz)*size; N = spin(n); A = a; B = b; C = c; W = w; O = p.xyz; R = vec2((w.z*65280. + w.w*255.)/65535.*3. - 1., p.w*1.5 + .5); float far = lens.x - q.z; gl_Position = vec4(q.xy*${SIZE}*lens.x*cam.xy + cam.zw*far, -q.z*1.5, far); }`; // cam: how large, how far aside
const FS = `#version 300 es
precision highp float; uniform sampler2D front, back, nearFront, nearBack, around; uniform vec2 close, turn; uniform vec4 at[4], on[4], plain; uniform vec3 hue; uniform float rim, wrap; in vec3 N; in vec2 A, B, R; in vec4 C, W; in vec3 O; out vec4 o;
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
// a print once more, several times larger, melted into the cloth picture when the camera is close
vec3 nearer(sampler2D sheet, vec3 c, vec2 uv, vec2 dx, vec2 dy, int from, int to, float much) {
  for (int i = from; i < to; i++) { vec2 size = at[i].zw - at[i].xy, t = (uv - at[i].xy)/size, k = (on[i].zw - on[i].xy)/size; if (all(greaterThan(t, vec2(0.))) && all(lessThan(t, vec2(1.)))) { vec4 s = textureGrad(sheet, on[i].xy + t*(on[i].zw - on[i].xy), dx*k, dy*k); c = mix(c, s.rgb, s.a*much); } }
  return c;
}
void main() {
  bool tee = plain.z > 0., behind = plain.x > 1.; vec2 tile = abs(fract(vec2(O.z + O.x*.5, O.y)*1.6)*2. - 1.), spot = plain.xy - vec2(step(1., plain.x), 0.) + tile*plain.zw; vec3 weave;
  // sides no picture shows: the garment's own bare cloth, small mirrored tiles
  if (tee) weave = clamp(lin(behind ? texture(back, spot).rgb : texture(front, spot).rgb)/lin(behind ? textureLod(back, spot, 3.5).rgb : textureLod(front, spot, 3.5).rgb), .55, 1.7);
  else weave = clamp(lin(texture(back, vec2(.40, .52) + tile*vec2(.2, .16)).rgb)/lin(textureLod(back, vec2(.5, .6), 7.).rgb), .6, 1.4);
  vec2 w = tee ? W.xy*W.xy : W.xy*W.xy*W.xy; float t = w.x + w.y;
  vec3 fa = texture(front, A, -.6).rgb, ba = texture(back, B, -.6).rgb; vec2 ax = dFdx(A), ay = dFdy(A), bx = dFdx(B), by = dFdy(B);
  if (close.x > 0.) fa = nearer(nearFront, fa, A, ax, ay, 0, 3, close.x); if (close.y > 0.) ba = nearer(nearBack, ba, B, bx, by, 3, 4, close.y);
  vec3 photo = (lin(fa)*w.x + lin(ba)*w.y)/max(t, 1e-5), cloth = mix(lin(C.rgb)*weave, photo, tee ? smoothstep(.02, .75, t) : smoothstep(.002, .12, t));
  vec4 ink = texture(around, R); if (O.x > wrap && all(lessThan(abs(R - .5), vec2(.5)))) { // a print that goes around a sleeve, in its own place on the unrolled cloth; the cloth's light and weave come through
    vec3 plainCloth = lin(textureLod(back, vec2(.5, .6), 7.).rgb); float shade = clamp(dot(cloth, vec3(.3333))/dot(plainCloth, vec3(.3333)), .45, 1.35);
    cloth = mix(cloth, lin(ink.rgb)*shade, ink.a*.96);
  }
  vec3 n = normalize(gl_FrontFacing ? N : -N);
  if (tee && (!gl_FrontFacing || W.w > .97)) { // inside: lit cloth, darker further in; through the neck the front picture's own collar
    float aside = smoothstep(.996, .95, turn.x), own = smoothstep(mix(.3, .55, aside), mix(.45, .95, aside), W.z); // the picture's shadow along the collar is only right from the front
    vec3 bare = lin(behind ? textureLod(back, plain.xy - vec2(1., 0.) + plain.zw*.5, 6.).rgb : textureLod(front, plain.xy + plain.zw*.5, 6.).rgb);
    cloth = mix(bare*weave*pow(vec3(mix(.96, .5, W.w)), hue), lin(texture(front, A).rgb), own); n = W.w > .97 ? vec3(0., 0., 1.) : normalize(mix(n, vec3(0., 0., 1.), own));
  }
  float key = max(dot(n, normalize(vec3(-.45, .55, .75))), 0.), soft = .5 + .5*dot(n, normalize(vec3(.5, .2, .8)));
  float light = (.34 + .42*key + .40*soft)*mix(.56, 1.06, smoothstep(.15, .95, C.a));
  light *= 1. - rim*pow(1. - abs(n.z), 2.5); // a white garment on a light page needs an edge
  o = vec4(pow(min(cloth*pow(vec3(light), hue), 1.), vec3(1./2.2)), 1.);
}`;
const nextFrame = () => new Promise((r) => { requestAnimationFrame(() => r()); });
const picture = async (src) => { const i = new Image(); i.src = src; await i.decode(); return createImageBitmap(i, { premultiplyAlpha: 'none' }); };

// The compressed file contains the exact original mesh. Keep the raw file for older browsers and failed downloads.
async function mesh(id) {
  if (typeof DecompressionStream === 'function') {
    try {
      const packed = await fetch(`img/3d/gzip/${id}.bin`);
      if (packed.ok && packed.body) return await new Response(packed.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    } catch { /* the original file is the fallback */ }
  }
  const raw = await fetch(`img/3d/${id}.bin`);
  if (!raw.ok) throw Error(`${id} ${raw.status}`);
  return raw.arrayBuffer();
}

/** Draws any of the garments on its one canvas. Throws when the device has no WebGL2; `onlost` is called if the picture is taken away later. */
export class Spin {
  canvas = Object.assign(document.createElement('canvas'), { ariaHidden: 'true' }); lost = false; #models = {}; #at = {}; #line = Promise.resolve();
  constructor(onlost) {
    const gl = this.gl = this.canvas.getContext('webgl2', { antialias: false }); // edges are smoothed by drawing larger: the built-in way halves the speed with six garments
    if (!gl) throw Error('no WebGL2');
    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); }
    gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog)); gl.useProgram(prog);
    for (const n of ['turn', 'lens', 'cam', 'size', 'close', 'at', 'on', 'plain', 'hue', 'rim', 'wrap']) this.#at[n] = gl.getUniformLocation(prog, n);
    ['front', 'back', 'nearFront', 'nearBack', 'around'].forEach((n, i) => gl.uniform1i(gl.getUniformLocation(prog, n), i < 4 ? i : 5)); gl.enable(gl.DEPTH_TEST); this.fine = gl.getExtension('EXT_texture_filter_anisotropic');
    this.canvas.addEventListener('webglcontextlost', () => { this.lost = true; onlost(); });
  }
  has(id) { return !this.lost && !!this.#models[id]?.ready; }
  /** Fetches a garment once. The pieces go to the graphics chip one after the other, a frame apart, so nothing on the page stutters. */
  load(id) {
    const m = this.#models[id] ??= { ready: false, sheets: {}, come: {}, asked: false };
    m.loading ??= (async () => {
      const parts = Promise.all([mesh(id), picture(`img/3d/${id}-front.webp`), picture(`img/3d/${id}-back.webp`), GARMENTS[id].wrap ? picture(`img/3d/${id}-wrap.webp`) : null]), before = this.#line;
      this.#line = parts.then(async ([bin, front, back, around]) => { await before; await nextFrame(); if (this.lost) throw Error('picture lost'); this.#shape(m, bin); for (const [k, p] of [['front', front], ['back', back], ['around', around]]) if (p) { await nextFrame(); m[k] = this.#texture(p); } m.ready = true; }).catch((e) => { m.failed = e; });
      await this.#line; if (m.failed) { delete this.#models[id]; throw m.failed; }
    })();
    return m.loading;
  }
  #shape(m, bin) {
    const { gl } = this, [points, corners] = new Uint32Array(bin, 0, 2); m.corners = corners; m.vao = gl.createVertexArray(); gl.bindVertexArray(m.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(bin, 8, points * STEP), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(bin, 8 + points * STEP), gl.STATIC_DRAW);
    [[4, gl.SHORT, 0], [3, gl.BYTE, 8], [2, gl.UNSIGNED_SHORT, 12], [2, gl.UNSIGNED_SHORT, 16], [4, gl.UNSIGNED_BYTE, 20], [4, gl.UNSIGNED_BYTE, 24]].forEach(([n, type, at], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, type, true, STEP, at); }); this.last = null; // the next picture picks its own shape again
  }
  #texture(pic) {
    const { gl } = this, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic); gl.generateMipmap(gl.TEXTURE_2D); pic.close();
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    if (this.fine) gl.texParameterf(gl.TEXTURE_2D, this.fine.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t;
  }
  /** Fetches a garment's sharp prints once; `then` is called for each that arrives. Without them the first pictures stay, only softer. */
  near(id, then) {
    const m = this.#models[id]; if (!m?.ready || m.asked) return; m.asked = true;
    for (const [side, { src }] of Object.entries(GARMENTS[id].near)) picture(`img/near/${src}.webp`).then((p) => { m.come[side] = p; then(); }).catch(() => { m.asked = false; });
  }
  /** One picture. wide, high: css pixels; k: dots for each. No cam: the garment fills its square. With one: { x, y, z } is the camera over the 1000 x 1250 picture. False when it cannot draw. */
  draw(id, degrees, { wide, high, k, close = 0, resting = true }, cam = null) {
    const w = Math.round(wide * k), h = Math.round(high * k); if (!this.has(id) || !w || !h) return false;
    this.#clean(w, h); this.gl.viewport(0, 0, w, h); this.#one(id, degrees, { wide, high, close, resting }, cam); return true;
  }
  /** Several whole garments in one go, beside each other in squares of `side` dots: list = [[id, degrees], ...]. Gives back where each one is. One go, because handing a picture to the page is what takes time. */
  sheet(list, side) {
    const { gl } = this, wide = Math.min(3, list.length), high = Math.ceil(list.length / 3); this.#clean(wide * side, high * side);
    return list.map(([id, degrees], i) => { const x = i % 3 * side, y = Math.floor(i / 3) * side; gl.viewport(x, (high * side) - y - side, side, side); this.#one(id, degrees, { wide: side, high: side }, null); return [x, y]; });
  }
  /** The colors' ring: the nearest garment large, the others half that size beside it; the sheet keeps its size for the whole turn. Gives back [x, y, wide, high] of each one. */
  ring(list, side) {
    const { gl } = this, half = Math.floor(side / 2); this.#clean(side * 2, side);
    return list.map(([id, degrees], i) => { const d = i ? half : side, x = i ? side + (i - 1) % 2 * half : 0, y = i > 2 ? half : 0; gl.viewport(x, side - y - d, d, d); this.#one(id, degrees, { wide: d, high: d }, null); return [x, y, d, d]; });
  }
  #clean(w, h) { const { gl, canvas } = this; if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }
  #one(id, degrees, { wide, high, close = 0, resting = true }, cam) {
    const { gl } = this, m = this.#models[id], g = GARMENTS[id], u = this.#at, a = degrees * Math.PI / 180;
    if (cam && resting) for (const s of Object.keys(m.come)) { m.sheets[s] = this.#texture(m.come[s]); delete m.come[s]; } // never in the middle of a swipe
    if (m !== this.last) { // another garment than last time
      const boxes = [...(g.near.front?.boxes ?? []), ...Array(3)].slice(0, 3).concat(g.near.back?.boxes[0]), all = (n) => boxes.flatMap((b) => b?.[n] ?? [2, 2, 3, 3]);
      gl.bindVertexArray(m.vao); gl.uniform2fv(u.lens, g.lens); gl.uniform1f(u.size, g.size); gl.uniform3fv(u.hue, g.hue); gl.uniform1f(u.rim, g.rim ?? 0); gl.uniform1f(u.wrap, g.wrap ?? 9); gl.uniform4fv(u.plain, g.plain ?? [0, 0, 0, 0]); gl.uniform4fv(u.at, all('at')); gl.uniform4fv(u.on, all('on')); this.last = m;
    }
    [m.front, m.back, m.sheets.front ?? m.front, m.sheets.back ?? m.back, m.around ?? m.back].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + (i < 4 ? i : 5)); gl.bindTexture(gl.TEXTURE_2D, t); });
    const much = cam ? Math.min(1, Math.max(0, (close - 1.2) / .5)) : 0; gl.uniform2f(u.close, m.sheets.front ? much : 0, m.sheets.back ? much : 0);
    if (cam) gl.uniform4f(u.cam, 2 * HALF * cam.z / wide, 2 * HALF * cam.z / high, 2 * (500 - cam.x) * cam.z / wide, 2 * (cam.y - 625) * cam.z / high); else gl.uniform4f(u.cam, 1, 1, 0, 0);
    gl.uniform2f(u.turn, Math.cos(a), Math.sin(a)); gl.drawElements(gl.TRIANGLES, m.corners, gl.UNSIGNED_SHORT, 0);
  }
}
