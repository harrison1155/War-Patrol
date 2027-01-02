// The periscope, in pixel art, and the brass lever that raises it. The art comes from
// pixel-style-test/scope.js and the lever, water and hoist sound from control-sketches/screen.js.
globalThis.Lens = (() => {
// Throwaway art test: the periscope view as pixel art. Not game code.
// HARRY'S CALL: finer pixels, so range and angle can be read. One art pixel is DOT screen pixels, and the
// picture is laid out on a 300 wide plan that Q scales up. Q follows the size of the lens on screen.
let DOT = 1, Q = 1, N = 300, C = 150, RAD = 146;
const fitArt = wide => { Q = Math.max(.6, Math.round(wide / DOT) / 300); N = Math.round(300 * Q); C = N / 2; RAD = 146 * Q; };
const YD = 0.9144;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);

// ---- light: every colour in the scene comes from these short ramps
const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
const LIGHTS = {
  Day: { sky: ['#5f7788', '#6c8493', '#7b919d', '#8b9ea7', '#9aabb0', '#a9b6b7', '#b6c0be', '#c1c8c3'],
    cloud: ['#98a7ad', '#b4bebd', '#d0d3cb'], sea: ['#1b2f38', '#223b45', '#2b4852', '#36555f', '#45656d', '#58777c', '#74908f', '#a3b5ae', '#cfd6cb'],
    ship: ['#23292d', '#30373b', '#3f474a', '#50595b', '#646d6d', '#7c8381'], haze: '#a9b6b7', hazeK: 1 / 13000, sun: [-.55, .55, .63], glint: .05, sunAz: -14, up: 1 },
  Dusk: { sky: ['#3a3a4a', '#4a4350', '#5e4d54', '#765957', '#906858', '#aa7859', '#c18a5e', '#d19d6b'],
    cloud: ['#54474f', '#7b5653', '#b87c5a'], sea: ['#151b26', '#1b222d', '#242a35', '#30313b', '#403a40', '#584745', '#7c5b4c', '#a97855', '#d9a26c'],
    ship: ['#15161c', '#1b1c22', '#23232a', '#2d2b30', '#3a3435', '#50423c'], haze: '#906858', hazeK: 1 / 16000, sun: [.35, .25, -.9], glint: .30, sunAz: 3, up: -1 },
  Moonlight: { sky: ['#0c121a', '#0f1721', '#131d28', '#182430', '#1e2c39', '#253542', '#2d3f4c', '#364a56'],
    cloud: ['#141d27', '#1f2c38', '#304250'], sea: ['#05090e', '#080d13', '#0b1219', '#0f1820', '#152029', '#1e2c36', '#2f424d', '#52686f', '#8b9f9f'],
    ship: ['#05080c', '#070b10', '#0a0f14', '#0e141a', '#131a20', '#1b242a'], haze: '#253542', hazeK: 1 / 12000, sun: [.3, .4, -.85], glint: .22, sunAz: -2, up: 1 },
};
for (const L of Object.values(LIGHTS)) { for (const k of ['sky', 'cloud', 'sea', 'ship']) L[k] = L[k].map(hex); L.haze = hex(L.haze); }

// ---- ships: metres. l runs from stern (-) to bow (+), b to starboard, h up from the waterline.
function mesh() {
  const T = [];
  const quad = (a, b, c, d, t) => { T.push([a, b, c, t], [a, c, d, t]); };
  const box = (l0, l1, w, h0, h1, t = 1, rake = 0) => {
    const P = (l, b, h) => [l + (h === h1 ? rake : 0), b, h], y = w / 2;
    quad(P(l0, y, h0), P(l1, y, h0), P(l1, y, h1), P(l0, y, h1), t); quad(P(l1, -y, h0), P(l0, -y, h0), P(l0, -y, h1), P(l1, -y, h1), t);
    quad(P(l1, y, h0), P(l1, -y, h0), P(l1, -y, h1), P(l1, y, h1), t); quad(P(l0, -y, h0), P(l0, y, h0), P(l0, y, h1), P(l0, -y, h1), t);
    quad(P(l0, y, h1), P(l1, y, h1), P(l1, -y, h1), P(l0, -y, h1), t);
  };
  const hull = (S, t = 0) => { // S: [l, half width at deck, half width at waterline, deck height]
    for (let i = 0; i + 1 < S.length; i++) {
      const [l0, d0, w0, h0] = S[i], [l1, d1, w1, h1] = S[i + 1];
      for (const s of [1, -1]) { const q = [[l0, s * w0, -1], [l1, s * w1, -1], [l1, s * d1, h1], [l0, s * d0, h0]]; if (s < 0) q.reverse(); quad(...q, t); }
      quad([l0, d0, h0], [l1, d1, h1], [l1, -d1, h1], [l0, -d0, h0], 1);
    }
    const [l, d, w, h] = S[0]; quad([l, -w, -1], [l, w, -1], [l, d, h], [l, -d, h], t);
  };
  const tube = (l, r, h0, h1, rake = 0, t = 3) => { const n = 14; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, p = (x, h, k) => [l + Math.cos(x) * r * 1.35 + k, Math.sin(x) * r, h]; quad(p(a, h0, 0), p(b, h0, 0), p(b, h1, rake), p(a, h1, rake), t); } };
  const gun = (l, h, len, dir, w = 5) => { box(l - 2.6, l + 2.6, w, h, h + 2.6, 2); box(l + dir * 2.6 + (dir < 0 ? -len : 0), l + dir * 2.6 + (dir > 0 ? len : 0), .7, h + 1.5, h + 2.1, 2); };
  const lines = []; const spar = (a, b, w = .5) => lines.push([a, b, w]);
  return { T, box, hull, tube, gun, spar, lines };
}
const SHIPS = {
  Freighter: (() => { const m = mesh(), L = 135.6 / 2;
    m.hull([[-L, 5, 2, 9.4], [-L + 9, 8.6, 7, 9], [-L + 20, 9.7, 9.5, 8.7], [-L + 20.1, 9.7, 9.5, 6.4], [-12, 9.75, 9.75, 6], [16, 9.75, 9.75, 6], [L - 23, 9.5, 8.8, 6.6], [L - 22.9, 9.5, 8.8, 9.4], [L - 9, 6, 3.6, 10.2], [L, .5, .1, 11.2]]);
    m.box(-13, 13, 18, 6, 9); m.box(-10, 10, 14, 9, 12); m.box(2, 10, 17, 12, 14.8); m.box(3, 9, 9, 14.8, 17.2); m.tube(-4, 2.2, 12, 22);
    m.box(-L + 5, -L + 15, 9, 9, 11.6);
    for (const l of [-42, -26, 28, 44]) m.box(l - 5, l + 5, 8, 6, 7.4);
    for (const l of [-34, 36]) { m.box(l - 1.5, l + 1.5, 8, 6, 9.4); m.spar([l, 0, 6], [l, 0, 30], .9); for (const s of [-1, 1]) for (const y of [-2, 2]) m.spar([l, y, 9], [l + s * 13, y * 1.6, 19], .45); m.spar([l, -3.5, 21], [l, 3.5, 21], .5); }
    m.spar([-34, 0, 30], [36, 0, 30], .12); return { ...m, len: 135.6, smoke: [-4, 22], tone: 0 }; })(),
  Tanker: (() => { const m = mesh(), L = 157.6 / 2;
    m.hull([[-L, 5.5, 2, 8.6], [-L + 9, 9, 7, 8.2], [-L + 36, 10.2, 10, 8], [-L + 36.1, 10.2, 10, 4.6], [0, 10.2, 10.2, 4.3], [L - 24, 9.8, 9, 4.8], [L - 23.9, 9.8, 9, 8.2], [L - 9, 6, 3.6, 9], [L, .5, .1, 10]]);
    m.box(-L + 8, -L + 34, 16, 8, 10.8); m.box(-L + 11, -L + 30, 13, 10.8, 13.2); m.tube(-L + 19, 2.4, 13, 22.5);
    m.box(8, 20, 18, 4.3, 7.2); m.box(9, 19, 14, 7.2, 10.4); m.box(11, 19, 17, 10.4, 13.2); m.box(12, 18, 9, 13.2, 15.4);
    m.box(-L + 34, 8, 1.6, 6.6, 7.2); m.box(20, L - 24, 1.6, 6.6, 7.2);
    for (const l of [-24, 38]) { m.spar([l, 0, 4], [l, 0, 25], .8); m.spar([l, 0, 8], [l + 9, 0, 14], .4); m.spar([l, 0, 8], [l - 9, 0, 14], .4); } m.spar([-L + 28, 0, 13], [-L + 28, 0, 24], .6);
    return { ...m, len: 157.6, smoke: [-L + 19, 22.5], tone: 0 }; })(),
  Destroyer: (() => { const m = mesh(), L = 118.4 / 2;
    m.hull([[-L, 2.8, 1.4, 3.2], [-L + 14, 4.6, 4.2, 3.2], [-6, 5.2, 5.2, 3.4], [L - 44, 5.1, 5, 3.6], [L - 43.9, 5.1, 5, 6.2], [L - 18, 3.7, 2.6, 6.9], [L, .4, .1, 8.6]]);
    m.gun(L - 27, 6.4, 6, 1); m.box(L - 43, L - 34, 7.5, 6.2, 10); m.box(L - 42.5, L - 35, 6.4, 10, 13.2); m.box(L - 41, L - 36, 5, 13.2, 15.6); m.box(L - 40, L - 37.5, 3.4, 15.6, 17.4);
    m.tube(L - 50, 1.8, 3.6, 13.2, -2.4); m.tube(-6, 1.7, 3.4, 12.2, -2.2); m.box(L - 60, L - 54, 3, 4, 6.4, 2); m.box(-18, -11, 3, 4, 6.2, 2); m.box(-29, -23, 5, 3.4, 7.8); m.box(-28, -25, 3, 7.8, 10); 
    m.gun(-35, 5.8, 6, -1); m.box(-38, -31, 4.6, 3.2, 5.8); m.gun(-45, 3.2, 6, -1);
    m.spar([L - 46, 0, 6], [L - 47.5, 0, 26], .7); m.spar([L - 43.5, 1.8, 10], [L - 47, 0, 21], .4); m.spar([L - 43.5, -1.8, 10], [L - 47, 0, 21], .4); m.spar([L - 47, -3.5, 20], [L - 47, 3.5, 20], .4); m.spar([-21, 0, 4], [-22, 0, 18], .5); m.spar([L - 47.5, 0, 26], [-22, 0, 18], .1);
    return { ...m, len: 118.4, smoke: [L - 52, 13], tone: 1 }; })(),
  Escort: (() => { const m = mesh(), L = 69.5 / 2;
    m.hull([[-L, 3, 1.5, 3.3], [-L + 8, 4, 3.6, 3.3], [0, 4.3, 4.3, 3.4], [L - 22, 4.2, 4, 3.6], [L - 21.9, 4.2, 4, 5.8], [L - 9, 2.8, 1.7, 6.4], [L, .4, .1, 7.4]]);
    m.gun(L - 13, 6.1, 4.2, 1, 3.6); m.box(L - 27, L - 19, 6.4, 5.4, 8.6); m.box(L - 26, L - 20, 5.4, 8.6, 11.2); m.box(L - 25, L - 21.5, 3.6, 11.2, 12.8);
    m.box(-10, 8, 4.6, 3.4, 5.6); m.tube(-1, 1.6, 5.6, 11, -.6); m.box(-17, -13, 3.4, 3.4, 6); m.gun(-22, 3.4, 4.2, -1, 3.6);
    m.spar([L - 28, 0, 5], [L - 28.6, 0, 20], .6); m.spar([L - 26, 1.6, 8], [L - 28.4, 0, 16], .4); m.spar([L - 26, -1.6, 8], [L - 28.4, 0, 16], .4); m.spar([L - 28.4, -2.6, 16], [L - 28.4, 2.6, 16], .4);
    return { ...m, len: 69.5, smoke: [-1.6, 11], tone: 1 }; })(),
};

