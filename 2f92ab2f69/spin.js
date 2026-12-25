// The hoodie in 3D: the same shape, cloth and light as the coming soon page. Plain WebGL2, no library.
const SIZE = .81, FAR = 6; // how much of the square the hoodie fills; camera distance in half-widths
const VS = `#version 300 es
uniform vec2 turn; layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 a; layout(location=3) in vec2 b; layout(location=4) in vec4 c; layout(location=5) in vec4 w;
out vec3 N; out vec2 A, B; out vec4 C; out vec2 W; out vec3 O;
vec3 spin(vec3 v) { v = vec3(turn.x*v.x - turn.y*v.z, v.y, turn.x*v.z + turn.y*v.x); return vec3(v.x, .998*v.y - .06*v.z, .06*v.y + .998*v.z); } // turn, then look down on it a little
void main() { vec3 q = spin(p); N = spin(n); A = a; B = b; C = c; W = w.xy; O = p; gl_Position = vec4(q.xy*${(SIZE * FAR).toFixed(3)}, -q.z*1.5, ${FAR.toFixed(1)} - q.z); }`;
const FS = `#version 300 es
precision highp float; uniform sampler2D front, back; in vec3 N; in vec2 A, B; in vec4 C; in vec2 W; in vec3 O; out vec4 o;
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
void main() {
  // sides no picture shows: the back picture's own cloth, small mirrored tiles
  vec2 at = abs(fract(vec2(O.z + O.x*.5, O.y)*1.6)*2. - 1.); vec3 patch_ = lin(texture(back, vec2(.40, .52) + at*vec2(.2, .16)).rgb), weave = clamp(patch_/lin(textureLod(back, vec2(.5, .6), 7.).rgb), .6, 1.4);
  vec2 w = W*W*W; float t = w.x + w.y;
  vec3 photo = (lin(texture(front, A).rgb)*w.x + lin(texture(back, B).rgb)*w.y)/max(t, 1e-5), cloth = mix(lin(C.rgb)*weave, photo, smoothstep(.002, .12, t));
  vec3 n = normalize(gl_FrontFacing ? N : -N);
  float key = max(dot(n, normalize(vec3(-.45, .55, .75))), 0.), soft = .5 + .5*dot(n, normalize(vec3(.5, .2, .8)));
  float light = (.34 + .42*key + .40*soft)*mix(.56, 1.06, smoothstep(.15, .95, C.a));
  o = vec4(pow(min(cloth*pow(vec3(light), vec3(.72, 1.12, 1.02)), 1.), vec3(1./2.2)), 1.); // shade stays pink, not grey
}`;

/** Loads the hoodie into `canvas`. Gives back draw(angle in degrees), which returns false once the picture is lost. */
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
  gl.enable(gl.DEPTH_TEST); const turn = gl.getUniformLocation(prog, 'turn');
  let lost = false; canvas.addEventListener('webglcontextlost', () => { lost = true; });
  return (degrees) => {
    if (lost) return false;
    const side = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2)), a = degrees * Math.PI / 180;
    if (side && canvas.width !== side) { canvas.width = canvas.height = side; gl.viewport(0, 0, side, side); }
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform2f(turn, Math.cos(a), Math.sin(a)); gl.drawElements(gl.TRIANGLES, corners, gl.UNSIGNED_SHORT, 0); return true;
  };
}
