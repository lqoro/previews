export const W=900,H=1125,VIEWS=72,COUNT=288;const LAMP=[2.6,2.25,1.84,1.55,1.35,1.19,1.06,.96,.89,.84,.8,.78,.77];const CORNERS=`#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0, 1); }`;const BOND=`#version 300 es
layout(location = 0) in vec3 one; layout(location = 1) in vec3 two; 
uniform vec3 cam; uniform vec2 size, grid; uniform float along;
out vec3 onArt;
void main() {
  vec3 p = mix(one, two, along) / 10.; vec2 at = ((p.xy - cam.xy) * cam.z / size) * 2.;
  onArt = vec3(vec2(gl_VertexID % int(grid.x), gl_VertexID / int(grid.x)) / (grid - 1.), p.z);
  gl_Position = vec4(at.x, -at.y, 0, 1);
}`;const PAINT=bonded2=>`#version 300 es
${bonded2?"#define BONDED":""}
precision highp float; precision highp int;
out vec4 color;
uniform sampler2D near, far, knit, art0, art1, detail;
uniform float between, night, pale, cloth, prints, sharp, edges, most;
uniform vec3 cam; uniform vec2 size, edge; uniform float lamp[13];
uniform vec4 zone; uniform vec3 zoned; 
uniform vec4 place[2], cut[2]; uniform vec2 area[2]; uniform float lean[2]; 
const vec2 FRAME = vec2(${W}., ${H}.);
#ifdef BONDED
in vec3 onArt;
#endif
vec4 smoothly(sampler2D t, vec2 p) { 
  p -= .5; vec2 f = fract(p), i = p - f, g = 1. - f;
  vec2 a = g * g * g / 6., d = f * f * f / 6., b = (4. - 6. * f * f + 3. * f * f * f) / 6., c = 1. - a - b - d;
  vec2 s = a + b, e = c + d, l = (i - .5 + b / s) / FRAME, r = (i + 1.5 + d / e) / FRAME;
  return s.y * (s.x * texture(t, l) + e.x * texture(t, vec2(r.x, l.y))) + e.y * (s.x * texture(t, vec2(l.x, r.y)) + e.x * texture(t, r));
}
vec4 cloths(vec2 p) {
  if (sharp > 0.) return mix(smoothly(near, p), smoothly(far, p), between);
  return mix(texture(near, p / FRAME), texture(far, p / FRAME), between);
}
float softly(sampler2D t, vec2 p) { 
  float s = 0., small = log2(float(textureSize(t, 0).x) / 225.); for (int i = 0; i < 9; i++) { ivec2 o = ivec2(i % 3, i / 3) - 1; s += textureLod(t, (p + vec2(o) * 4.) / FRAME, small).a * float((2 - abs(o.x)) * (2 - abs(o.y))); }
  return s / 16.;
}
float light(vec3 c) { return dot(c, vec3(.299, .587, .114)); }
float gain(float x) { float p = clamp((x - edge.x) / edge.y, 0., 1.) * 12.; int i = min(int(p), 11); return mix(lamp[i], lamp[i + 1], p - float(i)); }
vec4 printed(sampler2D art, vec2 uv, vec2 dx, vec2 dy) { 
  if (any(lessThan(uv, vec2(-.01))) || any(greaterThan(uv, vec2(1.01)))) return vec4(0);
  vec4 s = vec4(0);
  for (int i = 0; i < 4; i++) { vec2 o = vec2[4](vec2(-.125, -.375), vec2(.375, -.125), vec2(.125, .375), vec2(-.375, .125))[i]; s += textureGrad(art, uv + o.x * dx + o.y * dy, dx * .6, dy * .6); }
  return s / 4.;
}
#ifdef BONDED
vec4 inked(sampler2D art, vec2 uv, vec2 dx, vec2 dy) { 
  vec2 size = vec2(textureSize(art, 0)); if (length(dx * size) < length(dy * size)) { vec2 t = dx; dx = dy; dy = t; }
  vec4 s = vec4(0); for (int i = 0; i < 8; i++) s += textureGrad(art, uv + (float(i) - 3.5) / 8. * dx + (float(i % 2) - .5) / 2. * dy, dx * .12, dy * .6);
  return s / 8.;
}
#endif
void main() {
#ifdef BONDED
  vec2 du = dFdx(onArt.xy), dv = dFdy(onArt.xy);
#endif
  vec2 p = (vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) - size / 2.) / cam.z + cam.xy;
  vec4 c = cloths(p);
  if (edges > 0. && between > .002 && between < .998) { 
    vec2 q = p / FRAME; float one = texture(near, q).a, two = texture(far, q).a;
    if (abs(one - two) > .03) { float s = mix(softly(near, p), softly(far, p), between); c = vec4(c.rgb / max(c.a, .01), 1) * clamp((s - .5) * 14. * edges * cam.z + .5, 0., 1.); }
  }
  float a = c.a, fine = smoothstep(1.4, 2.6, cam.z);
  if (a < .004) { color = vec4(0); return; }
  vec3 rgb = c.rgb / a;
  a = clamp((a - .5) * mix(1., 3.2, fine) + .5, 0., 1.);
  if (pale < .5) rgb = mix(vec3(light(rgb)), rgb, mix(1., .3, fine)); 
#ifdef BONDED
  vec3 rgb0 = rgb;
#endif
  float soft = light(rgb), n = 1.; 
  if (prints > 0.) { vec4 q = vec4(0); for (int i = 0; i < 4; i++) q += texture(near, (p + vec2[4](vec2(6, 0), vec2(-6, 0), vec2(0, 6), vec2(0, -6))[i]) / FRAME); soft = mix(soft, light(q.rgb / max(q.a, .01)), .8); }
  if (fine > 0.) { 
    float k = (p.x - place[0].x) / place[0].w, u = abs(k) < .9 ? asin(k) : sign(k) * (1.1198 + (abs(k) - .9) * 2.294);
    n = mix(1., texture(knit, vec2((u - place[0].z) * place[0].w, p.y) / 76.923).r * 2.3182, fine);
    if (zoned.z > 0.) { vec2 q = (p - zoned.xy - zone.xy) / zone.zw; if (all(greaterThan(q, vec2(0))) && all(lessThan(q, vec2(1)))) n = mix(n, texture(detail, q).r * 2.3182, zoned.z * smoothstep(.3, .44, q.y)); }
    rgb *= mix(1., n, pale > .5 ? .35 : .95);
  }
  float side = clamp((p.x - edge.x) / edge.y, 0., 1.), lit = mix(1., pale > .5 ? mix(1., .44, smoothstep(.1, .95, side)) : gain(p.x), night);
#ifdef BONDED
  vec4 s = inked(art0, onArt.xy, du, dv);
  vec4 q = vec4(0); for (int i = 0; i < 8; i++) { vec2 o = (p + vec2[8](vec2(7, 0), vec2(-7, 0), vec2(0, 7), vec2(0, -7), vec2(3, 3), vec2(-3, 3), vec2(3, -3), vec2(-3, -3))[i]) / FRAME; q += mix(texture(near, o), texture(far, o), between); }
  
  float day = mix(light(rgb0), light(q.rgb / max(q.a, .01)), .9) / lit, r = day / cloth;
  float shade = pale > .5 ? clamp(r, .3, 1.05) : r > 1. ? min(.88 + (day - cloth) * 2.8333, most) : .88 * pow(r, .8);
  vec3 ink = s.rgb / max(s.a, .002) * shade * mix(1., clamp(n, .62, 1.32), .42);
  ink *= mix(1., pale > .5 ? mix(1., .44, smoothstep(.1, .95, side)) : min(1., .89 * pow(lit / 1.06, .55)), night);
  float cover = s.a * .965 * clamp(onArt.z * cam.z + .5, 0., 1.);
  color = vec4(clamp(ink, 0., 1.) * cover, cover); return;
#endif
  for (int i = 0; i < 2; i++) {
    if (float(i) >= prints) break;
    float r = place[i].w, x = p.x - lean[i] * (p.y - place[i].y - area[i].y / 2.), k = clamp((x - place[i].x) / r, -.999, .999);
    vec2 uv = vec2((r * (asin(k) - place[i].z)) / area[i].x + .5, (p.y - place[i].y) / area[i].y);
    vec2 dx = vec2(1. / (sqrt(1. - k * k) * area[i].x * cam.z), 0), dy = vec2(0, 1. / (area[i].y * cam.z));
    if (cut[i].z <= 0.) continue;
    vec4 s = i == 0 ? printed(art0, uv, dx, dy) : printed(art1, uv, dx, dy);
    if (s.a <= .002) continue;
    float day = soft / lit, shade = pale > .5 ? clamp(day / cloth, .7, 1.05) : clamp(.88 + (day - cloth) * 2.8333, .62, 1.08);
    vec3 ink = s.rgb / s.a * shade * mix(1., clamp(n, .62, 1.32), .42);
    ink *= mix(1., pale > .5 ? mix(1., .44, smoothstep(.1, .95, side)) : mix(1., .8, side), night);
    float cover = s.a * .965 * cut[i].z * smoothstep(0., 22.5, x - cut[i].x) * smoothstep(0., 22.5, cut[i].y - x);
    rgb = mix(rgb, ink, cover);
  }
  color = vec4(clamp(rgb, 0., 1.) * a, a);
}`;const wrap=(i,n)=>(i%n+n)%n;export const mix=(a,b,t)=>a+(b-a)*t;const picture=async(url,priority="auto")=>{const r=await fetch(url,{priority});if(!r.ok)throw new Error(`${r.status} ${url}`);return createImageBitmap(await r.blob(),{premultiplyAlpha:"premultiply"})};export function placeAt(print,at){const t=wrap(at,COUNT)/(COUNT/VIEWS),i=Math.floor(t)%VIEWS,a=print.at[i],b=print.at[(i+1)%VIEWS],f=t-Math.floor(t);if(!a||!b)return null;return a.map((v,n)=>mix(v,b[n],f))}const MAP_WAIT_MS=8e3;const FINER=3;function along(from,first,gap,count,to,start,space){const at=(i,k)=>i<0?2*at(0,k)-at(1,k):i>=count?2*at(count-1,k)-at(count-2,k):from[first+i*gap+k];for(let j=0;j<=(count-1)*FINER;j++)for(let k=0;k<3;k++){const i=Math.min(count-2,Math.floor(j/FINER)),t=j/FINER-i,a=at(i-1,k),b=at(i,k),c=at(i+1,k),e=at(i+2,k);to[start+j*space+k]=b+.5*t*(c-a+t*(2*a-5*b+4*c-e+t*(3*(b-c)+e-a)))}}export function finer(d,wide,high){const cols=(wide-1)*FINER+1,half=new Float32Array(cols*high*3),all=new Float32Array(cols*((high-1)*FINER+1)*4);for(let y=0;y<high;y++)along(d,y*wide*3,3,wide,half,y*cols*3,3);for(let x=0;x<cols;x++)along(half,x*3,cols*3,high,all,x*4,cols*4);return all.map(Math.round)}export function gridAt(map,at){const t=wrap(at,COUNT)/map.step,i=Math.floor(t),a=map.views.get(i*map.step),b=map.views.get((i+1)*map.step%COUNT);return a===void 0||b===void 0?null:{a,b,along:t-i}}export function brightest(plan,at){if(!plan?.most)return 1.08;const a=wrap(at,COUNT)*360/COUNT%180,t=Math.min(1,Math.max(0,(Math.min(a,180-a)-45)/30));return mix(1.08,plan.most,t*t*(3-2*t))}export function bonded(plan,at,drawer,folder,art){const all=(plan?.prints??[]).map(p=>({...p,tex:art(p.art),now:placeAt(p,at),map:p.map&&drawer.map(`${folder}${p.art}-map.bin?v=7`)}));if(all.some(p=>!p.tex||p.map===null))return null;return all.map(p=>p.map?{...p,grid:gridAt(p.map,at)}:p).filter(p=>p.map?p.grid:p.now)}export class Drawer{cloths=new Map;arts=new Map;maps=new Map;lost=false;constructor(canvas,keep=10,edges=false){this.canvas=canvas;this.keep=keep;this.edges=edges;this.gl=canvas.getContext("webgl2",{alpha:true,antialias:false,depth:false,stencil:false,powerPreference:"high-performance"});if(!this.gl)return;canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();this.lost=true});canvas.addEventListener("webglcontextrestored",()=>{this.cloths.clear();this.arts.clear();this.maps.clear();this.setUp();this.lost=false;this.fresh=true});try{this.setUp()}catch(e){console.error(e);this.gl=null}}setUp(){const{gl}=this;this.empty=this.texture(new ImageData(1,1));this.knit=this.plain=this.texture(new ImageData(new Uint8ClampedArray([110,110,110,255]),1,1));this.flat=gl.createVertexArray();gl.bindVertexArray(this.flat);this.plainCloth=this.program(CORNERS,PAINT(false));this.bond=this.program(BOND,PAINT(true));gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.blendFuncSeparate(gl.DST_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);if(this.woven){this.woven=false;this.weave()}}program(corners,paint){const{gl}=this,program=gl.createProgram(),at={};for(const[kind,text]of[[gl.VERTEX_SHADER,corners],[gl.FRAGMENT_SHADER,paint]]){const s=gl.createShader(kind);gl.shaderSource(s,text);gl.compileShader(s);gl.attachShader(program,s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error(gl.getShaderInfoLog(s))}gl.linkProgram(program);gl.useProgram(program);for(let i=0,n=gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS);i<n;i++){const{name}=gl.getActiveUniform(program,i);at[name.replace("[0]","")]=gl.getUniformLocation(program,name)}["near","far","knit","art0","art1","detail"].forEach((name,i)=>gl.uniform1i(at[name],i));gl.uniform1fv(at.lamp,LAMP);return{program,at}}weave(){if(this.woven)return;this.woven=true;picture("img/knit.webp").then(p=>{this.knit=this.texture(p,true,true);this.fresh=true},()=>{this.woven=false})}texture(pic,small=false,repeat=false){const{gl}=this,t=gl.createTexture(),side=repeat?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pic);for(const[k,v]of[[gl.TEXTURE_WRAP_S,side],[gl.TEXTURE_WRAP_T,side],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_MIN_FILTER,small?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);if(small)gl.generateMipmap(gl.TEXTURE_2D);return t}art(url,first){if(!this.arts.has(url)){this.arts.set(url,null);picture(url,first?"high":"auto").then(p=>{if(!this.arts.has(url))return p.close();const most=this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE);this.arts.set(url,p.width>most||p.height>most?false:this.texture(p,true));p.close();this.fresh=true},()=>setTimeout(()=>{this.arts.delete(url);this.fresh=true},2e3))}return this.arts.get(url)}map(url){if(!this.maps.has(url)){this.maps.set(url,null);const done=m=>{if(this.maps.get(url)===null){this.maps.set(url,m);this.fresh=true}};const ask=()=>fetch(url,{priority:"high"}).then(r=>r.ok?r.arrayBuffer():null).then(b=>b&&b.byteLength%2===0?this.grid(new Int16Array(b)):false).then(done,()=>setTimeout(()=>{if(this.maps.get(url)===null)ask()},2e3));ask();setTimeout(done,MAP_WAIT_MS,false)}return this.maps.get(url)}async grid(d){const{gl}=this,[wide,high,step,count]=d,start=4+count,size=wide*high*3;if(d.length!==start+count*size)return false;const cols=(wide-1)*FINER+1,rows=(high-1)*FINER+1,n=cols*rows,points=new Int16Array(count*n*4);for(let v=0;v<count;v++){if(v%4===3)await new Promise(r=>setTimeout(r));points.set(finer(d.subarray(start+v*size,start+(v+1)*size),wide,high),v*n*4)}const order=[];for(let i=0;i<n-cols;i++)if((i+1)%cols)order.push(i,i+cols,i+1,i+1,i+cols,i+cols+1);const vao=gl.createVertexArray(),buffer=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(order),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.bindVertexArray(this.flat);return{cols,rows,step,vao,buffer,points:order.length,views:new Map(Array.from(d.subarray(4,start),(v,i)=>[v,i*n*8]))}}keepArt(folder){for(const[url,t]of this.arts)if(!url.startsWith(folder)){if(t)this.gl.deleteTexture(t);this.arts.delete(url)}}cloth(key,pic){let t=this.cloths.get(key);if(t)this.cloths.delete(key);else if(pic)t=this.texture(pic,this.edges);else return null;this.cloths.set(key,t);if(this.cloths.size>this.keep){const[old,tex]=this.cloths.entries().next().value;this.gl.deleteTexture(tex);this.cloths.delete(old)}return t}draw({near,far,between,cam,night,pale,cloth,most=1.08,edge,prints,zone,weave}){const{gl,canvas}=this;if(this.lost)return;gl.viewport(0,0,canvas.width,canvas.height);[near,far??near,weave===false?this.plain:this.knit,prints[0]?.tex??this.empty,prints[1]?.tex??this.empty,zone?.tex??this.empty].forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)});const place=[W/2,0,0,312.5,W/2,0,0,312.5],cut=[0,W,0,0,0,W,0,0],area=[1,1,1,1];prints.forEach(({wide,high,radius,now,grid},i)=>{if(!now)return;place.splice(i*4,4,now[0],now[1],now[2]*Math.PI/180,radius);cut.splice(i*4,3,now[3],now[4],grid?0:now[5]);area.splice(i*2,2,wide,high)});const use=({program,at:at2})=>{gl.useProgram(program);gl.uniform4fv(at2.place,place);gl.uniform4fv(at2.cut,cut);gl.uniform2fv(at2.area,area);gl.uniform1fv(at2.lean,[prints[0]?.now?.[6]??0,prints[1]?.now?.[6]??0]);gl.uniform4fv(at2.zone,zone?.box??[0,0,1,1]);gl.uniform3fv(at2.zoned,zone?.tex?zone.now:[0,0,0]);gl.uniform1f(at2.prints,prints.every(p=>p.grid)?0:prints.length);gl.uniform1f(at2.between,far?between:0);gl.uniform1f(at2.sharp,cam.z>1.7?1:0);gl.uniform1f(at2.edges,+this.edges);gl.uniform1f(at2.night,night?1:0);gl.uniform1f(at2.pale,pale?1:0);gl.uniform1f(at2.cloth,cloth/255);gl.uniform1f(at2.most,most);gl.uniform3f(at2.cam,cam.x,cam.y,cam.z);gl.uniform2f(at2.size,canvas.width,canvas.height);gl.uniform2fv(at2.edge,edge)};use(this.plainCloth);gl.drawArrays(gl.TRIANGLES,0,3);const bonded2=prints.filter(p=>p.grid);if(!bonded2.length)return;use(this.bond);const{at}=this.bond;gl.enable(gl.BLEND);gl.activeTexture(gl.TEXTURE3);for(const{tex,map,grid:{a,b,along:along2}}of bonded2){gl.bindTexture(gl.TEXTURE_2D,tex);gl.bindVertexArray(map.vao);gl.bindBuffer(gl.ARRAY_BUFFER,map.buffer);gl.vertexAttribPointer(0,3,gl.SHORT,false,8,a);gl.vertexAttribPointer(1,3,gl.SHORT,false,8,b);gl.uniform1f(at.along,along2);gl.uniform2f(at.grid,map.cols,map.rows);gl.drawElements(gl.TRIANGLES,map.points,gl.UNSIGNED_SHORT,0)}gl.disable(gl.BLEND);gl.bindVertexArray(this.flat)}}
