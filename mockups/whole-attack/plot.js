// Draws the tactical plot: pencil on chart paper. It never shows the truth
// during an attack, only what the crew could know.
globalThis.Plot = (() => {
  const { go, dist, bearing, project, brg3, stamp, KT, fan, intercept, D } = Sim, N = NUMBERS;
  const TURNS = 5, INK = '#23292b', PAPER = '#e9ece8', PRINT = '#2f7560', HAND = '500 15px Jost, Futura, Barlow, sans-serif', RED = '#a83a26', BLUE = '#2f5c8f', GOLD = '#80611a', CALL = '#5a2f7d';
  const yd = n => (Math.round(n / 100) * 100).toLocaleString('en-US');
  const arrowYards = kn => kn * KT * N.turnSeconds * TURNS;

  function size(cv) {
    const r = cv.getBoundingClientRect(), k = devicePixelRatio || 1, w = Math.round(r.width * k), h = Math.round(r.height * k);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, r.width, r.height);
    return { c, w: r.width, h: r.height };
  }
  const toScreen = (v, p) => ({ x: v.w / 2 + (p.x - v.x) * v.k, y: v.h / 2 - (p.y - v.y) * v.k });
  const toWorld = (v, s) => ({ x: v.x + (s.x - v.w / 2) / v.k, y: v.y - (s.y - v.h / 2) / v.k });

  // Put everything that matters on the sheet.
  function fitTo(v, pts, pad = 70) {
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    v.x = (x0 + x1) / 2; v.y = (y0 + y1) / 2;
    v.k = Math.min((v.w - pad * 2) / Math.max(x1 - x0, pad < 50 ? 900 : 1800), (v.h - pad * 2) / Math.max(y1 - y0, pad < 50 ? 900 : 1800));
  }
  function interesting(S) {
    if (S.hunt) { // close in: your boat, him as last heard, and any charges in the water
      const m = S.hunt.marks.findLast(x => !x.lost && S.t - x.t < 30), o = S.own, R = Math.min(1000, Math.max(480, S.hunt.phase === 'listen' ? Hunter.nowYards(S) * .9 : 0)), pts = [{ x: o.x - R, y: o.y - R }, { x: o.x + R, y: o.y + R }, ...S.hunt.charges.filter(k => k.done == null || S.t - k.done < 6)]; if (m) pts.push(go(m, m.brg, Math.min(1500, m.guess * 1.1))); return pts;
    }
    const pts = [S.own, go(S.own, S.orders.course, arrowYards(Math.max(S.orders.speed, 2))), Sim.predict(S, S.orders.course, S.orders.speed, TURNS * N.turnSeconds, 15).pts.at(-1)];
    if (S.sol) { const p = project(S.sol, S.t); pts.push(p, project(S.sol, S.t + 540)); }
    else { const s = S.sonar.at(-1); if (s) pts.push(go(s, s.tgt, 9000)); }
    const e = escortNow(S); if (e && S.t - e.t < 400) pts.push(e);
    return pts;
  }
  // The escort as last known: your newest call on him, or a newer sighting.
  function escortNow(S) {
    const l = S.escSol, m = S.escortMarks.at(-1);
    if (l && (!m || m.t <= l.t + 20)) { const p = S.t - l.t < 360 ? project(l, S.t) : l; return { ...p, t: l.t, sol: l }; }
    return m ? { x: m.x, y: m.y, t: m.t } : null;
  }
  const cross = (c, b, r, col, w) => { line(c, { x: b.x - r, y: b.y - r }, { x: b.x + r, y: b.y + r }, col, w); line(c, { x: b.x + r, y: b.y - r }, { x: b.x - r, y: b.y + r }, col, w); };
  const zigMark = (c, p, col, label) => { c.beginPath(); c.moveTo(p.x, p.y - 7); c.lineTo(p.x + 7, p.y); c.lineTo(p.x, p.y + 7); c.lineTo(p.x - 7, p.y); c.closePath(); c.fillStyle = PAPER; c.fill(); c.strokeStyle = col; c.lineWidth = 2.2; c.stroke(); if (label) text(c, label, p.x - 12, p.y + 14, col, HAND, 'right'); };
  function line(c, a, b, color, w = 1.5, dash = []) { // pencil: one firm stroke, and a lighter one that wanders a little
    c.strokeStyle = color; c.lineWidth = w; c.setLineDash(dash); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); c.setLineDash([]);
    const L = Math.hypot(b.x - a.x, b.y - a.y); if (L < 30 || dash.length && dash[0] < 5) return; const nx = (a.y - b.y) / L, ny = (b.x - a.x) / L, g = c.globalAlpha;
    c.globalAlpha = g * .28; c.lineWidth = w * .8; c.beginPath(); c.moveTo(a.x + nx, a.y + ny); c.quadraticCurveTo((a.x + b.x) / 2 - nx * 1.6, (a.y + b.y) / 2 - ny * 1.6, b.x + nx * .6, b.y + ny * .6); c.stroke(); c.globalAlpha = g;
  }
  function poly(c, pts, color, w, dash = []) { if (pts.length < 2) return; c.strokeStyle = color; c.lineWidth = w; c.setLineDash(dash); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke(); c.setLineDash([]); }
  function text(c, s, x, y, color = INK, font = '500 14px Barlow, sans-serif', align = 'left') {
    c.font = font; c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = PAPER + 'dd'; c.lineWidth = 4; c.strokeText(s, x, y); c.fillStyle = color; c.fillText(s, x, y);
  }
  // A boat-shaped mark, always big enough to read.
  function hull(c, p, course, len, wid, fill, stroke) {
    c.save(); c.translate(p.x, p.y); c.rotate(course * D); c.beginPath();
    c.moveTo(0, -len / 2); c.quadraticCurveTo(wid / 2, -len / 4, wid / 2, 0); c.lineTo(wid / 2, len / 2.4); c.lineTo(-wid / 2, len / 2.4); c.lineTo(-wid / 2, 0); c.quadraticCurveTo(-wid / 2, -len / 4, 0, -len / 2);
    if (fill) { c.fillStyle = fill; c.fill(); } c.strokeStyle = stroke; c.lineWidth = 1.8; c.stroke(); c.restore();
  }
  function ticks(c, v, from, course, kn, color, n = TURNS) {
    for (let i = 1; i <= n; i++) {
      const p = toScreen(v, go(from, course, kn * KT * N.turnSeconds * i)), a = (course + 90) * D, dx = Math.sin(a) * 5, dy = -Math.cos(a) * 5;
      line(c, { x: p.x - dx, y: p.y - dy }, { x: p.x + dx, y: p.y + dy }, color, 2);
      if (kn * KT * N.turnSeconds * v.k > 13) text(c, i, p.x + dx * 2.7, p.y + dy * 2.7, color, '600 14px Barlow, sans-serif', 'center');
    }
  }

  // Old chart paper: a faint grain and darker edges, made once per size.
  let sheet = null;
  function paper(c, w, h) {
    if (!sheet || sheet.w !== w || sheet.h !== h) {
      const t = document.createElement('canvas'); t.width = Math.max(1, Math.round(w)); t.height = Math.max(1, Math.round(h)); const x = t.getContext('2d'), rnd = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(7);
      x.fillStyle = PAPER; x.fillRect(0, 0, w, h);
      for (let i = 0; i < w * h / 260; i++) { x.fillStyle = rnd() < .5 ? '#6f7f7a16' : '#ffffff30'; x.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2.5, 1); }
      for (const f of [.335, .668]) { const g = x.createLinearGradient(w * f - 5, 0, w * f + 5, 0); g.addColorStop(0, '#4a5a5a00'); g.addColorStop(.45, '#4a5a5a14'); g.addColorStop(.55, '#ffffff40'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.fillRect(w * f - 5, 0, 10, h); } // folds
      const e = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .45, w / 2, h / 2, Math.hypot(w, h) * .56); e.addColorStop(0, '#33444600'); e.addColorStop(1, '#3344461c'); x.fillStyle = e; x.fillRect(0, 0, w, h);
      sheet = { t, w, h };
    }
    c.drawImage(sheet.t, 0, 0, w, h);
  }
  function grid(c, v) {
    const step = [500, 1000, 2000, 5000].find(s => s * v.k > 60) || 10000;
    c.strokeStyle = PRINT + '26'; c.lineWidth = 1; c.beginPath();
    const a = toWorld(v, { x: 0, y: v.h }), b = toWorld(v, { x: v.w, y: 0 });
    for (let x = Math.floor(a.x / step) * step; x < b.x; x += step) { const s = toScreen(v, { x, y: 0 }).x; c.moveTo(s, 0); c.lineTo(s, v.h); }
    for (let y = Math.floor(a.y / step) * step; y < b.y; y += step) { const s = toScreen(v, { x: 0, y }).y; c.moveTo(0, s); c.lineTo(v.w, s); }
    c.stroke();
  }
  // The printed maneuvering board, centered on us: range circles, a bearing line
  // every 10 degrees, and a compass ring to read them by.
  function board(c, v, me) {
    const ring = v.k > .09 ? 1000 : 2000, last = 6, rim = ring * last * v.k, line10 = Math.max(rim, 200);
    for (let d = 0; d < 360; d += 10) {
      const s = Math.sin(d * D), n = -Math.cos(d * D), r0 = d % 90 ? d % 30 ? ring * 2 * v.k : ring * v.k : 0;
      c.strokeStyle = PRINT + (d % 30 ? '30' : '5c'); c.lineWidth = 1; c.beginPath(); c.moveTo(me.x + s * r0, me.y + n * r0); c.lineTo(me.x + s * line10, me.y + n * line10); c.stroke();
    }
    for (let i = 1; i <= last; i++) { c.strokeStyle = PRINT + (i % 2 ? '66' : 'a6'); c.setLineDash(i % 2 ? [2, 4] : []); c.lineWidth = i === last ? 1.6 : 1; c.beginPath(); c.arc(me.x, me.y, i * ring * v.k, 0, 7); c.stroke(); }
    c.setLineDash([]); c.strokeStyle = PRINT + 'a6'; c.beginPath();
    for (let d = 0; d < 360; d += v.k > .045 ? 1 : 5) { const s = Math.sin(d * D), n = -Math.cos(d * D), l = d % 10 ? d % 5 ? 4 : 7 : 11; c.moveTo(me.x + s * rim, me.y + n * rim); c.lineTo(me.x + s * (rim + l), me.y + n * (rim + l)); } c.stroke();
    // Bearing figures: on the rim, or pulled in to where you can see them
    for (let d = 0; d < 360; d += 30) {
      const s = Math.sin(d * D), n = -Math.cos(d * D), room = Math.min(s > .01 ? (v.w - 26 - me.x) / s : s < -.01 ? (me.x - 26) / -s : 1e9, n > .01 ? (v.h - 18 - me.y) / n : n < -.01 ? (me.y - 18) / -n : 1e9);
      const q = Math.min(rim + 22, room); if (q > 90) text(c, brg3(d), me.x + s * q, me.y + n * q, PRINT, '600 14px "Barlow Condensed", sans-serif', 'center');
    }
    for (let i = 1; i <= last; i++) if (ring === 1000 || i % 2 === 0 || v.k > .03) { const p = { x: me.x, y: me.y + i * ring * v.k }; if (p.y < v.h - 30) text(c, yd(i * ring), p.x, p.y, PRINT, '600 13px "Barlow Condensed", sans-serif', 'center'); }
  }

  function draw(cv, v, S, ui) {
    const { c, w, h } = size(cv); v.w = w; v.h = h;
    const P = p => toScreen(v, p), me = P(S.own), surfaced = S.own.down < 0.5;
    paper(c, w, h); grid(c, v); board(c, v, me);
    // Where the bow tubes can reach
    if (Sim.atScope(S)) {
      const g = N.torpedo.maxGyro, r = N.torpedo.maxRun * v.k, a0 = (S.own.course - g - 90) * D, a1 = (S.own.course + g - 90) * D;
      c.fillStyle = '#2f5c8f14'; c.strokeStyle = '#2f5c8f55'; c.beginPath(); c.moveTo(me.x, me.y); c.arc(me.x, me.y, r, a0, a1); c.closePath(); c.fill(); c.stroke();
    }
    // Only the newest line, so the sheet stays clean. It was heard up to a minute
    // ago, so a small blue ring shows where your track had him at that moment.
    if (ui.show.sonar && S.hunt) { // the same dotted lines, coming faster now. A few stay, so you can see which way he is drawing
      const L = S.sonar.filter(s => s.hunted && S.t - s.t < 45).slice(-5), R = Math.hypot(w, h) / v.k;
      L.forEach((s, i) => { const age = L.length - 1 - i, a = P(s), e = P(go(s, s.esc, R)); line(c, a, e, GOLD + ['dd', '88', '60', '44', '30'][age], age ? 1.3 : 2, [3, 6]); if (!age) { const d = Math.min(w, h) * .36; text(c, 'sonar on escort', Math.min(w - 70, Math.max(70, a.x + Math.sin(s.esc * D) * d)), a.y - Math.cos(s.esc * D) * d, GOLD, HAND, 'center'); if (!S.tgt.sinkAt) line(c, a, P(go(s, s.tgt, R)), BLUE + '77', 1.2, [3, 6]); } });
    }
    if (ui.show.sonar && !S.hunt && !(ui.fast > 0) && !(S.clearing && S.alarm == null)) S.sonar.slice(-1).forEach(s => {
      const age = 0, al = 'cc', who = s.sight ? 'lookouts ' : 'sonar ', fits = Sim.sonarFit(S, s);
      const lines = [[s.tgt, BLUE, who + stamp(S, s.t) + (fits == null ? '' : Math.abs(fits) <= Sim.sonarSlack(S, s) ? ', fits your track' : `, ${Math.round(Math.abs(fits))}° ${fits > 0 ? 'right' : 'left'} of your track`), .44]];
      if (!age && !S.esc.sinkAt) lines.push([s.esc, GOLD, who + 'on escort', .3]);
      if (fits != null) { const q = P(project(S.sol, s.t)); c.strokeStyle = BLUE; c.lineWidth = 1.8; c.beginPath(); c.arc(q.x, q.y, 6, 0, 7); c.stroke(); }
      for (const [b, col, name, along] of lines) {
        const a = P(s), e = P(go(s, b, 14000)); line(c, a, e, col + al, 1.4, [3, 6]);
        if (!age) { let d = Math.min(Math.hypot(e.x - a.x, e.y - a.y), Math.min(w, h) * along); if (S.sol && col === BLUE) { const t = P(project(S.sol, S.t)), td = Math.hypot(t.x - a.x, t.y - a.y); if (Math.abs(td - d) < 75) d = td > 230 ? td - 95 : td + 95; } const q = { x: a.x + Math.sin(b * D) * d, y: a.y - Math.cos(b * D) * d }; if (q.y > 10 && q.y < h - 10) { const room = name.length * 3.9; text(c, name, Math.min(w - room, Math.max(room, q.x)), q.y, col, HAND, 'center'); } }
      }
    });
    // While you aim at the escort, the target steps back.
    const snap = ui.fan && ui.aim === 'escort'; c.globalAlpha = snap ? .28 : 1;
    // Looks
    if (ui.show.calls) S.looks.forEach((l, i) => {
      const old = S.looks.length - 1 - i, a = P(l.own), b = P(l);
      line(c, a, b, CALL + (old ? '30' : '80'), 1.2);
      cross(c, b, 6, CALL + (old > 2 ? '88' : ''), 2.4);
      if (ui.menu?.who === 'target' && ui.menu.i === i) { c.strokeStyle = CALL; c.lineWidth = 2; c.beginPath(); c.arc(b.x, b.y, 13, 0, 7); c.stroke(); }
      if (old < 4) text(c, (old ? '' : 'your call ') + stamp(S, l.t), b.x + 11, b.y - 10, CALL + (old ? 'aa' : ''), HAND);
    });
    // The plot team's track for him
    if (S.sol && ui.show.track) {
      poly(c, S.sol.line.map(P), RED + '99', 1.6); for (const z of S.sol.line) if (z.zig) zigMark(c, P(z), RED, 'zig ' + stamp(S, z.t));
      const p = project(S.sol, S.t), s = P(p), end = P(project(S.sol, S.t + N.turnSeconds * TURNS));
      line(c, P(S.sol), end, RED, 1.8, [9, 5]); ticks(c, v, p, S.sol.course, S.sol.speed, RED);
      const q = Sim.quality(S).level, rad = [0, 1100, 750, 450, 250][q] * v.k; // a smudge, not a measurement
      c.fillStyle = '#a83a2618'; c.beginPath(); c.arc(s.x, s.y, rad, 0, 7); c.fill();
      hull(c, s, S.sol.course, 26, 10, PAPER, RED); text(c, 'Target, by your plot', s.x + 14, s.y + 16, RED, HAND);
    }
    c.globalAlpha = 1;
    // The escort: quiet until he's after you, or you're aiming at him
    const e = ui.show.escort && !S.esc.sinkAt && escortNow(S);
    if (e) {
      const p = P(e), loud = snap || S.alarm != null, al = loud ? '' : S.t - e.t > 360 ? '66' : 'aa', w = loud ? 2.6 : 1.6;
      if (e.sol && S.t - e.t < 360) { line(c, P(e.sol), P(project(e.sol, S.t + N.turnSeconds)), GOLD + al, w, [5, 5]); hull(c, p, e.sol.course, loud ? 24 : 18, loud ? 9 : 7, PAPER, GOLD + al); }
      else { c.strokeStyle = GOLD + al; c.lineWidth = w; c.beginPath(); c.moveTo(p.x, p.y - 8); c.lineTo(p.x + 7, p.y + 6); c.lineTo(p.x - 7, p.y + 6); c.closePath(); c.stroke(); }
      const l = S.escLooks.at(-1); if (l && e.sol) { const q = P(l); cross(c, q, 4, CALL + (loud ? '' : '99'), 1.8); if (ui.menu?.who === 'escort') { c.strokeStyle = CALL; c.lineWidth = 2; c.beginPath(); c.arc(q.x, q.y, 12, 0, 7); c.stroke(); } }
      if (loud && e.sol && S.t - e.t < 360) ticks(c, v, project(e.sol, S.t), e.sol.course, e.sol.speed, GOLD, 1); text(c, (e.sol ? 'Escort, by your plot ' : 'Escort seen ') + stamp(S, e.t), p.x + 13, p.y - 4, GOLD + (loud ? '' : 'cc'), HAND);
    }
    Table.marks(c, v, S, ui);
    // Us
    poly(c, S.trail.own.map(t => P({ x: t[1], y: t[2] })).concat(me), INK, 2);
    if (!ui.fan) {
      const o = ui.drag || S.orders, tip = P(go(S.own, o.course, arrowYards(o.speed)));
      line(c, me, tip, INK + '66', 1.3, [3, 5]); // the order; the solid curve is what she'll really do
      const way = Sim.predict(S, o.course, o.speed, TURNS * N.turnSeconds).pts; poly(c, way.map(P), INK, 2.4);
      if (o.speed * KT * N.turnSeconds * v.k > 5) for (let i = 1; i <= TURNS; i++) { const q = way[i * N.turnSeconds / 5], s = P(q), a = (q.course + 90) * D, dx = Math.sin(a) * 5, dy = -Math.cos(a) * 5; line(c, { x: s.x - dx, y: s.y - dy }, { x: s.x + dx, y: s.y + dy }, INK, 2); if (o.speed * KT * N.turnSeconds * v.k > 13) text(c, i, s.x + dx * 2.7, s.y + dy * 2.7, INK, '600 14px Barlow, sans-serif', 'center'); }
      c.fillStyle = '#d8b13c'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(tip.x, tip.y, 9, 0, 7); c.fill(); c.stroke();
      if (ui.drag) text(c, `${brg3(o.course)}  ${o.speed} knots`, tip.x + 16, tip.y - 16, INK, '500 19px Jost, Futura, Barlow, sans-serif');
    }
    { const len = Math.max(26, 104 * v.k); hull(c, me, S.own.course, len, Math.max(8, len / 7), surfaced ? INK : PAPER, INK); } // to scale once the plot is close in
    // Planned fan, or torpedoes in the water
    const sol = ui.fan && Sim.aimOn(S, ui.aim);
    if (sol) {
      const p = project(sol, S.t), k = Sim.shotPlan(S, ui.aim);
      if (k.run) for (const off of fan(ui.count, ui.spread, ui.aim)) { const a = intercept(S.own, go(p, Sim.aside(ui.aim, sol, S.own, p), off), sol.course, sol.speed); line(c, me, P(go(S.own, a.course, Math.min(a.run, N.torpedo.maxRun))), k.ok ? INK : '#2c2f3055', 1.6, [2, 4]); }
    }
    for (const k of S.torps) if (k.x != null) { line(c, P({ x: k.x0, y: k.y0 }), P(k), '#2c2f3077', 1.3); const q = P(k); if (k.state !== 'spent') { c.fillStyle = INK; c.beginPath(); c.arc(q.x, q.y, 4, 0, 7); c.fill(); } }
    // Scale
    const sc = [500, 1000, 2000, 5000].find(s => s * v.k > 70) || 10000; line(c, { x: w - 20 - sc * v.k, y: h - 20 }, { x: w - 20, y: h - 20 }, INK, 3); text(c, yd(sc) + ' yards', w - 20, h - 34, INK, '500 14px Barlow, sans-serif', 'right');
  }

  // After the attack: both stories on one sheet.
  function replay(cv, S, zoomed) {
    const { c, w, h } = size(cv), v = { x: 0, y: 0, k: .05, w, h }, P = p => toScreen(v, p), pt = t => ({ x: t[1], y: t[2] });
    const hunts = [...S.hunts, S.hunt].filter(Boolean), t0 = S.looks[0]?.t ?? S.shots[0]?.t ?? hunts[0]?.from ?? 0, near = S.trail.tgt.filter(t => t[0] >= t0 - 60);
    fitTo(v, zoomed && hunts.length ? [...S.trail.own.filter(t => t[0] >= hunts[0].from).map(pt), ...hunts.flatMap(h => h.log.flatMap(l => [l.bet.thought, l.bet.real]))] : [...S.trail.own.map(pt), ...near.map(pt), ...S.looks], 34);
    paper(c, w, h); grid(c, v); poly(c, S.trail.esc.filter(t => !hunts.some(q => t[0] > q.from && t[0] < (q.to ?? 1e9))).map(pt).map(P), GOLD, 1.6, [2, 5]);
    for (const H of hunts) { // his real runs, every charge, and in red where he thought you were against where you were
      poly(c, H.path.map(pt).map(P), GOLD, zoomed ? 2.4 : 1.6); for (const k of H.bursts) { const q = P(k); c.fillStyle = INK; c.beginPath(); c.arc(q.x, q.y, zoomed ? 5 : 2.5, 0, 7); c.fill(); }
      if (zoomed) for (const l of H.log) { const a = P(l.bet.thought), b = P(l.bet.real); line(c, a, b, RED, 1.5, [4, 4]); cross(c, a, 6, RED, 3); c.fillStyle = INK; c.beginPath(); c.arc(b.x, b.y, 4, 0, 7); c.fill(); text(c, 'run ' + stamp(S, l.t), a.x + 10, a.y - 10, INK, HAND); }
    }
    poly(c, S.trail.tgt.map(pt).map(P), RED, 2.6); poly(c, S.trail.own.map(pt).map(P), INK, 2.4);
    for (const l of S.looks) {
      const a = P(l), b = P(l.truth); line(c, a, b, '#5a2f7d99', 1.3, [2, 3]); c.fillStyle = RED; c.beginPath(); c.arc(b.x, b.y, 3.5, 0, 7); c.fill();
      line(c, { x: a.x - 5, y: a.y - 5 }, { x: a.x + 5, y: a.y + 5 }, CALL, 2); line(c, { x: a.x + 5, y: a.y - 5 }, { x: a.x - 5, y: a.y + 5 }, CALL, 2);
      text(c, stamp(S, l.t), a.x + 9, a.y - 8, CALL, HAND);
    }
    if (S.sol) { poly(c, S.sol.line.map(P), CALL, 1.8, [7, 5]); for (const z of S.sol.line) if (z.zig) zigMark(c, P(z), CALL, 'you: ' + stamp(S, z.t)); }
    for (const z of S.tgt.zigs) { const p = z >= near[0]?.[0] && S.path.find(q => q[0] >= z); if (p) zigMark(c, P({ x: p[1], y: p[2] }), RED, 'zig ' + stamp(S, z)); }
    for (const l of S.escLooks) cross(c, P(l), 4, GOLD, 2);
    for (const k of S.torps) if (k.x != null) { line(c, P({ x: k.x0, y: k.y0 }), P(k), '#2c2f3099', 1.2); if (k.state === 'hit') { const q = P(k); c.fillStyle = '#d8b13c'; c.strokeStyle = RED; c.lineWidth = 2; c.beginPath(); c.arc(q.x, q.y, 7, 0, 7); c.fill(); c.stroke(); } }
    const [a, b, e] = [S.own, S.tgt, S.esc]; hull(c, P(a), a.course, 22, 7, INK, INK); hull(c, P(b), b.course, 24, 9, RED, RED); hull(c, P(e), e.course, 16, 6, GOLD, GOLD);
    S.shots.filter(s => s.who === 'target').forEach((s, i) => { const q = P(s.real); text(c, i ? `salvo ${i + 1}` : 'he was here when you fired', q.x + 10, q.y + 12, RED, '500 13px Barlow, sans-serif'); c.strokeStyle = RED; c.lineWidth = 2; c.beginPath(); c.arc(q.x, q.y, 6, 0, 7); c.stroke(); });
  }
  // The spread, to scale, against the ship it has to hit.
  function spreadView(cv, count, spread, cover, who) {
    const { c, w, h } = size(cv), esc = who === 'escort', L = Sim.shape(who).length, k = (w - 40) / (esc ? 170 : 330), mid = w / 2, y = 34, f = fan(count, spread, who);
    c.fillStyle = PAPER; c.fillRect(0, 0, w, h);
    if (esc) { hull(c, { x: mid, y }, 180, 44, N.escort.beam * k, '#80611a33', GOLD); text(c, `bow on, only ${N.escort.beam} yards wide`, 8, y - 22, GOLD, '500 13px Barlow, sans-serif'); }
    else { hull(c, { x: mid, y }, 90, L * k, 20, '#a83a2633', RED); text(c, 'bow', mid + L * k / 2 + 6, y, RED, '500 13px Barlow, sans-serif'); text(c, `${L} yards long`, mid, y - 22, RED, '500 13px Barlow, sans-serif', 'center'); }
    for (const o of f) { const x = mid + o * k; line(c, { x, y: h - 24 }, { x, y: y - 6 }, INK, 2); c.fillStyle = INK; c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x - 4, y - 4); c.lineTo(x + 4, y - 4); c.fill(); }
    if (cover.width) { const a = mid - cover.width / 2 * k, b = mid + cover.width / 2 * k; line(c, { x: a, y: h - 20 }, { x: b, y: h - 20 }, INK, 1.5); }
    text(c, count > 1 ? `${Math.round(cover.width)} yards of spread` : esc ? 'one torpedo at his bow' : 'one torpedo at his middle', mid, h - 9, INK, HAND, 'center');
  }
  return { draw, replay, spreadView, CALL, BLUE, RED, GOLD, fitTo, interesting, toWorld, toScreen, arrowYards, stamp, size, hull, yd, TURNS };
})();
