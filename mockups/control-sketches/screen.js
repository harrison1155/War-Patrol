// One screen: every order beside the plot, and the lens filling the screen when the scope is up.
// Throwaway sketch. The escort is a stand-in. His charges only fall when you press a test button.
{
  const $ = i => document.getElementById(i), { norm, brg3 } = Sim, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HOIST = 4, BREAK = .58, CLEAR = .74; // seconds to raise, as in the game; how far up the lens meets the surface, and leaves it
  const ZOOM = 1.5, PX = 2;                  // how far your eye closes on the lens; screen pixels to each art pixel
  const rig = $('rig'), c0 = rig.getContext('2d'); let c = c0;
  let k = 0, kv = 0, want = 0, grip = 0, drag = null, t = 0, last = 0, looked = 0, wet = 9, brg = 0, held = 0, snd = true, called = 4000, marked = null, W = 600, H = 380;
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
  // Depth charges come from the sound test Harry has heard (mockups/sound-test), not made again here.
  let kit; const booms = () => { if (!snd) return null; try { ac ??= new AudioContext(); ac.resume(); return kit ??= makeSounds(ac, SOUND_NUMBERS, ac.destination); } catch { return null; } };
  function splash() { if (!snd || !ac) return; try { const n = noise(900, .5); const a = ac.currentTime; n.g.gain.linearRampToValueAtTime(.3, a + .08); n.g.gain.exponentialRampToValueAtTime(.001, a + 1.5); n.l.frequency.linearRampToValueAtTime(350, a + 1.4); n.s.stop(a + 1.6); } catch { /* fine */ } }

  // ---- what the lens sees: dark water, the surface sweeping down the glass, then drops running off
  const DEEP = ['#04100f', '#071917', '#0b2422', '#12322e', '#1b433d', '#29574e', '#3d6e62', '#5b8a7b'].map(hex), FOAM = ['#a3b5ae', '#cfd6cb', '#e9ede4'].map(hex);
  function view() {
    const out = im.data, clear = kv > CLEAR, line = (kv - BREAK) / (CLEAR - BREAK) * 330 - 15;
    if (kv > BREAK) renderScope(src, { ...ship, brg }, t);
    for (let y = 0; y < 300; y++) for (let x = 0; x < 300; x++) {
      const i = (y * 300 + x) * 4, r = Math.hypot(x - 149.5, y - 149.5); if (r > 146) { out[i + 3] = 0; continue; } out[i + 3] = 255;
      const edge = kv > BREAK ? line + Math.sin(x * .035 + t * 3.2) * 7 + Math.sin(x * .09 - t * 4.1) * 3.5 + vn(x * .16, t * 5) * 7 : -99;
      let p;
      if (kv > BREAK && (clear || y < edge)) {
        let j = i, shine = 0; // drops and sheets of water bend the picture for a moment
        if (wet < 2.6) { const q = vn(x * .11 + 4, y * .012 - t * 1.5) * .7 + vn(x * .045, y * .02 - t * 2.1 + 30) * .3, cut = .30 + wet * .22 - y / 1900, m = q - cut; // streams run down and thin out
          if (m > 0) { const bend = Math.min(1, m * 5) * 9; j = (Math.max(6, Math.min(292, y - bend | 0)) * 300 + Math.max(8, Math.min(291, x + (vn(x * .2, y * .05 - t * 3) - .5) * bend * 1.6 | 0))) * 4; if (Math.hypot(j / 4 % 300 - 149.5, (j / 1200 | 0) - 149.5) > 128) j = i; shine = m < .035 ? 1 : 0; } }
        p = [src[j], src[j + 1], src[j + 2]];
        if (j !== i) p = p.map((v, n) => shine ? v * .6 + 84 : v * .9 + [10, 20, 19][n]);
        if (!clear && edge - y < 5 + vn(x * .2, t * 6) * 9) p = FOAM[Math.min(2, h2(x, y + (t * 14 | 0)) * 3 | 0)];
      } else {
        const lit = Math.min(1, kv / BREAK), b = BAYER[(y & 3) * 4 + (x & 3)];
        const up = kv > BREAK ? Math.max(0, 1 - (y - edge) / 150) : (1 - y / 300) * lit, rip = (vn(x * .028 + t * .5, y * .07 - t * 1.1) + vn(x * .07 - t * .8, y * .15) * .6 - .8) * (1 + 3.4 * lit);
        p = DEEP[Math.max(0, Math.min(7, Math.floor(lit * lit * 2.4 + up * 3.6 + rip + b)))];
        if (h2(x >> 1, (y >> 1) + (t * 30 | 0)) > .9985 && kv > .2) p = DEEP[7];
      }
      const e = (r - 120) / 26; if (e > 0 && Math.floor(e * 3.2 + BAYER[(y & 3) * 4 + (x & 3)]) > 0 && !(kv > BREAK && (clear || y < edge))) p = p.map(v => v * (1 - e * .8));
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
    if (kv > CLEAR) { c.fillStyle = '#0b1010dd'; c.fillRect(-.3, -146, .7, 292); c.fillRect(-146, -.3, 292, .7); for (let i = -14; i <= 14; i++) { const l = i % 4 ? 2.5 : 5; c.fillRect(-l, i * 9.1, l * 2, .6); } }
    c.setTransform(1, 0, 0, 1, 0, 0); return s;
  }
  let scale = 1;
  function order(up) { if (want === +up || (up && b.depth > 75)) return; want = +up; if (up) { looked = 0; marked = null; if (ship.high) power(); } hum(up); show(); }
  const showing = () => want || k > .42; // on the way down you are back at the plot as soon as the lens is well under
  // While you look, or have a bearing not yet plotted, the right side holds your calls instead of the orders.
  const calling = () => showing() || marked != null;
  function show() {
    const on = !!showing(), clear = kv > CLEAR; $('mock').classList.toggle('up', on); $('scopeUp').hidden = !on; $('orders').hidden = calling(); $('calls').hidden = !calling(); $('gearNote').textContent = b.depth > 75 ? 'Too deep' : 'Scope';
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
    const wasV = kv; kv = Math.min(k, 1 - .5 * Math.max(0, Math.min(1, (b.depth - 62) / 5))); // sink a little at periscope depth and the sea closes over the lens
    if (wasV <= BREAK && kv > BREAK) { splash(); wet = 0; } if (kv > BREAK) { if (kv < CLEAR) wet = 0; looked += dt; }
    live(dt);
    if (!drag?.gear) grip += (0 - grip) * Math.min(1, dt * 9); if (held && kv > CLEAR) brg = norm(brg + held * dt * (ship.high ? 6 : 22));
    drawLever(); if (shown && !showing()) back(); if (shown || showing() || wasV <= CLEAR !== kv <= CLEAR) show();
    if (showing()) { scale = drawScope(); $('sec').textContent = kv > BREAK ? Math.floor(looked) + 's' : k === 1 ? 'Under' : want ? 'Raising' : 'Lowering'; $('brg').textContent = kv > CLEAR ? 'Bearing ' + brg3(brg) : ''; }
  }
  function back() { if (marked == null) { said = ['XO', `Scope's down after ${Math.round(looked)} seconds. No bearing marked.`]; paint(); } }
  function done(text) { marked = null; if (want) order(false); said = text; paint(); show(); }

  const SPEEDS = [[2, 'Creep 2'], [4, '4'], [6, '6'], [9, 'Flat out 9']], DEPTHS = [[0, 'Surface'], [60, 'Periscope'], [150, '150 ft'], [300, '300 ft']];
  let O, said, S, who = 'target', b, view3 = 'plot', hunt, heard, run = 0, drop = null, blasts = [], lastPaint = 0, lastSonar = 0, told = '';
  function begin() {
    S = Sim.create(23); const look = (r, a) => { Sim.scopeUp(S); const m = Sim.mark(S, Sim.bearing(S.own, S.tgt)); Sim.scopeDown(S); Sim.plotLook(S, m, Sim.dist(S.own, S.tgt) * r, Sim.aobOf(S.tgt, S.own) + a); };
    S.orders.speed = 4; const p = Sim.go(S.own, S.own.course + 14, 4700); Object.assign(S.tgt, { x: p.x, y: p.y, speed: 9, zig: 0, nextZig: 1e9 }); S.tgt.base = S.tgt.course = norm(Sim.bearing(p, S.own) - 48); S.sonar = []; look(1.08, 6); for (let i = 0; i < 2; i++) { for (let j = 0; j < 150 && S.phase === 'live'; j++) { S.alarm = null; Sim.step(S, 1); } look(1 - i * .03, -3); } S.alarm = null; S.sonar = [];
    const q = Sim.go(S.own, S.own.course + 60, 2600); Object.assign(S.esc, { x: q.x, y: q.y, course: S.tgt.course, speed: 9 });
    O = { course: Math.round(S.own.course), speed: 4, depth: 60, silent: false }; b = Ballast.create(); hunt = { on: false, mode: 'away', t: 0 }; heard = 0; drop = null; blasts = []; marked = null; if (want) order(false); lastSonar = -9;
    who = 'target'; called = 5000; $('angle').value = 0; aimScope(); brg = norm(ship.tgtBrg - 2); said = ['XO', 'On the track, Captain.']; paint();
  }
  function aimScope() { const o = S.tgt, a = Sim.aobOf(o, S.own); Object.assign(ship, { aob: Math.round(Math.abs(a) / 2) * 2, side: a < 0 ? -1 : 1, range: Math.round(Sim.dist(S.own, o) / 50) * 50, tgtBrg: Sim.bearing(S.own, o) }); }

  // ---- everything keeps moving, whichever view is open
  const deaf = () => b.v > 6.5, KT = Sim.KT;
  function live(dt) {
    O.hunted = hunt.on; Ballast.step(b, O, dt); run += b.v * 1.69 * dt; bombs(dt); S.t += dt; S.own.speed = b.v; const T = Ballast.B.turn, i = Math.min(3, b.v / 2 | 0), rate = b.v > 8 ? T[4] : T[i] + (T[i + 1] - T[i]) * (b.v / 2 - i); S.own.course = norm(S.own.course + Math.max(-rate * dt, Math.min(rate * dt, Sim.diff(S.own.course, O.course))));
    for (const o of [S.own, S.tgt]) Object.assign(o, Sim.go(o, o.course, o.speed * KT * dt)); const e = S.esc, d = Sim.dist(e, S.own); hunt.t += dt;
    // Once he has dropped on you he runs in, loses you close in, opens out, stops and listens. A stand-in until the real hunter is built.
    if (hunt.on) { if (hunt.mode === 'run') { e.speed = 15; if (d > 250) e.course = Sim.bearing(e, S.own); else if (!hunt.near) hunt.near = hunt.t; if (hunt.near && hunt.t - hunt.near > 40) hunt = { on: true, mode: 'listen', t: 0 }; } else { e.speed = 3; e.course = norm(e.course + 1.5 * dt); if (hunt.t > 35) hunt = { on: true, mode: 'run', t: 0 }; } }
    Object.assign(e, Sim.go(e, e.course, e.speed * KT * dt)); if (hunt.mode === 'listen' && Ballast.noises(b, O).some(n => n[1] >= 2)) heard += dt;
    if (S.t - lastSonar > 8 && !deaf()) { lastSonar = S.t; S.sonar = [{ t: S.t, x: S.own.x, y: S.own.y, tgt: Sim.bearing(S.own, S.tgt), esc: Sim.bearing(S.own, S.esc) }]; }
    if (S.trail.own.length && S.t - S.trail.own.at(-1)[0] > 5) S.trail.own.push([S.t, S.own.x, S.own.y]); aimScope();
    if (b.depth > 450) { const keep = view3; begin(); view3 = keep; said = ['XO', 'She went past 450 feet. In the game that could be the end of her. Starting again.']; }
    if (view3 === 'ballast' && !showing()) BallastView.draw($('ballast'), b, O, { course: S.own.course, esc: deaf() ? null : S.sonar[0]?.esc, scope: k, run, blasts, shake: still ? 0 : Math.max(0, ...blasts.map(q => q.near * q.near * (1 - q.age / 1.4))) }, t);
    if (S.t - lastPaint > .5) { lastPaint = S.t; fresh(); }
  }
  // A pattern of four, ten seconds after the splashes. You never see them fall, only what they do when they go off.
  const SINK = 10, PATTERN = [[0, .4, -46], [2.8, .7, 34], [5.4, 1, 0], [8.8, .3, 70]];
  function bombs(dt) {
    for (const q of blasts) q.age += dt; blasts = blasts.filter(q => q.age < 8); if (!drop) return; drop.t += dt;
    while (drop.i < 4 && drop.t > SINK + PATTERN[drop.i][0]) {
      const [, near, dx] = PATTERN[drop.i++], x = (drop.where === 'aft' ? 72 : 228) + dx; blasts.push({ x, y: near === 1 ? -17 : near > .6 ? 62 : -60 - 60 * (1 - near), near, age: 0 }); kit && snd && kit.charge(ac.currentTime + .02, near, 'hammer');
      if (near === 1) { Ballast.act.leak(b, drop.where); said = ['XO', drop.where === 'aft' ? 'Flooding in maneuvering!' : 'Flooding in the forward battery!']; paint(); }
    }
    if (drop.i === 4) { drop = null; buttons(); }
  }
  const buttons = () => { for (const q of $('tests').children) if (q.dataset.v && q.dataset.v !== 'again') q.disabled = !!drop; };
  // The crew call out what matters in every view. Each man knows only his own half.
  const sonar = () => deaf() ? "Can't hear a thing over our own speed, Captain." : !hunt.on ? `Fast screws at ${brg3(S.sonar[0]?.esc ?? 0)}, steady. Slow, heavy screws at ${brg3(S.sonar[0]?.tgt ?? 0)}.` : hunt.mode === 'run' ? hunt.near ? 'Close aboard, passing over us!' : `He's speeding up, ${brg3(S.sonar[0]?.esc ?? 0)}. Running in.` : `He's slowed down at ${brg3(S.sonar[0]?.esc ?? 0)}. I think he's listening.`;
  const LOUD = ['', 'faint', 'some', 'loud'];
  function fresh() { // update the words and numbers without rebuilding the buttons under your finger
    const set = (id, v) => { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }; const r = Ballast.report(b, O), n = Ballast.noises(b, O), worst = Math.max(0, ...n.map(q => q[1]));
    set('v-Course', brg3(S.own.course)); set('v-Knots', b.v.toFixed(1)); set('v-Depth', b.depth < 20 ? 'Up' : Math.round(b.depth) + ' ft'); set('diveSays', r); set('sonarSays', sonar()); set('noise', n.length ? n.map(q => `${q[0]} (${LOUD[q[1]]})`).join(', ') : 'nothing he could pick out'); $('noiseRow').dataset.loud = worst;
    $('tab-ballast').classList.toggle('wants', view3 !== 'ballast' && !/good|Passing/.test(r)); set('heard', hunt.on ? `You have been noisy while he listened for ${Math.round(heard)} seconds.` : ''); $('mock').classList.toggle('deep', b.depth > 75); set('gearNote', b.depth > 75 ? 'Too deep' : 'Scope');
    const air = Ballast.airLift(b), to = Ballast.goal(O); for (const [id, on] of [['b-pump', b.pump], ['b-neg', b.negGo], ['b-vent', b.venting]]) { $(id).classList.toggle('on', on); $(id).setAttribute('aria-pressed', on); }
    $('b-air').disabled = air > Ballast.B.safety - 1500 || b.depth < 30; $('b-vent').disabled = !air; $('b-neg').disabled = !b.negGo && to - b.depth < 25; if (view3 === 'plot') plot();
  }
  function setView(v) { view3 = v; $('ballastView').hidden = v !== 'ballast'; $('plotView').hidden = v !== 'plot'; for (const x of ['plot', 'ballast']) $('tab-' + x).setAttribute('aria-pressed', x === v); if (O) { fresh(); plot(); } }

  const btn = (a, v, text, on) => `<button id="o-${a}-${v}" data-a="${a}" data-v="${v}" class="${on ? 'on' : ''}" aria-pressed="${!!on}">${text}</button>`;
  const line = ([who, text]) => `<p class="said"><b>${who}:</b> ${text}</p>`;
  function paint() {
    const keep = document.activeElement?.closest?.('#orders') && document.activeElement.id;
    $('orders').innerHTML = `<dl class="stat">${['Course', 'Knots', 'Battery', 'Depth'].map(a => `<div><dt>${a}</dt><dd id="v-${a}">${a === 'Battery' ? '48%' : ''}</dd></div>`).join('')}</dl>${line(said)}
      <div class="grp"><div class="lab"><h2>Helm</h2><label for="crs">Course <output id="crsOut">${brg3(O.course)}</output></label></div><div class="nudge">${btn('turn', -5, '−5')}<input id="crs" type="range" min="0" max="359" value="${O.course}">${btn('turn', 5, '+5')}</div><div class="row">${SPEEDS.map(([v, n]) => btn('speed', v, n, O.speed === v)).join('')}</div></div>
      <div class="grp"><h2>Diving officer</h2><div class="sonar"><p class="said"><b>Dive:</b> <span id="diveSays"></span></p></div><div class="row">${DEPTHS.map(([v, n]) => btn('depth', v, n, O.depth === v)).join('')}</div><div class="row">${btn('silent', 1, O.silent ? 'Rigged for silent running' : 'Rig for silent running', O.silent)}</div></div>
      <div class="grp"><h2>Sonar</h2><div class="sonar"><p class="said"><b>Sonar:</b> <span id="sonarSays"></span></p></div><p id="noiseRow">He could hear: <b id="noise"></b></p></div>
      <div class="grp short"><h2>Torpedo room and plot</h2><div class="four">${btn('tubes', 'shot', 'Set up shot')}${btn('zig', 1, 'Call a zig')}${btn('tubes', 'snap', 'Snapshot')}${btn('time', 3, 'Skip 3 min')}</div></div>`;
    if (keep) $(keep)?.focus({ preventScroll: true }); fresh(); plot();
  }
  const view2 = { x: 0, y: 0, k: .05, w: 600, h: 600 };
  function plot() { if (!S) return; S.orders.course = O.course; S.orders.speed = O.speed; const r = $('plot').getBoundingClientRect(); if (!r.width || view3 !== 'plot') return; view2.w = r.width; view2.h = r.height; Plot.fitTo(view2, [...Plot.interesting(S), ...(hunt.on ? [Sim.go(S.own, 0, 900), Sim.go(S.own, 180, 900)] : [])], 90); Plot.draw($('plot'), view2, S, { show: { calls: true, track: true, sonar: !deaf(), escort: true }, fast: 0 }); }
  const aye = { speed: v => ['Helm', `Make turns for ${v} knots, aye.`], depth: v => ['Diving officer', v === 60 ? 'Periscope depth, aye.' : v ? `Make my depth ${v} feet, aye.` : 'Surface, aye.'] };
  $('orders').onclick = e => {
    const q = e.target.closest('button'); if (!q) return; const a = q.dataset.a, v = q.dataset.v;
    if (a === 'turn') { O.course = norm(O.course + +v); said = ['Helm', `Come to ${brg3(O.course)}, aye.`]; } else if (aye[a]) { O[a] = +v; said = aye[a](+v); }
    else if (a === 'silent') { O.silent = !O.silent; if (O.silent) b.pump = false; said = ['XO', O.silent ? 'Rig for silent running, aye.' : 'Secure from silent running, aye.']; }
    else said = { tubes: ['Torpedo room', 'This opens the shot screen, as it does now.'], zig: ['Plot', 'Aye, zig. We need a look for his new course.'], time: ['XO', 'Three minutes, aye.'] }[a]; paint();
  };
  $('orders').oninput = e => { if (e.target.id !== 'crs') return; O.course = +e.target.value; $('crsOut').textContent = brg3(O.course); plot(); };

  // ---- hands: one motion, and she keeps going after you let go
  {
    const g = $('lever'); g.onpointerdown = e => { g.setPointerCapture(e.pointerId); drag = { gear: true, x: e.clientX, y: e.clientY, grip, moved: false }; };
    g.onpointermove = e => { if (!drag?.gear) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 4) drag.moved = true;
      grip = Math.max(-1, Math.min(1, -dy / 34)); if (grip > .6) order(true); if (grip < -.6) order(false); };
    g.onpointerup = g.onpointercancel = () => { if (drag && !drag.moved) order(!want); drag = null; }; g.onkeydown = e => { if (e.key === 'Enter' || (e.key === ' ' && !showing())) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) order(!want); } }; // once the scope is up, Space always marks
  }
  rig.onpointerdown = e => { rig.setPointerCapture(e.pointerId); drag = { x: e.clientX, brg }; }; rig.onpointermove = e => { if (drag && !drag.gear && kv > CLEAR) brg = norm(drag.brg - (e.clientX - drag.x) / (292 * scale * PX) * (ship.high ? 8 : 32)); }; rig.onpointerup = rig.onpointercancel = () => { drag = null; };
  const mark = () => { if (kv > CLEAR) { marked = brg; show(); } }, power = () => { ship.high = !ship.high; $('power').firstChild.textContent = ship.high ? 'Low power ' : 'High power '; card(); };
  $('mark').onclick = mark; $('power').onclick = power;
  { const T = $('tape'); let d = null; T.onpointerdown = e => { T.setPointerCapture(e.pointerId); d = { x: e.clientX, from: called }; }; T.onpointermove = e => { if (d) setRange(Tape.shift(d.from, d.x - e.clientX)); }; T.onpointerup = T.onpointercancel = () => { d = null; }; }
  for (const b of $('nudges').children) b.onclick = () => setRange(rangeNow() + +b.dataset.r); $('angle').oninput = card; $('who').onclick = e => { if (e.target.dataset.v) { who = e.target.dataset.v; card(); } };
  const spin = e => { if (e.buttons || e.type === 'pointerdown') { const r = $('aob').getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height * .44; $('angle').value = Math.round(Sim.diff(0, 180 - Math.atan2(x, -y) / Sim.D)); card(); } }; $('aob').onpointerdown = e => { $('aob').setPointerCapture(e.pointerId); spin(e); }; $('aob').onpointermove = spin;
  $('plotIt').onclick = () => { if (marked == null) return; const m = Sim.mark(S, marked); Sim.plotLook(S, m, rangeNow(), +$('angle').value, { who }); S.sonar = []; done(['Plot', `${brg3(marked)}, ${rangeNow().toLocaleString('en-US')} yards, ${side(+$('angle').value).toLowerCase()}. Plotted.`]); };
  $('discard').onclick = () => done(['XO', 'Aye, disregard that look.']); $('snap').onclick = () => done(['Torpedo room', 'This opens the snapshot screen, as it does now.']);
  addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.repeat && e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return; const q = e.key.toLowerCase(); if (q === 'x') order(!want); if (q === 'b' && !showing()) setView(view3 === 'plot' ? 'ballast' : 'plot'); if (!showing() || e.target.type === 'range' && q.startsWith('arrow')) return;
    if (q === 'z' && kv > CLEAR) power(); else if (q === ' ') { e.preventDefault(); e.target.blur?.(); mark(); } else if (q === 'arrowleft' || q === 'arrowright') { held = q === 'arrowleft' ? -1 : 1; e.preventDefault(); } else if (q === 'arrowup' || q === 'arrowdown') { setRange(rangeNow() + (q === 'arrowup' ? 50 : -50)); e.preventDefault(); } });
  addEventListener('keyup', e => { if (e.key.startsWith('Arrow')) held = 0; }); addEventListener('blur', () => { held = 0; });
  $('sound').onclick = () => { snd = !snd; $('sound').textContent = snd ? 'Sound on' : 'Sound off'; $('sound').setAttribute('aria-pressed', snd); if (!snd) hush(); };
  $('tab-plot').onclick = () => setView('plot'); $('tab-ballast').onclick = () => setView('ballast');
  $('ballastView').onclick = e => {
    const q = e.target.closest('button'); if (!q) return; const [, a, v] = q.id.split('-');
    if (a === 'pump') { b.pump = !b.pump; said = ['Diving officer', b.pump ? 'Pumping to sea, aye.' : 'Secure the pump, aye.']; } else if (a === 'air') { Ballast.act.air(b); said = ['Diving officer', 'Blow safety, aye.']; }
    else if (a === 'vent') { b.venting = !b.venting; said = ['Diving officer', b.venting ? 'Vent safety, aye.' : 'Secure venting, aye.']; } else if (a === 'neg') { b.negGo = !b.negGo; said = ['Diving officer', b.negGo ? 'Flood negative, aye.' : 'Blow negative, aye.']; } paint();
  };
  $('tests').onclick = e => {
    const v = e.target.dataset.v; if (!v) return; if (v === 'again') { begin(); return buttons(); } if (drop) return; drop = { where: v, t: 0, i: 0 }; const a = booms(); if (a) { for (let i = 0; i < 4; i++) a.splash(ac.currentTime + .05 + i * .9); for (const q of PATTERN) setTimeout(() => a.prepare(q[1]), 1500); }
    if (!hunt.on) { hunt = { on: true, mode: 'run', t: 0, near: .1 }; Object.assign(S.esc, Sim.go(S.own, S.own.course + 150, 200)); } said = ['Sonar', 'Splashes! Charges in the water!']; buttons(); paint();
  };
  b = Ballast.create(); setView('plot'); begin(); show(); addEventListener('resize', plot); document.fonts?.ready.then(plot); requestAnimationFrame(frame);
  globalThis.Sketch = { motor, clunk, ship, get b() { return b; }, get O() { return O; }, get k() { return k; }, get want() { return want; }, get scale() { return scale; } };
}
