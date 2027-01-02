// Joins the rules (sim.js) to the screen and the player's hands.
{
  const { diff, norm, clamp, bearing, dist, brg3, project, shotPlan, quality, D } = Sim, N = NUMBERS;
  const $ = id => document.getElementById(id), yd = Plot.yd;
  const KEY = 'warpatrol.whole.v1', view = { x: 0, y: 0, k: .05, w: 800, h: 600 };
  let S, ui, seen = 0, last = 0, clock = 0, log = [];
  try { log = JSON.parse(localStorage.getItem(KEY)) || []; } catch { log = []; }

  const fresh = () => ({ show: ui?.show || { calls: true, track: true, sonar: true, escort: true, noise: true }, view: ui?.view || 'plot', menu: null, paused: false, lastSync: 0, drag: null, pan: null, fast: 0, fan: false, aim: 'target', count: 4, spread: 'medium', auto: true, brg: 0, high: false, visible: false, look: null, played: 0, beeped: 99, ended: false });
  function start(seed) {
    S = Sim.create(seed ?? (Math.random() * 2 ** 31) | 0); Table.reset(); Lens.drop(); ui = fresh(); ui.view = 'plot'; seen = 0; $('log').replaceChildren(); setRange(10000); $('angle').value = 0;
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

  // ---- the sounds of both boats, the same kit through the whole attack ----
  let kit, pan, scr, fans, quiet;
  function soundOn() {
    try {
      audio ??= new AudioContext(); audio.resume(); Lens.sound(audio); if (!kit) { pan = audio.createStereoPanner(); pan.connect(audio.destination); kit = makeSounds(audio, SOUND_NUMBERS, pan); [.2, .4, .6, .8, 1].forEach((n, i) => setTimeout(() => kit.prepare(n, 'hammer'), 600 + i * 900)); }
      quiet ??= kit.quietBoat(audio.currentTime); scr?.stop(); scr = kit.screws('swish');
    } catch { kit = null; }
  }
  function silence() { Hunter.silent(S); if (!kit) return; if (S.boat.silent) { const f = fans || kit.fans(); f.stop(audio.currentTime + (fans ? 0 : .6), 'cut'); fans = null; } }
  function hear(off) {
    const ev = S.hunt ? S.hunt.events.splice(0) : []; if (!kit) return; const now = audio.currentTime, r = dist(S.own, S.esc);
    pan.pan.setTargetAtTime(Math.sin(Hunter.relOf(S) * D) * .85, now, .15);
    scr?.near(off || S.esc.sinkAt || S.own.down < .5 || r > 2600 || !Hunter.hears(S) && r > 250 ? 0 : clamp(1 - r / 1300, .03, 1) * (S.hunt?.phase === 'listen' ? .25 : 1));
    for (const e of ev) { if (e.kind === 'shell') kit.splash(now + 1); if (e.kind === 'ping') kit.ping(now, clamp(1 - e.r / 1700, .1, 1), 'sea'); if (e.kind === 'splash') kit.splash(now); if (e.kind === 'burst') kit.charge(now, clamp(Math.ceil((1 - (e.c.miss - 30) / 600) * 5) / 5, .2, 1), 'hammer'); }
  }

  // ---- the panel ----
  const side = a => { const r = Math.round(a); return Math.abs(r) < 1 ? 'Bow on' : Math.abs(r) > 179 ? 'Stern on' : `${r > 0 ? 'Starboard' : 'Port'} ${Math.abs(r)}`; };
  const facts = (el, rows) => el.replaceChildren(...rows.map(([k, v]) => { const d = document.createElement('div'), t = document.createElement('dt'), x = document.createElement('dd'); t.textContent = k; x.textContent = v; d.append(t, x); return d; }));
  const exact = n => Math.round(n).toLocaleString('en-US');
  let called = 5000; // the range on the tape, kept between looks
  const setRange = v => { called = clamp(v, Tape.MIN, Tape.MAX); }, rangeNow = () => Math.round(called / Tape.STEP) * Tape.STEP;
  const mmss = s => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;

  const hunted = () => S.alarm != null && !S.esc.sinkAt;
  // Nothing that needs your eye right now, so the clock may run ahead.
  const canSkip = () => !Sim.running(S).length && !S.scope.up && !S.clearing && !S.broach && !(S.hunt && (S.hunt.phase === 'blind' || S.hunt.phase === 'run' && dist(S.own, S.esc) < 700 || S.hunt.charges.some(c => !c.done)));
  function sync(refit) {
    const o = S.own, live = Sim.running(S).length > 0, deep = Sim.isDeep(S), busy = ui.fast > 0 || S.clearing, B = N.boat;
    ui.count = clamp(ui.count, 1, Math.max(1, S.tubes)); ui.lastSync = clock;
    $('clock').textContent = `${Plot.stamp(S, S.t)}:${String(Math.floor(S.t % 60)).padStart(2, '0')}`;
    facts($('boat'), [['Course', brg3(o.course)], ['Knots', o.speed.toFixed(1)], ['Battery', Math.round(o.battery) + '%'], ['Depth', o.depth < 20 ? 'Surface' : Math.round(o.depth) + ' ft']]);
    const q = quality(S); const E = S.escSol, old = E ? S.t - E.t : 1e9; $('solution').textContent = hunted() ? old > 90 ? 'Your plot on the escort: nothing fresh. Call him by sonar.' : `Your plot on the escort: ${Math.round(E.speed)} knots, course ${brg3(E.course)}${old > 40 ? ', getting old' : ''}.` : S.tgt.sinkAt ? '' : 'Your solution: ' + q.text;
    if (!S.tubes || deep) ui.fan = false; if (!ui.fan) ui.aim = 'target';
    $('orders').hidden = !!ui.look || ui.fan; $('estimate').hidden = !ui.look; $('firing').hidden = !ui.fan || !!ui.look;
    const max = topSpeed(); S.orders.speed = Math.min(S.orders.speed, max);
    const d = ui.drag || S.orders; if (document.activeElement !== $('course') || ui.drag) $('course').value = d.course;
    $('courseOut').textContent = brg3(d.course);
    const turn = Math.abs(diff(o.course, d.course)), p = turn > 2 && Sim.predict(S, d.course, d.speed, 1500);
    $('helm').textContent = !p ? 'steady on course' : p.steady == null ? 'she needs speed to turn' : `${Math.round(turn)}° ${diff(o.course, d.course) > 0 ? 'right' : 'left'}, ${mmss(p.steady)} to come around`;
    const wants = Sim.needsSpeed(S) && S.orders.speed < N.swell.asks; for (const b of $('speeds').children) { const v = b.dataset.v === 'max' ? max : +b.dataset.v; b.textContent = b.dataset.v === 'max' ? `All ${max}` : v; b.setAttribute('aria-pressed', d.speed === v); b.disabled = S.boat.silent && v > HUNTER.silent.top; b.classList.toggle('asked', wants && v === N.swell.asks); }
    $('depthOut').textContent = S.there && !S.boat.sinking ? '' : S.boat.sinking ? 'sinking' : (() => { const g = Ballast.goal(S.orders) - o.depth, r = S.boat.trim.rate, m = r * g > 0 && Math.abs(r) > .15 ? g / r : 0; return `going ${g > 0 ? 'down' : 'up'}${m > 20 ? ', ' + mmss(Math.ceil(m / 15) * 15) : ''}`; })();
    for (const b of $('depth').children) b.setAttribute('aria-pressed', +b.dataset.v === S.orders.depth);
    $('silent').textContent = S.boat.silent ? 'Rigged for silent running' : 'Rig for silent running'; $('silent').setAttribute('aria-pressed', S.boat.silent);
    { const w = S.boat.water, at = Math.round(w.depth / 10) * 10; $('layer').textContent = !w.told ? '' : w.found ? w.kind === 'none' ? 'No layer here.' : `${w.kind === 'sharp' ? 'Good' : 'Weak'} layer at ${at} feet. Under it, you both hear less.` : `Layer: ${['not likely', 'even odds', 'good odds'][w.says]}, he thinks.`; }
    $('callZig').disabled = !S.sol || S.pendingZig != null || S.tgt.sinkAt; $('callZig').textContent = S.pendingZig != null ? 'Zig called' : 'Call a zig'; $('callZig').className = S.hinted && S.t - S.hinted < 90 && S.pendingZig == null ? 'hinted' : '';
    const canSnap = S.tubes > 0 && !S.esc.sinkAt && !!Sim.aimOn(S, 'escort'); $('snap').disabled = busy || !canSnap || !Sim.atScope(S); $('snapScope').disabled = !(S.scope.up && canSnap);
    $('shoot').disabled = busy || deep || !S.sol || !S.tubes || S.tgt.sinkAt; $('shoot').textContent = S.tubes ? 'Set up shot' : 'Tubes empty'; $('ear').disabled = busy || o.down < .5 || S.tgt.sinkAt && S.esc.sinkAt;
    $('next').disabled = ui.fast <= 0 && !canSkip(); $('next').textContent = ui.fast > 0 ? 'Back to real time' : hunted() ? 'Skip ahead' : 'Skip 3 minutes';
    $('clear').disabled = live || ui.fast > 0 || hunted(); $('clear').textContent = S.clearing ? 'Back to real time' : hunted() ? 'Clear the area: shake him first' : S.shots.length || S.alarms ? 'Clear the area' : 'Break off and clear the area'; $('clear').className = 'both ' + (S.clearing || S.said.done && !hunted() ? 'go' : 'quiet');
    $('paused').hidden = !ui.paused; $('pause').textContent = ui.paused ? 'Resume' : 'Pause';
    for (const v of ['plot', 'ballast']) { $('tab-' + v).setAttribute('aria-pressed', ui.view === v); $(v + 'View').hidden = ui.view !== v || !$('scopeView').hidden; }
    const tr = S.boat.trim, open = tr.leak > 0, hurt = Damage.open(S), bad = hurt.length ? hurt.map(q => WORDS.hurt[q.kind].button).slice(0, 2).join('. ') + (S.boat.party.job ? '' : '. Nobody sent') : S.boat.sinking ? 'Too heavy to hold' : '', away = ui.view !== 'ballast' || !$('scopeView').hidden; $('tab-ballast').classList.toggle('wants', away && !!bad);
    $('warn').hidden = !bad || !away; $('warn').textContent = `${bad}. ${$('scopeView').hidden ? 'Open' : 'Lower scope, see'} ballast`;
    $('game').classList.toggle('deep', o.depth > B.scopeDepth + 11 || !!S.blind); $('game').classList.toggle('ballast', ui.view === 'ballast'); $('gearNote').textContent = S.blind ? 'Wrecked' : S.scope.up ? 'Scope up' : o.depth > B.scopeDepth + B.scopeSlack ? 'Too deep' : 'Scope';
    if (ui.look) syncLook(); if (ui.fan) syncShot(); syncTrim(open); syncRepairs(); syncFish(live); syncMenu();
    for (; seen < S.msgs.length; seen++) { const m = S.msgs[seen], p = document.createElement('p'), b = document.createElement('b'); p.className = 'new'; b.textContent = `${Plot.stamp(S, m.t)} ${WORDS.who[m.who]}: `; p.append(b, m.text); $('log').prepend(p); ui.call = (ui.callT = clock, `${WORDS.who[m.who]}: ${m.text}`); }
    $('call').textContent = clock - (ui.callT ?? -99) < 8 ? ui.call : '';
    if (refit) ui.auto = true;
  }
  // The ballast view's own controls. The diving officer does the work and says what he needs.
  function syncTrim(open) {
    const h = S.boat, b = h.trim, O = Hunter.orders(S), wants = Sim.needsSpeed(S) && S.own.speed < N.swell.asks - .3, lift = Ballast.airLift(b);
    $('trimSays').textContent = S.broach ? 'We have broken the surface! Driving her down.' : !h.sinking && wants ? WORDS.swell : Ballast.report(b, O);
    $('boatState').textContent = `${h.hull >= 100 ? 'Hull sound' : h.hull > 60 ? 'Hull shaken' : h.hull > 30 ? 'Hull badly hurt' : 'Hull failing'}. ${open ? 'Flooding.' : h.leaks.length ? 'Flooding stopped.' : 'No flooding.'}`;
    for (const [id, on] of [['pump', b.pump], ['neg', b.negGo], ['vent', b.venting]]) $('t-' + id).setAttribute('aria-pressed', on);
    $('t-pump').textContent = b.pump ? 'Secure the pump' : 'Pump to sea'; $('t-pump').disabled = !b.pump && !b.leak && Ballast.trimWeight(b) < 300 && b.depth < Ballast.goal(O) + 12; $('t-air').disabled = lift > Ballast.B.safety - 1500 || b.depth < 30; $('t-vent').disabled = lift < 1; $('t-neg').disabled = !b.negGo && Ballast.goal(O) - b.depth < 25;
  }
  // One button for each thing that's broken. Press it to send the repair party there.
  function syncRepairs() {
    const Q = Damage.open(S), p = S.boat.party, box = $('jobs'); $('repairs').hidden = !Q.length; $('game').classList.toggle('hurt', !!Q.length); if (!Q.length) { box.replaceChildren(); return; }
    const key = Q.map(q => q.kind).join(); if (box.dataset.for !== key || box.children.length !== Q.length) { box.dataset.for = key; box.replaceChildren(...Q.map(q => { const b = document.createElement('button'), s = document.createElement('small'); b.dataset.v = q.kind; b.append(WORDS.hurt[q.kind].button, s, document.createElement('i')); b.onclick = () => { Damage.send(S, q.kind); sync(); }; return b; })); }
    Q.forEach((q, i) => { const b = box.children[i], on = p.job === q.kind; b.setAttribute('aria-pressed', on); b.children[0].textContent = on ? p.there ? 'Repair party working' : 'Repair party on the way' : WORDS.hurt[q.kind].cost; b.children[1].style.width = Math.min(100, q.work * 100) + '%'; });
    $('partySays').textContent = p.job ? `One repair party.${S.boat.silent ? ' They work slower while rigged for silent running.' : ''} You can pull them off to another job.` : 'The repair party is standing by. Where do you want them, Captain?';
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
    const m = ui.menu, l = m && (m.who === 'escort' ? S.escLooks : S.looks)[m.i], el = $('callMenu'); el.hidden = !l || !!ui.look; if (!l) { ui.menu = null; return; }
    const p = Plot.toScreen(view, l); el.style.left = clamp(p.x + 18, 8, view.w - 240) + 'px'; el.style.top = clamp(p.y - 20, 8, view.h - 190) + 'px';
    $('zigCall').hidden = m.who === 'escort' || m.i === 0; $('zigCall').textContent = l.zig ? 'Not a zig after all' : 'He zigged before this call';
    $('callText').textContent = `Your ${Plot.stamp(S, l.t)} call on the ${m.who}: bearing ${brg3(l.brg)}, ${exact(l.range)} yards, ${side(l.aob).toLowerCase()}.`;
  }
  function syncLook() {
    const esc = ui.look.who === 'escort', L = ui.look, r = rangeNow(), a = +$('angle').value;
    $('rangeOut').textContent = exact(r) + ' yards'; $('angleOut').textContent = side(a);
    $('lensKeys').hidden = !!L.ear; $('marked').textContent = L.ear ? L.mark ? `Sonar has him at ${brg3(L.mark.brg)}${L.mark.about ? `, perhaps ${exact(L.mark.about)} yards by the sound` : ', range unknown'}.` : "Sonar can't hear that one right now." : L.mark ? `Bearing ${brg3(L.mark.brg)} marked.` : S.scope.up ? 'Put the upright wire on the middle of him and mark the bearing.' : 'No bearing marked, so there is nothing to plot.';
    const per = ui.high ? N.scope.markDegrees : 1, tall = Lens.tall[esc ? 'escort' : 'target'] / Math.tan(per * D);
    for (const b of $('who').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.v === L.who);
    $('newLeg').hidden = esc || !S.looks.length; $('newLeg').disabled = S.pendingZig != null; $('newLeg').setAttribute('aria-pressed', L.zig || S.pendingZig != null); $('newLeg').textContent = S.pendingZig != null ? 'New leg: you called a zig' : L.zig ? 'New leg: he has zigged' : 'He has zigged: start a new leg';
    const sol = esc ? S.escSol : S.sol, tape = $('range'); tape.setAttribute('aria-valuenow', r); tape.setAttribute('aria-valuetext', exact(r) + ' yards');
    Tape.draw(tape, called, tall, ui.high, sol && S.t - sol.t < 900 ? dist(S.own, project(sol, S.t)) : null, esc ? Plot.GOLD : Plot.RED); ui.rangeText = exact(r) + ' yards';
    $('mark').disabled = $('power').disabled = !ui.visible; $('plotIt').textContent = L.ear ? 'Plot this call' : 'Plot this look'; $('power').firstChild.textContent = ui.high ? 'Low power ' : 'High power '; $('plotIt').disabled = !L.mark;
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

  // ---- calls: by scope or by sonar, on either ship ----
  const blank = more => ({ who: 'target', zig: false, mark: null, inView: 0, escView: 0, hinted: false, escort: false, ...more });
  function upScope() {
    if (S.clearing || ui.fast > 0 || !Sim.scopeUp(S)) return;
    const s = S.sonar.at(-1), danger = S.hunt && s?.esc != null; ui.fan = false; ui.visible = false; ui.high = false; ui.look = blank(danger ? { who: 'escort' } : {});
    ui.brg = norm(danger ? s.esc : S.sol && !S.tgt.sinkAt ? bearing(S.own, project(S.sol, S.t)) : s ? s.tgt : S.own.course); document.activeElement?.blur(); sync();
  }
  function endLook() { ui.look = null; ui.visible = false; Sim.scopeDown(S); sync(); }
  function downScope() { Sim.scopeDown(S); ui.visible = false; if (!ui.look?.mark) endLook(); else sync(); }
  const lever = up => { if (ui.paused || S.phase === 'over') return; if (up) upScope(); else if (S.scope.up) downScope(); };
  const nearest = brg => { const off = o => Math.abs(diff(brg, bearing(S.own, o))); return !S.esc.sinkAt && (S.tgt.sinkAt || off(S.esc) < off(S.tgt)) ? 'escort' : 'target'; };
  function markNow() { if (S.scope.up && ui.visible) { ui.look.mark = Sim.mark(S, ui.brg); ui.look.who = nearest(ui.brg); beep(660, .09); sync(); } }
  function byEar(who) {
    const mark = Sim.markByEar(S, who); ui.fan = false; ui.look = blank({ who, ear: true, mark }); if (mark?.about) setRange(mark.about);
    const sol = who === 'escort' ? S.escSol : S.sol; if (sol && mark && S.t - sol.t < 900) { const p = project(sol, S.t); if (!mark.about) setRange(dist(S.own, p)); $('angle').value = Math.round(Sim.aobOf({ ...p, course: sol.course }, S.own)); } sync();
  }
  function watchShips(dt) {
    const L = ui.look, half = (ui.high ? N.scope.highDegrees : N.scope.lowDegrees) / 2, off = o => Math.abs(diff(ui.brg, bearing(S.own, o)));
    if (off(S.tgt) < half && !S.tgt.sinkAt) L.inView += ui.high ? dt : dt * .4; if (off(S.esc) < half && !S.esc.sinkAt) L.escView += dt;
    if (!L.hinted && L.inView > 3) { L.hinted = true; Sim.angleHint(S); } if (!L.escort && L.escView > 1.5) { L.escort = true; Sim.seeEscort(S); }
    if (S.tgt.sinkAt && S.t - S.tgt.sinkAt > 5 && off(S.tgt) < half) Sim.confirm(S, 'seen');
  }


  // ---- the clock ----
  let gear = null, grip = 0;
  function frame(now) {
    const dt = Math.min(.25, (now - last) / 1000 || 0); last = now; clock += dt;
    const on = !$('intro').open && !ui.paused && S.phase !== 'over'; if (on) ui.played += dt;
    const alarmed = S.alarm != null;
    if (on && ui.fast > 0) { // runs ahead until something happens: 3 minutes in two seconds on the way in, twenty times real time while he hunts, six on his run in
      let n = Math.min(ui.fast, (S.hunt ? S.hunt.phase === 'run' ? 6 : 20 : 110) * dt); ui.fast -= n; const off = S.sonarOff, low = S.own.battery < 20, ph = S.hunt?.phase, leaks = S.boat.broken.length, sink = S.boat.sinking;
      while (n > 0 && S.phase !== 'over') { const d = Math.min(S.hunt ? .1 : 1, n); Sim.step(S, d); n -= d; if ((S.alarm != null) !== alarmed || S.hunt && !canSkip() || S.hunt?.phase !== ph || (S.sonarOff && !off) || S.broach || (S.boat.sinking && !sink) || S.boat.broken.length !== leaks || (S.own.battery < 20 && !low)) { ui.fast = 0; break; } }
    } else if (on && S.clearing) {
      for (let n = N.clear.rate * dt; n > 0 && S.clearing && S.phase !== 'over'; n--) Sim.step(S, Math.min(1, n)); if (!S.clearing && S.phase !== 'over') beep(420, .5, .1, 'square');
    } else if (on) for (let n = dt; n > 0; n -= .1) Sim.step(S, Math.min(.1, n));
    const lens = Lens.step(S, on || S.phase === 'over' ? dt : 0), wasUp = ui.visible; ui.visible = lens.clear; if (wasUp !== ui.visible) ui.lastSync = 0;
    if (ui.look && !ui.look.ear && !S.scope.up && !ui.look.mark) { ui.look = null; ui.lastSync = 0; } // it went under, or was shot away
    if (S.blind && !ui.blindHeard) { ui.blindHeard = true; beep(90, .7, .3, 'sawtooth'); }
    if (on && ui.visible) { turnScope(dt); watchShips(dt); }
    if (S.alarm != null && !alarmed) beep(420, .5, .1, 'square');
    if (S.newSalvo) { S.newSalvo = false; beep(70, .35, .25, 'square'); }
    if (S.newHit) { S.newHit = false; beep(52, 1.4, .5, 'triangle'); beep(38, 1.8, .4, 'sawtooth'); }
    if (S.phase === 'over' && !ui.ended) { ui.ended = true; sync(); finish(); }
    if ($('scopeView').hidden === lens.showing) { $('scopeView').hidden = !lens.showing; $('tabs').hidden = lens.showing; $('game').classList.toggle('up', lens.showing); ui.lastSync = 0; }
    if (on && (clock - ui.lastSync > .15 || seen < S.msgs.length)) sync();
    hear(!on); if (!gear) grip += (0 - grip) * Math.min(1, dt * 9); Lens.lever($('lever'), grip);
    if (lens.showing) { Lens.draw($('scope'), S, ui); $('sec').textContent = lens.broke ? Math.floor(S.scope.up ? Math.max(0, S.scope.seconds - 3) : 0) + 's' : S.scope.up ? 'Raising' : 'Lowering'; $('brg').textContent = lens.clear ? 'Bearing ' + brg3(ui.brg) : ''; if (S.boat.shake > .02) Table.shake($('board'), S); }
    else if (ui.view === 'ballast') {
      const w = S.boat.water, s = S.sonar.at(-1), deaf = Hunter.deaf(S); const b = S.boat; BallastView.draw($('ballast'), b.trim, S.orders, { course: S.own.course, esc: deaf || S.esc.sinkAt ? null : s?.esc, none: S.esc.sinkAt ? 'Escort sunk' : deaf ? 'Sonar deaf' : 'No contact', scope: 0, run: b.run, broken: Damage.open(S), party: b.party, voice: b.voice && S.t - b.voice.t < 6 ? b.voice : null, shake: b.shake, layer: w.found && w.kind !== 'none' ? w : null, blasts: (S.hunt?.bursts || []).filter(q => S.t - q.done < 8).map(q => ({ ...q.at, age: S.t - q.done })) }, clock); Table.shake($('board'), S);
    } else {
      const r = $('plot').getBoundingClientRect(); view.w = r.width; view.h = r.height;
      if (ui.auto && !ui.drag) { const v = { ...view }; Plot.fitTo(v, Plot.interesting(S), S.hunt ? 40 : 70); const e = ui.fast > 0 && !S.hunt ? .12 : 1 - Math.exp(-dt * 3); for (const k of ['x', 'y', 'k']) view[k] += (v[k] - view[k]) * e; }
      Plot.draw($('plot'), view, S, ui); Table.lamp($('lamp'), $('board'), S, on ? dt : 0);
    }
    requestAnimationFrame(frame);
  }
  const held = {};
  function turnScope(dt) { const way = (held.ArrowRight ? 1 : 0) - (held.ArrowLeft ? 1 : 0); if (way) { ui.spin = Math.min(1, (ui.spin || .15) + dt * 1.4); ui.brg = norm(ui.brg + way * dt * ui.spin * (ui.high ? 7 : 34)); } else ui.spin = 0; }

  // ---- after the attack ----
  const HEAD = { sunk: 'Freighter sunk', damaged: 'Freighter damaged', miss: 'Missed', brokeoff: 'You broke off', clear: 'Spotted, but you got away', lost: 'The boat was lost', escaped: 'He got away' };
  function table(caption, head, rows) {
    const box = document.createElement('div'), h = document.createElement('h3'), t = document.createElement('table'); h.textContent = caption;
    for (const [i, r] of [head, ...rows].entries()) { const tr = t.insertRow(); for (const v of r) { const c = document.createElement(i ? 'td' : 'th'); c.textContent = v; tr.append(c); } }
    box.append(h, t); return box;
  }
  let sheet = 0; const hunts = () => [...S.hunts, S.hunt].filter(Boolean);
  function chart() { for (const b of $('sheet').children) b.setAttribute('aria-pressed', +b.dataset.v === sheet); if ($('after').open) Plot.replay($('replay'), S, !!sheet); }
  function getaway() {
    const T = [], b = S.boat, w = b.water, runs = hunts().flatMap(h => h.log);
    if (runs.length) T.push(table('His solution on you, run by run', ['', 'What he went on', 'He was wrong by', 'You then moved off his aim', 'Charges set to', 'You were at', 'Closest burst'], runs.map((l, i) => [`Run ${i + 1}, ${Plot.stamp(S, l.t)}`, { saw: 'Saw you', echo: 'An echo', heard: 'Heard you', bubble: 'Your air bubble', guess: 'A guess' }[l.source] || 'An old fix', exact(Math.round(l.off / 10) * 10) + ' yards', exact(Math.round(l.moved / 10) * 10) + ' yards', l.set + ' feet', l.depth + ' feet', l.miss + ' feet'])));
    const E = S.escLooks; if (E.length) T.push(table('Your calls on the escort', ['Time', 'Range you called', 'True range', 'Angle you called', 'True angle'], E.map(l => [Plot.stamp(S, l.t), exact(l.range), exact(Math.round(l.truth.range / 50) * 50), side(l.aob), side(l.truth.aob)])));
    T.push(table('The boat', ['', ''], [...(S.alarms ? [['Hunted for', mmss((S.huntedFor || 0) + (S.alarm != null ? S.t - S.alarm : 0)) + ' on the clock']] : []), ['Hull', b.hull >= 100 ? 'Sound' : `${Math.max(0, Math.round(b.hull))}% left`], ['Flooding', b.leaks.length ? [...new Set(b.leaks.map(l => l.where))].join(', ') : 'None'], ['Broken by his charges', b.broken.length ? b.broken.map(q => `${WORDS.hurt[q.kind].name}, ${q.fixed ? 'mended in ' + mmss(q.fixed - q.t) : 'never mended'}`).join('. ') : 'Nothing'], ['Broke the surface', S.broaches ? `${S.broaches} time${S.broaches > 1 ? 's' : ''}, in a heavy swell` : 'Never'], ['Layer', w.kind === 'none' ? 'There was none' : `${w.kind === 'sharp' ? 'A good one' : 'A weak one'} at ${Math.round(w.depth / 10) * 10} feet${w.found ? '' : '. You never found it'}`]]));
    return T;
  }
  function finish() {
    ui.look = null; ui.fan = false; sync(); scr?.stop(); scr = null; $('board').style.transform = ''; const r = Sim.summary(S); r.playMinutes = +(ui.played / 60).toFixed(1); log.push(r); try { localStorage.setItem(KEY, JSON.stringify(log.slice(-200))); } catch { /* kept for this visit only */ }
    $('result').textContent = S.esc.sinkAt && S.outcome !== 'sunk' && S.outcome !== 'damaged' ? 'Escort sunk, freighter got away' : HEAD[S.outcome] + (S.ended === 'lost' ? S.shots.length ? (S.outcome === 'miss' ? ', and' : ', but') + ' the boat was lost' : '' : S.alarms && S.boat.hull < 100 && S.shots.length ? ', and you got home damaged' : '');
    const how = { lost: S.own.depth > HUNTER.weak ? 'She was too heavy to hold, and sank past the depth her hull could take.' : 'Her hull gave way under his charges.', clear: S.alarms ? 'You got clear of the escort.' : 'You got clear without being seen.', escaped: 'He got out of reach.' }[S.ended];
    const sure = S.outcome === 'sunk' ? { seen: ' You saw him go down.', heard: ' Sonar heard him break up.' }[S.confirmed] || " You left before you could confirm it, so you'd have to report it as probable." : '';
    const A = S.alarmInfo, by = { scope: A && ` The scope gave you away: ${A.knots.toFixed(0)} knots, ${A.seconds < 3 ? 'just as the scope went up' : `scope up ${Math.round(A.seconds)} seconds`}, escort at ${yd(A.range)} yards, ${S.sea} sea.`, wake: ' The torpedo wakes gave you away.', hit: ' The explosion told him you were there.', surface: ' You were seen on the surface.', broach: ' The swell lifted you, and he saw you break the surface.', noise: ' He heard you.' }[S.alarmHow] || '';
    const guns = S.blind ? ' His guns wrecked the scope.' : '', foe = S.esc.sinkAt && S.shot?.who !== 'escort' ? ' You sank the escort.' : '';
    $('why').textContent = (S.shots.length ? `${S.whyText} ${how}${sure}${by}` : S.whyText + by) + guns + foe;
    const T = []; T.push(...getaway());
    for (const [i, s] of S.shots.entries()) T.push(table(`${S.shots.length > 1 ? `Salvo ${i + 1}` : 'When you fired'}${s.who === 'escort' ? ' at the escort' : ''}: ${s.count} torpedo${s.count > 1 ? 'es' : ''}, ${s.hits} hit${s.hits === 1 ? '' : 's'}. ${S.shots.length > 1 ? s.whyText : ''}`, ['', 'Your plot', 'The truth'], [['Range', yd(s.est.range), yd(s.real.range)], ['Angle on the bow', side(s.est.aob), side(s.real.aob)], ['Speed', s.est.speed.toFixed(1) + ' knots', s.real.speed.toFixed(1) + ' knots']]));
    if (S.looks.length + S.removed.length) T.push(table('Your calls on the freighter', ['Time', 'Range you called', 'True range', 'Angle you called', 'True angle'], [...S.looks, ...S.removed].sort((a, b) => a.t - b.t).map(l => [Plot.stamp(S, l.t) + (S.removed.includes(l) ? ' (removed)' : ''), yd(l.range), yd(l.truth.range), side(l.aob), side(l.truth.aob)])));
    const Z = S.tgt.zigs.filter(z => z > (S.looks[0]?.t ?? 1e9)), mine = Sim.calledZigs(S);
    if (Z.length || mine.length) T.push(table('Zigs', ['', 'Times'], [['He zigged', Z.map(z => Plot.stamp(S, z)).join(', ') || 'Never'], ['You called', mine.map(z => Plot.stamp(S, z)).join(', ') || 'None']]));
    $('truth').replaceChildren(...T);
    const n = log.length, hit = log.filter(x => x.hits > 0).length, avg = log.reduce((t, x) => t + (x.playMinutes || 0), 0) / n;
    $('tally').textContent = `This attack: ${r.looks} looks, scope up ${r.scopeSeconds} seconds, ${r.playMinutes} minutes to play. So far: ${hit} of ${n} attacks hit, ${avg.toFixed(1)} minutes each on average.`;
    sheet = hunts().length && S.ended !== 'escaped' ? 1 : 0; $('sheet').hidden = !hunts().length; chart();
    $('results').hidden = true; $('copy').textContent = 'Copy my results'; $('after').showModal(); $('after').scrollTop = 0; chart();
  }

  // ---- hands ----
  const order = (c, v) => { S.orders.course = Math.round(norm(c)) % 360; S.orders.speed = v; sync(); };
  $('course').oninput = e => order(+e.target.value, S.orders.speed); 
  for (const b of document.querySelectorAll('[data-c]')) b.onclick = () => order(S.orders.course + +b.dataset.c, S.orders.speed);
  const topSpeed = () => S.boat.silent ? HUNTER.silent.top : S.orders.depth === 0 ? N.boat.surfaceMax : N.boat.submergedMax, depthTo = v => { S.orders.depth = v; ui.fan = false; sync(); };
  $('shoot').onclick = () => { ui.fan = true; ui.aim = 'target'; sync(); };
  const snap = () => { if (!S.tubes || S.esc.sinkAt || !Sim.aimOn(S, 'escort')) return; if (ui.look) endLook(); ui.keep = [ui.count, ui.spread]; ui.aim = 'escort'; ui.fan = true; ui.count = N.snapshot.count; ui.spread = N.snapshot.spread; sync(); };
  $('snap').onclick = $('snapScope').onclick = snap; $('callZig').onclick = () => { Sim.callZig(S); sync(); };
  const unsnap = () => { if (ui.aim === 'escort' && ui.keep) [ui.count, ui.spread] = ui.keep; ui.fan = false; ui.aim = 'target'; };
  $('noFire').onclick = () => { unsnap(); sync(); };
  $('next').onclick = () => { ui.fast = ui.fast > 0 ? 0 : canSkip() ? N.turnSeconds : 0; ui.fan = false; sync(); };
  $('clear').onclick = () => { ui.fast = 0; Sim.clearArea(S); sync(); };
  $('pause').onclick = $('resume').onclick = () => { ui.paused = !ui.paused; ui.drag = null; for (const id of ['orders', 'estimate', 'firing']) $(id).inert = ui.paused; sync(); };
  $('rub').onclick = () => { Sim.removeLook(S, ui.menu.i, ui.menu.who); ui.menu = null; sync(); }; $('zigCall').onclick = () => { Sim.setZig(S, ui.menu.i, !S.looks[ui.menu.i].zig); ui.menu = null; sync(); }; $('keep').onclick = () => { ui.menu = null; sync(); };
  for (const [k, t, col, st] of [['calls', 'Your calls', Plot.CALL, 'solid'], ['track', 'Target track, from your calls', Plot.RED, 'dashed'], ['sonar', 'Sonar bearings', Plot.BLUE, 'dotted'], ['escort', 'Escort', Plot.GOLD, 'dashed'], ['noise', 'How far he can hear you', Plot.BLUE, 'solid']]) {
    const b = document.createElement('button'), i = document.createElement('i'); i.style.borderTopColor = col; i.style.borderTopStyle = st; b.append(i, t); b.setAttribute('aria-pressed', true); b.onclick = () => { ui.show[k] = !ui.show[k]; b.setAttribute('aria-pressed', ui.show[k]); }; $('layers').append(b);
  }
  $('lines').onclick = () => { const on = $('layers').hidden; $('layers').hidden = !on; $('lines').setAttribute('aria-expanded', on); };
  $('mark').onclick = markNow; $('power').onclick = () => { ui.high = !ui.high; sync(); };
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
  for (const b of $('who').querySelectorAll('button')) b.onclick = () => { if (ui.look.ear) byEar(b.dataset.v); else { ui.look.who = b.dataset.v; sync(); } }; $('newLeg').onclick = () => { ui.look.zig = !ui.look.zig; sync(); };
  $('plotIt').onclick = () => { if (!ui.look?.mark) return; Sim.plotLook(S, ui.look.mark, rangeNow(), +$('angle').value, { who: ui.look.who, zig: ui.look.zig }); endLook(); ui.auto = true; };
  $('discard').onclick = endLook; $('ear').onclick = () => byEar(S.hunt || S.tgt.sinkAt ? 'escort' : 'target');
  $('silent').onclick = () => { silence(); sync(); }; for (const k of ['pump', 'air', 'vent', 'neg']) $('t-' + k).onclick = () => { Hunter.tank(S, k); sync(); };
  const flip = v => { ui.view = v; ui.menu = null; sync(); }; $('tab-plot').onclick = () => flip('plot'); $('tab-ballast').onclick = () => flip('ballast'); $('warn').onclick = () => { if (S.scope.up) lever(false); flip('ballast'); }; for (const b of $('sheet').children) b.onclick = () => { sheet = +b.dataset.v; chart(); };
  $('fire').onclick = () => { if (Sim.fire(S, ui.count, ui.spread, ui.aim)) { unsnap(); beep(180, .25, .15); sync(); } };
  const pick = (box, items, set) => box.append(...items.map(([v, t]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.v = v; b.textContent = t; b.onclick = () => { set(v); sync(); }; return b; }));
  pick($('count'), Array.from({ length: N.torpedo.tubes }, (_, i) => [i + 1, i + 1]), v => ui.count = v);
  pick($('depth'), N.boat.depths.map(v => [v, v === 0 ? 'Surface' : v === N.boat.scopeDepth ? 'Scope' : v]), v => depthTo(+v));
  pick($('speeds'), [[2, 2], [3, 3], [4, 4], [6, 6], ['max', 'All']], v => order(S.orders.course, v === 'max' ? topSpeed() : v));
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
    if (e.ctrlKey || e.metaKey || e.altKey || $('intro').open || $('after').open || ui.paused) return; const q = e.key.toLowerCase();
    if (!e.repeat && q === 'x') return lever(!S.scope.up); if (!e.repeat && q === 'b' && $('scopeView').hidden) return flip(ui.view === 'plot' ? 'ballast' : 'plot');
    if (!ui.look) return; if (e.target.type === 'range') { if (e.code !== 'Space' && e.key.toLowerCase() !== 'z' && !['x', 'e'].includes(e.key.toLowerCase())) return; }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); nudge((e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 500 : 50)); }
    else if (e.key.startsWith('Arrow') && !ui.look.ear) { held[e.key] = true; e.preventDefault(); }
    else if (e.code === 'Space') { e.preventDefault(); if (e.target.tagName === 'BUTTON') e.target.blur(); if (!e.repeat) markNow(); }
    else if (e.repeat) return; else if (e.key.toLowerCase() === 'z') $('power').click(); else if (e.key.toLowerCase() === 'e' && !$('snapScope').disabled) snap();
  });
  addEventListener('keyup', e => { delete held[e.key]; }); addEventListener('blur', () => { for (const k in held) delete held[k]; });

  $('begin').onclick = () => { $('intro').close(); soundOn(); };
  { // the lever: drag it, tap it, or press Enter
    const L = $('lever'); L.onpointerdown = e => { L.setPointerCapture(e.pointerId); gear = { y: e.clientY, moved: false }; };
    L.onpointermove = e => { if (!gear) return; const d = (gear.y - e.clientY) / 36; if (Math.abs(d) > .12) gear.moved = true; grip = clamp(d, -1, 1); if (Math.abs(grip) > .7 && !gear.done) { gear.done = true; lever(grip > 0); } };
    L.onpointerup = L.onpointercancel = () => { if (gear && !gear.moved) { const up = !S.scope.up; grip = up ? 1 : -1; lever(up); } gear = null; }; L.onkeydown = e => { if (e.key === 'Enter') { const up = !S.scope.up; grip = up ? 1 : -1; lever(up); } };
  }
  for (const d of ['intro', 'after']) $(d).oncancel = e => { e.preventDefault(); if (d === 'intro') $(d).close(); };
  $('again').onclick = () => { $('after').close(); start(); soundOn(); }; $('same').onclick = () => { const s = S.seed; $('after').close(); start(s); soundOn(); };
  $('copy').onclick = async () => {
    const cols = Object.keys(log.at(-1)), text = [cols.join(','), ...log.map(r => cols.map(c => r[c] ?? '').join(','))].join('\n'); $('results').value = text;
    try { await navigator.clipboard.writeText(text); $('copy').textContent = `Copied ${log.length} attacks`; } catch { $('results').hidden = false; $('results').select(); $('copy').textContent = 'Select the text below and copy it'; }
  };
  addEventListener('resize', () => { chart(); });

  // Keep an attack going if the page is updated under the player.
  const hot = globalThis.claude?.hot, begin = data => {
    start(); if (data?.S?.phase === 'live' && data.v === 'whole1') { S = data.S; S.scope.up = false; ui.played = data.played || 0; seen = 0; $('log').replaceChildren(); addEventListener('pointerdown', soundOn, { once: true }); sync(true); } else $('intro').showModal();
    Plot.fitTo(view, Plot.interesting(S)); requestAnimationFrame(frame);
  };
  hot?.snapshot(() => ({ v: 'whole1', S, played: ui?.played })); hot?.ready ? hot.ready(begin) : begin(hot?.data);
  globalThis.Game = { get S() { return S; }, get ui() { return ui; }, setRange, start, view, lever, byEar };
}
