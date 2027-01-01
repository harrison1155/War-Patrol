// The ballast view: a drawing of the boat on the same paper as the plot, in the manner of a Navy damage drawing.
globalThis.BallastView = (() => {
  const INK = '#23292b', BLUE = '#2f5c8f', RED = '#a83a26', GREEN = '#2f7560', GOLD = '#80611a', rad = Math.PI / 180, F = (w, s) => `${w} ${s}px Jost, Futura, Barlow, sans-serif`;
  // Along the boat, 0 is the stern and 1 is the bow. Room order from docs/research/boat-rooms.md; widths are for reading, not to scale.
  const ROOMS = [[.06, .155, 'After torpedo'], [.155, .285, 'Maneuvering'], [.285, .38, 'After engine'], [.38, .47, 'Fwd engine'], [.47, .60, 'After battery'], [.60, .71, 'Control'], [.71, .84, 'Fwd battery'], [.84, .955, 'Fwd torpedo']];
  const TANKS = [[.10, .20, 'After trim', 'aft'], [.49, .575, 'Auxiliary', 'mid'], [.585, .655, 'Safety', 'safe'], [.665, .735, 'Negative', 'neg'], [.845, .935, 'Forward trim', 'fwd']];
  function draw(cv, b, O, info, t) {
    const { c, w, h } = Plot.size(cv), E = Ballast, H = E.trimWeight(b), text = (s, x, y, f, col = INK, al = 'left') => { c.font = f; c.fillStyle = col; c.textAlign = al; c.fillText(s, x, y); }; c.textBaseline = 'middle';
    c.fillStyle = '#e9ece8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2f756018'; c.lineWidth = 1; c.beginPath(); for (let x = 30.5; x < w; x += 30) { c.moveTo(x, 0); c.lineTo(x, h); } for (let y = 30.5; y < h; y += 30) { c.moveTo(0, y); c.lineTo(w, y); } c.stroke();
    // Depth tape, the same height as the sheet
    const top = 46, bot = h - 34, Y = d => top + (bot - top) * Math.min(1, d / 450), x0 = 60; c.strokeStyle = INK; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x0, top); c.lineTo(x0, bot); for (let d = 0; d <= 450; d += 10) { c.moveTo(x0, Y(d)); c.lineTo(x0 - (d % 50 ? 5 : 11), Y(d)); } c.stroke();
    for (let d = 0; d <= 450; d += 50) text(d, x0 - 15, Y(d), F(500, 14), INK, 'right'); text('Depth, feet', 14, 20, F(500, 15)); c.fillStyle = '#a83a2622'; c.fillRect(x0, Y(300), 9, bot - Y(300)); text('test depth', x0 + 14, Y(300), F(500, 14), RED);
    c.strokeStyle = GOLD; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, Y(O.depth)); c.lineTo(x0 + 16, Y(O.depth)); c.stroke(); if (Math.abs(O.depth - b.depth) > 16) text('ordered', x0 + 20, Y(O.depth), F(500, 14), GOLD);
    if (info.layer) { c.strokeStyle = BLUE; c.lineWidth = info.layer.kind === 'sharp' ? 3 : 1.5; c.setLineDash([9, 5]); c.beginPath(); c.moveTo(x0 - 11, Y(info.layer.depth)); c.lineTo(w, Y(info.layer.depth)); c.globalAlpha = .55; c.stroke(); c.setLineDash([]); c.globalAlpha = .05; c.fillStyle = BLUE; c.fillRect(x0, Y(info.layer.depth), w, h); c.globalAlpha = 1; text(`${info.layer.kind === 'sharp' ? 'good' : 'weak'} layer`, w - 14, Y(info.layer.depth) - 11, F(500, 14), BLUE, 'right'); }
    for (const d of info.set) { c.fillStyle = RED; c.beginPath(); c.arc(x0 - 5, Y(d), 5, 0, 7); c.fill(); } if (info.set.length) text('● where his charges were set', 14, h - 8, F(500, 14), RED);
    c.fillStyle = INK; const yb = Y(b.depth); c.beginPath(); c.moveTo(x0 + 1, yb); c.lineTo(x0 + 13, yb - 7); c.lineTo(x0 + 13, yb + 7); c.fill(); const way = b.rate > .12 ? 'sinking' : b.rate < -.12 ? 'rising' : 'steady'; text(`${Math.round(b.depth)} ft, ${way}`, x0 + 18, yb, F(500, 17));
    // Where he is, so this sheet never floats free of the plot
    const small = w < 560, R = 34, rx = w - 62, ry = 52; c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.arc(rx, ry, R, 0, 7); c.stroke(); c.save(); c.translate(rx, ry); c.rotate(info.course * rad); c.beginPath(); c.moveTo(0, -15); c.quadraticCurveTo(6, -4, 4, 13); c.lineTo(-4, 13); c.quadraticCurveTo(-6, -4, 0, -15); c.stroke(); c.restore();
    if (info.esc != null) { const a = info.esc * rad, s = Math.sin(a), q = -Math.cos(a); c.strokeStyle = GOLD; c.lineWidth = 2.5; c.beginPath(); c.moveTo(rx + s * (R - 9), ry + q * (R - 9)); c.lineTo(rx + s * (R + 11), ry + q * (R + 11)); c.stroke(); }
    text(info.esc == null ? 'Sonar deaf' : 'Escort ' + Sim.brg3(info.esc), rx, ry + R + 20, F(500, 15), GOLD, 'center');

    // The boat, turned to her real angle about her middle
    const L = Math.min(w - (small ? 30 : 190), 760), hh = L * .078, cx = small ? w / 2 : w / 2 + 50, cy = h * (small ? .5 : .47), P = (u, v) => [(u - .5) * L, v * hh], poly = (pts, fill, line) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...P(...p)) : c.moveTo(...P(...p))); if (fill) { c.fillStyle = fill; c.fill(); } if (line) c.stroke(); };
    c.save(); c.translate(cx, cy); c.strokeStyle = '#23292b55'; c.setLineDash([6, 5]); c.lineWidth = 1; c.beginPath(); c.moveTo(-L / 2 - 12, 0); c.lineTo(L / 2 + 12, 0); c.stroke(); c.setLineDash([]); c.rotate(-b.angle * rad);
    c.strokeStyle = INK; c.lineWidth = 1.6; c.lineJoin = 'round';
    // conning tower, scopes, deck
    poly([[.60, -1.05], [.605, -2.2], [.69, -2.2], [.715, -1.05]], '#f4f6f3', 1); for (const x of [.64, .662]) { c.beginPath(); c.moveTo(...P(x, -2.2)); c.lineTo(...P(x, x === .662 && info.scope ? -4.3 : -2.9)); c.stroke(); }
    c.beginPath(); c.moveTo(...P(.015, -.75)); c.quadraticCurveTo(...P(.06, -1.2), ...P(.14, -1.2)); c.lineTo(...P(.90, -1.3)); c.quadraticCurveTo(...P(.97, -1.35), ...P(1.0, -1.25)); c.quadraticCurveTo(...P(.995, .2), ...P(.95, 1.0)); c.quadraticCurveTo(...P(.90, 1.75), ...P(.80, 1.8)); c.lineTo(...P(.20, 1.8)); c.quadraticCurveTo(...P(.08, 1.5), ...P(.015, .1)); c.closePath(); c.fillStyle = '#dfe4df'; c.fill(); c.stroke();
    // rudder, screws, planes: turned to what the planesmen are doing
    poly([[.03, .2], [.0, .3], [.0, 1.4], [.03, 1.4]], '#c9d0ca', 1); const spin = Math.sin(t * b.v * 1.2); c.beginPath(); c.ellipse(...P(.055, 1.05), 3, hh * .5 * (.45 + .55 * Math.abs(spin)), 0, 0, 7); c.fillStyle = '#9aa5a0'; c.fill(); c.stroke();
    for (const [x, y, s] of [[.085, .45, 1], [.90, -.55, -1]]) { c.save(); c.translate(...P(x, y)); c.rotate(-s * Math.max(-.45, Math.min(.45, (b.angle - b.own) * .05))); c.fillStyle = INK; c.fillRect(-15, -2.5, 30, 5); c.restore(); }
    // rooms, with water standing in the low end
    for (const [a, e, name] of ROOMS) {
      poly([[a, -1], [e, -1], [e, .8], [a, .8]], '#f4f6f3', 1); const wet = b.wet[ROOMS.findIndex(r => r[2] === name)] || 0;
      if (wet > 300) { const lev = Math.min(.95, wet / 24000) * 1.8, sl = Math.tan(b.angle * rad) * (e - a) * L / 2 / hh; c.save(); c.beginPath(); c.rect(...P(a, -1), (e - a) * L, 1.8 * hh); c.clip(); c.fillStyle = '#2f5c8f77'; c.beginPath(); c.moveTo(...P(a, .8 - lev - sl)); c.lineTo(...P(e, .8 - lev + sl)); c.lineTo(...P(e, .9)); c.lineTo(...P(a, .9)); c.fill(); c.restore(); }
    }
    const room = ROOMS[Object.keys(b.wet).at(-1) ?? 1]; for (const at of b.open) { const room = ROOMS[at]; const [x, y] = P((room[0] + room[1]) / 2, -1); c.strokeStyle = BLUE; c.lineWidth = 1.5; for (let i = -2; i <= 2; i++) { const n = 1, l = (.5 + .8 * n) * hh; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + i * 7, y + l * .3, x + i * 11 + Math.sin(t * 9 + i * 2) * 2, y + l); c.stroke(); } c.strokeStyle = RED; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - 7, y - 7); c.lineTo(x + 7, y + 7); c.moveTo(x + 7, y - 7); c.lineTo(x - 7, y + 7); c.stroke(); }
    // the men: each mark is ten of them
    c.fillStyle = INK; for (let i = 0; i < 8; i++) { const r = (ROOMS[i][0] + ROOMS[i][1]) / 2, mover = b.men > 0 ? i < 5 : i > 2, goal = b.men > 0 ? .86 + i * .018 : .08 + (i - 3) * .018, x = mover ? r + (goal - r) * Math.abs(b.men) : r, [px, py] = P(x, .8); c.beginPath(); c.arc(px, py - 15, 3, 0, 7); c.fill(); c.fillRect(px - 2.2, py - 11, 4.4, 11); }
    // tanks along the keel
    const level = { aft: .5 - b.trim / E.B.trimMax / 2, fwd: .5 + b.trim / E.B.trimMax / 2, mid: Math.max(.04, Math.min(1, .5 + b.mid / 40000)), safe: 1 - E.airLift(b) / E.B.safety, neg: b.neg / E.B.negative };
    c.strokeStyle = INK; c.lineWidth = 1.6; for (const [a, e, , k] of TANKS) { const [x, y] = P(a, .92), tw = (e - a) * L, th = .78 * hh; c.fillStyle = '#f4f6f3'; c.fillRect(x, y, tw, th); c.fillStyle = BLUE + 'aa'; c.fillRect(x, y + th * (1 - level[k]), tw, th * level[k]); c.strokeRect(x, y, tw, th); }
    if (b.pumping) { c.strokeStyle = RED; c.lineWidth = 2.5; c.setLineDash([7, 6]); c.lineDashOffset = -t * 30; c.beginPath(); c.moveTo(...P((room[0] + room[1]) / 2, .72)); c.lineTo(...P(.657, .72)); c.lineTo(...P(.657, 3.1)); c.stroke(); c.setLineDash([]); c.lineDashOffset = 0; }
    if (b.hiss || b.bubble) { c.strokeStyle = BLUE; c.lineWidth = 1.3; for (let i = 0; i < 12; i++) { const a = (t * .5 + i / 12) % 1, [x, y] = P(.62 + Math.sin(i * 5) * .03, 1.7); c.globalAlpha = 1 - a; c.beginPath(); c.arc(x + Math.sin(a * 9 + i) * 8, y - a * (b.bubble ? 260 : 40), 2 + a * 4, 0, 7); c.stroke(); } c.globalAlpha = 1; }
    // labels stay upright
    c.restore(); const put = (u, v) => { const [x, y] = P(u, v), q = -b.angle * rad; return [cx + x * Math.cos(q) - y * Math.sin(q), cy + x * Math.sin(q) + y * Math.cos(q)]; };
    if (!small) { for (const [a, e, name] of ROOMS) { const [x, y] = put((a + e) / 2, -.62); const s = name.split(' '); s.length > 1 ? (text(s[0], x, y - 7, F(500, 13), INK, 'center'), text(s[1], x, y + 7, F(500, 13), INK, 'center')) : text(name, x, y, F(500, 13), INK, 'center'); }
      TANKS.forEach(([a, e, name], i) => { const [x, y] = put((a + e) / 2, 2.3 + (i === 2 ? .55 : 0)); text(name, x, y, F(500, 14), BLUE, 'center'); }); }
    const dir = Math.abs(b.angle) < .8 ? 'Level' : `${Math.round(Math.abs(b.angle))}° ${b.angle > 0 ? 'up' : 'down'} by the bow`, hot = Math.abs(b.angle) > 17; text(dir, small ? w - 14 : 130, small ? 128 : 22, F(500, small ? 17 : 22), hot ? RED : INK, small ? 'right' : 'left');
    if (b.bubble) text('Bubble rising', ...put(.62, -3.4), F(500, 16), RED, 'center');
    // The one comparison that matters: her extra weight against what speed and angle can carry
    const gx = small ? 96 : cx - L / 2 + 20, gw = small ? w - 120 : Math.min(L - 40, 620), gy = h - 74, k = gw / 30000, can = Math.min(30000, E.holds(b)), hv = Math.max(0, Math.min(30000, H)), over = H > can + 300;
    text(`Extra weight, ${H < -700 ? 'light by ' : ''}${(Math.round(Math.abs(H) / 500) * 500).toLocaleString('en-US')} lb`, gx, gy - 16, F(500, 16), over ? RED : INK); text(`Speed and angle can hold ${(Math.round(can / 500) * 500).toLocaleString('en-US')} lb`, gx, gy + 42, F(500, 16), GREEN);
    c.fillStyle = '#23292b18'; c.fillRect(gx, gy, gw, 24); c.fillStyle = over ? RED : BLUE; c.fillRect(gx, gy, hv * k, 12); c.fillStyle = GREEN; c.fillRect(gx, gy + 12, can * k, 12); c.strokeStyle = INK; c.lineWidth = 1.2; c.strokeRect(gx, gy, gw, 24);
  }
  return { draw };
})();