// ---- small software renderer: 3x3 samples per art pixel, then snapped to a 6 shade ramp
function drawShipSprite(name, aob, side, rangeYd, ppd, light) {
  const sh = SHIPS[name], L = LIGHTS[light], a = aob * side * Math.PI / 180, sa = Math.sin(a), ca = Math.cos(a);
  const pxm = ppd * 180 / Math.PI / (rangeYd * YD), SS = pxm > 7 ? 1 : pxm > 3.5 ? 2 : 3, k = pxm * SS;
  const w = Math.ceil((sh.len * Math.abs(sa) + 24) * pxm) + 6, hTop = Math.ceil(33 * pxm) + 3, h = hTop + 2;
  const W = w * SS, H = h * SS, z = new Float32Array(W * H).fill(-1e9), s = new Float32Array(W * H), cx = W / 2, cy = hTop * SS;
  const pr = p => [cx + (p[0] * sa - p[1] * ca) * k, cy - p[2] * k, p[0] * ca + p[1] * sa];
  const sl = Math.hypot(...L.sun), sun = L.sun.map(v => v / sl);
  for (const [A, B, D, tone] of sh.T) {
    const [a0, b0, d0] = [pr(A), pr(B), pr(D)];
    const u = [b0[0] - a0[0], a0[1] - b0[1], (b0[2] - a0[2]) * k], v = [d0[0] - a0[0], a0[1] - d0[1], (d0[2] - a0[2]) * k];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const nl = Math.hypot(...n) || 1; n = n.map(q => q / nl); if (n[2] < 0) n = n.map(q => -q);
    const lit = Math.max(0, n[0] * sun[0] + n[1] * sun[1] + n[2] * sun[2]);
    const shade = (tone === 0 ? .35 : tone === 1 ? 2.1 : tone === 3 ? -.9 : 1.1) + (sh.tone && tone === 0 ? .5 : 0) + lit * (tone === 3 ? 1.2 : 2.6) + n[1] * .5; // dark hull and funnel, pale upper works
    const x0 = Math.max(0, Math.floor(Math.min(a0[0], b0[0], d0[0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(a0[0], b0[0], d0[0]))), y0 = Math.max(0, Math.floor(Math.min(a0[1], b0[1], d0[1]))), y1 = Math.min(cy - 1, Math.ceil(Math.max(a0[1], b0[1], d0[1])));
    const den = (b0[1] - d0[1]) * (a0[0] - d0[0]) + (d0[0] - b0[0]) * (a0[1] - d0[1]); if (Math.abs(den) < 1e-6) continue;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + .5, py = y + .5, l0 = ((b0[1] - d0[1]) * (px - d0[0]) + (d0[0] - b0[0]) * (py - d0[1])) / den, l1 = ((d0[1] - a0[1]) * (px - d0[0]) + (a0[0] - d0[0]) * (py - d0[1])) / den, l2 = 1 - l0 - l1;
      if (l0 < 0 || l1 < 0 || l2 < 0) continue; const q = l0 * a0[2] + l1 * b0[2] + l2 * d0[2], i = y * W + x; if (q > z[i]) { z[i] = q; s[i] = shade; }
    }
  }
  const cov = new Float32Array(w * h), sum = new Float32Array(w * h);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (z[i] > -1e8) { const j = (y / SS | 0) * w + (x / SS | 0); cov[j] += 1 / SS / SS; sum[j] += s[i] / SS / SS; } }
  // masts and booms: thinner than an art pixel, so they are drawn as faint pixels, never thicker
  const thin = new Float32Array(w * h);
  for (const [A, B, wd] of sh.lines) { const p = pr(A), q = pr(B), n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])) / SS)); const o = Math.min(1, Math.max(wd > .55 ? .95 : wd > .3 ? .5 : 0, wd * pxm * 1.25)), fat = Math.max(0, Math.round(wd * pxm * .9) - 1); if (o < .12) continue; // masts are always plain to see, because range is read from them
    for (let i = 0; i <= n; i++) { const x = Math.floor((p[0] + (q[0] - p[0]) * i / n) / SS), y = Math.floor((p[1] + (q[1] - p[1]) * i / n) / SS); for (let j = 0; j <= fat; j++) { const X = x + j - (fat >> 1); if (X >= 0 && X < w && y >= 0 && y < h) thin[y * w + X] = Math.max(thin[y * w + X], o); } } }
  return { w, h, hTop, cov, sum, thin, pxm, smokeX: sh.smoke[0] * sa * pxm, smokeY: sh.smoke[1] * pxm };
}

