// Joins the rules (sim.js) to the screen and the player's hands.
{
  const { diff, norm, clamp, bearing, dist, brg3, project, shotPlan, quality, D } = Sim, N = NUMBERS;
  const $ = id => document.getElementById(id), yd = Plot.yd;
  const KEY = 'warpatrol.log.v1', view = { x: 0, y: 0, k: .05, w: 800, h: 600 };
  let S, ui, seen = 0, last = 0, clock = 0, log = [];
  try { log = JSON.parse(localStorage.getItem(KEY)) || []; } catch { log = []; }

  const fresh = () => ({ show: ui?.show || { calls: true, track: true, sonar: true, escort: true }, menu: null, paused: false, lastSync: 0, drag: null, pan: null, fast: 0, fan: false, aim: 'target', count: 4, spread: 'medium', auto: true, brg: 0, high: false, visible: false, scopeOpen: false, look: null, played: 0, watching: false, beeped: 99, ended: false });
  function start(seed) {
    S = JSON.parse(JSON.stringify(START)); S.rng = seed ?? (Math.random() * 2 ** 31) | 0; S.orders = { course: Math.round(S.own.course), speed: 3, depth: S.own.depth }; S.scope.up = false; S.scope.seconds = 0; Hunter.begin(S); Table.reset(); ui = fresh(); ui.show.sonar = true; seen = Math.max(0, S.msgs.length - 3); $('log').replaceChildren(); setRange(10000); $('angle').value = 0;
    sync(true);
  }

  // ---- sound: beeps only for now ----
  let audio;
  function beep(f, s, vol = .08, type = 'sine') {
    try {
      audio ??= new AudioContext(); audio.resume(); const o = audio.createOscillator(), g = audio.createGain(); o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(vol, audio.currentTime); g.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + s); o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + s);
    } catch { /* no sound is fine */ }
  }

  // ---- the hunt's sounds: his screws come from the side he's on ----
  let kit, pan, scr, fans, quiet;
  function soundOn() {
    try {
      audio ??= new AudioContext(); audio.resume(); if (!kit) { pan = audio.createStereoPanner(); pan.connect(audio.destination); kit = makeSounds(audio, SOUND_NUMBERS, pan); }
      scr?.stop(); fans?.silence(audio.currentTime); fans = kit.fans(); fans.stop(audio.currentTime + 2.5, 'cut'); quiet ??= kit.quietBoat(audio.currentTime); scr = kit.screws('swish');
      [.2, .4, .6, .8, 1].forEach((n, i) => setTimeout(() => kit.prepare(n, "hammer"), 600 + i * 900));
    } catch { kit = null; }
  }
  function hear() {
    const ev = S.hunt.events.splice(0); if (!kit) return; const now = audio.currentTime, r = dist(S.own, S.esc), off = ui.paused || S.phase === 'over' || $('intro').open;
    const rel = Hunter.relOf(S); pan.pan.setTargetAtTime(Math.sin(rel * D) * .85, now, .15);
    scr?.near(off || !Hunter.hears(S) && r > 250 ? 0 : clamp(1 - r / 1300, .03, 1) * (S.hunt.phase === 'listen' ? .25 : 1));
    for (const e of ev) { if (e.kind === 'shell') kit.splash(now + 1); if (e.kind === 'ping') kit.ping(now, clamp(1 - e.r / 1700, .1, 1), 'sea'); if (e.kind === 'splash') kit.splash(now); if (e.kind === 'burst') kit.charge(now, clamp(Math.ceil((1 - (e.c.miss - 30) / 600) * 5) / 5, .2, 1), "hammer"); }
  }

  // ---- the panel ----
  const side = a => { const r = Math.round(a); return Math.abs(r) < 1 ? 'Bow on' : Math.abs(r) > 179 ? 'Stern on' : `${r > 0 ? 'Starboard' : 'Port'} ${Math.abs(r)}`; };
  const facts = (el, rows) => el.replaceChildren(...rows.map(([k, v]) => { const d = document.createElement('div'), t = document.createElement('dt'), x = document.createElement('dd'); t.textContent = k; x.textContent = v; d.append(t, x); return d; }));
  const exact = n => Math.round(n).toLocaleString('en-US');
  let called = 5000; // the range on the tape, kept between looks
  const setRange = v => { called = clamp(v, Tape.MIN, Tape.MAX); }, rangeNow = () => Math.round(called / Tape.STEP) * Tape.STEP;
  const mmss = s => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;

  function sync(refit) {
    const o = S.own, alarm = S.alarm != null, live = Sim.running(S).length > 0, deep = Sim.isDeep(S), busy = ui.fast > 0 || S.clearing, done = S.caught != null;
    ui.count = clamp(ui.count, 1, Math.max(1, S.tubes)); ui.lastSync = clock;
    $('phase').textContent = S.clearing ? 'Getting clear' : S.hunt ? 'Hunted' : deep ? 'Deep' : alarm ? 'Hunted' : S.shots.length ? 'Attack' : 'Approach';
    const sec = Math.floor(S.t % 60); $('clock').textContent = `${Plot.stamp(S, S.t)}:${String(sec).padStart(2, '0')}`;
    $('pace').textContent = ui.paused ? 'Paused' : S.clearing ? 'Clock running fast until we are clear' : busy ? 'Speeding through 3 minutes' : 'Clock running in real time';
    const B = N.boat, depth = o.depth <= 0 ? 'Surface' : o.depth === B.scopeDepth ? 'Periscope' : Math.round(o.depth) + ' ft';
    facts($('boat'), [['Course', brg3(o.course)], ['Knots', o.speed.toFixed(1)], ['Battery', Math.round(o.battery) + '%'], ['Depth', depth]]);
    const q = quality(S); $('solution').hidden = false; $('solution').textContent = 'Your solution: ' + q.text;
    if (!S.tubes || deep || done) ui.fan = false; if (!ui.fan) ui.aim = 'target';
    $('orders').hidden = false; $('estimate').hidden = true; $('firing').hidden = !ui.fan || ui.scopeOpen;
    const max = topSpeed(); S.orders.speed = Math.min(S.orders.speed, max); $('speed').max = max;
    const d = ui.drag || S.orders; if (document.activeElement !== $('course') || ui.drag) $('course').value = d.course; $('speed').value = d.speed;
    $('courseOut').textContent = brg3(d.course); $('speedOut').textContent = `${d.speed} knots`;
    const turn = Math.abs(diff(o.course, d.course)), p = turn > 2 && Sim.predict(S, d.course, d.speed, 1500);
    $('helm').textContent = !p ? 'Steady on course.' : p.steady == null ? 'She needs speed to turn.' : `${Math.round(turn)}° ${diff(o.course, d.course) > 0 ? 'right' : 'left'}: ${mmss(p.steady)} to come around.`;
    $('depthOut').textContent = o.depth === S.orders.depth ? '' : `${Math.round(o.depth)}, going ${S.orders.depth > o.depth ? 'down' : 'up'}`;
    $('solution').hidden = true; $('hull').textContent = S.hunt.hull >= 100 ? 'Hull sound' : S.hunt.hull > 60 ? 'Hull shaken' : S.hunt.hull > 30 ? 'Hull badly hurt' : 'Hull failing'; syncHunt();
    for (const b of $('depth').querySelectorAll('button')) { b.setAttribute('aria-pressed', +b.dataset.v === S.orders.depth); b.disabled = done; }
    // none of it works down here, and sonar's reports need the room
    $('look').disabled = busy || done || !Sim.atScope(S) || !!S.blind; $('look').textContent = S.blind ? 'Scope wrecked' : 'Up scope';
    $('callZig').disabled = !S.sol || S.pendingZig != null; $('callZig').textContent = S.pendingZig != null ? 'Zig called' : 'Call a zig'; $('callZig').className = S.hinted && S.t - S.hinted < 90 && S.pendingZig == null ? 'hinted' : '';
    const canSnap = S.tubes > 0 && !S.esc.sinkAt && !!Sim.aimOn(S, 'escort'); $('snap').disabled = busy || !canSnap || !Sim.atScope(S); $('snapScope').disabled = !(S.scope.up && canSnap); $('shoot').disabled = busy || deep || done || !S.sol || !S.tubes; $('shoot').textContent = S.tubes ? 'Set up shot' : 'Tubes empty';
    const hunted = alarm && !S.esc.sinkAt; $('next').hidden = true; $('clear').hidden = true; $('next').disabled = live || hunted; $('next').textContent = ui.fast > 0 ? 'Back to real time' : hunted ? 'No speed-up while hunted' : live ? 'No speed-up, torpedoes running' : 'Speed through 3 minutes';
    $('clear').disabled = live || done || ui.fast > 0; $('clear').textContent = S.clearing ? 'Back to real time' : live ? 'Torpedoes still running' : alarm || S.shots.length ? 'Clear the area' : 'Break off and clear the area'; $('clear').className = 'wide ' + (S.clearing || S.said.done ? 'go' : 'quiet');
    $('scopeView').hidden = !ui.scopeOpen; $('layers').hidden = ui.scopeOpen; $('paused').hidden = !ui.paused; $('pause').textContent = ui.paused ? 'Resume' : 'Pause';
    if (ui.scopeOpen) syncLook(); if (ui.fan) syncShot(); syncFish(live); syncMenu();
    $('banner').hidden = true || !alarm || deep || S.orders.depth > B.scopeDepth || S.esc.sinkAt || S.leaving != null; $('board').classList.toggle('alarm', !$('banner').hidden);
    const fresh = S.contact != null && S.t - S.contact < N.hunt.contactFor;
    $('bannerText').textContent = S.searching != null && !fresh ? 'The escort is searching for you. Stay slow, or take her deep.' : fresh ? "The escort knows where you are and he's coming." : `The escort is heading for where ${S.shots.length ? 'you fired' : 'he saw you'}. Get away from there.`;
    for (; seen < S.msgs.length; seen++) { const m = S.msgs[seen], p = document.createElement('p'), b = document.createElement('b'); p.className = 'new'; b.textContent = `${Plot.stamp(S, m.t)} ${WORDS.who[m.who]}: `; p.append(b, m.text); $('log').prepend(p); if (ui.scopeOpen) ui.call = (ui.callT = clock, m.text); }
    $('call').textContent = clock - (ui.callT ?? -99) < 9 ? ui.call : '';
    if (refit) ui.auto = true;
  }
  // What the captain knows, and what holding her up would cost.
  function syncHunt() {
    const h = S.hunt, p = Hunter.picture(S), open = h.leaks.filter(l => !l.plugged).length, heavy = h.weight < 1 ? 'In trim' : h.weight < 14 ? 'A little heavy' : h.weight < 40 ? 'Heavy aft' : 'Very heavy';
    $('head').textContent = p.head; $('hint').textContent = p.hint; $('left').style.width = `${clamp(p.left ?? 0, 0, 1) * 100}%`; $('now').dataset.p = S.scope.up ? 'guns' : h.phase;
    $('leaks').textContent = `${open ? `${open} leak${open > 1 ? 's' : ''}. ` : ''}${heavy}`; $('leaks').classList.toggle('bad', open > 0 || h.weight > 14);
    $('trim').hidden = !h.leaks.length || ui.scopeOpen; $('pump').textContent = h.pump ? 'Stop the pump' : 'Pump'; $('pump').setAttribute('aria-pressed', !!h.pump); $('pump').disabled = !h.pump && h.weight < 1; $('air').disabled = !h.airLeft || h.weight < 1; $('men').disabled = h.menSent || h.weight < 1;
    $('scopeWork').hidden = !Sim.atScope(S) || S.scope.up;
    const said = S.msgs.slice(-2).filter(m => S.t - m.t < 9 && m.t >= h.from); $('voice').replaceChildren(...said.map(m => { const q = document.createElement('p'), b = document.createElement('b'); b.textContent = WORDS.who[m.who] + ': '; q.append(b, m.text); return q; })); $('voice').hidden = !said.length || ui.scopeOpen;
    const d = S.orders.depth; $('depthHint').textContent = { 0: 'On the surface he will see you.', 64: 'You can look, and he can see the scope.', 100: 'He tracks you until he is close. Leaks are slow.', 200: 'Quieter at speed, and he loses you sooner. Leaks run faster.', 300: 'Quietest, and he loses you soonest. Leaks run worst, and there is little left under you.' }[d] || '';
    { const w = h.water, at = Math.round(w.depth / 10) * 10; $('layer').textContent = !w.told ? '' : w.found ? w.kind === 'none' ? 'No layer here.' : `${w.kind === 'sharp' ? 'Good' : 'Weak'} layer at ${at} feet. Under it, you both hear less.` : `Layer: ${['not likely', 'even odds', 'good odds'][w.says]}, says the diving officer.`; }
    $('speedHint').textContent = `Heard from ${exact(Math.round(Hunter.noiseYards(S) / 50) * 50)} yards when he listens.`;
  }
  // The countdown sits over both the plot and the scope while anything is running.
  function syncFish(live) {
    $('fishBar').hidden = !live; if (!live) return;
    const run = Sim.running(S), k = run.find(t => !t.passed) || run[0], left = Math.ceil(k.due - S.t);
    $('fishTime').textContent = left > 0 ? mmss(left) : 'Now';
    $('fishText').textContent = `Number ${k.n} ${k.state === 'tube' ? 'about to fire' : 'running'}, ${run.length} in all. ${S.tubes} still loaded.`;
    if (left <= 10 && left > 0 && left !== ui.beeped) beep(880, .06); ui.beeped = left;
  }
  function syncMenu() {
    const m = ui.menu, l = m && (m.who === 'escort' ? S.escLooks : S.looks)[m.i], el = $('callMenu'); el.hidden = !l || ui.scopeOpen; if (!l) { ui.menu = null; return; }
    const p = Plot.toScreen(view, l); el.style.left = clamp(p.x + 18, 8, view.w - 240) + 'px'; el.style.top = clamp(p.y - 20, 8, view.h - 190) + 'px';
    $('zigCall').hidden = m.who === 'escort' || m.i === 0; $('zigCall').textContent = l.zig ? 'Not a zig after all' : 'He zigged before this call';
    $('callText').textContent = `Your ${Plot.stamp(S, l.t)} call on the ${m.who}: bearing ${brg3(l.brg)}, ${exact(l.range)} yards, ${side(l.aob).toLowerCase()}.`;
  }
  function syncLook() {
    const esc = ui.look.who === 'escort', high = (esc ? N.escort : N.freighter).mastHeight, L = ui.look, r = rangeNow(), a = +$('angle').value;
    $('rangeOut').textContent = exact(r) + ' yards'; $('angleOut').textContent = side(a);
    $('solution').hidden = true;
    $('marked').textContent = L.mark ? `Bearing ${brg3(L.mark.brg)} marked.` : S.scope.up ? 'Put the upright wire on the middle of him and mark the bearing.' : 'No bearing marked, so there is nothing to plot.';
    const per = ui.high ? N.scope.markDegrees : 1, tall = (high - N.scope.eyeHeight) / Math.tan(per * D);
    for (const b of $('who').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.v === L.who);
    $('newLeg').hidden = esc || !S.looks.length; $('newLeg').disabled = S.pendingZig != null; $('newLeg').setAttribute('aria-pressed', L.zig || S.pendingZig != null); $('newLeg').textContent = S.pendingZig != null ? 'New leg: you called a zig' : L.zig ? 'New leg: he has zigged' : 'He has zigged: start a new leg';
    $('card').textContent = 'Drag it, or use ↑ ↓. Blue scale: marks, horizon to mast tops.';
    const sol = esc ? S.escSol : S.sol, tape = $('range'); tape.setAttribute('aria-valuenow', r); tape.setAttribute('aria-valuetext', exact(r) + ' yards');
    Tape.draw(tape, called, tall, ui.high, sol && S.t - sol.t < 900 ? dist(S.own, project(sol, S.t)) : null, esc ? Plot.GOLD : Plot.RED); ui.rangeText = exact(r) + ' yards';
    $('mark').disabled = !S.scope.up || !ui.visible; $('down').disabled = !S.scope.up; $('power').firstChild.textContent = ui.high ? 'Low power ' : 'High power '; $('plotIt').disabled = !L.mark;
    ui.note = S.blind ? 'The scope is wrecked.' : S.scope.up ? 'Raising the scope' : L.mark ? 'Scope is down. Set his range and angle from memory.' : 'Scope is down.';
    const cv = $('aob'), c = cv.getContext('2d'); c.clearRect(0, 0, 150, 150); c.strokeStyle = '#2c2f3055'; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(75, 75); c.lineTo(75, 140); c.stroke(); c.setLineDash([]);
    Plot.hull(c, { x: 75, y: 68 }, 180 - a, 84, 24, '#a83a26', '#2c2f30'); c.fillStyle = '#2c2f30'; c.font = '600 15px Barlow, sans-serif'; c.textAlign = 'center'; c.fillText('you', 75, 145);
  }
  function syncShot() {
    const esc = ui.aim === 'escort', k = shotPlan(S, ui.aim);
    if (!k.run) { if (esc) { ui.fan = false; sync(); } return; } // the sighting went stale
    $('shotHead').textContent = esc ? 'Snapshot at the escort' : 'Set up the shot'; $('spreadHead').textContent = esc ? 'Spread across his bow' : 'Spread along his track'; $('fire').textContent = esc ? 'Fire at the escort' : 'Fire';
    facts($('shotFacts'), [['Torpedo run', yd(k.run) + ' yards'], ['Time', mmss(k.time)], ['Hits him at', Math.round(k.track) + '°'], ['Off our bow', Math.round(Math.abs(k.gyro)) + '° ' + (k.gyro < 0 ? 'left' : 'right')]]);
    const cover = Sim.coverage(S, ui.count, ui.spread, ui.aim); Plot.spreadView($('spreadView'), ui.count, ui.spread, cover, ui.aim);
    $('covers').textContent = esc ? `Low odds: he's narrow, and he'll turn if he sees the wakes. Aimed on ${Sim.aimOn(S, 'escort').fit === 'sighting' ? "a quick sighting, as if he's coming straight at you" : 'your last call'}.` : (cover.speed || cover.angle ? `Still hits if you're wrong by up to ${cover.speed.toFixed(1)} knots, or ${Math.round(cover.angle)}° on the bow, with the rest right.` : 'No room for error.') + (cover.gap ? " But the gaps are wider than he is, so he could slip between two torpedoes." : '') + (k.time ? ` He has ${mmss(k.time)} to change course.` : '');
    for (const b of $('count').querySelectorAll('button')) b.disabled = +b.dataset.v > S.tubes;
    $('fireWhy').textContent = k.ok ? esc ? 'If you miss, he will be on top of you.' : k.track < N.torpedo.poorTrack || k.track > 180 - N.torpedo.poorTrack ? "He's nearly end-on to this shot. That's a very narrow target." : 'Square on (90°) is best, and small angles off the bow run truer.' : k.reason; $('fire').disabled = !k.ok;
    for (const b of $('count').querySelectorAll('button')) b.setAttribute('aria-pressed', +b.dataset.v === ui.count); for (const b of $('spread').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.v === ui.spread);
  }

  // ---- looks ----
  function openScope() {
    if (!Sim.scopeUp(S)) return;
    const s = S.sonar.at(-1); ui.scopeOpen = true; ui.visible = false; ui.high = false; ui.rangeText = ''; ui.look = { who: 'target', zig: false, mark: null, inView: 0, escView: 0, hinted: false, escort: false };
    const him = S.hunt.marks.findLast(x => !x.lost); ui.brg = him ? norm(him.brg) : bearing(S.own, S.esc); document.activeElement?.blur(); sync();
  }
  function closeScope() { ui.scopeOpen = false; ui.visible = false; ui.look = null; Sim.scopeDown(S); sync(); }
  function downScope() { Sim.scopeDown(S); ui.visible = false; if (!ui.look.mark) closeScope(); else sync(); }
  function markNow() { if (S.hunt) return; if (S.scope.up && ui.visible) { ui.look.mark = Sim.mark(S, ui.brg); const off = o => Math.abs(diff(ui.brg, bearing(S.own, o))); ui.look.who = !S.esc.sinkAt && off(S.esc) < off(S.tgt) ? 'escort' : 'target'; beep(660, .09); sync(); } }
  function watchShips(dt) {
    const L = ui.look, half = (ui.high ? N.scope.highDegrees : N.scope.lowDegrees) / 2, off = o => Math.abs(diff(ui.brg, bearing(S.own, o)));
    if (off(S.tgt) < half) L.inView += ui.high ? dt : dt * .4; if (off(S.esc) < half) L.escView += dt;
    if (!L.hinted && L.inView > 3) { L.hinted = true; Sim.angleHint(S); } if (L.escView > 1.2) { L.escView = -2; Hunter.seen(S); ui.himText = `escort ${exact(Math.round(dist(S.own, S.esc) / 50) * 50)} yards`; }
    if (S.tgt.sinkAt && S.t - S.tgt.sinkAt > 5 && off(S.tgt) < half) Sim.confirm(S, 'seen');
  }

  // ---- the clock ----
  function frame(now) {
    const dt = Math.min(.25, (now - last) / 1000 || 0); last = now; clock += dt;
    const on = !$('intro').open && !ui.paused && S.phase !== 'over'; if (on) ui.played += dt;
    const alarmed = S.alarm != null;
    if (on && ui.fast > 0) { // three minutes pass in under two seconds, unless something happens
      let n = Math.min(ui.fast, 110 * dt); ui.fast -= n; const off = S.sonarOff, low = S.own.battery < 20;
      while (n > 0 && S.phase !== 'over') { const d = Math.min(1, n); Sim.step(S, d); n -= d; if ((S.alarm != null && !alarmed) || (S.sonarOff && !off) || (S.own.battery < 20 && !low)) { ui.fast = 0; break; } }
    } else if (on && S.clearing) { // away fast, but he only has to hear us once
      for (let n = N.clear.rate * dt; n > 0 && S.clearing && S.phase !== 'over'; n--) Sim.step(S, Math.min(1, n)); if (!S.clearing && S.phase !== 'over') beep(420, .5, .1, 'square');
    } else if (on) for (let n = dt * (S.hunt.phase === 'blind' || S.hunt.charges.some(k => k.done == null) ? 1 : HUNTER.clock[S.scope.up ? 'blind' : S.hunt.phase]); n > 0; n -= .1) Sim.step(S, Math.min(.1, n));
    if (S.scope.up && !ui.visible && S.scope.seconds > N.scope.raiseSeconds) { ui.visible = true; ui.lastSync = 0; }
    if (ui.scopeOpen && ui.visible && !S.scope.up && !S.blind) { ui.visible = false; if (!ui.look.mark) closeScope(); } // it went under
    if (S.caught != null && ui.scopeOpen) closeScope();
    if (S.blind && ui.scopeOpen && ui.visible) { ui.visible = false; beep(90, .7, .4, 'sawtooth'); if (!ui.look.mark) closeScope(); }
    if (ui.scopeOpen && S.scope.up && ui.visible) { turnScope(dt); watchShips(dt); }
    if (S.alarm != null && !alarmed) beep(420, .5, .1, 'square');
    if (S.newSalvo) { S.newSalvo = false; beep(70, .35, .25, 'square'); }
    if (S.newHit) { S.newHit = false; beep(52, 1.4, .5, 'triangle'); beep(38, 1.8, .4, 'sawtooth'); }
    if (S.phase === 'over' && !ui.ended) { ui.ended = true; sync(); finish(); }
    if (on && (clock - ui.lastSync > .15 || seen < S.msgs.length)) sync();
    hear(); if (on) { Table.gauge($('gauge'), S); Table.ears($('ears'), S); }
    if (ui.scopeOpen) Scope.draw($('scope'), S, ui, clock);
    else {
      const r = $('plot').getBoundingClientRect(); view.w = r.width; view.h = r.height;
      if (ui.auto && !ui.drag) { const v = { ...view }; Plot.fitTo(v, Plot.interesting(S), 40); const e = ui.fast > 0 ? .12 : 1 - Math.exp(-dt * 8); for (const k of ['x', 'y', 'k']) view[k] += (v[k] - view[k]) * e; }
      Plot.draw($('plot'), view, S, ui); Table.lamp($('lamp'), $('board'), S, on ? dt : 0);
    }
    requestAnimationFrame(frame);
  }
  const held = {};
  function turnScope(dt) { const way = (held.ArrowRight ? 1 : 0) - (held.ArrowLeft ? 1 : 0); if (way) { ui.spin = Math.min(1, (ui.spin || .15) + dt * 1.4); ui.brg = norm(ui.brg + way * dt * ui.spin * (ui.high ? 7 : 34)); } else ui.spin = 0; }

  // ---- after the attack ----
  const HEAD = { sunk: 'Freighter sunk', damaged: 'Freighter damaged', miss: 'Missed', brokeoff: 'You broke off', clear: 'Spotted, but you got away', caught: 'Caught by the escort', lost: 'The boat was lost', escaped: 'He got away' };
  function table(caption, head, rows) {
    const box = document.createElement('div'), h = document.createElement('h3'), t = document.createElement('table'); h.textContent = caption;
    for (const [i, r] of [head, ...rows].entries()) { const tr = t.insertRow(); for (const v of r) { const c = document.createElement(i ? 'td' : 'th'); c.textContent = v; tr.append(c); } }
    box.append(h, t); return box;
  }
  function getaway() {
    if (S.hunt) return table('His solution on you, run by run', ['', 'What he went on', 'He was wrong by', 'You then moved off his aim', 'Charges set to', 'You were at', 'Closest burst'], S.hunt.log.map((l, i) => [`Run ${i + 1}, ${Plot.stamp(S, l.t)}`, { saw: 'Saw your scope', echo: 'An echo', heard: 'Heard you', bubble: 'Your air bubble', guess: 'A guess' }[l.source] || 'An old fix', exact(Math.round(l.off / 10) * 10) + ' yards', exact(Math.round(l.moved / 10) * 10) + ' yards', l.set + ' feet', l.depth + ' feet', l.miss + ' feet']));
    const quiet = S.heard.length ? S.heard.map(h => `${Plot.stamp(S, h.t)}, at ${yd(h.range)} yards, you were making ${h.knots.toFixed(0)} knots`).join('; ') : 'Never';
    return table('Getting away', ['', ''], [['From the alarm to the end', mmss(S.t - S.alarm) + ' on the clock'], ['Closest he came', S.closest === Infinity ? 'Not measured' : S.closest < 100 ? 'Right on top of you' : yd(S.closest) + ' yards'], ['He heard you', quiet]]);
  }
  function finish() {
    ui.scopeOpen = false; sync(); const r = Sim.summary(S); scr?.stop(); scr = null; $('board').style.transform = '';
    $('result').textContent = S.esc.sinkAt && S.outcome !== 'sunk' && S.outcome !== 'damaged' ? 'Escort sunk, freighter got away' : HEAD[S.outcome] + (S.ended === 'caught' && S.shots.length ? ', then he caught you' : '');
    const how = { caught: 'The escort ran in on top of you. His depth charges come in the next step.', clear: S.alarm != null ? 'You got clear of the escort.' : 'You got clear without being seen.', escaped: 'He got out of reach.' }[S.ended];
    const sure = S.outcome === 'sunk' ? { seen: ' You saw him go down.', heard: ' Sonar heard him break up.' }[S.confirmed] || " You left before you could confirm it, so you'd have to report it as probable." : '';
    const A = S.alarmInfo, by = { scope: A && ` The scope gave you away: ${A.knots.toFixed(0)} knots, ${A.seconds < 3 ? 'just as the scope went up' : `scope up ${Math.round(A.seconds)} seconds`}, escort at ${yd(A.range)} yards, ${S.sea} sea.`, wake: ' The torpedo wakes gave you away.', hit: ' The explosion told him you were there.', surface: ' You were seen on the surface.' }[S.alarmHow] || '';
    const guns = S.blind ? ' His guns wrecked the scope.' : '', foe = S.esc.sinkAt && S.shot?.who !== 'escort' ? ' You sank the escort.' : '';
    $('why').textContent = (S.shots.length ? `${S.whyText} ${how}${sure}${by}` : S.whyText + by) + guns + foe;
    const T = []; if (S.alarm != null) T.push(getaway());
    for (const [i, s] of S.shots.entries()) T.push(table(`${S.shots.length > 1 ? `Salvo ${i + 1}` : 'When you fired'}${s.who === 'escort' ? ' at the escort' : ''}: ${s.count} torpedo${s.count > 1 ? 'es' : ''}, ${s.hits} hit${s.hits === 1 ? '' : 's'}. ${S.shots.length > 1 ? s.whyText : ''}`, ['', 'Your plot', 'The truth'], [['Range', yd(s.est.range), yd(s.real.range)], ['Angle on the bow', side(s.est.aob), side(s.real.aob)], ['Speed', s.est.speed.toFixed(1) + ' knots', s.real.speed.toFixed(1) + ' knots']]));
    if (S.looks.length + S.removed.length) T.push(table('Your looks', ['Time', 'Range you called', 'True range', 'Angle you called', 'True angle'], [...S.looks, ...S.removed].sort((a, b) => a.t - b.t).map(l => [Plot.stamp(S, l.t) + (S.removed.includes(l) ? ' (removed)' : ''), yd(l.range), yd(l.truth.range), side(l.aob), side(l.truth.aob)])));
    const Z = S.tgt.zigs.filter(z => z > (S.looks[0]?.t ?? 1e9)), mine = Sim.calledZigs(S);
    if (Z.length || mine.length) T.push(table('Zigs', ['', 'Times'], [['He zigged', Z.map(z => Plot.stamp(S, z)).join(', ') || 'Never'], ['You called', mine.map(z => Plot.stamp(S, z)).join(', ') || 'None']]));
    $('truth').replaceChildren(...T);
    { const h = S.hunt, hurt = h.hull < 100 || h.leaks.length > 0; $('result').textContent = S.ended === 'lost' ? 'The boat was lost' : hurt ? 'You got away, damaged' : 'You got away clean'; $('why').textContent = (S.ended === 'lost' ? (S.own.depth > HUNTER.weak ? 'She was too heavy to hold, and sank past the depth her hull could take. ' : 'The hull gave way under his charges. ') : '') + 'Each red cross is where he thought you were when he picked his aim. The black dot joined to it is where you really were.'; } { const w = S.hunt.water; $('why').textContent += w.kind === 'none' ? ' There was no layer to hide under.' : ` There was a ${w.kind} layer at ${Math.round(w.depth / 10) * 10} feet${w.found ? '' : ', and you never found it'}.`; } $('truth').replaceChildren(getaway()); $('tally').textContent = `The hunt took ${(ui.played / 60).toFixed(1)} minutes.`;
    $('after').showModal(); $('after').scrollTop = 0; Plot.replay($('replay'), S);
  }

  // ---- hands ----
  const order = (c, v) => { S.orders.course = Math.round(norm(c)) % 360; S.orders.speed = v; sync(); };
  $('course').oninput = e => order(+e.target.value, S.orders.speed); $('speed').oninput = e => order(S.orders.course, +e.target.value);
  for (const b of document.querySelectorAll('[data-c]')) b.onclick = () => order(S.orders.course + +b.dataset.c, S.orders.speed);
  const topSpeed = () => S.orders.depth === 0 ? N.boat.surfaceMax : N.boat.submergedMax, depthTo = v => { S.orders.depth = v; ui.fan = false; sync(); };
  $('look').onclick = openScope; $('shoot').onclick = () => { ui.fan = true; ui.aim = 'target'; sync(); };
  const snap = () => { if (!S.tubes || S.esc.sinkAt || !Sim.aimOn(S, 'escort')) return; if (ui.scopeOpen) closeScope(); ui.keep = [ui.count, ui.spread]; ui.aim = 'escort'; ui.fan = true; ui.count = N.snapshot.count; ui.spread = N.snapshot.spread; sync(); };
  $('snap').onclick = $('snapScope').onclick = snap; $('callZig').onclick = () => { Sim.callZig(S); sync(); };
  const unsnap = () => { if (ui.aim === 'escort' && ui.keep) [ui.count, ui.spread] = ui.keep; ui.fan = false; ui.aim = 'target'; };
  $('noFire').onclick = () => { unsnap(); sync(); };
  $('next').onclick = () => { ui.fast = ui.fast > 0 ? 0 : N.turnSeconds; ui.fan = false; sync(); };
  $('clear').onclick = () => { ui.fast = 0; Sim.clearArea(S); sync(); }; $('deepNow').onclick = () => { ui.fast = 0; depthTo(N.boat.deepOrder); };
  $('pause').onclick = $('resume').onclick = () => { ui.paused = !ui.paused; ui.drag = null; for (const id of ['orders', 'estimate', 'firing']) $(id).inert = ui.paused; sync(); };
  $('rub').onclick = () => { Sim.removeLook(S, ui.menu.i, ui.menu.who); ui.menu = null; sync(); }; $('zigCall').onclick = () => { Sim.setZig(S, ui.menu.i, !S.looks[ui.menu.i].zig); ui.menu = null; sync(); }; $('keep').onclick = () => { ui.menu = null; sync(); };
  for (const [k, t, col, st] of [['calls', 'Your calls', Plot.CALL, 'solid'], ['track', 'Target track, from your calls', Plot.RED, 'dashed'], ['sonar', 'Sonar bearings', Plot.BLUE, 'dotted'], ['escort', 'Escort', Plot.GOLD, 'solid']]) {
    const b = document.createElement('button'), i = document.createElement('i'); i.style.borderTopColor = col; i.style.borderTopStyle = st; b.append(i, t); b.setAttribute('aria-pressed', true); b.onclick = () => { ui.show[k] = !ui.show[k]; b.setAttribute('aria-pressed', ui.show[k]); }; $('layers').append(b);
  }
  $('mark').onclick = markNow; $('down').onclick = downScope; $('power').onclick = () => { ui.high = !ui.high; sync(); };
  $('angle').oninput = () => sync();
  const nudge = n => { setRange(rangeNow() + n); sync(); };
  for (const b of $('nudges').children) b.onclick = () => nudge(+b.dataset.r);
  { // drag the tape, or tap a place on it to bring that to the line
    const t = $('range'); let d = null;
    t.onpointerdown = e => { t.setPointerCapture(e.pointerId); d = { x: e.clientX, from: called, moved: false }; };
    t.onpointermove = e => { if (!d) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 4) d.moved = true; if (d.moved) { setRange(Tape.shift(d.from, -dx)); sync(); } };
    t.onpointerup = e => { if (d && !d.moved) { const q = t.getBoundingClientRect(); setRange(Tape.shift(called, e.clientX - q.left - q.width / 2)); } d = null; setRange(rangeNow()); sync(); }; t.onpointercancel = () => { d = null; };
    t.addEventListener('wheel', e => { e.preventDefault(); nudge(e.deltaY > 0 ? -50 : 50); }, { passive: false });
  }
  for (const b of $('who').querySelectorAll('button')) b.onclick = () => { ui.look.who = b.dataset.v; sync(); }; $('newLeg').onclick = () => { ui.look.zig = !ui.look.zig; sync(); };
  $('plotIt').onclick = () => { if (!ui.look?.mark) return; Sim.plotLook(S, ui.look.mark, rangeNow(), +$('angle').value, { who: ui.look.who, zig: ui.look.zig }); closeScope(); ui.auto = true; };
  $('discard').onclick = closeScope;
  $('fire').onclick = () => { if (Sim.fire(S, ui.count, ui.spread, ui.aim)) { unsnap(); beep(180, .25, .15); sync(); } };
  const pick = (box, items, set) => box.append(...items.map(([v, t]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.v = v; b.textContent = t; b.onclick = () => { set(v); sync(); }; return b; }));
  pick($('count'), Array.from({ length: N.torpedo.tubes }, (_, i) => [i + 1, i + 1]), v => ui.count = v);
  pick($('depth'), N.boat.depths.map(v => [v, v === 0 ? 'Surface' : v === N.boat.scopeDepth ? 'Scope' : v]), v => depthTo(+v));
  pick($('spread'), Object.entries(N.torpedo.spreads).map(([k]) => [k, k[0].toUpperCase() + k.slice(1)]), v => ui.spread = v);

  const plot = $('plot'), at = e => { const r = e.currentTarget.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const pull = p => { const w = Plot.toWorld(view, p), r = dist(S.own, w); const max = topSpeed(); ui.drag = { course: Math.round(bearing(S.own, w)) % 360, speed: clamp(Math.round(r / Plot.arrowYards(1) * 2) / 2, 0, max) }; sync(); };
  const callAt = p => { let best = null, d = 22; S.looks.forEach((l, i) => { const q = Plot.toScreen(view, l), r = Math.hypot(p.x - q.x, p.y - q.y); if (r < d) { d = r; best = { who: 'target', i }; } });
    const l = S.escLooks.at(-1); if (l && ui.show.escort) { const q = Plot.toScreen(view, l), r = Math.hypot(p.x - q.x, p.y - q.y); if (r < d) best = { who: 'escort', i: S.escLooks.length - 1 }; } return best; };
  plot.oncontextmenu = e => { e.preventDefault(); ui.menu = callAt(at(e)); sync(); };
  plot.onpointerdown = e => {
    if (e.button === 2) return; ui.menu = null;
    const p = at(e), me = Plot.toScreen(view, S.own), tip = Plot.toScreen(view, Sim.go(S.own, S.orders.course, Plot.arrowYards(S.orders.speed))), near = q => Math.hypot(p.x - q.x, p.y - q.y) < 26;
    plot.setPointerCapture(e.pointerId); if ((near(tip) || near(me)) && !ui.fan) pull(near(tip) ? tip : p); else { if (e.pointerType !== 'mouse' && callAt(p)) { ui.menu = callAt(p); sync(); return; } ui.pan = { p, x: view.x, y: view.y }; }
  };
  plot.onpointermove = e => { const p = at(e); if (ui.drag) pull(p); else if (ui.pan) { ui.auto = false; view.x = ui.pan.x - (p.x - ui.pan.p.x) / view.k; view.y = ui.pan.y + (p.y - ui.pan.p.y) / view.k; } };
  plot.onpointerup = plot.onpointercancel = () => { if (ui.drag) { const d = ui.drag; ui.drag = null; order(d.course, d.speed); } ui.pan = null; };
  const zoom = f => { ui.auto = false; view.k = clamp(view.k * f, .01, .6); };
  plot.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .0012)); }, { passive: false });
  $('zin').onclick = () => zoom(1.3); $('zout').onclick = () => zoom(1 / 1.3); $('fit').onclick = () => { ui.auto = true; };

  let turn = null; const sc = $('scope');
  sc.onpointerdown = e => { sc.setPointerCapture(e.pointerId); turn = { x: e.clientX, brg: ui.brg }; }; sc.onpointermove = e => { if (turn) ui.brg = norm(turn.brg - (e.clientX - turn.x) / ui.px); }; sc.onpointerup = sc.onpointercancel = () => { turn = null; };
  sc.addEventListener('wheel', e => { e.preventDefault(); ui.brg = norm(ui.brg + (e.deltaY + e.deltaX) * .01 * (ui.high ? .25 : 1)); }, { passive: false });
  const spin = e => { if (e.buttons || e.type === 'pointerdown') { const r = $('aob').getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height * .45; $('angle').value = Math.round(diff(0, 180 - Math.atan2(x, -y) / D)); sync(); } };
  $('aob').onpointerdown = e => { $('aob').setPointerCapture(e.pointerId); spin(e); }; $('aob').onpointermove = spin;
  addEventListener('keydown', e => {
    if (!ui.scopeOpen) return; if (e.target.type === 'range') { if (e.code !== 'Space' && e.key.toLowerCase() !== 'z' && !['x', 'e'].includes(e.key.toLowerCase())) return; }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); nudge((e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 500 : 50)); }
    else if (e.key.startsWith('Arrow')) { held[e.key] = true; e.preventDefault(); }
    else if (e.code === 'Space') { e.preventDefault(); if (e.target.tagName === 'BUTTON') e.target.blur(); if (!e.repeat) markNow(); }
    else if (e.repeat) return; else if (e.key.toLowerCase() === 'z') $('power').click(); else if (e.key.toLowerCase() === 'e' && !$('snapScope').disabled) snap(); else if (e.key.toLowerCase() === 'x' && S.scope.up) downScope();
  });
  addEventListener('keyup', e => { delete held[e.key]; }); addEventListener('blur', () => { for (const k in held) delete held[k]; });

  $('begin').onclick = () => { $('intro').close(); soundOn(); openScope(); }; $('duck').onclick = () => { depthTo(200); closeScope(); }; $('pump').onclick = () => { Hunter.pump(S); sync(); }; $('air').onclick = () => { Hunter.air(S); sync(); }; $('men').onclick = () => { Hunter.men(S); sync(); }; for (const d of ['intro', 'after']) $(d).oncancel = e => { e.preventDefault(); if (d === 'intro') $(d).close(); };
  $('again').onclick = () => { $('after').close(); start(); soundOn(); openScope(); }; 
  addEventListener('resize', () => { if ($('after').open) Plot.replay($('replay'), S); });

  start(); $('intro').showModal(); Plot.fitTo(view, Plot.interesting(S), 40); requestAnimationFrame(frame);
  globalThis.Game = { get S() { return S; }, get ui() { return ui; }, setRange, start, view };
}
