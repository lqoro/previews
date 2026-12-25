// The hoodie in 3D: the same shape, cloth and light as the coming soon page. Plain WebGL2, no library.
const SIZE = .81, FAR = 6; // how much of the square the hoodie fills; camera distance in half-widths
const HALF = 580; // half of the hoodie's square, in units of the 1000 x 1250 picture
const PRINTS = { // where each sharp print sits: in the front picture, and on its own sheet
  logo: { at: [0.56169, 0.38429, 0.68276, 0.46902], on: [0.0, 0.0, 0.60059, 0.52539] },
  crescent: { at: [0.7374, 0.50912, 0.88088, 0.6934], on: [0.0, 0.53223, 0.28955, 0.99707] },
  verse: { at: [0.12698, 0.56233, 0.24956, 0.85032], on: [0.61035, 0.0, 0.94971, 0.99658] },
};
const VS = `#version 300 es
uniform vec2 turn; uniform vec4 cam; layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 a; layout(location=3) in vec2 b; layout(location=4) in vec4 c; layout(location=5) in vec4 w;
out vec3 N; out vec2 A, B; out vec4 C; out vec2 W; out vec3 O;
vec3 spin(vec3 v) { v = vec3(turn.x*v.x - turn.y*v.z, v.y, turn.x*v.z + turn.y*v.x); return vec3(v.x, .998*v.y - .06*v.z, .06*v.y + .998*v.z); } // turn, then look down on it a little
void main() { vec3 q = spin(p); N = spin(n); A = a; B = b; C = c; W = w.xy; O = p; float far = ${FAR.toFixed(1)} - q.z; gl_Position = vec4(q.xy*${(SIZE * FAR).toFixed(3)}*cam.xy + cam.zw*far, -q.z*1.5, far); }`; // cam: how large, how far aside
const FS = `#version 300 es
precision highp float; uniform sampler2D front, back, sharp; uniform float close; uniform vec4 at[3], on[3]; in vec3 N; in vec2 A, B; in vec4 C; in vec2 W; in vec3 O; out vec4 o;
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
// the logo, crescent and verse once more, several times larger, melted into the front picture when the camera is close
vec3 nearer(vec3 c, vec2 uv, vec2 dx, vec2 dy) {
  for (int i = 0; i < 3; i++) { vec2 size = at[i].zw - at[i].xy, t = (uv - at[i].xy)/size, k = (on[i].zw - on[i].xy)/size; if (all(greaterThan(t, vec2(0.))) && all(lessThan(t, vec2(1.)))) { vec4 s = textureGrad(sharp, on[i].xy + t*(on[i].zw - on[i].xy), dx*k, dy*k); c = mix(c, s.rgb, s.a*close); } }
  return c;
}
void main() {
  // sides no picture shows: the back picture's own cloth, small mirrored tiles
  vec2 at = abs(fract(vec2(O.z + O.x*.5, O.y)*1.6)*2. - 1.); vec3 patch_ = lin(texture(back, vec2(.40, .52) + at*vec2(.2, .16)).rgb), weave = clamp(patch_/lin(textureLod(back, vec2(.5, .6), 7.).rgb), .6, 1.4);
  vec2 w = W*W*W; float t = w.x + w.y;
  vec3 face = texture(front, A).rgb; vec2 dx = dFdx(A), dy = dFdy(A); if (close > 0.) face = nearer(face, A, dx, dy);
  vec3 photo = (lin(face)*w.x + lin(texture(back, B).rgb)*w.y)/max(t, 1e-5), cloth = mix(lin(C.rgb)*weave, photo, smoothstep(.002, .12, t));
  vec3 n = normalize(gl_FrontFacing ? N : -N);
  float key = max(dot(n, normalize(vec3(-.45, .55, .75))), 0.), soft = .5 + .5*dot(n, normalize(vec3(.5, .2, .8)));
  float light = (.34 + .42*key + .40*soft)*mix(.56, 1.06, smoothstep(.15, .95, C.a));
  o = vec4(pow(min(cloth*pow(vec3(light), vec3(.72, 1.12, 1.02)), 1.), vec3(1./2.2)), 1.); // shade stays pink, not grey
}`;

/** Loads the hoodie into `canvas`. Gives back draw(angle in degrees, view), which returns false once the picture is lost, and near(), which fetches the sharp prints.
 * No view: the hoodie fills its square canvas. With one: { x, y, z } is the camera over the 1000 x 1250 picture. */
export async function hoodie(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: true }); if (!gl) throw Error('no WebGL2');
  const picture = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
  const [bin, front, back] = await Promise.all([fetch('img/hoodie.bin').then((r) => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }), picture('img/hoodie-front.webp'), picture('img/hoodie-back.webp')]);
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); }
  gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog)); gl.useProgram(prog);
  const [points, corners] = new Uint32Array(bin, 0, 2), STEP = 28;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(bin, 8, points * STEP), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(bin, 8 + points * STEP), gl.STATIC_DRAW);
  [[3, gl.SHORT, 0], [3, gl.BYTE, 8], [2, gl.UNSIGNED_SHORT, 12], [2, gl.UNSIGNED_SHORT, 16], [4, gl.UNSIGNED_BYTE, 20], [4, gl.UNSIGNED_BYTE, 24]].forEach(([n, type, at], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, type, true, STEP, at); });
  const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
  [front, back].forEach((img, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8); gl.uniform1i(gl.getUniformLocation(prog, i ? 'back' : 'front'), i); });
  gl.enable(gl.DEPTH_TEST); const at = (name) => gl.getUniformLocation(prog, name), turn = at('turn'), cam = at('cam'), close = at('close'); gl.uniform1i(at('sharp'), 2);
  for (const k of ['at', 'on']) gl.uniform4fv(at(k), Object.values(PRINTS).flatMap((p) => p[k]));
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  let lost = false, sheet = null, sharpIn = false, asked = false; canvas.addEventListener('webglcontextlost', () => { lost = true; });
  const upload = () => { gl.activeTexture(gl.TEXTURE2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8); sheet.close?.(); sheet = null; sharpIn = true; };
  const draw = (degrees, view = null) => {
    if (lost) return false;
    if (sheet && (!view || view.resting)) upload(); // never in the middle of a swipe
    const k = view?.k ?? Math.min(devicePixelRatio, 2), wide = Math.round((view?.wide ?? canvas.clientWidth) * k), high = Math.round((view?.high ?? canvas.clientWidth) * k), a = degrees * Math.PI / 180;
    if (wide && high && (canvas.width !== wide || canvas.height !== high)) { canvas.width = wide; canvas.height = high; gl.viewport(0, 0, wide, high); }
    if (view) gl.uniform4f(cam, 2 * HALF * view.z / view.wide, 2 * HALF * view.z / view.high, 2 * (500 - view.x) * view.z / view.wide, 2 * (view.y - 625) * view.z / view.high); else gl.uniform4f(cam, 1, 1, 0, 0);
    gl.uniform1f(close, sharpIn && view ? Math.min(1, Math.max(0, (view.close - 1.2) / .5)) : 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform2f(turn, Math.cos(a), Math.sin(a)); gl.drawElements(gl.TRIANGLES, corners, gl.UNSIGNED_SHORT, 0); return true;
  };
  const near = async () => { if (asked) return false; asked = true; try { sheet = await createImageBitmap(await picture('img/near/hoodie.webp'), { premultiplyAlpha: 'none' }); return true; } catch { asked = false; return false; } }; // without it the first picture stays, only softer
  return { draw, near };
}