// ---- noise
function h2(x, y) { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; }
function vn(x, y) { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = h2(i, j), b = h2(i + 1, j), c = h2(i, j + 1), d = h2(i + 1, j + 1); return a + (b - a) * u + (c - a + (a - b - c + d) * u) * v; }

const cache = new Map();
function sprite(...k) { const id = k.join(); if (!cache.has(id)) { if (cache.size > 40) cache.clear(); cache.set(id, drawShipSprite(...k)); } return cache.get(id); }

// One ship, drawn at its true size for its range.
function putShip({ D, L, ppd, hy, put, V, t }, S) {
  const sp = sprite(S.ship, Math.round(S.aob), S.side, 1.01 ** Math.round(Math.log(Math.max(S.range, ppd * 57.3 / YD / 14)) / Math.log(1.01)), ppd, V.light), hz = (1 - Math.exp(-S.range * YD * L.hazeK)) * .8, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const ramp = L.ship.map(c => mix(c, L.haze, hz)), ox = Math.round(C + (S.tgtBrg - V.brg) * ppd - sp.w / 2), oy = hy - sp.hTop + 1 + Math.round((S.sink || 0) * sp.pxm);
  const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N && Math.hypot(x - C + .5, y - C + .5) <= RAD, get = (x, y) => { const i = (y * N + x) * 4; return [D[i], D[i + 1], D[i + 2]]; };
  // funnel smoke, trailing aft and thinning out: a soft haze in three steps, not loose dots
  const sx0 = ox + sp.w / 2 + sp.smokeX, sy0 = hy - sp.smokeY + (S.sink || 0) * sp.pxm, len = Math.min(150 * Q, 130 * sp.pxm * Math.max(.25, Math.sin(S.aob * Math.PI / 180)) + 8 * Q);
  for (let i = 0; i < len; i++) { const f = i / len, th = Math.max(Q, (2 + f * 9) * sp.pxm), mid = sy0 - f * 11 * sp.pxm - 1; for (let y = Math.floor(mid - th); y <= mid + th; y++) { const x = Math.round(sx0 - i * S.side); if (!inside(x, y) || y >= hy) continue; const e = Math.abs(y - mid) / th, m = (1 - f) * 1.15 - e * .55 + (vn(i / sp.pxm / 9 - t * .5, (y - mid) / sp.pxm / 5 + 9) - .5) * .8 + (BAYER[(y & 3) * 4 + (x & 3)] - .5) * .12; if (m > .12) put(x, y, mix(get(x, y), ramp[1], m > .75 ? .5 : m > .42 ? .36 : .2)); } }
  for (let y = 0; y < sp.h; y++) for (let x = 0; x < sp.w; x++) {
    const i = y * sp.w + x, X = ox + x, Y = oy + y; if (!inside(X, Y) || Y > hy) continue; const cv = sp.cov[i];
    if (cv > .55) put(X, Y, ramp[Math.max(0, Math.min(5, Math.round(sp.sum[i] / cv - .3)))]);
    else if (cv > .2) put(X, Y, mix(get(X, Y), ramp[1], .6));
    else if (sp.thin[i] > 0) put(X, Y, mix(get(X, Y), ramp[1], sp.thin[i] > .7 ? .95 : sp.thin[i] > .45 ? .7 : .42));
  }
  // The bow wave: a white wedge at his bow. It tells you which end is which, so it is always drawn.
  if (S.slow) return; const sa = Math.sin(S.aob * Math.PI / 180), half = SHIPS[S.ship].len / 2 * sa * sp.pxm, mid = ox + sp.w / 2, bow = mid + half * S.side, white = mix([218, 229, 226], L.haze, hz * .7), away = S.aob > 90;
  const tall = Math.max(1.35 * Q, 2 * sp.pxm), back = Math.max(3 * Q, 14 * sp.pxm * Math.max(.18, sa)), front = Math.max(.7 * Q, 1.4 * sp.pxm);
  for (let i = -front; i <= back; i++) { const x = Math.round(bow - i * S.side), up = i < 0 ? tall * (1 + i / front) : tall * (1 - i / back) ** .8 * (.85 + .3 * vn(i / sp.pxm * .4, t * 4)); for (let y = 0; y < up; y++) if (inside(x, hy - y)) put(x, hy - y, white); if (inside(x, hy + 1)) put(x, hy + 1, white); }
  if (S.aob < 35) for (let i = 0; i < back; i++) { const x = Math.round(bow + i * S.side), up = tall * .8 * (1 - i / back); for (let y = 0; y < up; y++) if (inside(x, hy - y)) put(x, hy - y, white); } // nearly bow on, you see both sides of it
  const wash = hy + Math.max(1, Math.round(Q)); for (let x = Math.round(mid - half * 1.3); x <= mid + half * 1.3; x++) { const f = (x - mid) / Math.max(half, 1) * S.side; if (inside(x, wash) && f < .9 && (f < -.97 || vn(x / Q * .3, t * 2) > .62)) put(x, wash, L.sea[f < -.97 ? 7 : 6]); }
}
// Water thrown up by a shell or a torpedo: a ragged column standing at its true distance.
function plume({ D, L, ppd, hy, put, V }, q) {
  const d = ((q.brg - V.brg + 540) % 360) - 180, px = ppd * 57.3 / q.yards, x0 = C + d * ppd, base = hy + Math.min(120 * Q, 6 / q.yards * 57.3 * ppd), tall = Math.min(260 * Q, q.high * px) * Math.sin(Math.min(1, q.age / 1.2) * 1.57) * Math.max(0, 1 - q.age / q.lasts), wide = Math.max(1.2, q.wide * px), fade = Math.min(1, (1 - q.age / q.lasts) * 1.6);
  if (q.flash && q.age < .3) { const r = Math.max(2, 3 * px); for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y < r * r) { const X = Math.round(x0 + x), Y = Math.round(hy - 6 * px + y); if (Math.hypot(X - C, Y - C) < RAD) put(X, Y, x * x + y * y < r * r * .4 ? [255, 236, 170] : [236, 158, 70]); } }
  if (tall < 1) return;
  for (let y = 0; y <= tall; y++) { const k = y / tall, w = wide * (1 - k * .55) * (.75 + .5 * vn(y / Q * .25, q.age * 6 + q.brg)); for (let x = -w; x <= w; x++) { const X = Math.round(x0 + x), Y = Math.round(base - y); if (X < 0 || Y < 0 || X >= N || Y >= N || Math.hypot(X - C + .5, Y - C + .5) > RAD) continue;
    const e = Math.abs(x) / w, b = BAYER[(Y & 3) * 4 + (X & 3)]; if ((1 - e * .7 - k * .35) * fade + (vn(X / Q * .5, Y / Q * .3 + q.age * 9) - .5) * .6 > b * .8) put(X, Y, L.sea[e > .55 || k > .8 ? 7 : 8]); } }
}

