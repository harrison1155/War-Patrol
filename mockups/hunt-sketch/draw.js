// Draws the hunt in chunky pixels, 360 by 216, then puts sharp lettering on top.
globalThis.HuntArt = (() => {
  const W = 360, HH = 216, D = Math.PI / 180, art = document.createElement('canvas'); art.width = W; art.height = HH;
  const c = art.getContext('2d'), R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const bits = []; // cork, paint and spray inside the boat
  let dark = 0, last = 0, was = '';

  // ---- the sea ----
  let PY = .35; const PX = .15; // art pixels in a foot, down and across
  function rel(S, p) { const dx = p.x - S.x, dy = p.y - S.y, s = Math.sin(S.course * D), o = Math.cos(S.course * D); return { along: dx * s + dy * o, off: dx * o - dy * s }; }
  function sea(S, top, mid, t) {
    const y0 = Math.round(top - S.depth * PY), cols = ['#3d7480', '#326673', '#295965', '#214c59', '#1a404c', '#143540', '#102b35', '#0c222b', '#091a22'];
    R(0, 0, W, HH, '#9fb0ae'); for (let i = 0; i < 4; i++) R(0, y0 - 46 + i * 12, W, 12, ['#a3b3b0', '#aab8b3', '#b3beb7', '#bcc4bb'][i]);
    cols.forEach((col, i) => { const y = y0 + i * 18; R(0, y, W, i === 8 ? HH : 18, col); if (i) for (let x = (i % 2) * 2; x < W; x += 4) R(x, y - 1, 2, 1, col); });
    for (let i = 0; i < 7; i++) { const x = (i * 61 + Math.sin(t * .2 + i) * 8) % W; c.fillStyle = '#9fd0cc0d'; c.beginPath(); c.moveTo(x, y0); c.lineTo(x + 16, y0); c.lineTo(x - 20, y0 + 110); c.lineTo(x - 50, y0 + 110); c.fill(); }
    for (let x = 0; x < W; x += 3) { const w = Math.round(Math.sin(x * .09 + t * 1.3) * 1.2 + Math.sin(x * .23 - t) * .8); R(x, y0 + w, 3, 2, '#d5e2dc'); R(x, y0 + w + 2, 3, 2, '#5b919a'); }
    for (let i = 0; i < 46; i++) { const x = (hash(i) * W - t * (2 + S.speed * 2.2) * (.5 + hash(i + 9))) % W; R(x < 0 ? x + W : x, y0 + 8 + hash(i + 50) * (HH - y0), 1, 1, '#7fb0b030'); }
    return y0;
  }
  function escort(S, y0, t) { // you only hear him, so he's a shape and not a picture
    const q = rel(S, S.e), x = Math.round(W / 2 + q.along * PX), a = .3 + .7 * S.e.near, f = Math.cos((S.e.course - S.course) * D) >= 0 ? 1 : -1;
    c.globalAlpha = a; const P = (dx, dy, w, h, col) => R(f > 0 ? x + dx : x - dx - w, y0 + dy, w, h, col), k = '#1d2629', g = '#39464a';
    P(-26, -5, 52, 5, k); P(24, -7, 5, 4, k); P(-25, 0, 48, 3, '#16323b'); P(-4, -12, 12, 7, g); P(0, -17, 6, 5, k); P(-14, -11, 5, 6, g); P(3, -26, 1, 9, k); P(-18, -18, 1, 13, k); P(14, -8, 6, 3, g); P(-24, -7, 7, 2, g);
    const loud = S.phase === 'listen' ? 0 : 1; if (loud) for (let i = 0; i < 14; i++) P(-28 - i * 4 - (t * 40 % 4), -1 + (i % 2), 3, 2, '#e6efe9');
    // his sound, as rings. Close rings mean fast screws
    c.strokeStyle = '#e8d9a0'; c.lineWidth = 1; const n = loud ? 5 : 2; for (let i = 0; i < n; i++) { const r = ((t * (loud ? 34 : 12) + i * 90 / n) % 90); c.globalAlpha = a * .5 * (1 - r / 90); c.beginPath(); c.arc(x - 20 * f, y0 + 3, r + 4, .15, Math.PI - .15); c.stroke(); } c.globalAlpha = 1;
  }
  function charges(S, y0, hullTop, hullBottom, mid) {
    const yOf = d => d < S.depth ? hullTop - (S.depth - d) * PY : hullBottom + (d - S.depth) * PY;
    for (const k of S.charges) {
      const q = rel(S, k), x = W / 2 + q.along * PX, y = Math.max(y0, yOf(k.depth)), far = Math.min(1, Math.abs(q.off) / 420);
      c.globalAlpha = 1 - far * .7;
      if (k.burst == null) { for (let i = 1; i < 9; i++) { const yy = y - 4 - i * 4; if (yy > y0) R(x + Math.round(Math.sin(i * 2 + S.t * 6)), yy, i % 3 ? 1 : 2, 2, '#c5dcda'); } R(x - 2, y - 3, 5, 7, '#0b1215'); R(x - 1, y - 2, 1, 5, '#6d7d80'); }
      else {
        const a = S.t - k.burst, r = Math.min(30, 9 + a * 55) * (1 - far * .5);
        if (a < .09 && !calm) { R(0, 0, W, HH, '#eef6ee'); }
        if (a < .5) { c.fillStyle = a < .18 ? '#fff6d6' : '#cfe6e2'; c.beginPath(); c.arc(Math.round(x), Math.round(y), r, 0, 7); c.fill(); }
        for (let i = 0; i < 40; i++) { const h = hash(i + k.x), life = a * (8 + h * 14), sx = (hash(i * 3 + k.y) - .5) * (r * 1.7 + a * 5), yy = y + (hash(i * 7) - .5) * r * 1.4 - life; if (yy > y0 && a < 3 + h * 6) R(x + sx, yy, h > .6 ? 3 : 2, h > .6 ? 3 : 2, h > .5 ? '#d9ebe7' : '#8fbcbd'); }
        if (a > 1 && a < 7) for (let i = 0; i < 16; i++) R(x + (hash(i) - .5) * 60, y0 - hash(i + S.t * 9 | 0) * (a < 2.5 ? 16 : 5), 3, 3, '#edf4ef');
      }
      c.globalAlpha = 1;
    }
  }
  function smallBoat(S, y, t) { // to scale: a 312 foot boat
    const x = W / 2; R(x - 42, y - 2, 86, 5, '#0a1114'); R(x - 48, y - 1, 8, 3, '#0a1114'); R(x + 44, y - 1, 5, 3, '#0a1114'); R(x - 6, y - 7, 15, 5, '#0a1114'); R(x - 1, y - 10, 2, 3, '#0a1114'); R(x - 42, y - 2, 86, 1, '#2f5059');
    for (let i = 0; i < S.speed * 2; i++) R(x - 52 - hash(i + (t * 8 | 0)) * S.speed * 5, y - 2 + hash(i * 5 + (t * 8 | 0)) * 5, 2, 1, '#9cc4c4');
    for (let i = 0; i < S.leaks * 3; i++) R(x - 10 + hash(i) * 20, y - 8 - (t * 9 + i * 7) % 40, 1, 1, '#c9dedb');
  }

  // ---- inside ----
  const SKIN = '#c99a78', INK = '#12181a';
  function man(x, f, { shirt = '#5f7487', legs = '#2f3b46', cap, seat, face = 1, phones, tense, S, hold }) {
    const jolt = S.shake > .5 ? 1 : 0, duck = tense ? 2 : 0, up = tense && !seat ? 1 : 0, h = seat ? 20 : 29, y = f - h + duck + jolt;
    if (!seat) { R(x - 4, f - 12, 9, 12, INK); R(x - 3, f - 12, 3, 11, legs); R(x + 1, f - 12, 3, 11, legs); } else { R(x - 4, f - 8, 10, 4, INK); R(x - 3, f - 8, 8, 3, legs); R(x + (face > 0 ? 3 : -4), f - 6, 3, 6, legs); R(x - 3, f - 4, 6, 1, '#7a6a48'); R(x - 1, f - 3, 2, 3, '#4b4b42'); }
    R(x - 5, y + 7, 11, 12 - duck, INK); R(x - 4, y + 8, 9, 10 - duck, shirt); R(x + (face > 0 ? -4 : 3), y + 8, 2, 10 - duck, '#0002');
    R(x - 3, y, 7, 8, INK); R(x - 2, y + 1, 5, 6, SKIN); R(x - 2, y + 1, 5, 2, cap || '#3a2a20'); if (cap) R(x + (face > 0 ? 2 : -3), y + 3, 2, 1, INK); R(x + (face > 0 ? 2 : -2), y + 4 - up, 1, 1, INK);
    if (phones) { R(x - 3, y - 1, 7, 1, '#111'); R(x - 1, y + 3, 2, 3, '#111'); }
    const ay = y + 10; if (tense || hold) { R(x + (face > 0 ? 4 : -8), ay - (tense ? 3 : 0), 5, 2, shirt); R(x + (face > 0 ? 8 : -9), ay - (tense ? 4 : 0), 2, 3, SKIN); }
  }
  // The conning tower over the control room, cut open. Bow to the right.
  function rooms(S, x, y, t) { // 176 by 86: tower at the top, x is the left edge
    const tense = S.phase === 'blind' || S.shake > .15, tx = x + 46, wall = '#66756f', wall2 = '#57655f', pipe = '#859189', steel = '#2a3335';
    R(tx - 3, y, 92, 41, '#0c1214'); R(tx, y + 3, 86, 36, wall); R(x - 3, y + 38, 182, 49, '#0c1214'); R(x, y + 41, 176, 42, wall);
    for (let i = 0; i < 9; i++) R(x + i * 20, y + 41, 1, 42, wall2); for (let i = 0; i < 4; i++) R(tx + 10 + i * 22, y + 3, 1, 36, wall2);
    for (const [px, py, pw] of [[x, y + 43, 176], [x, y + 47, 120], [tx, y + 5, 86]]) { R(px, py, pw, 2, pipe); R(px, py + 2, pw, 1, '#47534e'); } for (let i = 0; i < 6; i++) R(x + 12 + i * 29, y + 42, 3, 4, '#a7573f');
    // tower: sonar stack, periscope, helm
    R(tx + 2, y + 16, 14, 22, steel); R(tx + 4, y + 18, 6, 6, '#a9b8a8'); R(tx + 11, y + 19, 2, 2, '#d8b13c'); R(tx + 4, y + 27, 9, 2, '#566'); man(tx + 23, y + 38, { S, seat: 1, face: -1, phones: 1, tense, shirt: '#6a7f92' });
    R(tx + 41, y - 2, 5, 40, '#9aa5a3'); R(tx + 42, y - 2, 1, 40, '#d2d9d5'); R(tx + 38, y + 22, 11, 7, steel); man(tx + 54, y + 38, { S, face: -1, cap: '#c9bd94', shirt: '#b8a878', legs: '#a39468', tense });
    R(tx + 76, y + 14, 9, 13, steel); { const a = S.order.rudder * .8 + S.course * D; c.strokeStyle = '#c9a04a'; c.lineWidth = 1; c.beginPath(); c.arc(tx + 78.5, y + 26.5, 6, 0, 7); c.moveTo(tx + 78.5 - Math.cos(a) * 6, y + 26.5 - Math.sin(a) * 6); c.lineTo(tx + 78.5 + Math.cos(a) * 6, y + 26.5 + Math.sin(a) * 6); c.stroke(); } man(tx + 68, y + 38, { S, face: 1, hold: 1, shirt: '#5f7487', tense: S.shake > .5 });
    // ladder and hatch
    R(tx + 33, y + 38, 12, 4, '#1a2224'); for (let i = 0; i < 10; i++) R(tx + 35, y + 42 + i * 4, 7, 1, '#a7b0ab'); R(tx + 34, y + 41, 1, 42, '#a7b0ab'); R(tx + 42, y + 41, 1, 42, '#a7b0ab');
    // control room: chart table, board of lights, diving stand
    R(x + 8, y + 66, 30, 3, '#8a6a42'); R(x + 10, y + 64, 24, 2, '#dfe2d6'); R(x + 11, y + 69, 2, 14, '#4b3a26'); R(x + 34, y + 69, 2, 14, '#4b3a26'); man(x + 46, y + 83, { S, face: -1, shirt: '#b8a878', legs: '#a39468', tense });
    R(x + 54, y + 52, 20, 13, steel); for (let i = 0; i < 12; i++) R(x + 56 + (i % 6) * 3, y + 54 + (i / 6 | 0) * 4, 2, 2, '#4fae6a');
    R(x + 148, y + 50, 24, 33, steel); c.fillStyle = '#e3e6da'; c.beginPath(); c.arc(x + 160, y + 59, 7.5, 0, 7); c.fill(); { const a = (S.depth / 400 * 300 - 150) * D; c.strokeStyle = '#a02a1a'; c.beginPath(); c.moveTo(x + 160, y + 59); c.lineTo(x + 160 + Math.sin(a) * 6, y + 59 - Math.cos(a) * 6); c.stroke(); }
    for (const px of [126, 140]) { man(x + px, y + 83, { S, seat: 1, face: 1, hold: 1, shirt: px > 130 ? '#6a7f92' : '#58697a', tense }); c.strokeStyle = '#b9c0ba'; c.beginPath(); c.arc(x + px + 11.5, y + 73.5, 4, 0, 7); c.stroke(); }
    man(x + 112, y + 83, { S, face: 1, cap: '#c9bd94', shirt: '#b8a878', legs: '#a39468', tense });
    const wet = Math.round(S.water / 100 * 30); if (wet) { R(x, y + 83 - wet, 176, wet, '#2f6c7acc'); for (let i = 0; i < 176; i += 4) R(x + i, y + 82 - wet + Math.round(Math.sin(i + t * 3) * .6), 4, 1, '#a5d0d0'); }
    for (let i = 0; i < Math.min(4, S.leaks); i++) for (let k = 0; k < 16; k++) { const u = (hash(k + i * 31) + t * 2.4) % 1; R(x + 90 + i * 22 - u * 16, y + 46 + u * u * 36, 1, 2, '#cfe6e6'); }
    for (const [lx, ly] of [[x + 28, y + 49], [x + 92, y + 49], [tx + 30, y + 8]]) { R(lx, ly, 4, 2, dark > .55 ? '#565b52' : '#fff3cf'); }
    return { x0: x, y0: y };
  }
  function light(S, x, y, k, dt) { // k is the size the rooms are drawn at
    if (S.shake > .8) dark = 1; else dark = Math.max(S.hull < 45 ? .5 : S.phase === 'blind' ? .22 : .1, dark - dt * .5);
    const fl = dark > .3 && Math.random() < .25 ? -.25 : 0; c.fillStyle = `rgba(6,10,14,${Math.max(0, Math.min(.86, dark * .85 + fl))})`; c.fillRect(x, y + 41 * k, 176 * k, 42 * k); c.fillRect(x + 46 * k, y + 3 * k, 86 * k, 36 * k);
    if (dark > .5) { c.fillStyle = '#e8b45a30'; for (const [a, b] of [[60, 62], [118, 62], [88, 20]]) { c.beginPath(); c.arc(x + a * k, y + b * k, 22 * k, 0, 7); c.fill(); } } // hand lanterns
    if (S.shake > .5 && bits.length < 160) for (let i = 0; i < 7; i++) bits.push({ x: x + Math.random() * 176 * k, y: y + 43 * k, v: 10 + Math.random() * 30, life: 2.4, c: Math.random() < .5 ? '#c8a878' : '#dfe4dc' });
    for (const b of bits) { b.life -= dt; b.y += b.v * dt; if (b.life > 0 && b.y < y + 83 * k) R(b.x + Math.sin(b.life * 9) * 2, b.y, 2, 2, b.c); } for (let i = bits.length; i--;) if (bits[i].life <= 0) bits.splice(i, 1);
  }
  function bigHull(S, x, y, t) { // the boat as the hero of the picture. The length is squeezed
    const k = '#10191c', e = '#34474c'; R(x - 62, y + 42, 300, 41, k); R(x - 84, y + 48, 24, 28, k); R(x - 100, y + 55, 18, 14, k); R(x + 238, y + 47, 16, 30, k); R(x + 254, y + 53, 10, 18, k); R(x - 62, y + 40, 302, 3, e); R(x - 62, y + 83, 300, 3, '#0a1113'); R(x + 30, y + 30, 122, 11, k); R(x + 30, y + 29, 122, 1, e);
    R(x - 110, y + 46, 12, 6, e); R(x - 110, y + 72, 12, 6, e); const p = Math.abs(Math.sin(t * S.speed * 1.6)) * 11; R(x - 104, y + 62 - p, 3, p * 2, '#a58a4a');
    for (const px of [-48, -20, 190, 216]) { R(x + px, y + 47, 20, 31, '#1b272a'); R(x + px + 2, y + 49, 16, 2, '#2c3b3f'); }
    for (let i = 0; i < S.speed * 3; i++) R(x - 112 - hash(i + (t * 10 | 0)) * S.speed * 8, y + 50 + hash(i * 5 + (t * 10 | 0)) * 26, 2, 1, '#9cc4c4');
  }

  // ---- the whole picture ----
  function draw(cv, S, view, now) {
    if (view !== was) { was = view; bits.length = 0; } PY = view === 'both' ? .3 : .35;
    const dt = Math.min(.1, now - last || 0); last = now; const t = now, q = calm ? 0 : Math.min(1, S.shake); c.setTransform(1, 0, 0, 1, 0, 0);
    const jx = Math.round((Math.random() - .5) * 9 * q), jy = Math.round((Math.random() - .5) * 9 * q); let marks = null;
    if (view === 'sea') { c.setTransform(1, 0, 0, 1, jx, jy); const by = 150, y0 = sea(S, by - 3, by, t); escort(S, y0, t); smallBoat(S, by, t); charges(S, y0, by - 2, by + 3); marks = { y0, top: by - 2, bottom: by + 3 }; }
    else if (view === 'conn') { R(0, 0, W, HH, '#0a1012'); c.setTransform(2, 0, 0, 2, 4 + jx, 30 + jy); rooms(S, 0, 0, t); c.setTransform(1, 0, 0, 1, jx, jy); light(S, 4, 30, 2, dt); }
    else { c.setTransform(1, 0, 0, 1, jx, jy); const x = 92, y = 118, y0 = sea(S, y, 0, t); escort(S, y0, t); charges(S, y0, y, y + 86); bigHull(S, x, y, t); rooms(S, x, y, t); light(S, x, y, 1, dt); marks = { y0, top: y, bottom: y + 86 }; }
    const r = cv.getBoundingClientRect(), k = devicePixelRatio || 1, w = Math.round(r.width * k), h = Math.round(r.height * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const g = cv.getContext('2d'), z = w / W; g.imageSmoothingEnabled = false; g.drawImage(art, 0, 0, w, h);
    const fs = Math.max(13 * k, 5.2 * z); g.font = `600 ${fs}px "Barlow Condensed","Arial Narrow",sans-serif`; g.textBaseline = 'middle'; const word = (s, x, y, al = 'left', col = '#eef2ea') => { g.textAlign = al; g.lineWidth = fs / 4; g.strokeStyle = '#0a1316cc'; g.lineJoin = 'round'; g.strokeText(s, x * z, y * z); g.fillStyle = col; g.fillText(s, x * z, y * z); };
    if (marks) { const yOf = d => d <= S.depth ? marks.top - (S.depth - d) * PY : marks.bottom + (d - S.depth) * PY;
      for (const d of [100, 200, 300]) { const y = yOf(d); if (y < 212 && Math.abs(d - S.depth) > 14) { g.fillStyle = '#e8efe655'; g.fillRect(0, y * z, 9 * z, k); word(d + ' ft', 11, y); } } word(`you, ${Math.round(S.depth)} ft`, 349, (marks.top + marks.bottom) / 2 + (view === 'both' ? 0 : 9), 'right', '#f0cf6a'); }
  }
  return { draw };
})();
