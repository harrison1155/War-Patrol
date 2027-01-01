// One screen: every order beside the plot, and the lens filling the screen when the scope is up.
// Throwaway sketch. Nothing attacks you, and orders only change the readouts and the plot line.
{
  const $ = i => document.getElementById(i), { norm, brg3 } = Sim, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HOIST = 4, BREAK = .58, CLEAR = .74; // seconds to raise, as in the game; how far up the lens meets the surface, and leaves it
  const ZOOM = 1.5, PX = 2;                  // how far your eye closes on the lens; screen pixels to each art pixel
  const rig = $('rig'), c0 = rig.getContext('2d'); let c = c0;
  let k = 0, want = 0, grip = 0, drag = null, t = 0, last = 0, looked = 0, wet = 9, brg = 0, held = 0, snd = true, called = 4000, marked = null, W = 600, H = 380;
  const lens = document.createElement('canvas'); lens.width = lens.height = 300; const lc = lens.getContext('2d'), im = lc.createImageData(300, 300), src = new Uint8ClampedArray(360000);
  const ship = { ship: 'Freighter', aob: 62, side: 1, range: 3200, high: false, light: 'Day', tgtBrg: 0, dip: 0 };

  // ---- sound: all made here from noise, with no notes in it. A motor whirring behind steel, a cable running, a clunk at each end.
  let ac, hoist;
  const hiss = (ctx, f, q, type = 'bandpass') => { const n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; s.loop = true; l.type = type; l.frequency.value = f; l.Q.value = q; g.gain.value = 0; s.connect(l).connect(g).connect(ctx.destination); s.start(); return { s, l, g }; };
  const noise = (f, q, type) => hiss(ac, f, q, type);
  function clunk(ctx, at, loud) { for (const [f, v, len] of [[140, 1.5, .11], [700, .22, .035]]) { const n = hiss(ctx, f, .7, 'lowpass'); n.g.gain.setValueAtTime(0, at); n.g.gain.linearRampToValueAtTime(loud * v, at + .004); n.g.gain.exponentialRampToValueAtTime(.0001, at + len); n.s.stop(at + len + .05); } }
  function motor(ctx, up) {
    const a = ctx.currentTime, f = up ? 430 : 360, parts = [[f, 2.2, .36], [f * 2.3, 2.5, .15], [2600, .8, .035], [150, .7, .22]].map(([hz, q, v]) => { const n = hiss(ctx, hz, q); if (hz < 2000 && hz > 200) { n.l.frequency.setValueAtTime(hz * .45, a); n.l.frequency.linearRampToValueAtTime(hz, a + .7); } n.g.gain.setTargetAtTime(v, a + .05, .16); return n; });
    clunk(ctx, a, .3); return parts;
  }
  function hush() { if (!hoist) return; const h = hoist, a = ac.currentTime; hoist = null; for (const n of h) { n.g.gain.cancelScheduledValues(a); n.g.gain.setTargetAtTime(0, a, .07); if (n.l.frequency.value > 200) n.l.frequency.setTargetAtTime(n.l.frequency.value * .5, a, .15); n.s.stop(a + .7); } if (snd) clunk(ac, a + .02, .22); }
  function hum(up) { if (!snd) return; try { ac ??= new AudioContext(); ac.resume(); hush(); hoist = motor(ac, up); } catch { /* no sound is fine */ } }
  function splash() { if (!snd || !ac) return; try { const n = noise(900, .5); const a = ac.currentTime; n.g.gain.linearRampToValueAtTime(.3, a + .08); n.g.gain.exponentialRampToValueAtTime(.001, a + 1.5); n.l.frequency.linearRampToValueAtTime(350, a + 1.4); n.s.stop(a + 1.6); } catch { /* fine */ } }

  // ---- what the lens sees: dark water, the surface sweeping down the glass, then drops running off
  const DEEP = ['#04100f', '#071917', '#0b2422', '#12322e', '#1b433d', '#29574e', '#3d6e62', '#5b8a7b'].map(hex), FOAM = ['#a3b5ae', '#cfd6cb', '#e9ede4'].map(hex);
  function view() {
    const out = im.data, clear = k > CLEAR, line = (k - BREAK) / (CLEAR - BREAK) * 330 - 15;
    if (k > BREAK) renderScope(src, { ...ship, brg }, t);
    for (let y = 0; y < 300; y++) for (let x = 0; x < 300; x++) {
      const i = (y * 300 + x) * 4, r = Math.hypot(x - 149.5, y - 149.5); if (r > 146) { out[i + 3] = 0; continue; } out[i + 3] = 255;
      const edge = k > BREAK ? line + Math.sin(x * .035 + t * 3.2) * 7 + Math.sin(x * .09 - t * 4.1) * 3.5 + vn(x * .16, t * 5) * 7 : -99;
      let p;
      if (k > BREAK && (clear || y < edge)) {
        let j = i, shine = 0; // drops and sheets of water bend the picture for a moment
        if (wet < 2.6) { const q = vn(x * .11 + 4, y * .012 - t * 1.5) * .7 + vn(x * .045, y * .02 - t * 2.1 + 30) * .3, cut = .30 + wet * .22 - y / 1900, m = q - cut; // streams run down and thin out
          if (m > 0) { const bend = Math.min(1, m * 5) * 9; j = (Math.max(6, Math.min(292, y - bend | 0)) * 300 + Math.max(8, Math.min(291, x + (vn(x * .2, y * .05 - t * 3) - .5) * bend * 1.6 | 0))) * 4; if (Math.hypot(j / 4 % 300 - 149.5, (j / 1200 | 0) - 149.5) > 128) j = i; shine = m < .035 ? 1 : 0; } }
        p = [src[j], src[j + 1], src[j + 2]];
        if (j !== i) p = p.map((v, n) => shine ? v * .6 + 84 : v * .9 + [10, 20, 19][n]);
        if (!clear && edge - y < 5 + vn(x * .2, t * 6) * 9) p = FOAM[Math.min(2, h2(x, y + (t * 14 | 0)) * 3 | 0)];
      } else {
        const lit = Math.min(1, k / BREAK), b = BAYER[(y & 3) * 4 + (x & 3)];
        const up = k > BREAK ? Math.max(0, 1 - (y - edge) / 150) : (1 - y / 300) * lit, rip = (vn(x * .028 + t * .5, y * .07 - t * 1.1) + vn(x * .07 - t * .8, y * .15) * .6 - .8) * (1 + 3.4 * lit);
        p = DEEP[Math.max(0, Math.min(7, Math.floor(lit * lit * 2.4 + up * 3.6 + rip + b)))];
        if (h2(x >> 1, (y >> 1) + (t * 30 | 0)) > .9985 && k > .2) p = DEEP[7];
      }
      const e = (r - 120) / 26; if (e > 0 && Math.floor(e * 3.2 + BAYER[(y & 3) * 4 + (x & 3)]) > 0 && !(k > BREAK && (clear || y < edge))) p = p.map(v => v * (1 - e * .8));
      out[i] = p[0]; out[i + 1] = p[1]; out[i + 2] = p[2];
    }
    lc.putImageData(im, 0, 0);
  }

  // ---- the gear
  const box = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const pipe = (x, y, w, h, cols, across) => { const n = cols.length, s = (across ? h : w) / n; cols.forEach((f, i) => across ? box(x, y + i * s, w, Math.ceil(s), f) : box(x + i * s, y, Math.ceil(s), h, f)); };
  const STEEL = ['#1b2224', '#2b3639', '#48575a', '#6d7d7f', '#8f9d9c', '#6d7d7f', '#48575a', '#333f42', '#222b2d', '#161c1e'], GREY = ['#1f282a', '#37454a', '#4c5c60', '#37454a', '#1f282a'], BRASS = ['#5b4415', '#9a7526', '#dcb44c', '#9a7526', '#4a3710'];
  // The lever is its own small picture, so it stays put when the view changes.
  function drawLever() {
    c = $('lever').getContext('2d'); c.clearRect(0, 0, 40, 62); box(0, 0, 40, 62, '#0b0f10'); box(1, 1, 38, 60, '#48575a'); box(2, 2, 36, 58, '#323e41'); box(17, 7, 6, 48, '#0b0f10');
    for (const x of [4, 34]) for (const y of [4, 56]) box(x, y, 2, 2, '#8f9d9c'); for (let i = 0; i < 4; i++) { box(28 - i, 9 + i, i * 2 + 1, 1, '#e6e9e6'); box(28 - i, 52 - i, i * 2 + 1, 1, '#e6e9e6'); }
    const y = 31 - grip * 17; pipe(17, Math.min(y, 31), 6, Math.abs(y - 31), STEEL.slice(2, 8)); pipe(4, y - 4, 32, 10, BRASS, 1); box(4, y + 6, 32, 1, '#0b0f10');
  }
  // Your eye closes on the lens in the first second, then there is nothing else to look at.
  function drawScope() {
    c = c0; const r = rig.getBoundingClientRect(); W = Math.round(r.width / PX); H = Math.round(r.height / PX); if (rig.width !== W * 2 || rig.height !== H * 2) { rig.width = W * 2; rig.height = H * 2; }
    const e = Math.min(1, k / .2), z = e * e * (3 - 2 * e), full = Math.min(ZOOM, Math.max(W * 1.0, 300) / 300), s = 1 + (full - 1) * z, cx = W / 2, cy = H / 2;
    c.imageSmoothingEnabled = false; c.setTransform(2, 0, 0, 2, 0, 0); box(0, 0, W, H, '#1c2426'); for (let x = cx % 130 - 130; x < W; x += 130) box(x, 0, 2, H, '#12181a');
    c.setTransform(2 * s, 0, 0, 2 * s, 2 * cx, 2 * cy); box(-164, -158, 328, 316, '#0a0e0f'); box(-162, -156, 324, 312, '#39474a'); box(-158, -152, 316, 304, '#263134');
    c.fillStyle = `rgba(4,6,6,${z})`; c.fillRect(-W, -H, 2 * W, 2 * H); view(); c.drawImage(lens, -150, -150);
    if (k > CLEAR) { c.fillStyle = '#0b1010dd'; c.fillRect(-.3, -146, .7, 292); c.fillRect(-146, -.3, 292, .7); for (let i = -14; i <= 14; i++) { const l = i % 4 ? 2.5 : 5; c.fillRect(-l, i * 9.1, l * 2, .6); } }
    c.setTransform(1, 0, 0, 1, 0, 0); return s;
  }
  let scale = 1;
  function order(up) { if (want === +up || (up && O.depth > 60)) return; want = +up; if (up) { looked = 0; marked = null; if (ship.high) power(); } hum(up); show(); }
  const showing = () => want || k > .42; // on the way down you are back at the plot as soon as the lens is well under
  // While you look, or have a bearing not yet plotted, the right side holds your calls instead of the orders.
  const calling = () => showing() || marked != null;
  function show() {
    const on = !!showing(), clear = k > CLEAR; $('mock').classList.toggle('up', on); $('scopeUp').hidden = !on; $('orders').hidden = calling(); $('calls').hidden = !calling(); $('gearNote').textContent = O.depth > 60 ? 'Too deep' : 'Scope';
    $('mark').disabled = $('power').disabled = $('snap').disabled = !clear; $('plotIt').disabled = marked == null; if (calling()) card();
  }
  const side = a => { const r = Math.round(a); return Math.abs(r) < 1 ? 'Bow on' : Math.abs(r) > 179 ? 'Stern on' : `${r > 0 ? 'Starboard' : 'Port'} ${Math.abs(r)}`; }, rangeNow = () => Math.round(called / 50) * 50, setRange = v => { called = Math.max(Tape.MIN, Math.min(Tape.MAX, v)); card(); };
  function card() {
    const a = +$('angle').value, per = ship.high ? .25 : 1, tall = who === 'escort' ? 19 : 31; $('markNote').textContent = marked != null ? `Bearing ${brg3(marked)} marked.` : 'Put the upright wire on him and mark the bearing.';
    $('rng').textContent = rangeNow().toLocaleString('en-US') + ' yards'; $('angleOut').textContent = side(a); for (const b of $('who').children) b.setAttribute('aria-pressed', b.dataset.v === who); if (!$('tape').clientWidth) return; Tape.draw($('tape'), called, tall / Math.tan(per * Sim.D), ship.high, null, '#a83a26');
    const d = $('aob').getContext('2d'); d.clearRect(0, 0, 150, 150); d.strokeStyle = '#2c2f3055'; d.setLineDash([4, 4]); d.beginPath(); d.moveTo(75, 75); d.lineTo(75, 138); d.stroke(); d.setLineDash([]); Plot.hull(d, { x: 75, y: 66 }, 180 - a, 84, 24, '#a83a26', '#2c2f30'); d.fillStyle = '#2c2f30'; d.font = '600 15px Barlow, sans-serif'; d.textAlign = 'center'; d.fillText('you', 75, 146);
  }

  function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000 || 0); if (now - last < 46) return; last = now; const was = k, moving = k !== want, shown = showing(); t += still && !moving ? 0 : dt; wet += dt;
    if (moving) { k = Math.max(0, Math.min(1, k + Math.sign(want - k) * dt / HOIST)); if (k === want) hush(); }
    if (was <= BREAK && k > BREAK) { splash(); wet = 0; } if (k > BREAK) { if (k < CLEAR) wet = 0; looked += dt; }
    if (!drag?.gear) grip += (0 - grip) * Math.min(1, dt * 9); if (held && k > CLEAR) brg = norm(brg + held * dt * (ship.high ? 6 : 22));
    drawLever(); if (shown && !showing()) back(); if (shown || showing() || was <= CLEAR !== k <= CLEAR) show();
    if (showing()) { scale = drawScope(); $('sec').textContent = k > BREAK ? Math.floor(looked) + 's' : want ? 'Raising' : 'Lowering'; $('brg').textContent = k > CLEAR ? 'Bearing ' + brg3(brg) : ''; }
  }
  function back() { if (marked == null) { said = ['XO', `Scope's down after ${Math.round(looked)} seconds. No bearing marked.`]; paint(); } }
  function done(text) { marked = null; if (want) order(false); said = text; paint(); show(); }

  const SCENES = { approach: 'Approach', hunted: 'Hunted', leak: 'Hunted and heavy' };
  const SPEEDS = [[2, 'Creep 2'], [4, '4'], [6, '6'], [9, 'Flat out 9']], DEPTHS = [[0, 'Surface'], [60, 'Periscope'], [150, '150 ft'], [300, '300 ft']];
  const LEAK = [['pump', 'Pump (recommended)', 'Loud. Stops the sinking'], ['speed', 'Two-thirds, bow up', 'Louder than creeping. Uses battery'], ['air', 'Air in the safety tank', 'Quick and quiet. May send up a bubble'], ['men', 'Men forward', 'Quiet. May tip her too far'], ['hold', 'Hold what we have', 'Silent. She keeps sinking']];
  const WHO = { helm: 'Helm', dive: 'Diving officer', sonar: 'Sonar', tubes: 'Torpedo room' };
  const SONAR = { approach: 'Slow, heavy screws at {t}. Sounds like he\'s closing.', hunted: 'Fast screws at {e}, getting louder.', leak: "He's slowed down at {e}, Captain. I think he's listening." };
  let scene = 'approach', O = { depth: 60 }, said, S, leakPick = null, who = 'target';
  function setScene(v) {
    scene = v; S = Sim.create(23); const look = (r, a) => { Sim.scopeUp(S); const m = Sim.mark(S, Sim.bearing(S.own, S.tgt)); Sim.scopeDown(S); Sim.plotLook(S, m, Sim.dist(S.own, S.tgt) * r, Sim.aobOf(S.tgt, S.own) + a); };
    S.orders.speed = 4; const p = Sim.go(S.own, S.own.course + 14, 4700); Object.assign(S.tgt, { x: p.x, y: p.y, speed: 9, zig: 0, nextZig: 1e9 }); S.tgt.base = S.tgt.course = norm(Sim.bearing(p, S.own) - 48); S.sonar = []; look(1.08, 6); for (let i = 0; i < 2; i++) { for (let j = 0; j < 150 && S.phase === 'live'; j++) { S.alarm = null; Sim.step(S, 1); } look(1 - i * .03, -3); } S.alarm = null;
    if (v !== 'approach') { const q = Sim.go(S.own, S.own.course + 145, 1100); Object.assign(S.esc, { x: q.x, y: q.y, course: Sim.bearing(q, S.own) }); S.alarm = S.t; Sim.scopeUp(S); const m = Sim.mark(S, Sim.bearing(S.own, S.esc)); Sim.scopeDown(S); Sim.plotLook(S, m, 1100, 4, { who: 'escort' }); S.looks = []; S.sol = null; }
    O = { course: Math.round(S.own.course), speed: 4, depth: v === 'leak' ? 150 : 60, silent: false }; leakPick = null; marked = null; if (want) order(false);
    who = v === 'approach' ? 'target' : 'escort'; const o = v === 'approach' ? S.tgt : S.esc, a = Sim.aobOf(o, S.own); Object.assign(ship, { ship: v === 'approach' ? 'Freighter' : 'Escort', aob: Math.round(Math.abs(a)), side: a < 0 ? -1 : 1, range: Math.round(Sim.dist(S.own, o)), tgtBrg: Sim.bearing(S.own, o) }); brg = norm(ship.tgtBrg - 2); called = v === 'approach' ? 5000 : 1500; $('angle').value = 0;
    said = v === 'leak' ? ['Diving officer', 'Heavy aft, Captain, and sinking slowly. Recommend we pump.'] : v === 'hunted' ? ['XO', "He's turning toward us, Captain."] : ['XO', 'On the track, Captain.']; paint();
  }
  const btn = (a, v, text, on) => `<button id="o-${a}-${v}" data-a="${a}" data-v="${v}" class="${on ? 'on' : ''}" aria-pressed="${!!on}">${text}</button>`;
  const line = ([who, text]) => `<p class="said"><b>${who}:</b> ${text}</p>`;
  const sonar = () => O.speed > 6 ? "Can't hear a thing over our own speed, Captain." : SONAR[scene].replace('{t}', brg3(Sim.bearing(S.own, S.tgt))).replace('{e}', brg3(Sim.bearing(S.own, S.esc)));
  function paint() {
    const keep = document.activeElement?.closest?.('#orders') && document.activeElement.id, deep = O.depth > 60;
    $('orders').innerHTML = `<dl class="stat">${[['Course', brg3(O.course)], ['Knots', O.speed.toFixed(1)], ['Battery', '48%'], ['Depth', O.depth ? O.depth + ' ft' : 'Up']].map(([a, b]) => `<div><dt>${a}</dt><dd data-r="${a}">${b}</dd></div>`).join('')}</dl>${line(said)}
      <div class="grp"><div class="lab"><h2>Helm</h2><label for="crs">Course <output id="crsOut">${brg3(O.course)}</output></label></div><div class="nudge">${btn('turn', -5, '−5')}<input id="crs" type="range" min="0" max="359" value="${O.course}">${btn('turn', 5, '+5')}</div><div class="row">${SPEEDS.map(([v, n]) => btn('speed', v, n, O.speed === v)).join('')}</div></div>
      <div class="grp"><h2>Diving officer</h2><div class="row">${DEPTHS.map(([v, n]) => btn('depth', v, n, O.depth === v)).join('')}</div><div class="row">${btn('silent', 1, O.silent ? 'Rigged for silent running' : 'Rig for silent running', O.silent)}</div>${scene === 'leak' ? `<div class="opts">${LEAK.map(([v, n, d]) => `<button id="o-leak-${v}" data-a="leak" data-v="${v}" class="${leakPick === v ? 'on' : ''}">${n}<small>${d}</small></button>`).join('')}</div>` : ''}</div>
      <div class="grp"><h2>Sonar</h2><div class="sonar">${line(['Sonar', sonar()])}</div></div>
      <div class="grp short"><h2>Torpedo room and plot</h2><div class="four">${btn('tubes', 'shot', 'Set up shot')}${btn('zig', 1, 'Call a zig')}${btn('tubes', 'snap', 'Snapshot')}${btn('time', 3, 'Skip 3 min')}</div></div>`;
    $('o-time-3').disabled = scene !== 'approach'; $('gearNote').textContent = deep ? 'Too deep' : 'Scope'; $('mock').classList.toggle('deep', deep); if (keep) $(keep)?.focus({ preventScroll: true });
    for (const b of $('scenes').children) b.setAttribute('aria-pressed', b.dataset.v === scene); plot();
  }
  const view2 = { x: 0, y: 0, k: .05, w: 600, h: 600 };
  function plot() { if (!S) return; S.orders.course = O.course; S.orders.speed = O.speed; const r = $('plot').getBoundingClientRect(); if (!r.width) return; view2.w = r.width; view2.h = r.height; Plot.fitTo(view2, scene !== 'approach' ? [0, 90, 180, 270].map(a => Sim.go(S.own, a, 1900)) : Plot.interesting(S), 90); Plot.draw($('plot'), view2, S, { show: { calls: true, track: true, sonar: false, escort: true }, fast: 0 }); }
  const aye = { speed: v => ['Helm', `Make turns for ${v} knots, aye.`], depth: v => ['Diving officer', v === 60 ? 'Periscope depth, aye.' : v ? `Make my depth ${v} feet, aye.` : 'Surface, aye.'] };
  $('orders').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a, v = b.dataset.v;
    if (a === 'turn') { O.course = norm(O.course + +v); said = ['Helm', `Come to ${brg3(O.course)}, aye.`]; } else if (aye[a]) { O[a] = +v; said = aye[a](+v); }
    else if (a === 'silent') { O.silent = !O.silent; said = ['XO', O.silent ? 'Rig for silent running, aye.' : 'Secure from silent running, aye.']; } else if (a === 'leak') { leakPick = v; said = ['Diving officer', LEAK.find(l => l[0] === v)[1].replace(' (recommended)', '') + ', aye.']; }
    else said = { tubes: ['Torpedo room', 'This opens the shot screen, as it does now.'], zig: ['Plot', 'Aye, zig. We need a look for his new course.'], time: ['XO', 'Three minutes, aye.'] }[a]; paint();
  };
  $('orders').oninput = e => { if (e.target.id !== 'crs') return; O.course = +e.target.value; $('crsOut').textContent = $('orders').querySelector('[data-r=Course]').textContent = brg3(O.course); plot(); };

  // ---- hands: one motion, and she keeps going after you let go
  {
    const g = $('lever'); g.onpointerdown = e => { g.setPointerCapture(e.pointerId); drag = { gear: true, x: e.clientX, y: e.clientY, grip, moved: false }; };
    g.onpointermove = e => { if (!drag?.gear) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 4) drag.moved = true;
      grip = Math.max(-1, Math.min(1, -dy / 34)); if (grip > .6) order(true); if (grip < -.6) order(false); };
    g.onpointerup = g.onpointercancel = () => { if (drag && !drag.moved) order(!want); drag = null; }; g.onkeydown = e => { if (e.key === 'Enter' || (e.key === ' ' && !showing())) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) order(!want); } }; // once the scope is up, Space always marks
  }
  rig.onpointerdown = e => { rig.setPointerCapture(e.pointerId); drag = { x: e.clientX, brg }; }; rig.onpointermove = e => { if (drag && !drag.gear && k > CLEAR) brg = norm(drag.brg - (e.clientX - drag.x) / (292 * scale * PX) * (ship.high ? 8 : 32)); }; rig.onpointerup = rig.onpointercancel = () => { drag = null; };
  const mark = () => { if (k > CLEAR) { marked = brg; show(); } }, power = () => { ship.high = !ship.high; $('power').firstChild.textContent = ship.high ? 'Low power ' : 'High power '; card(); };
  $('mark').onclick = mark; $('power').onclick = power;
  { const T = $('tape'); let d = null; T.onpointerdown = e => { T.setPointerCapture(e.pointerId); d = { x: e.clientX, from: called }; }; T.onpointermove = e => { if (d) setRange(Tape.shift(d.from, d.x - e.clientX)); }; T.onpointerup = T.onpointercancel = () => { d = null; }; }
  for (const b of $('nudges').children) b.onclick = () => setRange(rangeNow() + +b.dataset.r); $('angle').oninput = card; $('who').onclick = e => { if (e.target.dataset.v) { who = e.target.dataset.v; card(); } };
  const spin = e => { if (e.buttons || e.type === 'pointerdown') { const r = $('aob').getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height * .44; $('angle').value = Math.round(Sim.diff(0, 180 - Math.atan2(x, -y) / Sim.D)); card(); } }; $('aob').onpointerdown = e => { $('aob').setPointerCapture(e.pointerId); spin(e); }; $('aob').onpointermove = spin;
  $('plotIt').onclick = () => { if (marked == null) return; const m = Sim.mark(S, marked); Sim.plotLook(S, m, rangeNow(), +$('angle').value, { who }); S.sonar = []; done(['Plot', `${brg3(marked)}, ${rangeNow().toLocaleString('en-US')} yards, ${side(+$('angle').value).toLowerCase()}. Plotted.`]); };
  $('discard').onclick = () => done(['XO', 'Aye, disregard that look.']); $('snap').onclick = () => done(['Torpedo room', 'This opens the snapshot screen, as it does now.']);
  addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.repeat && e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return; const q = e.key.toLowerCase(); if (q === 'x') order(!want); if (!showing() || e.target.type === 'range' && q.startsWith('arrow')) return;
    if (q === 'z' && k > CLEAR) power(); else if (q === ' ') { e.preventDefault(); e.target.blur?.(); mark(); } else if (q === 'arrowleft' || q === 'arrowright') { held = q === 'arrowleft' ? -1 : 1; e.preventDefault(); } else if (q === 'arrowup' || q === 'arrowdown') { setRange(rangeNow() + (q === 'arrowup' ? 50 : -50)); e.preventDefault(); } });
  addEventListener('keyup', e => { if (e.key.startsWith('Arrow')) held = 0; }); addEventListener('blur', () => { held = 0; });
  $('sound').onclick = () => { snd = !snd; $('sound').textContent = snd ? 'Sound on' : 'Sound off'; $('sound').setAttribute('aria-pressed', snd); if (!snd) hush(); };
  $('scenes').innerHTML = Object.entries(SCENES).map(([v, n]) => `<button id="scene-${v}" data-v="${v}">${n}</button>`).join(''); $('scenes').onclick = e => e.target.dataset.v && setScene(e.target.dataset.v);
  setScene('approach'); show(); addEventListener('resize', plot); document.fonts?.ready.then(plot); requestAnimationFrame(frame);
  globalThis.Sketch = { motor, clunk, ship, get k() { return k; }, get want() { return want; }, get scale() { return scale; } };
}
