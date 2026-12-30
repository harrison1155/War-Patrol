// Joins the rules (sim.js) to the screen and the player's hands.
{
  const { diff, norm, clamp, bearing, dist, brg3, project, shotPlan, quality, D } = Sim, N = NUMBERS;
  const $ = id => document.getElementById(id), yd = Plot.yd;
  const KEY = 'warpatrol.log.v1', view = { x: 0, y: 0, k: .05, w: 800, h: 600 };
  let S, ui, seen = 0, last = 0, clock = 0, log = [];
  try { log = JSON.parse(localStorage.getItem(KEY)) || []; } catch { log = []; }

  const fresh = () => ({ drag: null, pan: null, fast: 0, fan: false, count: 4, spread: 'medium', auto: true, brg: 0, high: false, visible: false, scopeOpen: false, look: null, played: 0, watching: false, beeped: 99, ended: false });
  function start(seed) {
    S = Sim.create(seed ?? (Math.random() * 2 ** 31) | 0); ui = fresh(); seen = 0; $('log').replaceChildren(); $('range').value = 760; $('angle').value = 0;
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

  // ---- the panel ----
  const side = a => { const r = Math.round(a); return Math.abs(r) < 1 ? 'Bow on' : Math.abs(r) > 179 ? 'Stern on' : `${r > 0 ? 'Starboard' : 'Port'} ${Math.abs(r)}`; };
  const facts = (el, rows) => el.replaceChildren(...rows.map(([k, v]) => { const d = document.createElement('div'), t = document.createElement('dt'), x = document.createElement('dd'); t.textContent = k; x.textContent = v; d.append(t, x); return d; }));
  const rangeOf = v => { const r = 500 * 28 ** (v / 1000), s = r < 3000 ? 50 : 100; return Math.round(r / s) * s; };
  const mmss = s => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
  const surfaced = () => S.own.down < 1;

  function sync(refit) {
    const o = S.own, alarm = S.phase === 'alarm', run = S.phase === 'run', busy = ui.fast > 0;
    $('phase').textContent = run ? 'Attack' : alarm ? 'Spotted' : 'Approach';
    $('clock').textContent = `${Plot.stamp(S, S.t)}, ${run || alarm ? 'real time' : 'turn ' + S.turn}`;
    const depth = o.down >= 1 ? 'Periscope' : o.down <= 0 ? 'Surface' : S.orders.depth === 'scope' ? 'Diving' : 'Surfacing';
    facts($('boat'), [['Course', brg3(o.course)], ['Knots', o.speed.toFixed(1)], ['Battery', Math.round(o.battery) + '%'], ['Depth', depth]]);
    const q = quality(S); $('solution').textContent = 'Solution: ' + q.text;
    $('orders').hidden = ui.scopeOpen || ui.fan || run; $('estimate').hidden = !ui.scopeOpen || run; $('firing').hidden = !ui.fan || run || ui.scopeOpen; $('running').hidden = !run;
    const max = S.orders.depth === 'surface' ? N.boat.surfaceMax : N.boat.submergedMax; S.orders.speed = Math.min(S.orders.speed, max); $('speed').max = max;
    const d = ui.drag || S.orders; if (document.activeElement !== $('course') || ui.drag) $('course').value = d.course; $('speed').value = d.speed;
    $('courseOut').textContent = brg3(d.course); $('speedOut').textContent = `${d.speed} knots`;
    $('depth').textContent = S.orders.depth === 'scope' ? 'Surface' : 'Dive'; $('depth').disabled = busy || alarm;
    $('look').disabled = busy || surfaced(); $('shoot').disabled = busy || !S.sol; $('next').hidden = alarm; $('next').disabled = busy;
    $('deep').textContent = alarm ? 'Go deep' : 'Break off the attack'; $('deep').className = alarm ? 'wide danger' : 'wide quiet'; $('deep').disabled = busy;
    $('scopeView').hidden = !ui.scopeOpen;
    $('mark').hidden = run; if (ui.scopeOpen) syncLook(); if (ui.fan) syncShot(); if (run) syncRun();
    $('banner').hidden = !alarm;
    if (alarm) $('bannerText').textContent = `Spotted! Fire, or go deep. You have about ${Math.max(0, Math.ceil(N.spotted.alarmSeconds - (S.t - S.alarm)))} seconds.`;
    for (; seen < S.msgs.length; seen++) { const m = S.msgs[seen], p = document.createElement('p'), b = document.createElement('b'); p.className = 'new'; b.textContent = `${Plot.stamp(S, m.t)} ${WORDS.who[m.who]}: `; p.append(b, m.text); $('log').prepend(p); if (ui.scopeOpen) ui.call = (ui.callT = clock, m.text); }
    $('call').textContent = clock - (ui.callT ?? -99) < 9 ? ui.call : '';
    if (refit) ui.auto = true;
  }
  function syncLook() {
    const L = ui.look, r = rangeOf(+$('range').value), a = +$('angle').value;
    $('rangeOut').textContent = yd(r) + ' yards'; $('angleOut').textContent = side(a);
    $('marked').textContent = L.mark ? `Bearing ${brg3(L.mark.brg)} marked.` : S.scope.up ? 'Put the upright wire on the middle of him and mark the bearing.' : 'No bearing marked, so there is nothing to plot.';
    const per = ui.high ? N.scope.markDegrees : 1, tall = N.freighter.mastHeight / Math.tan(per * D);
    $('card').textContent = `Count how many marks tall his masts stand (90 feet). In ${ui.high ? 'high' : 'low'} power, that many marks means this many yards:`;
    facts($('marks'), (ui.high ? [1, 2, 3, 4, 6] : [.25, .5, 1, 2, 3]).map(n => [n, yd(tall / n)]));
    $('mark').disabled = !S.scope.up || !ui.visible; $('down').disabled = !S.scope.up; $('power').firstChild.textContent = ui.high ? 'Low power ' : 'High power '; $('plotIt').disabled = !L.mark;
    ui.note = S.scope.up ? 'Raising the scope' : L.mark ? 'Scope is down. Set his range and angle from memory.' : 'Scope is down.';
    const cv = $('aob'), c = cv.getContext('2d'); c.clearRect(0, 0, 150, 150); c.strokeStyle = '#2c2f3055'; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(75, 75); c.lineTo(75, 140); c.stroke(); c.setLineDash([]);
    Plot.hull(c, { x: 75, y: 68 }, 180 - a, 84, 24, '#a83a26', '#2c2f30'); c.fillStyle = '#2c2f30'; c.font = '600 15px Barlow, sans-serif'; c.textAlign = 'center'; c.fillText('you', 75, 145);
  }
  function syncShot() {
    const k = shotPlan(S); if (!k.run) return;
    facts($('shotFacts'), [['Torpedo run', yd(k.run) + ' yards'], ['Time', mmss(k.time)], ['Hits him at', Math.round(k.track) + '°'], ['Off our bow', Math.round(Math.abs(k.gyro)) + '° ' + (k.gyro < 0 ? 'left' : 'right')]]);
    $('fireWhy').textContent = k.ok ? k.track < N.torpedo.poorTrack || k.track > 180 - N.torpedo.poorTrack ? "He's nearly end-on to this shot. That's a very narrow target." : 'Square on (90°) is best, and small angles off the bow run truer.' : k.reason; $('fire').disabled = !k.ok;
    for (const b of $('count').querySelectorAll('button')) b.setAttribute('aria-pressed', +b.dataset.v === ui.count); for (const b of $('spread').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.v === ui.spread);
  }
  function syncRun() {
    const k = S.torps.find(t => !t.passed && t.state !== 'hit' && t.state !== 'spent') || S.torps.at(-1), left = k.due == null ? k.at - S.t + S.shot.plan.time : k.due - S.t;
    $('count1').textContent = mmss(Math.ceil(left));
    $('fish').replaceChildren(...S.torps.map(t => { const li = document.createElement('li'); li.textContent = `Number ${t.n}: ${t.state === 'tube' ? 'in the tube' : t.state === 'hit' ? 'explosion' : t.passed || t.state === 'spent' ? 'no hit' : mmss(Math.ceil(t.due - S.t))}`; return li; }));
    $('watch').textContent = ui.scopeOpen ? 'Down scope' : 'Up scope and watch';
    const s = Math.ceil(left); if (s <= 10 && s > 0 && s !== ui.beeped) beep(880, .06); ui.beeped = s;
  }

  // ---- looks ----
  function openScope() {
    if (!Sim.scopeUp(S)) return;
    const s = S.sonar.at(-1); ui.scopeOpen = true; ui.visible = false; ui.high = false; ui.look = { mark: null, inView: 0, escView: 0, hinted: false, escort: false };
    ui.brg = S.sol ? bearing(S.own, project(S.sol, S.t)) : s ? s.tgt : S.own.course; document.activeElement?.blur(); sync();
  }
  function closeScope() { ui.scopeOpen = false; ui.visible = false; ui.look = null; Sim.scopeDown(S); sync(); }
  function downScope() { Sim.scopeDown(S); ui.visible = false; if (S.phase === 'run' || !ui.look.mark) closeScope(); else sync(); }
  function markNow() { if (S.scope.up && ui.visible && S.phase !== 'run') { ui.look.mark = Sim.mark(S, ui.brg); beep(660, .09); sync(); } }
  function watchShips(dt) {
    const L = ui.look, half = (ui.high ? N.scope.highDegrees : N.scope.lowDegrees) / 2, off = o => Math.abs(diff(ui.brg, bearing(S.own, o)));
    if (off(S.tgt) < half) L.inView += ui.high ? dt : dt * .4; if (off(S.esc) < half) L.escView += dt;
    if (!L.hinted && L.inView > 3 && S.phase !== 'run') { L.hinted = true; Sim.angleHint(S); } if (!L.escort && L.escView > 1.5) { L.escort = true; Sim.seeEscort(S); }
  }

  // ---- the clock ----
  function frame(now) {
    const dt = Math.min(.25, (now - last) / 1000 || 0); last = now; clock += dt;
    if (!$('intro').open && S.phase !== 'over') ui.played += dt;
    let ran = false; const phase = S.phase;
    if (ui.fast > 0) { // a turn: three minutes pass in under two seconds
      let n = Math.min(ui.fast, 110 * dt); ui.fast -= n; ran = true;
      while (n > 0 && S.phase === 'approach') { const d = Math.min(1, n); Sim.step(S, d); n -= d; }
      if (S.phase !== 'approach') ui.fast = 0;
    } else if (S.phase !== 'over' && !$('intro').open && (S.scope.up || S.phase === 'alarm' || S.phase === 'run')) {
      ran = true; for (let n = dt; n > 0; n -= .1) Sim.step(S, Math.min(.1, n));
      if (S.scope.up && !ui.visible && S.scope.seconds > N.scope.raiseSeconds) ui.visible = true;
    }
    if (ui.scopeOpen && S.scope.up && ui.visible) { turnScope(dt); watchShips(dt); }
    if (S.phase === 'alarm' && phase !== 'alarm') { ui.fan = false; beep(420, .5, .1, 'square'); }
    if (S.newHit) { S.newHit = false; beep(52, 1.4, .5, 'triangle'); beep(38, 1.8, .4, 'sawtooth'); }
    if (S.phase === 'over' && !ui.ended) { ui.ended = true; sync(); finish(); }
    if (ran) sync();
    if (ui.scopeOpen) Scope.draw($('scope'), S, ui, clock);
    else {
      const r = $('plot').getBoundingClientRect(); view.w = r.width; view.h = r.height;
      if (ui.auto && !ui.drag) { const v = { ...view }; Plot.fitTo(v, Plot.interesting(S)); const e = ran ? .12 : 1 - Math.exp(-dt * 8); for (const k of ['x', 'y', 'k']) view[k] += (v[k] - view[k]) * e; }
      Plot.draw($('plot'), view, S, ui);
    }
    requestAnimationFrame(frame);
  }
  const held = {};
  function turnScope(dt) { const way = (held.ArrowRight ? 1 : 0) - (held.ArrowLeft ? 1 : 0); if (way) { ui.spin = Math.min(1, (ui.spin || .15) + dt * 1.4); ui.brg = norm(ui.brg + way * dt * ui.spin * (ui.high ? 7 : 34)); } else ui.spin = 0; }

  // ---- after the attack ----
  const HEAD = { hit: 'Hit', miss: 'Missed', brokeoff: 'You broke off', deep: 'Spotted, and went deep', forced: 'Forced deep', escaped: 'He got away' };
  function table(caption, head, rows) {
    const box = document.createElement('div'), h = document.createElement('h3'), t = document.createElement('table'); h.textContent = caption;
    for (const [i, r] of [head, ...rows].entries()) { const tr = t.insertRow(); for (const v of r) { const c = document.createElement(i ? 'td' : 'th'); c.textContent = v; tr.append(c); } }
    box.append(h, t); return box;
  }
  function finish() {
    ui.scopeOpen = false; sync(); const r = Sim.summary(S); r.playMinutes = +(ui.played / 60).toFixed(1); log.push(r); try { localStorage.setItem(KEY, JSON.stringify(log.slice(-200))); } catch { /* kept for this visit only */ }
    $('result').textContent = r.hits > 1 ? `${r.hits} hits` : HEAD[S.outcome]; $('why').textContent = S.whyText || WORDS.why[S.why];
    const T = [], s = S.shot;
    if (s) T.push(table('When you fired', ['', 'Your plot', 'The truth'], [['Range', yd(s.est.range), yd(s.real.range)], ['Angle on the bow', side(s.est.aob), side(s.real.aob)], ['Speed', s.est.speed.toFixed(1) + ' knots', s.real.speed.toFixed(1) + ' knots']]));
    if (S.looks.length) T.push(table('Your looks', ['Time', 'Range you called', 'True range', 'Angle you called', 'True angle'], S.looks.map(l => [Plot.stamp(S, l.t), yd(l.range), yd(l.truth.range), side(l.aob), side(l.truth.aob)])));
    $('truth').replaceChildren(...T);
    const n = log.length, hit = log.filter(x => x.result === 'hit').length, avg = log.reduce((t, x) => t + (x.playMinutes || 0), 0) / n;
    $('tally').textContent = `This attack: ${r.looks} looks, scope up ${r.scopeSeconds} seconds, ${r.playMinutes} minutes to play. So far: ${hit} of ${n} attacks hit, ${avg.toFixed(1)} minutes each on average.`;
    $('results').hidden = true; $('copy').textContent = 'Copy my results'; $('after').showModal(); $('after').scrollTop = 0; Plot.replay($('replay'), S);
  }

  // ---- hands ----
  const order = (c, v) => { S.orders.course = Math.round(norm(c)) % 360; S.orders.speed = v; sync(); };
  $('course').oninput = e => order(+e.target.value, S.orders.speed); $('speed').oninput = e => order(S.orders.course, +e.target.value);
  for (const b of document.querySelectorAll('[data-c]')) b.onclick = () => order(S.orders.course + +b.dataset.c, S.orders.speed);
  $('depth').onclick = () => { S.orders.depth = S.orders.depth === 'scope' ? 'surface' : 'scope'; sync(); };
  $('look').onclick = openScope; $('shoot').onclick = () => { ui.fan = true; sync(); }; $('noFire').onclick = () => { ui.fan = false; sync(); };
  $('next').onclick = () => { ui.fast = Sim.leftInTurn(S) + .01; ui.fan = false; sync(); };
  $('deep').onclick = $('deepNow').onclick = () => { Sim.goDeep(S); };
  $('mark').onclick = markNow; $('down').onclick = downScope; $('power').onclick = () => { ui.high = !ui.high; sync(); };
  $('range').oninput = $('angle').oninput = () => sync();
  $('plotIt').onclick = () => { if (!ui.look?.mark) return; Sim.plotLook(S, ui.look.mark, rangeOf(+$('range').value), +$('angle').value); closeScope(); ui.auto = true; };
  $('discard').onclick = closeScope;
  $('fire').onclick = () => { if (Sim.fire(S, ui.count, ui.spread)) { ui.fan = false; beep(180, .25, .15); sync(); } };
  $('watch').onclick = () => ui.scopeOpen ? closeScope() : openScope();
  const pick = (box, items, set) => box.append(...items.map(([v, t]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.v = v; b.textContent = t; b.onclick = () => { set(v); sync(); }; return b; }));
  pick($('count'), Array.from({ length: N.torpedo.tubes }, (_, i) => [i + 1, i + 1]), v => ui.count = v);
  pick($('spread'), Object.entries(N.torpedo.spreads).map(([k, x]) => [k, `${k[0].toUpperCase() + k.slice(1)}, ${Math.round(x * N.freighter.length)} yds`]), v => ui.spread = v);

  const plot = $('plot'), at = e => { const r = e.currentTarget.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const pull = p => { const w = Plot.toWorld(view, p), r = dist(S.own, w); const max = S.orders.depth === 'surface' ? N.boat.surfaceMax : N.boat.submergedMax; ui.drag = { course: Math.round(bearing(S.own, w)) % 360, speed: clamp(Math.round(r / Plot.arrowYards(1) * 2) / 2, 0, max) }; sync(); };
  plot.onpointerdown = e => {
    const p = at(e), me = Plot.toScreen(view, S.own), tip = Plot.toScreen(view, Sim.go(S.own, S.orders.course, Plot.arrowYards(S.orders.speed))), near = q => Math.hypot(p.x - q.x, p.y - q.y) < 26;
    plot.setPointerCapture(e.pointerId); if ((near(tip) || near(me)) && ui.fast <= 0 && S.phase !== 'run') pull(near(tip) ? tip : p); else ui.pan = { p, x: view.x, y: view.y };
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
    if (!ui.scopeOpen) return; if (e.target.type === 'range') { if (e.code !== 'Space' && e.key.toLowerCase() !== 'z' && e.key.toLowerCase() !== 'x') return; }
    if (e.key.startsWith('Arrow')) { held[e.key] = true; e.preventDefault(); }
    else if (e.code === 'Space') { e.preventDefault(); if (e.target.tagName === 'BUTTON') e.target.blur(); if (!e.repeat) markNow(); }
    else if (e.repeat) return; else if (e.key.toLowerCase() === 'z') $('power').click(); else if (e.key.toLowerCase() === 'x' && S.scope.up) downScope();
  });
  addEventListener('keyup', e => { delete held[e.key]; }); addEventListener('blur', () => { for (const k in held) delete held[k]; });

  $('begin').onclick = () => { $('intro').close(); beep(520, .05, .02); }; for (const d of ['intro', 'after']) $(d).oncancel = e => { e.preventDefault(); if (d === 'intro') $(d).close(); };
  $('again').onclick = () => { $('after').close(); start(); }; $('same').onclick = () => { const s = S.seed; $('after').close(); start(s); };
  $('copy').onclick = async () => {
    const cols = Object.keys(log.at(-1)), text = [cols.join(','), ...log.map(r => cols.map(c => r[c] ?? '').join(','))].join('\n'); $('results').value = text;
    try { await navigator.clipboard.writeText(text); $('copy').textContent = `Copied ${log.length} attacks`; } catch { $('results').hidden = false; $('results').select(); $('copy').textContent = 'Select the text below and copy it'; }
  };
  addEventListener('resize', () => { if ($('after').open) Plot.replay($('replay'), S); });

  // Keep an attack going if the page is updated under the player.
  const hot = globalThis.claude?.hot, begin = data => {
    start(); if (data?.S?.phase === 'approach') { S = data.S; S.scope.up = false; ui.played = data.played || 0; seen = 0; $('log').replaceChildren(); sync(true); } else $('intro').showModal();
    Plot.fitTo(view, Plot.interesting(S)); requestAnimationFrame(frame);
  };
  hot?.snapshot(() => ({ S, played: ui?.played })); hot?.ready ? hot.ready(begin) : begin(hot?.data);
  globalThis.Game = { get S() { return S; }, get ui() { return ui; }, start, view };
}
