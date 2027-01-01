// Throwaway art test: the periscope view as pixel art. Not game code.
// The scene is drawn at 300 x 300 art pixels. The reticle and text go on a separate sharp layer.
const N = 300, C = N / 2, RAD = 146;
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
  const tube = (l, r, h0, h1, rake = 0, t = 1) => { const n = 10; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, p = (x, h, k) => [l + Math.cos(x) * r * 1.35 + k, Math.sin(x) * r, h]; quad(p(a, h0, 0), p(b, h0, 0), p(b, h1, rake), p(a, h1, rake), t); } };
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
const SS = 3;
function drawShipSprite(name, aob, side, rangeYd, ppd, light) {
  const sh = SHIPS[name], L = LIGHTS[light], a = aob * side * Math.PI / 180, sa = Math.sin(a), ca = Math.cos(a);
  const pxm = ppd * 180 / Math.PI / (rangeYd * YD), k = pxm * SS;
  const w = Math.ceil((sh.len * Math.abs(sa) + 24) * pxm) + 6, hTop = Math.ceil(33 * pxm) + 3, h = hTop + 2;
  const W = w * SS, H = h * SS, z = new Float32Array(W * H).fill(-1e9), s = new Float32Array(W * H), cx = W / 2, cy = hTop * SS;
  const pr = p => [cx + (p[0] * sa - p[1] * ca) * k, cy - p[2] * k, p[0] * ca + p[1] * sa];
  const sl = Math.hypot(...L.sun), sun = L.sun.map(v => v / sl);
  for (const [A, B, D, tone] of sh.T) {
    const [a0, b0, d0] = [pr(A), pr(B), pr(D)];
    const u = [b0[0] - a0[0], a0[1] - b0[1], (b0[2] - a0[2]) * k], v = [d0[0] - a0[0], a0[1] - d0[1], (d0[2] - a0[2]) * k];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const nl = Math.hypot(...n) || 1; n = n.map(q => q / nl); if (n[2] < 0) n = n.map(q => -q);
    const lit = Math.max(0, n[0] * sun[0] + n[1] * sun[1] + n[2] * sun[2]);
    const shade = (tone === 0 ? .9 : tone === 1 ? 1.9 : 1.2) + (sh.tone && tone === 0 ? .7 : 0) + lit * 2.6 + n[1] * .5;
    const x0 = Math.max(0, Math.floor(Math.min(a0[0], b0[0], d0[0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(a0[0], b0[0], d0[0]))), y0 = Math.max(0, Math.floor(Math.min(a0[1], b0[1], d0[1]))), y1 = Math.min(cy - 1, Math.ceil(Math.max(a0[1], b0[1], d0[1])));
    const den = (b0[1] - d0[1]) * (a0[0] - d0[0]) + (d0[0] - b0[0]) * (a0[1] - d0[1]); if (Math.abs(den) < 1e-6) continue;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + .5, py = y + .5, l0 = ((b0[1] - d0[1]) * (px - d0[0]) + (d0[0] - b0[0]) * (py - d0[1])) / den, l1 = ((d0[1] - a0[1]) * (px - d0[0]) + (a0[0] - d0[0]) * (py - d0[1])) / den, l2 = 1 - l0 - l1;
      if (l0 < 0 || l1 < 0 || l2 < 0) continue; const q = l0 * a0[2] + l1 * b0[2] + l2 * d0[2], i = y * W + x; if (q > z[i]) { z[i] = q; s[i] = shade; }
    }
  }
  const cov = new Float32Array(w * h), sum = new Float32Array(w * h);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (z[i] > -1e8) { const j = (y / SS | 0) * w + (x / SS | 0); cov[j] += 1 / 9; sum[j] += s[i] / 9; } }
  // masts and booms: thinner than an art pixel, so they are drawn as faint pixels, never thicker
  const thin = new Float32Array(w * h);
  for (const [A, B, wd] of sh.lines) { const p = pr(A), q = pr(B), n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])) / SS)); const o = Math.min(1, Math.max(wd > .3 ? .34 : 0, wd * pxm * 1.25)); if (o < .12) continue;
    for (let i = 0; i <= n; i++) { const x = Math.floor((p[0] + (q[0] - p[0]) * i / n) / SS), y = Math.floor((p[1] + (q[1] - p[1]) * i / n) / SS); if (x >= 0 && x < w && y >= 0 && y < h) thin[y * w + x] = Math.max(thin[y * w + x], o); } }
  return { w, h, hTop, cov, sum, thin, pxm, smokeX: sh.smoke[0] * sa * pxm, smokeY: sh.smoke[1] * pxm };
}

// ---- noise
function h2(x, y) { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; }
function vn(x, y) { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = h2(i, j), b = h2(i + 1, j), c = h2(i, j + 1), d = h2(i + 1, j + 1); return a + (b - a) * u + (c - a + (a - b - c + d) * u) * v; }

const cache = new Map();
function sprite(...k) { const id = k.join(); if (!cache.has(id)) { if (cache.size > 40) cache.clear(); cache.set(id, drawShipSprite(...k)); } return cache.get(id); }

