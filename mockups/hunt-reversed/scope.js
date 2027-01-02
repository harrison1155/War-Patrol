// The periscope: ships are simple boxes placed in true perspective, so the
// angle on the bow and the size you see are honest.
globalThis.Scope = (() => {
  const { D, diff, norm, bearing, dist, brg3 } = Sim, N = NUMBERS, EYE = N.scope.eyeHeight;
  // Shapes in yards: [ahead, starboard] outlines, with bottom and top heights.
  const box = (a0, a1, half, z0, z1, tone) => ({ pts: [[a1, -half], [a1, half], [a0, half], [a0, -half]], z0, z1, tone });
  const SHIPS = {
    freighter: {
      hull: { pts: [[70, 0], [52, 9.5], [-60, 9.5], [-69, 5], [-69, -5], [-60, -9.5], [52, -9.5]], z0: 0, z1: 7, tone: .30 },
      deck: [{ pts: [[70, 0], [52, 9.5], [44, 9.5], [44, -9.5], [52, -9.5]], z0: 7, z1: 10, tone: .33 }, box(-68, -54, 6, 7, 9.5, .33), box(4, 17, 7, 7, 15, .46), box(-13, 4, 6.5, 7, 11, .42), box(9, 16, 7.5, 15, 18, .5), box(-7, -1, 2.4, 11, 23, .2)],
      masts: [[38, N.freighter.mastHeight], [-38, N.freighter.mastHeight - 1.5]], cranes: [[38, 14], [-38, 14]], smoke: true,
    },
    escort: {
      hull: { pts: [[37, 0], [24, 4.4], [-35, 4.2], [-37, 3], [-37, -3], [-35, -4.2], [24, -4.4]], z0: 0, z1: 4, tone: .34 },
      deck: [{ pts: [[37, 0], [24, 4.4], [14, 4.4], [14, -4.4], [24, -4.4]], z0: 4, z1: 6, tone: .36 }, box(5, 13, 3, 6, 12, .48), box(-6, -1, 1.8, 4, 11, .24), box(-22, -14, 2.5, 4, 7, .4)],
      masts: [[4, N.escort.mastHeight]], cranes: [],
    },
  };
  let far = 14000; // how fast ships fade with range today
  const SKY = [176, 190, 192], SEA = [74, 96, 98];
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)), css = a => `rgb(${a})`;

  function draw(cv, S, ui, time) {
    const { c, w, h } = Plot.size(cv), R = Math.min(w, h) / 2 - 8, cx = w / 2, cy = h / 2;
    ui.R = R; const fov = ui.high ? N.scope.highDegrees : N.scope.lowDegrees, px = 2 * R / fov; ui.px = px;
    c.save(); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.clip();
    if (!ui.visible) { c.fillStyle = '#0c1211'; c.fillRect(cx - R, cy - R, 2 * R, 2 * R); c.restore(); c.fillStyle = '#7f8b88'; c.font = '500 18px Barlow, sans-serif'; c.textAlign = 'center'; c.fillText(ui.note || '', cx, cy); return; }
    far = N.sky[S.sky].haze; const rough = N.sea[S.sea].bob;
    const bob = (Math.sin(time * 1.1) + .5 * Math.sin(time * 1.9 + 1) * (rough > 1)) * .05 * rough * px * (ui.high ? 1 : 1.6), hor = cy + bob ;
    const g = c.createLinearGradient(0, cy - R, 0, hor); g.addColorStop(0, S.sky === 'clear' ? '#7f9fae' : '#9aa5a6'); g.addColorStop(1, css(SKY)); c.fillStyle = g; c.fillRect(cx - R, cy - R, 2 * R, hor - cy + R + 1);
    const s = c.createLinearGradient(0, hor, 0, cy + R); s.addColorStop(0, '#87999a'); s.addColorStop(.12, css(SEA)); s.addColorStop(1, '#2d4244'); c.fillStyle = s; c.fillRect(cx - R, hor, 2 * R, cy + R - hor);
    for (let i = 0; i < 26; i++) { // swell lines slide past as you turn
      const y = hor + 6 + (i / 26) ** 1.7 * (cy + R - hor), sp = 60 + i * 9, off = (-(ui.brg * px * .9) + i * 137 + time * (4 + i)) % (sp * 4);
      c.strokeStyle = `rgba(200,215,212,${.10 + i * .004})`; c.lineWidth = (1 + i / 16) * (.6 + rough * .4); c.beginPath();
      for (let x = cx - R + off - sp * 4; x < cx + R; x += sp * 4) { c.moveTo(x, y); c.lineTo(x + sp, y); } c.stroke();
    }
    const ships = [[S.tgt, SHIPS.freighter], [S.esc, SHIPS.escort]].sort((a, b) => dist(S.own, b[0]) - dist(S.own, a[0]));
    for (const [o, shape] of ships) ship(c, S.own, o, shape, ui.brg, cx, hor, px, time, S.t);
    if (S.tgt.hits || S.esc.hits) blast(c, S, ui, cx, hor, px);
    if (S.splash && S.t - S.splash.t < 6) gunfire(c, S, ui, cx, hor, px);
    if (S.splash && S.hunt?.salvos > 2 && S.t - S.splash.t > 1.2 && S.t - S.splash.t < 5) { // near ones throw water over the lens
      const k = 1 - (S.t - S.splash.t - 1.2) / 3.8, n = Math.min(1, (S.hunt.salvos - 2) / 3); c.fillStyle = `rgba(214,226,226,${.5 * k * n})`; c.fillRect(cx - R, cy - R, 2 * R, 2 * R);
      for (let i = 0; i < 26 * n; i++) { const a = Math.sin(i * 51.3 + S.hunt.salvos) * 43758, b = Math.sin(i * 17.7) * 9731, x = cx - R + (a - Math.floor(a)) * 2 * R, y = cy - R + (b - Math.floor(b)) * 2 * R + (1 - k) * (40 + i * 6); c.fillStyle = `rgba(240,246,246,${.55 * k})`; c.beginPath(); c.ellipse(x, y, 4 + i % 6, 7 + i % 9, 0, 0, 7); c.fill(); }
    }
    // Wires and marks
    c.strokeStyle = '#0b1010cc'; c.fillStyle = '#0b1010'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(cx, cy - R); c.lineTo(cx, cy + R); c.moveTo(cx - R, cy); c.lineTo(cx + R, cy); c.stroke(); // etched in the lens: the sea moves, the wires don't
    c.font = '600 14px Barlow, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
    const md = ui.high ? N.scope.markDegrees : 1; c.beginPath();
    for (let i = -14; i <= 14; i++) { if (!i) continue; const y = cy - i * md * px, big = i % 4 === 0, l = big ? 14 : 7; if (Math.abs(y - cy) > R * (i < 0 ? .66 : .92)) continue; c.moveTo(cx - l, y); c.lineTo(cx + l, y); if (big) c.fillText(Math.abs(i), cx + 18, y); }
    c.stroke(); c.restore();
    // Bearing tape along the bottom
    c.save(); c.beginPath(); c.rect(cx - R * .62, cy + R * .72, R * 1.24, 34); c.clip(); c.fillStyle = '#070a0acc'; c.fillRect(cx - R * .62, cy + R * .72, R * 1.24, 34);
    c.fillStyle = '#e6e8e1'; c.strokeStyle = '#e6e8e1'; c.font = '600 15px Barlow, sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'center'; c.lineWidth = 1; const st = ui.high ? 1 : 5, first = Math.ceil((ui.brg - fov / 2) / st) * st;
    for (let b = first; b < ui.brg + fov / 2; b += st) { const x = cx + (b - ui.brg) * px; c.beginPath(); c.moveTo(x, cy + R * .72); c.lineTo(x, cy + R * .72 + 7); c.stroke(); c.fillText(brg3(b), x, cy + R * .72 + 21); }
    c.restore(); c.fillStyle = '#d8b13c'; c.beginPath(); c.moveTo(cx, cy + R * .72 + 9); c.lineTo(cx - 6, cy + R * .72 - 1); c.lineTo(cx + 6, cy + R * .72 - 1); c.fill();
    // Where the bow is, so you don't get lost
    const rel = diff(ui.brg, S.own.course), k = (rel - 90) * D, bx = cx + Math.cos(k) * (R - 14), by = cy + Math.sin(k) * (R - 14);
    c.fillStyle = '#d8b13c'; c.font = '600 14px Barlow, sans-serif'; c.beginPath(); c.arc(bx, by, 5, 0, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = '#111'; const tx = cx + Math.cos(k) * (R - 34), ty = cy + Math.sin(k) * (R - 34); c.strokeText('bow', tx, ty); c.fillText('bow', tx, ty);
    // Seconds of exposure
    const sec = S.scope.seconds, hot = sec > N.scope.safeSeconds; c.fillStyle = hot ? '#e2654f' : '#e6e8e1'; c.font = '700 34px "Barlow Condensed", sans-serif'; c.textAlign = 'left'; c.fillText(Math.floor(sec) + 's', Math.max(12, cx - R), Math.max(28, cy - R + 20));
    c.fillStyle = '#e6e8e1'; c.font = '600 19px "Barlow Condensed", sans-serif'; c.fillText(ui.himText || '', Math.max(12, cx - R), Math.max(54, cy - R + 46));
  }

  function ship(c, eye, o, shape, brg, cx, hor, px, time, now) {
    const down = o.sinkAt ? 1.5 + (now - o.sinkAt) * .32 : o.hits ? 1.5 : 0, trim = o.sinkAt ? Math.min(.16, (now - o.sinkAt) * .0025) : o.hits ? .01 : 0; if (down > 32) return;
    const d = dist(eye, o); if (d < 1 || Math.abs(diff(brg, bearing(eye, o))) > 40) return;
    const sn = Math.sin(o.course * D), cs = Math.cos(o.course * D), haze = 1 - Math.exp(-d / far);
    const at = (a, s, z) => {
      const x = o.x + sn * a + cs * s - eye.x, y = o.y + cs * a - sn * s - eye.y, r = Math.hypot(x, y);
      const top = Math.max(0, z ? z - down + a * trim : 0); // settling by the stern
      return { x: cx + diff(brg, norm(Math.atan2(x, y) / D)) * px, y: hor - Math.atan((top - EYE) / r) / D * px, r };
    };
    const prism = m => {
      const n = m.pts.length, faces = [];
      for (let i = 0; i < n; i++) {
        const [a0, s0] = m.pts[i], [a1, s1] = m.pts[(i + 1) % n], q = [at(a0, s0, m.z0), at(a1, s1, m.z0), at(a1, s1, m.z1), at(a0, s0, m.z1)];
        // Outward direction of this side decides if we see it, and how bright.
        let na = s0 - s1, ns = a1 - a0; const ma = (a0 + a1) / 2, ms = (s0 + s1) / 2, ca = m.pts.reduce((t, p) => t + p[0], 0) / n; if (na * (ma - ca) + ns * ms < 0) { na = -na; ns = -ns; }
        const wx = sn * na + cs * ns, wy = cs * na - sn * ns, mx = o.x + sn * ma + cs * ms - eye.x, my = o.y + cs * ma - sn * ms - eye.y;
        if (wx * mx + wy * my >= 0) continue;
        faces.push({ q, r: Math.hypot(mx, my), lit: (wx * .5 + wy * .86) / Math.hypot(wx, wy) });
      }
      faces.sort((a, b) => b.r - a.r).forEach(f => { const t = m.tone * (1 + .28 * f.lit) * 255; c.fillStyle = c.strokeStyle = css(mix([t * .95, t, t * .98], SKY, haze)); c.lineWidth = .7; c.beginPath(); f.q.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); c.fill(); c.stroke(); });
    };
    const dark = css(mix([38, 42, 42], SKY, haze));
    if (shape.smoke) { // smoke trailing aft, the first thing you see at long range
      const p = [[-4, 23], [-60, 44], [-150, 62], [-260, 72], [-250, 58], [-140, 45], [-55, 30], [-6, 22]].map(([a, z]) => at(a, 0, z)); c.fillStyle = `rgba(70,76,76,${.34 * (1 - haze * .5)})`; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)); c.fill();
    }
    prism(shape.hull);
    const mast = ([a, z]) => { const b = at(a, 0, 5), t = at(a, 0, z); c.strokeStyle = dark; c.lineWidth = Math.max(1.1, .7 / d / D * px); c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(t.x, t.y); c.stroke(); };
    const parts = shape.deck.map(m => ({ r: at(m.pts.reduce((t, p) => t + p[0], 0) / m.pts.length, 0, 5).r + (m.z0 > 12 ? -30 : 0), go: () => prism(m) })).concat(shape.masts.map(m => ({ r: at(m[0], 0, 5).r, go: () => mast(m) })));
    parts.sort((a, b) => b.r - a.r).forEach(p => p.go());
    for (const [a, z] of shape.cranes) { const b = at(a, 0, 9), l = at(a - 14, 0, z + 5), r = at(a + 14, 0, z + 5); c.strokeStyle = dark; c.lineWidth = Math.max(.8, .4 / d / D * px); c.beginPath(); c.moveTo(l.x, l.y); c.lineTo(b.x, b.y); c.lineTo(r.x, r.y); c.stroke(); }
    // Bow wave: the giveaway for which end is which
    if (o.speed < 1) return; const f = at(shape.hull.pts[0][0] + 2, 0, 0), sz = 2.6 * o.speed / 10 / d / D * px, st = at(shape.hull.pts[0][0] - 24, 0, 0); c.fillStyle = css(mix([236, 240, 238], SKY, haze * .7));
    c.beginPath(); c.moveTo(f.x, f.y + 1); c.lineTo(f.x + (st.x - f.x) * .25, f.y - sz * (1 + .15 * Math.sin(time * 5))); c.lineTo(st.x, st.y + 1); c.lineTo(f.x + (f.x - st.x) * .1 + sz, f.y + 1); c.lineTo(f.x - sz, f.y + 1); c.fill();
  }
  function blast(c, S, ui, cx, hor, px) {
    for (const k of S.torps) if (k.state === 'hit') {
      const age = S.t - k.hitT; if (age > 14) continue; const at = Sim.go(k.struck === 'escort' ? S.esc : S.tgt, (k.struck === 'escort' ? S.esc : S.tgt).course, k.spot), d = dist(S.own, at), u = 1 / d / D * px, x = cx + diff(ui.brg, bearing(S.own, at)) * px, up = Math.min(1, age / 1.6) * 45 * Math.max(0, 1 - Math.max(0, age - 4) / 10);
      c.fillStyle = `rgba(235,240,238,${Math.max(0, .92 - age / 14)})`; c.beginPath(); c.moveTo(x - 9 * u, hor + 2); c.lineTo(x - 5 * u, hor - up * u); c.lineTo(x + 5 * u, hor - up * u * .92); c.lineTo(x + 9 * u, hor + 2); c.fill();
    }
  }
  // His gun flashes, then a splash goes up somewhere near the scope.
  function gunfire(c, S, ui, cx, hor, px) {
    const age = S.t - S.splash.t, b = bearing(S.own, S.esc), ex = cx + diff(ui.brg, b) * px, u = 1 / dist(S.own, S.esc) / D * px;
    if (age < .35) { c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(ex, hor - 7 * u, Math.max(3, 3.5 * u), 0, 7); c.fill(); }
    if (age < 1) return;
    // the splash stands at its true distance, so a near miss towers over the lens
    const ds = S.splash.yards || 700, unit = px / ds / D, a = age - 1, x = cx + diff(ui.brg, b + S.splash.side / ds / D) * px, base = hor + Math.atan(EYE * 3 / ds) / D * px, tall = 26 * unit * Math.sin(Math.min(1, a / 1.3) * 1.57) * Math.max(0, 1 - a / 5), wide = 3.4 * unit;
    for (const [k, s, al] of [[0, 1, .55], [-.5, .72, .5], [.55, .8, .5], [.1, .5, .8]]) { const m = x + k * wide, W = wide * (.5 + .4 * s), T = tall * s; c.fillStyle = `rgba(232,238,236,${Math.max(0, al * (1 - a / 5.5))})`; c.beginPath(); c.moveTo(m - W, base); c.quadraticCurveTo(m - W * .35, base - T * .5, m - W * .5, base - T * .93); c.quadraticCurveTo(m, base - T * 1.12, m + W * .45, base - T * .9); c.quadraticCurveTo(m + W * .3, base - T * .5, m + W, base); c.fill(); }
  }
  return { draw };
})();