const pack = p => (255 << 24 | p[2] << 16 | p[1] << 8 | p[0]) >>> 0, INK = pack([6, 8, 8]), PACKED = {}; for (const [k, L] of Object.entries(LIGHTS)) PACKED[k] = { sky: L.sky.map(pack), cloud: L.cloud.map(pack), sea: L.sea.map(pack) };
let rim = null, rimFor = 0; // the dark edge of the lens, stippled: worked out once for each size
function edge() { rimFor = N; rim = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const r = Math.hypot(x - C + .5, y - C + .5); if (r > RAD || r < RAD - 26 * Q) continue; const st = Math.floor((r - RAD + 26 * Q) / 26 / Q * 3.2 + BAYER[(y & 3) * 4 + (x & 3)]); if (st > 0) rim.push((y * N + x) * 4, 1 - [0, .28, .52, .74, .9][Math.min(4, st)]); } rim = Float64Array.from(rim); }
// S: {ship, aob, side, range, high, light, brg, tgtBrg}
function renderScope(D, S, t) {
  const L = LIGHTS[S.light], P = PACKED[S.light], fov = S.high ? 8 : 32, ppd = 2 * RAD / fov, hy = Math.round(C + Q * ((S.dip ?? 14) + 1.6 * Math.sin(t * .7) + 1.1 * Math.sin(t * 1.13 + 1)));
  const put = (x, y, c) => { const i = (y * N + x) * 4; D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = 255; };
  const azScale = 1 / ppd, sunX = C + (31 + L.sunAz * (S.high ? .16 : .7) - S.brg) * ppd, wide = S.high ? 1 : .55;
  // Sea, sky and cloud move in patches of STEP art pixels to keep it quick. The light and the dots between shades are worked out for every pixel.
  const STEP = Math.max(1, Math.round(Q)), px32 = new Uint32Array(D.buffer), A = L.sky.length - 1;
  for (let Y = 0; Y < N; Y += STEP) for (let X = 0; X < N; X += STEP) {
    const mx = X + STEP / 2, my = Y + STEP / 2; if (Math.hypot(mx - C, my - C) > RAD + STEP * 2) { for (let y = Y; y < Math.min(N, Y + STEP); y++) px32.fill(INK, y * N + X, y * N + Math.min(N, X + STEP)); continue; }
    const az = S.brg + (mx - C) * azScale, air = Math.min(my, hy - 1), low = Math.max(my, hy); let m = -1, shade = 0, v0 = 0, near = 0;
    if (Y < hy) { const e = (hy - air) / (RAD + 14 * Q), u = az * (S.high ? .42 : .12), w = (hy - air) / 11 / Q, cl = o => vn(u * 1.6 + 7 + t * .004, w * .8 + o) * .55 + vn(u * 4 + 3 + t * .006, w * 1.7 + o * 2) * .29 + vn(u * 10, w * 3.6 + o * 4) * .16; const c0 = cl(0); m = c0 - .56 - Math.max(0, .30 - e) * .9; if (m > 0) shade = (c0 - cl(.22)) * L.up * 7 + m * 3; }
    if (Y + STEP > hy) { const p = (low - hy) / Q, q = Math.log(p + 5), sx = (az - 31) * ppd / Q; near = p / (300 - hy / Q); const n = vn(sx / (7 + p * .42) * wide + t * .10, q * 13 - t * .55) * .58 + vn(sx / (3 + p * .14) * wide - t * .16, q * 27 - t * .8 + 40) * .42, g = Math.exp(-(((mx - sunX) / Q / (22 + p * .5)) ** 2)) * L.glint; v0 = 4.6 - near * 3.6 + (n - .5) * (3.6 + near * 3.4) * Math.min(1, .35 + p / 40) + g * (n > .50 ? 11 : 3.5) + (n > .80 && p > 8 ? 1.6 : 0); }
    for (let y = Y; y < Math.min(N, Y + STEP); y++) for (let x = X; x < Math.min(N, X + STEP); x++) {
      const dx = x - C + .5, dy = y - C + .5; if (dx * dx + dy * dy > RAD * RAD) { px32[y * N + x] = INK; continue; } const b = BAYER[(y & 3) * 4 + (x & 3)];
      if (y < hy) { let c; if (m > .05 * b) { const lit = shade + (b - .5) * .35; c = P.cloud[lit > .62 ? 2 : lit > .22 ? 1 : 0]; } else { const e = (hy - y) / (RAD + 14 * Q), warm = Math.exp(-(((x - sunX) / 120 / Q) ** 2)) * .8; c = P.sky[Math.max(0, Math.min(A, Math.floor((1 - e ** .75) * 7.2 + warm * (L.glint > .1 ? 1 : .3) + (b - .5) * .7)))]; } px32[y * N + x] = c; }
      else px32[y * N + x] = P.sea[Math.max(0, Math.min(8, Math.floor((y - hy < 2 * Q ? 4.6 : v0) + (b - .5) * .45)))];
    }
  }
  const ctx = { D, L, ppd, hy, put, V: S, t };
  for (const o of [...S.ships].sort((a, b) => b.range - a.range)) if (Math.abs(((o.tgtBrg - S.brg + 540) % 360) - 180) < fov * .7 + 12) putShip(ctx, { ...o, tgtBrg: S.brg + ((o.tgtBrg - S.brg + 540) % 360) - 180 });
  for (const q of S.plumes || []) plume(ctx, q);
  if (rimFor !== N) edge(); for (let j = 0; j < rim.length; j += 2) { const i = rim[j], f = rim[j + 1]; D[i] *= f; D[i + 1] *= f; D[i + 2] = D[i + 2] * f + 2 * (1 - f); }
  return { ppd, hy };
}


  // ---- the lens, the water and the lever
  const HOIST = 4, BREAK = .58, CLEAR = .74, ZOOM = 1.5, PX = 2; // seconds to raise; how far up the lens meets the surface, and leaves it
  const lens = document.createElement('canvas'); const lc = lens.getContext('2d'); let im, src, spray = 0, c, k = 0, kv = 0, t = 0, wet = 9, grip = 0, scene = null, W = 600, H = 380;
  // ---- what the lens sees: dark water, the surface sweeping down the glass, then drops running off
  const DEEP = ['#04100f', '#071917', '#0b2422', '#12322e', '#1b433d', '#29574e', '#3d6e62', '#5b8a7b'].map(hex), FOAM = ['#a3b5ae', '#cfd6cb', '#e9ede4'].map(hex);
  let chip; // the graphics chip, if this browser lets us use it
  const shades = { deep: DEEP.flat().map(v => v / 255), foam3: FOAM.flat().map(v => v / 255) };
  function picture() {
    if (chip === undefined) { chip = globalThis.LENS_SLOW ? null : LensGL(LIGHTS, SHIPS, YD); if (!chip) DOT = Math.max(DOT, 2); }
    const fast = chip && chip.draw(N, Q, scene, t, { kv, wet, spray, brk: BREAK, clr: CLEAR, ...shades }); if (fast) return fast; if (chip) { chip = null; DOT = Math.max(DOT, 2); }
    if (!im || im.width !== N) { lens.width = lens.height = N; im = lc.createImageData(N, N); src = new Uint8ClampedArray(N * N * 4); cache.clear(); } view(); return lens;
  }
  // If this computer still can't keep up, use bigger dots rather than let the picture stutter.
  let slow = 0; const pace = dt => { const d = Math.min(dt, .1); slow = d > .03 ? slow + d : Math.max(0, slow - d * 2); if (slow > 1.5 && DOT < 3) { DOT++; slow = 0; } };
  function view() {
    const out = im.data, clear = kv > CLEAR, line = (kv - BREAK) / (CLEAR - BREAK) * 330 - 15;
    if (kv > BREAK) renderScope(src, scene, t);
    if (clear && wet >= 2.6 && !spray) { const R2 = RAD * RAD; for (let y = 0, i = 3; y < N; y++) for (let x = 0; x < N; x++, i += 4) if ((x - C + .5) ** 2 + (y - C + .5) ** 2 > R2) src[i] = 0; out.set(src); lc.putImageData(im, 0, 0); return; } // a dry lens
    const LAST = N - 1, B = BAYER;
    for (let Y = 0; Y < N; Y++) for (let X = 0; X < N; X++) { // x and y are on the 300 wide plan
      const x = X / Q, y = Y / Q, i = (Y * N + X) * 4, r = Math.hypot(x - 149.5, y - 149.5); if (r > 146) { out[i + 3] = 0; continue; } out[i + 3] = 255; const b = B[(Y & 3) * 4 + (X & 3)];
      const edge = kv > BREAK ? line + Math.sin(x * .035 + t * 3.2) * 7 + Math.sin(x * .09 - t * 4.1) * 3.5 + vn(x * .16, t * 5) * 7 : -99;
      let p;
      if (kv > BREAK && (clear || y < edge)) {
        let j = i, shine = 0; // drops and sheets of water bend the picture for a moment
        if (wet < 2.6) { const q = vn(x * .11 + 4, y * .012 - t * 1.5) * .7 + vn(x * .045, y * .02 - t * 2.1 + 30) * .3, cut = .30 + wet * .22 - y / 1900, m = q - cut; // streams run down and thin out
          if (m > 0) { const bend = Math.min(1, m * 5) * 9; const gx = x + (vn(x * .2, y * .05 - t * 3) - .5) * bend * 1.6, gy = y - bend; if (Math.hypot(gx - 149.5, gy - 149.5) < 128) j = (Math.min(LAST, gy * Q | 0) * N + Math.min(LAST, gx * Q | 0)) * 4; shine = m < .035 ? 1 : 0; } }
        p = [src[j], src[j + 1], src[j + 2]];
        if (j !== i) p = p.map((v, n) => shine ? v * .6 + 84 : v * .9 + [10, 20, 19][n]);
        if (spray > 0) { const w = spray * 1.5 - .25 + (y - 150) / 900 + (vn(x * .11 + 9, y * .025 - t * 1.6) - .5) * .8 + (vn(x * .4, y * .07 - t * 4) - .5) * .5; if (w > b) { const q = vn(x * .22, y * .03 - t * 3) * .65 + vn(x * .7, y * .1 - t * 6) * .35; p = q > .6 ? [212, 222, 219] : q > .47 ? [199, 212, 209] : q > .34 ? [186, 202, 200] : [172, 191, 190]; } } // his shell has thrown the sea over the lens
        if (!clear && edge - y < 5 + vn(x * .2, t * 6) * 9) p = FOAM[Math.min(2, h2(X, Y + (t * 14 | 0)) * 3 | 0)];
      } else {
        const lit = Math.min(1, kv / BREAK);
        const up = kv > BREAK ? Math.max(0, 1 - (y - edge) / 150) : (1 - y / 300) * lit, rip = (vn(x * .028 + t * .5, y * .07 - t * 1.1) + vn(x * .07 - t * .8, y * .15) * .6 - .8) * (1 + 3.4 * lit);
        p = DEEP[Math.max(0, Math.min(7, Math.floor(lit * lit * 2.4 + up * 3.6 + rip + b)))];
        if (h2(x / 2 | 0, (y / 2 | 0) + (t * 30 | 0)) > .9985 && kv > .2) p = DEEP[7];
      }
      const e = (r - 120) / 26; if (e > 0 && Math.floor(e * 3.2 + b) > 0 && !(kv > BREAK && (clear || y < edge))) p = p.map(v => v * (1 - e * .8));
      out[i] = p[0]; out[i + 1] = p[1]; out[i + 2] = p[2];
    }
    lc.putImageData(im, 0, 0);
  }

  // ---- the gear
  const box = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const pipe = (x, y, w, h, cols, across) => { const n = cols.length, s = (across ? h : w) / n; cols.forEach((f, i) => across ? box(x, y + i * s, w, Math.ceil(s), f) : box(x + i * s, y, Math.ceil(s), h, f)); };
  const STEEL = ['#1b2224', '#2b3639', '#48575a', '#6d7d7f', '#8f9d9c', '#6d7d7f', '#48575a', '#333f42', '#222b2d', '#161c1e'], GREY = ['#1f282a', '#37454a', '#4c5c60', '#37454a', '#1f282a'], BRASS = ['#5b4415', '#9a7526', '#dcb44c', '#9a7526', '#4a3710'];
  // The lever is its own small picture, so it stays put when the view changes.
  function drawLever(cv) {
    c = cv.getContext('2d'); c.clearRect(0, 0, 40, 62); box(0, 0, 40, 62, '#0b0f10'); box(1, 1, 38, 60, '#48575a'); box(2, 2, 36, 58, '#323e41'); box(17, 7, 6, 48, '#0b0f10');
    for (const x of [4, 34]) for (const y of [4, 56]) box(x, y, 2, 2, '#8f9d9c'); for (let i = 0; i < 4; i++) { box(28 - i, 9 + i, i * 2 + 1, 1, '#e6e9e6'); box(28 - i, 52 - i, i * 2 + 1, 1, '#e6e9e6'); }
    const y = 31 - grip * 17; pipe(17, Math.min(y, 31), 6, Math.abs(y - 31), STEEL.slice(2, 8)); pipe(4, y - 4, 32, 10, BRASS, 1); box(4, y + 6, 32, 1, '#0b0f10');
  }
  function drawScope(rig) {
    c = rig.getContext('2d'); const r = rig.getBoundingClientRect(); W = Math.round(r.width / PX); H = Math.round(r.height / PX); if (rig.width !== W * 2 || rig.height !== H * 2) { rig.width = W * 2; rig.height = H * 2; }
    const e = Math.min(1, k / .2), z = e * e * (3 - 2 * e), full = Math.min(ZOOM, Math.max(W * 1.0, 300) / 300), s = 1 + (full - 1) * z, cx = W / 2, cy = H / 2;
    fitArt(300 * full * PX);
    c.imageSmoothingEnabled = false; c.setTransform(2, 0, 0, 2, 0, 0); box(0, 0, W, H, '#1c2426'); for (let x = cx % 130 - 130; x < W; x += 130) box(x, 0, 2, H, '#12181a');
    c.setTransform(2 * s, 0, 0, 2 * s, 2 * cx, 2 * cy); box(-164, -158, 328, 316, '#0a0e0f'); box(-162, -156, 324, 312, '#39474a'); box(-158, -152, 316, 304, '#263134');
    c.fillStyle = `rgba(4,6,6,${z})`; c.fillRect(-W, -H, 2 * W, 2 * H); c.drawImage(picture(), -150, -150, 300, 300);
    if (kv > CLEAR) { const hair = 1.2 / (PX * s); c.fillStyle = '#0b1010cc'; c.fillRect(-hair / 2, -146, hair, 292); c.fillRect(-146, -hair / 2, 292, hair); c.fillStyle = '#0b1010'; c.font = `600 ${15 / (PX * s)}px Barlow, sans-serif`; c.textBaseline = 'middle'; for (let i = -14; i <= 14; i++) { if (!i) continue; const l = i % 4 ? 2.3 : 4.8; c.fillRect(-l, i * 9.1 - hair / 2, l * 2, hair); if (i % 4 === 0) c.fillText(Math.abs(i), l + 1.5, i * 9.1); } }
    c.setTransform(1, 0, 0, 1, 0, 0); return s;
  }
  // ---- sound: all made here from noise, with no notes in it. A motor whirring behind steel, a cable running, a clunk at each end.
  let ac, hoist, snd = true;
  const hiss = (ctx, f, q, type = 'bandpass') => { const n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; s.loop = true; l.type = type; l.frequency.value = f; l.Q.value = q; g.gain.value = 0; s.connect(l).connect(g).connect(ctx.destination); s.start(); return { s, l, g }; };
  const noise = (f, q, type) => hiss(ac, f, q, type);
  function clunk(ctx, at, loud) { for (const [f, v, len] of [[140, 1.5, .11], [700, .22, .035]]) { const n = hiss(ctx, f, .7, 'lowpass'); n.g.gain.setValueAtTime(0, at); n.g.gain.linearRampToValueAtTime(loud * v, at + .004); n.g.gain.exponentialRampToValueAtTime(.0001, at + len); n.s.stop(at + len + .05); } }
  function motor(ctx, up) {
    const a = ctx.currentTime, f = up ? 430 : 360, parts = [[f, 2.2, .36], [f * 2.3, 2.5, .15], [2600, .8, .035], [150, .7, .22]].map(([hz, q, v]) => { const n = hiss(ctx, hz, q); if (hz < 2000 && hz > 200) { n.l.frequency.setValueAtTime(hz * .45, a); n.l.frequency.linearRampToValueAtTime(hz, a + .7); } n.g.gain.setTargetAtTime(v, a + .05, .16); return n; });
    clunk(ctx, a, .3); return parts;
  }
  function hush() { if (!hoist) return; const h = hoist, a = ac.currentTime; hoist = null; for (const n of h) { n.g.gain.cancelScheduledValues(a); n.g.gain.setTargetAtTime(0, a, .07); if (n.l.frequency.value > 200) n.l.frequency.setTargetAtTime(n.l.frequency.value * .5, a, .15); n.s.stop(a + .7); } if (snd) clunk(ac, a + .02, .22); }
  function hum(up) { if (!snd) return; try { hush(); hoist = motor(ac, up); } catch { /* no sound is fine */ } }
  function splash() { if (!snd || !ac) return; try { const n = noise(900, .5); const a = ac.currentTime; n.g.gain.linearRampToValueAtTime(.3, a + .08); n.g.gain.exponentialRampToValueAtTime(.001, a + 1.5); n.l.frequency.linearRampToValueAtTime(350, a + 1.4); n.s.stop(a + 1.6); } catch { /* fine */ } }


  // What the captain would see from here, now.
  let rise = 0; // she has broken the surface, and the scope stands far too high
  function look(S, ui) {
    { const q = S.splash, age = q ? S.t - q.t - 1.2 : -1, lasts = q ? 1.5 + 3 * (1 - q.yards / HUNTER.guns.blots) : 0; spray = q && q.yards <= HUNTER.guns.blots && age > 0 && age < lasts ? Math.min(1, age * 5, (lasts - age) / 1.3) : 0; if (spray) wet = 0; }
    rise += ((S.broach ? 34 : 0) - rise) * .06;
    const of = (o, ship) => { const a = Sim.aobOf(o, S.own); return { ship, aob: Math.abs(a), side: a < 0 ? -1 : 1, range: Math.max(40, Sim.dist(S.own, o)), tgtBrg: Sim.bearing(S.own, o), slow: o.speed < 1, sink: o.sinkAt ? 1.5 + (S.t - o.sinkAt) * .29 : o.hits ? 1.3 : 0 }; }, plumes = [];
    for (const q of S.torps) if (q.state === 'hit' && S.t - q.hitT < 12) { const o = q.struck === 'escort' ? S.esc : S.tgt, at = Sim.go(o, o.course, q.spot); plumes.push({ brg: Sim.bearing(S.own, at), yards: Sim.dist(S.own, at), age: S.t - q.hitT, high: 60, wide: 9, lasts: 12, flash: 1 }); }
    const p = S.splash; if (p && S.t - p.t < 8) { const b = Sim.bearing(S.own, S.esc); plumes.push({ brg: b, yards: Sim.dist(S.own, S.esc), age: S.t - p.t, high: 0, wide: 1, lasts: 1, flash: 1 }); if (S.t - p.t > 1) plumes.push({ brg: b + p.side / p.yards * 57.3, yards: p.yards, age: S.t - p.t - 1, high: 26, wide: 4, lasts: 5 }); if (p.yards < 400 && S.t - p.t > 1.3 && S.t - p.t < 1.5) wet = .6; }
    return { ships: [of(S.tgt, 'Freighter'), of(S.esc, 'Escort')].filter(o => o.sink < 30), plumes, brg: ui.brg, high: ui.high, light: 'Day', dip: (({ calm: .7, slight: 2.2, heavy: 8 }[S.sea] || 1) * (Math.sin(t * .83) * .7 + Math.sin(t * .47 + 1) * .45) + rise) };
  }
  // Called every frame. Returns how the lens stands.
  function step(S, dt) {
    const was = k, want = S.scope.up ? 1 : 0, moving = k !== want; t += dt; wet += dt; if (k === 1 && dt > 0) pace(dt);
    if (moving) { if (!hoist) hum(!!want); k = Math.max(0, Math.min(1, k + Math.sign(want - k) * dt / HOIST)); if (k === want) hush(); } else if (hoist) hush();
    if (was <= BREAK && k > BREAK) { splash(); wet = 0; } if (k > BREAK && k < CLEAR) wet = 0;
    const over = S.sea === 'heavy' && k === 1 && !S.broach ? Math.max(0, Math.sin(t * .47 + 4) * Math.sin(t * .31) - .86) * 3 : 0; if (kv > CLEAR && k - over <= CLEAR) wet = 0; kv = k - over; // now and then a swell closes over the lens
    return { showing: !!want || k > .42, clear: k > CLEAR && !!want, broke: k > BREAK };
  }
  function draw(cv, S, ui) { scene = look(S, ui); const s = drawScope(cv); ui.px = 292 * s * PX / (ui.high ? 8 : 32); }
  return { step, draw, lever: (cv, g) => { grip = g; drawLever(cv); }, sound: (ctx, on = true) => { ac = ctx; snd = on; }, drop: () => { k = 0; hush(); },
    tall: { target: 30 / .9144, escort: 20 / .9144 } }; // yards from the waterline to the mast tops, as drawn
})();