// S: {ship, aob, side, range, high, light, brg, tgtBrg}
function renderScope(D, S, t) {
  const L = LIGHTS[S.light], fov = S.high ? 8 : 32, ppd = 2 * RAD / fov, hy = Math.round(C + (S.dip ?? 14) + 1.6 * Math.sin(t * .7) + 1.1 * Math.sin(t * 1.13 + 1));
  const put = (x, y, c) => { const i = (y * N + x) * 4; D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = 255; };
  const azScale = 1 / ppd, sunX = C + (31 + L.sunAz * (S.high ? .16 : .7) - S.brg) * ppd, wide = S.high ? 1 : .55;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = x - C + .5, dy = y - C + .5, r = Math.hypot(dx, dy); if (r > RAD) { put(x, y, [6, 8, 8]); continue; }
    const b = BAYER[(y & 3) * 4 + (x & 3)], az = S.brg + dx * azScale; let c;
    if (y < hy) {
      const e = (hy - y) / (RAD + 14), warm = Math.exp(-(((x - sunX) / 120) ** 2)) * .8;
      const v = (1 - e ** .75) * 7.2 + warm * (L.glint > .1 ? 1 : .3) - .5; c = L.sky[Math.max(0, Math.min(7, Math.floor(v + .5 + (b - .5) * .7)))];
      const u = az * (S.high ? .42 : .12), w = (hy - y) / 11, cl = (o) => vn(u * 1.6 + 7 + t * .004, w * .8 + o) * .55 + vn(u * 4 + 3 + t * .006, w * 1.7 + o * 2) * .29 + vn(u * 10, w * 3.6 + o * 4) * .16;
      const m = cl(0) - .56 - Math.max(0, .30 - e) * .9;
      if (m > 0) { const lit = (cl(0) - cl(.22)) * L.up * 7 + m * 3 + (b - .5) * .35; if (m > .05 * b) c = lit > .62 ? L.cloud[2] : lit > .22 ? L.cloud[1] : L.cloud[0]; }
    } else {
      const p = y - hy, near = p / (N - hy), q = Math.log(p + 5), sx = (az - 31) * ppd;
      const n = vn(sx / (7 + p * .42) * wide + t * .10, q * 13 - t * .55) * .58 + vn(sx / (3 + p * .14) * wide - t * .16, q * 27 - t * .8 + 40) * .42;
      const g = Math.exp(-(((x - sunX) / (22 + p * .5)) ** 2)) * L.glint;
      let v = 4.6 - near * 3.6 + (n - .5) * (3.6 + near * 3.4) + g * (n > .50 ? 11 : 3.5); if (n > .80) v += 1.6; if (p < 2) v = 4.6;
      c = L.sea[Math.max(0, Math.min(8, Math.floor(v + (b - .5) * .45)))];
    }
    put(x, y, c);
  }
  // target
  const sp = sprite(S.ship, S.aob, S.side, S.range, ppd, S.light), hz = 1 - Math.exp(-S.range * YD * L.hazeK), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const ramp = L.ship.map(c => mix(c, L.haze, hz)), ox = Math.round(C + (S.tgtBrg - S.brg) * ppd - sp.w / 2), oy = hy - sp.hTop + 1;
  const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N && Math.hypot(x - C + .5, y - C + .5) <= RAD, get = (x, y) => { const i = (y * N + x) * 4; return [D[i], D[i + 1], D[i + 2]]; };
  // funnel smoke, a thin stippled trail
  const sx0 = ox + sp.w / 2 + sp.smokeX, sy0 = hy - sp.smokeY, len = Math.min(70, 60 * sp.pxm + 4);
  for (let i = 0; i < len; i++) { const th = Math.max(1, (.8 + i / len * 2.6) * Math.min(1.6, sp.pxm * 1.6)); for (let j = -th; j <= th; j++) { const x = Math.round(sx0 - i * S.side * .9), y = Math.round(sy0 - 1 - i * .16 + j + Math.sin(i * .2 - t) * .8); if (inside(x, y) && y < hy && vn(i * .3 + t * 1.2, j * .6) * (1 - i / len * .8) > BAYER[(y & 3) * 4 + (x & 3)] * .62) put(x, y, mix(get(x, y), ramp[2], .45)); } }
  for (let y = 0; y < sp.h; y++) for (let x = 0; x < sp.w; x++) {
    const i = y * sp.w + x, X = ox + x, Y = oy + y; if (!inside(X, Y) || Y > hy) continue; const cv = sp.cov[i];
    if (cv > .55) put(X, Y, ramp[Math.max(0, Math.min(5, Math.round(sp.sum[i] / cv - .3)))]);
    else if (cv > .2) put(X, Y, mix(get(X, Y), ramp[2], .55));
    else if (sp.thin[i] > 0) put(X, Y, mix(get(X, Y), ramp[1], sp.thin[i] > .7 ? .9 : sp.thin[i] > .45 ? .65 : .42));
  }
  // bow wave and wake line at the waterline
  const half = SHIPS[S.ship].len / 2 * Math.sin(S.aob * Math.PI / 180) * sp.pxm, mid = ox + sp.w / 2;
  for (let x = Math.round(mid - half * 1.25); x <= mid + half * 1.05; x++) { const f = (x - mid) / Math.max(half, 1) * S.side; if (inside(x, hy + 1) && (f > .86 || f < -.95 || h2(x, Math.floor(t * 2)) > .72)) put(x, hy + 1, L.sea[f > .86 ? 7 : 6]); }
  // the dark edge of the lens, stippled
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const r = Math.hypot(x - C + .5, y - C + .5); if (r > RAD || r < RAD - 26) continue; const k = (r - RAD + 26) / 26, d = BAYER[(y & 3) * 4 + (x & 3)], st = Math.floor(k * 3.2 + d); if (st > 0) put(x, y, mix(get(x, y), [6, 8, 8], [0, .28, .52, .74, .9][Math.min(4, st)])); }
  return { ppd, hy, w: 2 * half, sp };
}
if (typeof module !== 'undefined') module.exports = { renderScope, SHIPS, N };
