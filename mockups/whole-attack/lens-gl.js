// Draws the scope picture on the graphics chip, so it stays smooth. It paints the same picture as the
// slower version in lens.js, which takes over where a browser has no WebGL 2. lens.js decides what to show.
globalThis.LensGL = (LIGHTS, SHIPS, YD) => {
  const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true }); if (!gl) return null;
  const COMMON = `#version 300 es
precision highp float; precision highp int;
uniform float N, Q, hy, t; uniform vec2 C; const float RAD = 146.;
float h2(int x, int y) { uint n = uint(x) * 374761393u + uint(y) * 668265263u; n = (n ^ (n >> 13)) * 1274126177u; return float(n ^ (n >> 16)) / 4294967296.; }
float vn(float x, float y) { vec2 f = floor(vec2(x, y)), u = vec2(x, y) - f; u = u * u * (3. - 2. * u); ivec2 i = ivec2(f); float a = h2(i.x, i.y), b = h2(i.x + 1, i.y), c = h2(i.x, i.y + 1), d = h2(i.x + 1, i.y + 1); return a + (b - a) * u.x + (c - a + (a - b - c + d) * u.x) * u.y; }
const float BY[16] = float[16](0., 8., 2., 10., 12., 4., 14., 6., 3., 11., 1., 9., 15., 7., 13., 5.);
float bayer(vec2 p) { ivec2 i = ivec2(p); return (BY[(i.y & 3) * 4 + (i.x & 3)] + .5) / 16.; }
`;
  const HERE = 'vec2 here() { return vec2(gl_FragCoord.x, N - gl_FragCoord.y); }\n'; // pixels, down from the top
  const QUAD = `in vec2 p; uniform vec4 area; void main() { vec2 q = mix(area.xy, area.zw, p); gl_Position = vec4(q.x / N * 2. - 1., 1. - q.y / N * 2., 0., 1.); }`; // area: left, top, right, bottom
  const P = {};
  P.back = [QUAD, `uniform vec3 sky[8], cloud[3], sea[9]; uniform float brg, ppd, high, glint, sunX, up; out vec4 o;
    float cl(float u, float w, float k) { return vn(u * 1.6 + 7. + t * .004, w * .8 + k) * .55 + vn(u * 4. + 3. + t * .006, w * 1.7 + k * 2.) * .29 + vn(u * 10., w * 3.6 + k * 4.) * .16; }
    void main() {
      vec2 q = here(); float step_ = max(1., floor(Q + .5)), b = bayer(q), col = floor((q.x - C.x + brg * ppd) / step_ + .5) * step_, az = col / ppd, mx = col - brg * ppd + C.x; vec3 s = vec3(0.), w3 = vec3(0.);
      if (q.y < hy + 1.) {
        float d = max(.5, (floor(max(0., hy - q.y) / step_) + .5) * step_), e = d / ((RAD + 14.) * Q), u = az * (high > .5 ? .42 : .12), w = d / 11. / Q, c0 = cl(u, w, 0.), m = c0 - .56 - max(0., .30 - e) * .9;
        if (m > .05 * b) { float lit = (c0 - cl(u, w, .22)) * up * 7. + m * 3. + (b - .5) * .35; s = cloud[lit > .62 ? 2 : lit > .22 ? 1 : 0]; }
        else { float f = max(0., hy - q.y) / ((RAD + 14.) * Q), g = (q.x - sunX) / 120. / Q; s = sky[int(clamp(floor((1. - pow(f, .75)) * 7.2 + exp(-g * g) * .8 * (glint > .1 ? 1. : .3) + (b - .5) * .7), 0., 7.))]; }
      }
      if (q.y > hy - 1.) {
        float p = (floor(max(0., q.y - hy) / step_) + .5) * step_ / Q, l = log(p + 5.), sx = (az - 31.) * ppd / Q, near = p / (300. - hy / Q), wide = high > .5 ? 1. : .55, r = (mx - sunX) / Q / (22. + p * .5);
        float n = vn(sx / (7. + p * .42) * wide + t * .10, l * 13. - t * .55) * .58 + vn(sx / (3. + p * .14) * wide - t * .16, l * 27. - t * .8 + 40.) * .42;
        float v = 4.6 - near * 3.6 + (n - .5) * (3.6 + near * 3.4) * min(1., .35 + p / 40.) + exp(-r * r) * glint * (n > .5 ? 11. : 3.5) + (n > .8 && p > 8. ? 1.6 : 0.);
        w3 = sea[int(clamp(floor((q.y - hy < 2. * Q ? 4.6 : v) + (b - .5) * .45), 0., 8.))];
      }
      o = vec4(mix(s, w3, clamp(q.y - hy + .5, 0., 1.)), 1.);
    }`];
  // ---- ships: the same shapes as before, turned and shaded here
  const PLACE = `uniform vec2 at; uniform vec3 view; uniform float drop; // where his middle sits, then sin, cos and pixels to a meter
    vec2 flat_(vec3 a) { return at + vec2((a.x * view.x - a.y * view.y) * view.z, -(a.z - drop) * view.z); } vec4 clip(vec2 q, float z) { return vec4(q.x / N * 2. - 1., 1. - q.y / N * 2., z, 1.); }`;
  P.hull = [`in vec3 pos, nor; in float tone; uniform vec3 sun; uniform float pale; flat out float shade; ${PLACE}
    void main() { vec3 n = vec3(nor.x * view.x - nor.y * view.y, nor.z, nor.x * view.y + nor.y * view.x); if (n.z < 0.) n = -n; float lit = max(0., dot(n, sun)), k = tone < .5 ? .35 + pale * .5 : tone < 1.5 ? 2.1 : tone > 2.5 ? -.9 : 1.1;
      shade = k + lit * (tone > 2.5 ? 1.2 : 2.6) + n.y * .5; gl_Position = clip(flat_(pos), -(pos.x * view.y + pos.y * view.x) / 120.); }`,
    `flat in float shade; uniform vec3 ramp[6]; out vec4 o; void main() { if (here().y > hy) discard; o = vec4(ramp[int(clamp(floor(shade + .2), 0., 5.))], 1.); }`];
  P.spar = [`in vec3 pos, to; in vec3 how; out float a; ${PLACE} // how: which end, which side, thickness in meters
    void main() { vec2 A = flat_(pos), B = flat_(to), d = B - A; d = length(d) < .01 ? vec2(0., 1.) : normalize(d); float px = how.z * view.z; a = min(1., max(how.z > .55 ? .95 : how.z > .3 ? .5 : 0., px * 1.25)); if (a < .12) a = 0.;
      gl_Position = clip(mix(A, B, how.x) + vec2(-d.y, d.x) * how.y * max(how.z > .55 ? 1.25 : 1., px * .9) * .5, 0.); }`,
    `in float a; uniform vec3 ramp[6]; out vec4 o; void main() { if (a <= 0. || here().y > hy) discard; o = vec4(ramp[1], 1.) * a; }`];
  P.smoke = [QUAD, `uniform vec3 ramp[6]; uniform vec4 from; uniform float px; out vec4 o; // from: x, y, length, which way he points
    void main() { vec2 q = here(); float i = (from.x - q.x) * from.w, f = i / from.z; if (i < 0. || f > 1. || q.y > hy) discard; float th = max(Q, (2. + f * 9.) * px), mid = from.y - f * 11. * px - 1., e = abs(q.y - mid) / th; if (e > 1.) discard;
      float m = (1. - f) * 1.15 - e * .55 + (vn(i / px / 9. - t * .5, (q.y - mid) / px / 5. + 9.) - .5) * .8 + (bayer(q) - .5) * .12; if (m < .12) discard; o = vec4(ramp[1], 1.) * (m > .75 ? .5 : m > .42 ? .36 : .2); }`];
  P.bow = [QUAD, `uniform vec3 white, foam[2]; uniform vec4 wave, body; uniform float px, endOn; out vec4 o; // wave: bow, height, back, front. body: middle, half length, which way
    void main() { vec2 q = here(); float i = (wave.x - q.x) * body.z, d = hy - q.y, a = 0.;
      if (i > -wave.w && i < wave.z) { float h = i < 0. ? wave.y * (1. + i / wave.w) : wave.y * pow(1. - i / wave.z, .8) * (.85 + .3 * vn(i / px * .4, t * 4.)); if (d > -1.) a = clamp(h - d + .5, 0., 1.); }
      if (endOn > .5 && i <= 0. && -i < wave.z && d > -1.) a = max(a, clamp(wave.y * .8 * (1. + i / wave.z) - d + .5, 0., 1.)); if (a > 0.) { o = vec4(white, 1.) * a; return; }
      float f = (q.x - body.x) / max(body.y, 1.) * body.z, w = max(1., floor(Q + .5)); if (-d >= w && -d < w + 1. && abs(f) < 1.3 && f < .9 && (f < -.97 || vn((q.x - body.x) / Q * .3, t * 2.) > .62)) { o = vec4(foam[f < -.97 ? 1 : 0], 1.); return; } discard; }`];
  P.plume = [QUAD, `uniform vec3 foam[2]; uniform vec4 col, age; out vec4 o; // col: x, foot, height, width. age: seconds, share of its life, bearing, flash size
    void main() { vec2 q = here(); if (age.w > 0.) { float d = length(q - col.xy); if (d > age.w) discard; o = vec4(d < age.w * .63 ? vec3(1., .925, .667) : vec3(.925, .62, .275), 1.); return; }
      float y = col.y - q.y, k = y / col.z; if (y < 0. || k > 1.) discard; float w = col.w * (1. - k * .55) * (.75 + .5 * vn(y / Q * .25, age.x * 6. + age.z)), e = abs(q.x - col.x) / w; if (e > 1.) discard;
      if ((1. - e * .7 - k * .35) * min(1., (1. - age.y) * 1.6) + (vn(q.x / Q * .5, q.y / Q * .3 + age.x * 9.) - .5) * .6 <= bayer(q) * .8) discard; o = vec4(foam[e > .55 || k > .8 ? 0 : 1], 1.); }`];
  // ---- the lens itself: under water, breaking the surface, drops running off, his spray
  P.glass = [QUAD, `uniform sampler2D scene; uniform float kv, wet, spray, brk, clr; uniform vec3 deep[8], foam3[3]; out vec4 o;
    vec3 see(vec2 q) { return texelFetch(scene, ivec2(clamp(q.x, 0., N - 1.), clamp(N - q.y, 0., N - 1.)), 0).rgb; }
    void main() { vec2 q = here(), g = q / Q; float x = g.x, y = g.y, r = length(g - 150.), b = bayer(q), cover = clamp((RAD - r) * Q + .5, 0., 1.); if (cover <= 0.) { o = vec4(0.); return; }
      bool clear = kv > clr; float line = (kv - brk) / (clr - brk) * 330. - 15., edge = kv > brk ? line + sin(x * .035 + t * 3.2) * 7. + sin(x * .09 - t * 4.1) * 3.5 + vn(x * .16, t * 5.) * 7. : -99.; vec3 p;
      if (kv > brk && (clear || y < edge)) {
        vec2 from = q; float shine = 0., moved = 0.;
        if (wet < 2.6) { float m = vn(x * .11 + 4., y * .012 - t * 1.5) * .7 + vn(x * .045, y * .02 - t * 2.1 + 30.) * .3 - (.30 + wet * .22 - y / 1900.); if (m > 0.) { float bend = min(1., m * 5.) * 9.; vec2 k = vec2(x + (vn(x * .2, y * .05 - t * 3.) - .5) * bend * 1.6, y - bend); if (length(k - 150.) < 128.) { from = k * Q; moved = 1.; shine = m < .035 ? 1. : 0.; } } }
        p = see(from); if (moved > .5) p = shine > .5 ? p * .6 + .33 : p * .9 + vec3(.039, .078, .0745);
        if (spray > 0.) { float w = spray * 1.5 - .25 + (y - 150.) / 900. + (vn(x * .11 + 9., y * .025 - t * 1.6) - .5) * .8 + (vn(x * .4, y * .07 - t * 4.) - .5) * .5; if (w > b) { float s = vn(x * .22, y * .03 - t * 3.) * .65 + vn(x * .7, y * .1 - t * 6.) * .35; p = (s > .6 ? vec3(212., 222., 219.) : s > .47 ? vec3(199., 212., 209.) : s > .34 ? vec3(186., 202., 200.) : vec3(172., 191., 190.)) / 255.; } }
        if (!clear && edge - y < 5. + vn(x * .2, t * 6.) * 9.) p = foam3[int(min(2., h2(int(q.x), int(q.y) + int(t * 14.)) * 3.))];
        float k = floor((r - RAD + 26.) / 26. * 3.2 + b); if (r > RAD - 26. && k > 0.) p = mix(p, vec3(.024, .031, .031), k < 1.5 ? .28 : k < 2.5 ? .52 : k < 3.5 ? .74 : .9);
      } else {
        float lit = min(1., kv / brk), rise = kv > brk ? max(0., 1. - (y - edge) / 150.) : (1. - y / 300.) * lit, rip = (vn(x * .028 + t * .5, y * .07 - t * 1.1) + vn(x * .07 - t * .8, y * .15) * .6 - .8) * (1. + 3.4 * lit);
        p = deep[int(clamp(floor(lit * lit * 2.4 + rise * 3.6 + rip + b), 0., 7.))]; if (kv > .2 && h2(int(x / 2.), int(y / 2.) + int(t * 30.)) > .9985) p = deep[7];
        float e = (r - 120.) / 26.; if (e > 0. && floor(e * 3.2 + b) > 0.) p *= 1. - e * .8;
      }
      o = vec4(p, 1.) * cover; }`];

  function program([v, f]) {
    const p = gl.createProgram(); for (const [kind, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(kind); gl.shaderSource(s, COMMON + (kind === gl.FRAGMENT_SHADER ? HERE : '') + src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const a = gl.getActiveUniform(p, i), n = a.name.replace('[0]', ''); u[n] = [gl.getUniformLocation(p, a.name), a.type]; } return { p, u };
  }
  const prog = {}; try { for (const k in P) prog[k] = program(P[k]); } catch (e) { console.warn('Scope: using the slower picture.', e.message); return null; }
  const use = (k, vals) => { const { p, u } = prog[k]; gl.useProgram(p); for (const n in vals) { const q = u[n], v = vals[n]; if (!q) continue; if (q[1] === gl.FLOAT) gl.uniform1f(q[0], v); else if (q[1] === gl.SAMPLER_2D) gl.uniform1i(q[0], v); else gl[q[1] === gl.FLOAT_VEC2 ? 'uniform2fv' : q[1] === gl.FLOAT_VEC3 ? 'uniform3fv' : 'uniform4fv'](q[0], v); } };
  const shape = (k, data, parts) => { const a = gl.createVertexArray(), b = gl.createBuffer(), size = parts.reduce((n, q) => n + q[1], 0); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); let off = 0; for (const [n, w] of parts) { const l = gl.getAttribLocation(prog[k].p, n); if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, w, gl.FLOAT, false, size * 4, off * 4); } off += w; } return { a, n: data.length / size }; };
  const quads = {}; for (const k of ['back', 'smoke', 'bow', 'plume', 'glass']) quads[k] = shape(k, [0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1], [['p', 2]]);
  const fleet = {}; for (const name of ['Freighter', 'Escort']) {
    const s = SHIPS[name], tris = [], bars = []; for (const [a, b, c, tone] of s.T) { const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]); let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...n) || 1; n = n.map(v => v / l); for (const q of [a, b, c]) tris.push(...q, ...n, tone); }
    for (const [a, b, w] of s.lines) for (const [e, d] of [[0, -1], [1, -1], [0, 1], [0, 1], [1, -1], [1, 1]]) bars.push(...a, ...b, e, d, w);
    fleet[name] = { hull: shape('hull', tris, [['pos', 3], ['nor', 3], ['tone', 1]]), spar: shape('spar', bars, [['pos', 3], ['to', 3], ['how', 3]]) };
  }
  const paint = q => { gl.bindVertexArray(q.a); gl.drawArrays(gl.TRIANGLES, 0, q.n); };
  const flatten = L => { const o = { ship: L.ship, haze: L.haze }; for (const k of ['sky', 'cloud', 'sea']) o[k] = L[k].flat().map(v => v / 255); return o; }, light = Object.fromEntries(Object.entries(LIGHTS).map(([k, L]) => [k, flatten(L)]));
  const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), many = gl.createFramebuffer(), one = gl.createFramebuffer(), color = gl.createRenderbuffer(), depth = gl.createRenderbuffer(), tex = gl.createTexture(); let size = 0, lost = false;
  canvas.addEventListener('webglcontextlost', () => { lost = true; });
  function fit(N) {
    if (size === N) return; size = N; canvas.width = canvas.height = N; gl.bindRenderbuffer(gl.RENDERBUFFER, color); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGBA8, N, N); gl.bindRenderbuffer(gl.RENDERBUFFER, depth); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT16, N, N);
    gl.bindFramebuffer(gl.FRAMEBUFFER, many); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, color); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, one); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.viewport(0, 0, N, N);
  }
  const turn = d => ((d + 540) % 360 + 360) % 360 - 180, D = Math.PI / 180;
  function sceneOf(S, N, Q, t) {
    const L = LIGHTS[S.light], F = light[S.light], fov = S.high ? 8 : 32, ppd = 292 * Q / fov, C = N / 2, hy = C + Q * (S.dip + 1.6 * Math.sin(t * .7) + 1.1 * Math.sin(t * 1.13 + 1)), base = { N, Q, hy, t, C: [C, C] };
    gl.bindFramebuffer(gl.FRAMEBUFFER, many); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    use('back', { ...base, area: [0, 0, N, N], sky: F.sky, cloud: F.cloud, sea: F.sea, brg: S.brg, ppd, high: S.high ? 1 : 0, glint: L.glint, up: L.up, sunX: C + (31 + L.sunAz * (S.high ? .16 : .7) - S.brg) * ppd }); paint(quads.back);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const sl = Math.hypot(...L.sun);
    for (const o of [...S.ships].sort((a, b) => b.range - a.range)) {
      const off = turn(o.tgtBrg - S.brg); if (Math.abs(off) > fov * .7 + 12) continue; const sh = SHIPS[o.ship], a = o.aob * o.side * D, pxm = ppd * 57.2958 / (o.range * YD), hz = (1 - Math.exp(-o.range * YD * L.hazeK)) * .8, blend = (c, k) => c.map((v, i) => (v + (L.haze[i] - v) * k) / 255), ramp = L.ship.flatMap(c => blend(c, hz));
      const mid = C + off * ppd, sa = Math.sin(o.aob * D), half = sh.len / 2 * sa * pxm, sink = o.sink || 0, where = { ...base, at: [mid, hy], view: [Math.sin(a), Math.cos(a), pxm], drop: sink, ramp };
      const sx = mid + sh.smoke[0] * Math.sin(a) * pxm, sy = hy - (sh.smoke[1] - sink) * pxm, len = Math.min(150 * Q, 130 * pxm * Math.max(.25, sa) + 8 * Q), tip = sx - len * o.side; use('smoke', { ...base, ramp, px: pxm, from: [sx, sy, len, o.side], area: [Math.min(sx, tip), sy - 23 * pxm - 2 * Q, Math.max(sx, tip), sy + 3 * pxm + 2 * Q] }); paint(quads.smoke);
      use('spar', where); paint(fleet[o.ship].spar);
      gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); use('hull', { ...where, sun: L.sun.map(v => v / sl), pale: sh.tone }); paint(fleet[o.ship].hull); gl.disable(gl.DEPTH_TEST);
      if (!o.slow) { const tall = Math.max(1.35 * Q, 2 * pxm), back = Math.max(3 * Q, 14 * pxm * Math.max(.18, sa)), reach = half * 1.3 + back + 4 * Q; use('bow', { ...base, px: pxm, white: blend([218, 229, 226], hz * .7), foam: [...L.sea[6], ...L.sea[7]].map(v => v / 255), wave: [mid + half * o.side, tall, back, Math.max(.7 * Q, 1.4 * pxm)], body: [mid, half, o.side, 0], endOn: o.aob < 35 ? 1 : 0, area: [mid - reach, hy - tall * 1.2 - 2, mid + reach, hy + 3 * Q + 2] }); paint(quads.bow); }
    }
    for (const q of S.plumes || []) {
      const px = ppd * 57.3 / q.yards, x = C + turn(q.brg - S.brg) * ppd, foot = hy + Math.min(120 * Q, 6 / q.yards * 57.3 * ppd), life = q.age / q.lasts, tall = Math.min(260 * Q, q.high * px) * Math.sin(Math.min(1, q.age / 1.2) * 1.57) * Math.max(0, 1 - life), wide = Math.max(1.2, q.wide * px), foam = [...L.sea[7], ...L.sea[8]].map(v => v / 255);
      if (q.flash && q.age < .3) { const r = Math.max(2, 3 * px), y = hy - 6 * px; use('plume', { ...base, foam, col: [x, y, 1, 1], age: [0, 0, 0, r], area: [x - r, y - r, x + r, y + r] }); paint(quads.plume); }
      if (tall >= 1) { use('plume', { ...base, foam, col: [x, foot, tall, wide], age: [q.age, life, q.brg, 0], area: [x - wide * 1.3, foot - tall, x + wide * 1.3, foot] }); paint(quads.plume); }
    }
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, many); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, one); gl.blitFramebuffer(0, 0, N, N, 0, 0, N, N, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  }
  // how: kv, wet, spray, brk, clr, deep, foam3 (see view() in lens.js)
  function draw(N, Q, S, t, how) {
    if (lost) return null; fit(N); if (how.kv > how.brk) sceneOf(S, N, Q, t);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.bindTexture(gl.TEXTURE_2D, tex); use('glass', { N, Q, hy: 0, t, C: [N / 2, N / 2], area: [0, 0, N, N], scene: 0, ...how }); paint(quads.glass); return canvas;
  }
  return { draw, gl };
};
