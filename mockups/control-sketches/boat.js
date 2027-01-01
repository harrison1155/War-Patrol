// The boat from the side, drawn once in code at her real proportions, for the ballast view now and the boat's rooms later.
// Everything is in feet: x runs from the stern (0) to the bow (312), y runs up from the keel (0).
// SOURCE: The Fleet Type Submarine, chapter 4 and plates A-1, A-3, A-4, A-5 and A-6 (maritime.org/doc/fleetsub/chap4.php): the tanks, their
// order, their sizes, the deck 24 ft and the top of the periscope shears 47 ft above the keel. Where each tank starts and ends,
// fore and aft, was measured off the manual's side view (project copy: navy-manual-side-view.jpg). Their heights are simplified. It shows a 1946 boat.
globalThis.Boat = (() => {
  const LONG = 312, TALL = 54, LOW = -4, S = 5; // S: picture dots to a foot
  const curve = pts => x => { let i = 1; while (i < pts.length - 1 && x > pts[i][0]) i++; const [a, p] = pts[i - 1], [b, q] = pts[i], t = Math.max(0, Math.min(1, (x - a) / (b - a))), m = j => j < 1 || j >= pts.length - 1 ? (pts[Math.min(j + 1, pts.length - 1)][1] - pts[Math.max(j - 1, 0)][1]) / (pts[Math.min(j + 1, pts.length - 1)][0] - pts[Math.max(j - 1, 0)][0]) : (pts[j + 1][1] - pts[j - 1][1]) / (pts[j + 1][0] - pts[j - 1][0]), h = b - a, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * p + (t3 - 2 * t2 + t) * h * m(i - 1) + (3 * t2 - 2 * t3) * q + (t3 - t2) * h * m(i); };
  const deck = curve([[0, 15.5], [6, 18.6], [24, 21.4], [70, 23.2], [150, 24], [215, 25], [265, 27.4], [300, 30.4], [312, 31.4]]);
  const keel = curve([[0, 14.5], [10, 11.6], [28, 7.6], [52, 3.4], [78, .7], [104, 0], [200, 0], [250, 0], [268, .9], [282, 4.2], [294, 10], [303, 17.6], [309, 25.4], [312, 31.2]]);
  // kind: main (flooded to dive, blown to surface), trim (fore and aft balance), aux (overall weight), and the three special tanks
  const TANKS = [
    { id: 'buoy', kind: 'main', a: 286.5, b: 307, lo: 17, hi: 29.4 }, { id: 'ftrim', kind: 'trim', a: 260, b: 280, lo: 1, hi: 9 }, { id: 'm1', kind: 'main', a: 237, b: 255, lo: 1, hi: 10 },
    { id: 'm2a', kind: 'main', a: 200, b: 209, lo: 1, hi: 19 }, { id: 'neg', kind: 'neg', a: 193.7, b: 199.3, lo: 1, hi: 11 }, { id: 'm2c', kind: 'main', a: 181, b: 193, lo: 1, hi: 19 },
    { id: 'safe', kind: 'safe', a: 165, b: 169, lo: 1, hi: 19 }, { id: 'aux', kind: 'aux', a: 155, b: 164.3, lo: 1, hi: 19 },
    { id: 'm6a', kind: 'main', a: 114.5, b: 127, lo: 1, hi: 19 }, { id: 'm6c', kind: 'main', a: 100, b: 114, lo: 1, hi: 19 }, { id: 'm7', kind: 'main', a: 40.5, b: 60, lo: 2, hi: 11 }, { id: 'atrim', kind: 'trim', a: 14, b: 24, lo: 8, hi: 18.5 },
  ];
  const ROOMS = { aft: { name: 'Maneuvering', a: 61.5, b: 80, lo: 5, hi: 19 }, fwd: { name: 'Forward battery', a: 210.5, b: 236, lo: 5, hi: 20 } }; // opened up only when she's flooding there
  const PLANES = { bow: [273, 20], stern: [9, 12.6] }, SCREW = [21, 6.2], SCOPE = [[187, 47], [190.5, 47]];
  const rnd = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); }, sm = t => t * t * (3 - 2 * t);
  const val = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = sm(x - i), v = sm(y - j); return (rnd(i, j) * (1 - u) + rnd(i + 1, j) * u) * (1 - v) + (rnd(i, j + 1) * (1 - u) + rnd(i + 1, j + 1) * u) * v; };
  let art;
  function picture() {
    if (art) return art; const W = LONG * S, H = (TALL - LOW) * S, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), im = c.createImageData(W, H), o = im.data;
    for (let px = 0; px < W; px++) {
      const x = (px + .5) / S, D = deck(x), K = keel(x), slab = Math.max(K + 1, D - 5.5 - Math.max(0, x - 262) * .05), mid = K + (slab - K) * .56;
      for (let py = Math.max(0, Math.floor((TALL - D - .5) * S)); py < Math.min(H, Math.ceil((TALL - K) * S)); py++) {
        const y = TALL - (py + .5) / S; if (y > D || y < K) continue; const cover = Math.min(1, (D - y) * S + .3, (y - K) * S + .3);
        let l; if (y > slab) l = .60 + .05 * (y - slab) / (D - slab); else { const n = (y - mid) / (y > mid ? slab - mid : mid - K); l = y > mid ? .66 - .07 * n * n + .1 * Math.exp(-(((n - .55) / .28) ** 2)) : .66 - .46 * (1 - Math.sqrt(Math.max(0, 1 - n * n))) - .1 * -n; }
        // plates, welds, wear: fine and quiet
        const row = Math.floor((y + 1.2) / 4.3), sx = x + row * 7.3, join = Math.min(sx % 15, 15 - sx % 15), lap = Math.abs((y + 1.2) % 4.3 - 2.15); l += (rnd(Math.floor(sx / 15), row) - .5) * .035;
        if (join < .12) l -= .07; if (lap > 2.06) l -= .05; l += (val(x * .35, y * .5) - .5) * .05 + (val(x * 1.9, y * .22 + 9) - .5) * .05 + (rnd(px, py) - .5) * .022;
        if (y > D - .45) l += .17; else if (y > D - 1) l -= .05; if (Math.abs(y - slab) < .16) l -= .16;
        const warm = Math.max(0, val(x * .9 + 40, y * .16) - .68) * (y < slab ? .5 : .25); // thin rust streaks below the openings
        // free-flooding slots in the casing
        if (x > 30 && x < 292) { const s = (x % 3.2) / 3.2, yy = (y - slab - 1.1) / .8; if (yy > 0 && yy < 1 && s > .2 && s < .74) l = .13; } if (x > 262 && x < 300 && Math.abs(y - (D - 10.4)) < .5 && x % 2.6 < 1.3) l = .15;
        const i = (py * W + px) * 4, v = Math.max(.05, l) * 190; o[i] = v * (.70 + warm * .75); o[i + 1] = v * (.84 + warm * .05); o[i + 2] = v * (.90 - warm * .35); o[i + 3] = 255 * cover;
      }
    }
    c.putImageData(im, 0, 0); c.setTransform(S, 0, 0, -S, 0, TALL * S); c.lineJoin = c.lineCap = 'round';
    const grad = (a, b, ...cs) => { const g = c.createLinearGradient(a, 0, b, 0); cs.forEach((q, i) => g.addColorStop(i / (cs.length - 1), q)); return g; }, shape = (pts, f) => { c.beginPath(); pts.forEach(p => p.length === 2 ? c.lineTo(...p) : c.quadraticCurveTo(...p)); c.closePath(); c.fillStyle = f; c.fill(); }, line = (w, f, ...pts) => { c.beginPath(); pts.forEach(p => c.lineTo(...p)); c.lineWidth = w; c.strokeStyle = f; c.stroke(); }, rod = (x, lo, hi, w) => { c.fillStyle = grad(x - w / 2, x + w / 2, '#39464a', '#93a3a5', '#57676b', '#263033'); c.fillRect(x - w / 2, lo, w, hi - lo); };
    c.globalCompositeOperation = 'destination-over'; // what stands behind the casing
    c.translate(15.5, 0); rod(171.5, 24, 47, 1.7); rod(175, 24, 47, 1.7); rod(167.6, 24, 44, .8); rod(164.9, 24, 42.5, .55); c.globalCompositeOperation = 'source-over';
    // bridge and fairwater, as cut down in 1942 and 1943: a gun platform each side of the shears
    shape([[150, 23.6], [151.5, 30], [189, 30.4], [193, 27.5, 194.5, 24.2]], grad(150, 195, '#4f6065', '#66787c', '#71848789', '#7c8f92', '#6b7d81', '#414f53')); shape([[150, 23.6], [151.5, 30], [189, 30.4], [193, 27.5, 194.5, 24.2]], grad(150, 195, '#4f6065', '#63757a', '#6d8084', '#798c8f', '#697b7f', '#425054'));
    shape([[163.5, 30], [164, 35.6], [180.5, 36], [184.6, 35.4, 185, 30.3]], grad(163, 185, '#55666b', '#6f8286', '#7f9194', '#4c5b5f')); c.fillStyle = '#1d2629'; for (let x = 153; x < 189; x += 3.1) c.fillRect(x, 25.1, 1.7, .75); line(.35, '#a5b4b5', [151.4, 30.1], [163.6, 30.2]); line(.4, '#a9b8b8', [164, 35.8], [180.5, 36.1]); line(.35, '#a5b4b5', [185, 30.4], [189, 30.5]); for (const x of [178.2, 180.6, 182.7]) { c.fillStyle = '#20292c'; c.fillRect(x, 33.4, 1.1, .9); } line(.22, '#39464a', [156, 24.5], [156, 29.5]); line(.22, '#39464a', [173, 30.6], [173, 35.2]);
    for (const q of [[151.6, 156, 160, 163.6], [185.4, 188.8]]) { const top = 33.5; for (const x of q) line(.24, '#6c7c80', [x, 30.2], [x, top]); line(.2, '#7c8c90', [q[0], top], [q.at(-1), top]); line(.16, '#6c7c80', [q[0], 31.9], [q.at(-1), 31.9]); }
    line(.9, '#5a6a6e', [157, 30.2], [157, 32.8]); line(.5, '#738488', [157.4, 32.8], [151.2, 34.9]); line(.9, '#5a6a6e', [187.2, 30.4], [187.2, 32.6]); line(.5, '#738488', [186.8, 32.6], [193, 34.5]); // 20 mm guns
    shape([[169.6, 36], [169.9, 46.5], [176.9, 46.5], [177.3, 36]], '#4b5a5ecc'); rod(171.5, 35.8, 47.2, 1.6); rod(175, 35.8, 47.2, 1.6); for (const y of [39, 42, 45]) line(.28, '#7d8d90', [169.4, y], [177.2, y]); c.fillStyle = '#7d8d90'; c.fillRect(165.9, 43.4, 3.6, 1.5);
    c.translate(-15.5, 0); shape([[128.6, 23.7], [129, 25.6], [135, 25.6], [135.6, 23.8]], '#5c6c70'); shape([[130.2, 25.5], [130, 28.6], [134.4, 28.6], [134.6, 25.5]], '#6d7e82'); line(.75, '#7a8b8e', [131, 27.5], [116.5, 28.7]); line(1.15, '#65767a', [133.4, 27.3], [127, 27.8]); // the deck gun, trained aft
    line(.13, '#8b9a9c77', [309, 32], [191.5, 46]); line(.13, '#8b9a9c77', [184.5, 46], [8, 20]); for (const [x, w] of [[44, 3], [93, 3], [231, 4], [256, 3]]) { c.fillStyle = '#56666a'; c.fillRect(x, deck(x) - .1, w, .7); }
    for (const [y, x] of [[13.6, 289], [10.6, 285], [7.6, 281]]) { line(.3, '#1f292c', [x, y], [x + 8.5, y + 1.1]); line(.18, '#98a7a8', [x, y + .5], [x + 8.5, y + 1.6]); } c.fillStyle = '#313d40'; c.fillRect(295, 24.5, 3.6, 2.2); // torpedo tube doors, anchor
    line(.9, '#46555a', [52, 4.8], [24, 6.4]); line(.6, '#46555a', [27, 6.4], [30, 9.4]); // shaft and strut
    c.globalCompositeOperation = 'destination-over'; shape([[4, 13.4], [2.2, 11], [2, 2.2], [4, .8], [12.5, 1], [14, 3], [14.4, 11.5]], grad(2, 14.4, '#39474b', '#5b6c70', '#4a595d')); c.globalCompositeOperation = 'source-over';
    return art = { cv, W, H };
  }
  // A tank's own outline, held inside the hull. Used to fill it and to cut its window in the plating.
  const inside = (t, x) => [Math.max(t.lo, keel(x) + 1.1), Math.min(t.hi, deck(x) - 1.6)];
  function outline(c, t) { c.beginPath(); for (let x = t.a; x < t.b; x += 1) c.lineTo(x, inside(t, x)[1]); c.lineTo(t.b, inside(t, t.b)[1]); for (let x = t.b; x > t.a; x -= 1) c.lineTo(x, inside(t, x)[0]); c.lineTo(t.a, inside(t, t.a)[0]); c.closePath(); }
  return { LONG, TALL, LOW, S, TANKS, ROOMS, PLANES, SCREW, SCOPE, deck, keel, picture, outline, inside };
})();
