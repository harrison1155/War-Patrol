// Three ways to raise the scope. Throwaway sketch, drawn in the same size of pixel as the approved look.
{
  const $ = i => document.getElementById(i), cv = $('rig'), c = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HOIST = 4;            // seconds, the same as the game's raiseSeconds
  const BREAK = .58, CLEAR = .74; // how far up the lens meets the surface, and leaves it
  const LX = 110, LY = 92, CX = 260; // where the lens sits on the stage
  const WAYS = {
    ring: { name: 'Ring overhead', how: 'Turn the ring to the right and let go. Once it passes the catch, the hydraulics do the rest. Turn it back to the left to lower.', hint: ['Turn the ring right', 'Turn the ring left to lower'],
      gain: 'The closest to what you described: one turn above your head, and she goes.', cost: "It's the wrong gear for 1942. Scopes were hoisted by motor and cable until hydraulic hoists arrived in late 1944, so it only fits your 1945 patrol." },
    lever: { name: 'Hoist lever', how: 'Push the lever up and let go. It springs back to the middle while the motor hauls the scope up. Pull it down to lower.', hint: ['Push the lever up', 'Pull the lever down to lower'],
      gain: 'Small, quick and hard to get wrong. It suits a motor and cable hoist, so it can stay the same on all three patrols.', cost: 'It feels like a switch on a panel, the least like your memory. I have no source yet for what the real 1942 control looked like.' },
    ride: { name: 'Ride it up', how: 'Grab the scope as it waits low in its well and pull it up. You rise with it, eye already at the lens. Push it down to lower.', hint: ['Pull the scope up', 'Push the scope down to lower'],
      gain: 'The most physical of the three: the whole scope moves and you stand up with it. There is no control to look for.', cost: 'You turn the scope with the same hand, so a sloppy drag could dunk it in the middle of a look.' },
  };
  let way = 'ring', k = 0, want = 0, grip = 0, drag = null, t = 0, last = 0, upAt = null, looked = 0, wet = 9, brg = 30, held = 0, snd = true, splashed = false;
  const lens = document.createElement('canvas'); lens.width = lens.height = 300; const lc = lens.getContext('2d'), im = lc.createImageData(300, 300), src = new Uint8ClampedArray(360000);
  const ship = { ship: 'Freighter', aob: 62, side: 1, range: 3200, high: false, light: 'Day', tgtBrg: 31.5 };

  // ---- sound: all made here, no recordings
  let ac, hoist, gain;
  function noise(f, q, type = 'bandpass') { const n = ac.sampleRate * 2, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), l = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; s.loop = true; l.type = type; l.frequency.value = f; l.Q.value = q; g.gain.value = 0; s.connect(l).connect(g).connect(ac.destination); s.start(); return { s, l, g }; }
  function hush() { if (!hoist) return; const h = hoist; hoist = null; h.g.gain.setTargetAtTime(0, ac.currentTime, .08); h.s.stop(ac.currentTime + .6); }
  function hum(up) {
    if (!snd) return; try { ac ??= new AudioContext(); ac.resume(); hush();
      if (way === 'ring') { hoist = noise(up ? 1500 : 800, .8); hoist.g.gain.setTargetAtTime(.10, ac.currentTime, .1); }
      else { const s = ac.createOscillator(), l = ac.createBiquadFilter(), g = ac.createGain(); s.type = 'sawtooth'; s.frequency.setValueAtTime(40, ac.currentTime); s.frequency.linearRampToValueAtTime(up ? 88 : 104, ac.currentTime + .5); l.type = 'lowpass'; l.frequency.value = 420; g.gain.value = 0; g.gain.setTargetAtTime(.13, ac.currentTime, .1); s.connect(l).connect(g).connect(ac.destination); s.start(); hoist = { s, g }; }
    } catch { /* no sound is fine */ } }
  function splash() { if (!snd || !ac) return; try { const n = noise(900, .5); const a = ac.currentTime; n.g.gain.linearRampToValueAtTime(.3, a + .08); n.g.gain.exponentialRampToValueAtTime(.001, a + 1.5); n.l.frequency.linearRampToValueAtTime(350, a + 1.4); n.s.stop(a + 1.6); } catch { /* fine */ } }

  function order(up) { if (want === +up) return; want = +up; hum(up); label(); }
  function label() { $('move').firstChild.textContent = want ? 'Down scope ' : 'Up scope '; $('hint').textContent = WAYS[way].hint[want]; }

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

  // ---- the gear around it
  const box = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const pipe = (x, y, w, h, cols, across) => { const n = cols.length, s = (across ? h : w) / n; cols.forEach((f, i) => across ? box(x, y + i * s, w, Math.ceil(s), f) : box(x + i * s, y, Math.ceil(s), h, f)); };
  const STEEL = ['#1b2224', '#2b3639', '#48575a', '#6d7d7f', '#8f9d9c', '#6d7d7f', '#48575a', '#333f42', '#222b2d', '#161c1e'], GREY = ['#1f282a', '#37454a', '#4c5c60', '#37454a', '#1f282a'], BRASS = ['#5b4415', '#9a7526', '#dcb44c', '#9a7526', '#4a3710'];
  function wall() {
    box(0, 0, 520, 400, '#222c2e'); for (let x = 0; x < 520; x += 130) { box(x, 0, 2, 400, '#151c1e'); box(x + 2, 0, 1, 400, '#2e3a3d'); for (let y = 14; y < 400; y += 26) { box(x + 8, y, 2, 2, '#3d4b4e'); box(x + 122, y, 2, 2, '#3d4b4e'); } }
    pipe(0, 16, 520, 10, GREY, 1); pipe(0, 32, 520, 6, BRASS, 1); pipe(28, 38, 10, 362, GREY); for (const y of [90, 210, 330]) { box(24, y, 18, 7, '#4c5c60'); box(24, y + 5, 18, 2, '#161c1e'); }
  }
  function barrel(y1, slide) { pipe(CX - 34, 0, 68, y1, STEEL); for (let y = ((-slide * 260) % 52 + 52) % 52 - 52; y < y1; y += 52) { box(CX - 34, y, 68, 2, '#0f1416'); box(CX - 30, y + 2, 60, 1, '#a5b1af'); } }
  function ring(front) {
    const rx = 96, ry = 17, y0 = 54; for (let a = -90; a < 270; a += 1.2) { const s = Math.sin(a * .01745), q = Math.cos(a * .01745); if (front !== q >= 0) continue; const x = CX + s * rx, y = y0 + q * ry; box(x - 1, y - 5, 3, 11, front ? '#8e2f20' : '#4f1d15'); box(x - 1, y - 5, 3, 3, front ? '#d0543b' : '#6d291d'); box(x - 1, y + 4, 3, 2, '#3a130d'); }
    for (let i = 0; i < 18; i++) { const a = (i * 20 + grip * 62) * .01745, q = Math.cos(a); if (front !== q >= 0) continue; const x = CX + Math.sin(a) * rx, y = y0 + q * ry, w = 2 + 5 * Math.abs(q); box(x - w / 2, y - 6, w, 13, i ? (front ? '#b34531' : '#5d2318') : '#ece6d4'); box(x - w / 2, y + 5, w, 2, '#3a130d'); }
  }
  function lever() {
    box(456, 146, 54, 140, '#12181a'); box(458, 148, 50, 136, '#48575a'); box(460, 150, 46, 132, '#323e41'); box(479, 164, 8, 104, '#0b0f10'); for (const [x, y] of [[462, 152], [501, 152], [462, 277], [501, 277]]) box(x, y, 3, 3, '#8f9d9c');
    const y = 216 - grip * 40; pipe(464, y - 7, 38, 15, BRASS, 1); box(464, y + 8, 38, 2, '#0b0f10'); pipe(477, Math.min(y, 216), 12, Math.abs(y - 216), STEEL);
    c.fillStyle = '#e6e9e6'; for (let i = 0; i < 5; i++) { c.fillRect(483 - i, 156 + i, i * 2 + 1, 1); c.fillRect(483 - i, 276 - i, i * 2 + 1, 1); }
  }
  function draw() {
    const low = way === 'ride' ? (1 - Math.min(1, k / .5 + (want || k > .01 ? 0 : grip * .35))) ** 1 * 208 : 0, y = LY + low;
    wall(); if (way === 'ring') ring(false); barrel(y, way === 'ride' ? -low / 260 : k * 2);
    box(CX - 164, y - 8, 328, 320, '#0a0e0f'); box(CX - 162, y - 6, 324, 316, '#39474a'); box(CX - 162, y - 6, 324, 3, '#8f9d9c'); box(CX - 158, y - 2, 316, 308, '#263134'); for (const [a, b] of [[-155, 2], [150, 2], [-155, 297], [150, 297]]) box(CX + a, y + b, 5, 5, '#8f9d9c');
    for (const s of [-1, 1]) { const x = s < 0 ? CX - 200 : CX + 164; pipe(x, y + 172, 36, 20, STEEL, 1); pipe(s < 0 ? x - 6 : x + 30, y + 166, 12, 32, GREY); }
    for (let r = 149; r > 146; r--) { c.fillStyle = '#060808'; c.beginPath(); c.arc(CX, y + 150, r, 0, 7); c.fill(); }
    view(); c.drawImage(lens, CX - 150, Math.round(y)); if (k > CLEAR) { c.fillStyle = '#0b1010cc'; c.fillRect(CX, y + 5, 1, 290); c.fillRect(CX - 145, y + 150, 290, 1); for (let i = -7; i <= 7; i++) { c.fillRect(CX - 3, y + 150 + i * 18, 7, 1); c.fillRect(CX + i * 18, y + 147, 1, 7); } }
    if (way === 'ride') { const d = 372 + (1 - low / 208) * 32; box(0, d, 520, 28, '#151b1d'); box(0, d, 520, 2, '#5b696b'); for (let x = 6; x < 520; x += 14) box(x, d + 8, 7, 2, '#2c3639'); } // the deck drops away as you stand
    if (way === 'ring') { ring(true); c.fillStyle = '#e6e9e6'; }
    if (way === 'lever') lever();
  }

  function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000 || 0); if (now - last < 48) return; last = now; const r = cv.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) { hush(); return; }
    const was = k, hoisting = k !== want; t += still && !hoisting ? 0 : dt; wet += dt;
    if (hoisting) { k = Math.max(0, Math.min(1, k + Math.sign(want - k) * dt / HOIST)); if (k === want) hush(); }
    if (was <= BREAK && k > BREAK) { splash(); wet = 0; upAt = t; looked = 0; } if (k > BREAK) { if (k < CLEAR) wet = 0; looked += dt; }
    if (!drag) { const rest = way === 'ring' ? (want ? 1 : 0) : 0; grip += (rest - grip) * Math.min(1, dt * 9); }
    if (held && k > CLEAR) brg = (brg + held * dt * 22 + 360) % 360;
    $('readout').textContent = k > CLEAR || (k > BREAK && want) ? `Up ${Math.floor(looked)}s` : hoisting ? (want ? 'Coming up' : 'Going down') : looked ? `Down. Up for ${Math.round(looked)}s` : 'Down';
    draw();
  }

  // ---- hands: one motion, and she keeps going after you let go
  const at = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * 520 / r.width, y: (e.clientY - r.top) * 400 / r.height }; };
  const onGear = p => way === 'ring' ? p.y < 88 && Math.abs(p.x - CX) < 125 : way === 'lever' ? p.x > 446 && p.y > 130 && p.y < 300 : !want || k < .5;
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); const p = at(e); drag = { p, gear: onGear(p), grip, brg, moved: false, done: false }; cv.style.cursor = 'grabbing'; };
  cv.onpointermove = e => {
    const p = at(e); if (!drag) { cv.style.cursor = onGear(p) ? 'grab' : k > CLEAR ? 'ew-resize' : 'default'; return; }
    const dx = p.x - drag.p.x, dy = p.y - drag.p.y; if (Math.hypot(dx, dy) > 4) drag.moved = true;
    if (drag.gear) {
      if (way === 'ring') { grip = Math.max(0, Math.min(1, drag.grip + dx / 95)); if (grip > .55 && !want && dx > 0) order(true); if (grip < .45 && want && dx < 0) order(false); }
      else if (way === 'lever') { grip = Math.max(-1, Math.min(1, -dy / 40)); if (grip > .6) order(true); if (grip < -.6) order(false); }
      else { grip = Math.max(0, Math.min(1, -dy / 90)); if (grip > .45) order(true); }
    } else if (way === 'ride' && !drag.turn && dy > 46 && Math.abs(dx) < dy * .6) { order(false); drag.gear = true; }
    else if (k > CLEAR) { if (Math.abs(dx) > 14) drag.turn = true; brg = (drag.brg - dx / 292 * 32 + 360) % 360; }
  };
  cv.onpointerup = cv.onpointercancel = () => { if (drag?.gear && !drag.moved) order(!want); drag = null; cv.style.cursor = ''; }; // a plain click works too
  cv.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) order(!want); } if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { held = e.key === 'ArrowLeft' ? -1 : 1; e.preventDefault(); } }; cv.onkeyup = cv.onblur = () => { held = 0; };
  addEventListener('keydown', e => { if (e.key.toLowerCase() === 'x' && !e.repeat && !e.ctrlKey && !e.metaKey) order(!want); });
  $('move').onclick = () => order(!want); $('sound').onclick = () => { snd = !snd; $('sound').textContent = snd ? 'Sound on' : 'Sound off'; $('sound').setAttribute('aria-pressed', snd); if (!snd) hush(); };

  function choose(w) {
    way = w; k = want = 0; grip = 0; looked = 0; wet = 9; hush(); for (const b of $('ways').children) b.setAttribute('aria-pressed', b.dataset.v === w);
    const W = WAYS[w]; $('how').textContent = W.how; $('tradeA').innerHTML = `<div><dt>What you gain</dt><dd>${W.gain}</dd></div><div><dt>What it costs</dt><dd>${W.cost}</dd></div>`; label();
  }
  $('ways').innerHTML = Object.entries(WAYS).map(([v, w]) => `<button id="way-${v}" data-v="${v}">${w.name}</button>`).join(''); $('ways').onclick = e => e.target.dataset.v && choose(e.target.dataset.v);
  choose('ring'); requestAnimationFrame(frame); globalThis.Raise = { choose, order, get k() { return k; }, get want() { return want; } };
}
