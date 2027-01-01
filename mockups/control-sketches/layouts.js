// Three ways to lay out the captain's orders. Throwaway sketch: orders change the readouts and the plot line, nothing else.
{
  const $ = i => document.getElementById(i), { norm, diff, brg3 } = Sim;
  const LAYS = {
    men: { name: 'Call a man', how: 'Four stations. Press the man you want to talk to and his orders open. A yellow dot means he has something to say.',
      gain: 'Calm, and big buttons. It feels like a control room, and new orders never crowd the screen.', cost: 'Every change of subject is an extra press. You also cannot read sonar and the diving officer side by side, which the damage decision needs.' },
    all: { name: 'Everything out', how: 'Every station and every order, always in the same place.',
      gain: 'Nothing is hidden and nothing moves, so your hand learns where things are.', cost: 'The busiest to look at, with the smallest buttons. Once she is damaged it no longer fits, and you have to scroll.' },
    fixed: { name: 'Helm stays, one man changes', how: 'Course, speed and depth never move. Below them, one space belongs to whoever matters most right now.',
      gain: 'Course, speed and depth are always one press away, and the rest stays calm.', cost: 'The game decides who gets the space. If it guesses wrong, you need a press to call someone else.' },
  };
  const SCENES = { approach: 'Approach', hunted: 'Hunted', leak: 'Hunted and heavy' };
  const SPEEDS = [[2, 'Creep 2'], [4, '4'], [6, '6'], [9, 'Flat out 9']], DEPTHS = [[0, 'Surface'], [60, 'Periscope'], [150, '150 ft'], [300, '300 ft']];
  const LEAK = [['pump', 'Pump (recommended)', 'Loud. Stops the sinking'], ['speed', 'Two-thirds, bow up', 'Louder than creeping. Uses battery'], ['air', 'Air in the safety tank', 'Quick and quiet. May send up a bubble'], ['men', 'Men forward', 'Quiet. May tip her too far'], ['hold', 'Hold what we have', 'Silent. She keeps sinking']];
  const WHO = { helm: 'Helm', dive: 'Diving officer', sonar: 'Sonar', tubes: 'Torpedo room' };
  const SONAR = { approach: 'Slow, heavy screws at {t}. Sounds like he\'s closing.', hunted: 'Fast screws at {e}, getting louder.', leak: "He's slowed down at {e}, Captain. I think he's listening." };
  let lay = 'men', scene = 'approach', man = 'helm', O, said, S, drill = null, best = {}, leakPick = null;

  function setScene(v) {
    scene = v; S = Sim.create(23); S.orders.speed = 4; const look = (r, a) => { Sim.scopeUp(S); const b = Sim.bearing(S.own, S.tgt), m = Sim.mark(S, b); Sim.scopeDown(S); Sim.plotLook(S, m, Sim.dist(S.own, S.tgt) * r, Sim.aobOf(S.tgt, S.own) + a); };
    look(1.08, 6); for (let i = 0; i < 2; i++) { for (let j = 0; j < 150 && S.phase === 'live'; j++) { S.alarm = null; Sim.step(S, 1); } look(1 - i * .03, -3); } S.alarm = null;
    if (v !== 'approach') { const q = Sim.go(S.own, S.own.course + 145, 1100); Object.assign(S.esc, { x: q.x, y: q.y, course: Sim.bearing(q, S.own) }); S.alarm = S.t; Sim.scopeUp(S); const m = Sim.mark(S, Sim.bearing(S.own, S.esc)); Sim.scopeDown(S); Sim.plotLook(S, m, 1100, 4, { who: 'escort' }); S.looks = []; S.sol = null; }
    O = { course: Math.round(S.own.course), speed: 4, depth: v === 'approach' ? 60 : 150, silent: false }; leakPick = null;
    said = v === 'leak' ? ['Diving officer', 'Heavy aft, Captain, and sinking slowly. Recommend we pump.'] : v === 'hunted' ? ['XO', "He's turning toward us, Captain."] : ['XO', 'On the track, Captain. About 20 minutes to a good shot.']; man = v === 'leak' ? 'helm' : man; paint();
  }

  // ---- the parts, shared by all three so the test is fair
  const btn = (act, v, text, on, cls = '') => `<button id="o-${act}-${v}" data-a="${act}" data-v="${v}" class="${cls}${on ? ' on' : ''}" aria-pressed="${!!on}">${text}</button>`;
  const say = ([who, text]) => `<p class="said"><b>${who}:</b> ${text}</p>`;
  const P = {
    stat: () => `<dl class="stat">${[['Course', brg3(O.course)], ['Knots', O.speed.toFixed(1)], ['Battery', '48%'], ['Depth', O.depth ? O.depth + ' ft' : 'Up']].map(([a, b]) => `<div><dt>${a}</dt><dd data-r="${a}">${b}</dd></div>`).join('')}</dl>`,
    course: () => `<div class="grp"><label class="lab" for="crs">Course <output id="crsOut">${brg3(O.course)}</output></label><div class="nudge">${btn('turn', -5, '−5')}<input id="crs" type="range" min="0" max="359" value="${O.course}">${btn('turn', 5, '+5')}</div></div>`,
    speed: (batt, bare) => `<div class="grp">${bare ? '' : `<div class="lab"><span>Speed, knots</span>${batt ? '<span>Battery <output>48%</output></span>' : ''}</div>`}<div class="row">${SPEEDS.map(([v, n]) => btn('speed', v, n, O.speed === v)).join('')}</div></div>`,
    depth: bare => `<div class="grp">${bare ? '' : '<div class="lab"><span>Depth</span></div>'}<div class="row">${DEPTHS.map(([v, n]) => btn('depth', v, n, O.depth === v)).join('')}</div></div>`,
    silent: () => `<div class="row">${btn('silent', 1, O.silent ? 'Rigged for silent running' : 'Rig for silent running', O.silent)}</div>`,
    leak: () => `<div class="opts">${LEAK.map(([v, n, d]) => `<button id="o-leak-${v}" data-a="leak" data-v="${v}" class="${leakPick === v ? 'on' : ''}">${n}<small>${d}</small></button>`).join('')}</div>`,
    sonar: () => `<div class="sonar">${say(['Sonar', sonar()])}</div>`,
    tubes: () => `<div class="row">${btn('tubes', 'shot', 'Set up shot')}${btn('tubes', 'snap', 'Snapshot at escort')}</div>`,
    plot: () => `<div class="row">${btn('zig', 1, 'Call a zig')}${scene === 'approach' ? btn('time', 3, 'Speed through 3 min') : ''}</div>`,
    scope: () => O.depth > 60 ? '' : `<div class="row">${btn('scope', 1, 'Up scope', false, 'go')}</div>`,
  };
  const sonar = () => O.speed > 6 ? "Can't hear a thing over our own speed, Captain." : SONAR[scene].replace('{t}', brg3(Sim.bearing(S.own, S.tgt))).replace('{e}', brg3(Sim.bearing(S.own, S.esc)));
  const head = t => `<h2>${t}</h2>`, hunted = () => scene !== 'approach', leak = () => scene === 'leak' && !leakPick;
  const ORDERS = {
    helm: () => P.course() + P.speed(), dive: () => P.depth() + P.silent() + (scene === 'leak' ? P.leak() : ''),
    sonar: () => P.sonar() + P.plot(), tubes: () => `<p>Six bow tubes loaded.</p>` + P.tubes(),
  };
  const RENDER = {
    men: () => P.stat() + say(said) + `<div class="men">${Object.entries(WHO).map(([v, n]) => `<button id="man-${v}" data-a="man" data-v="${v}" class="${man === v ? 'on' : ''}${v === 'dive' && leak() || v === 'sonar' && hunted() ? ' wants' : ''}">${n}</button>`).join('')}</div><div class="slot">${ORDERS[man]()}</div><div class="push">${P.scope()}</div>`,
    all: () => P.stat() + say(said) + `<div class="grp">${head('Helm')}${P.course()}${P.speed(false, true)}</div><div class="grp">${head('Diving officer')}${P.depth(true)}${P.silent()}${scene === 'leak' ? P.leak() : ''}</div><div class="grp">${head('Sonar and plot')}${P.sonar()}${P.plot()}</div><div class="grp">${head('Torpedo room')}${P.tubes()}</div>` + P.scope(),
    fixed: () => { const m = pick(); return P.course() + P.speed(true) + P.depth() + `<div class="slot">${m === 'dive' ? '' : `<h2>${m === 'sonar' ? 'Sonar' : 'Torpedo room and plot'}</h2>`}${m === 'dive' ? say(said) + P.sonar() + P.leak() : m === 'sonar' ? P.sonar() + P.silent() : P.sonar() + P.tubes() + P.plot()}</div>` + `<div class="row">${[['tubes', 'Torpedo room'], ['sonar', 'Sonar'], ...(scene === 'leak' ? [['dive', 'Diving officer']] : [])].filter(([v]) => v !== m).map(([v, n]) => btn('call', v, 'Call ' + n.toLowerCase())).join('')}</div>` + (m === 'dive' ? '' : say(said)) + `<div class="push">${P.scope()}</div>`; },
  };
  let called = null; const pick = () => called || (leak() ? 'dive' : hunted() ? 'sonar' : 'tubes');

  const view = { x: 0, y: 0, k: .05, w: 600, h: 600 };
  function plot() { if (!S) return; S.orders.course = O.course; S.orders.speed = O.speed; const r = $('plot').getBoundingClientRect(); view.w = r.width; view.h = r.height; if (!view.fit || view.fit !== scene + r.width) { Plot.fitTo(view, hunted() ? [Sim.go(S.own, 0, 1900), Sim.go(S.own, 90, 1900), Sim.go(S.own, 180, 1900), Sim.go(S.own, 270, 1900)] : Plot.interesting(S), 60); view.fit = scene + r.width; } Plot.draw($('plot'), view, S, { show: { calls: true, track: true, sonar: true, escort: true }, fast: 0 }); }
  function paint() {
    const keep = document.activeElement?.closest?.('#panel') && document.activeElement.id, top = $('panel').scrollTop; $('panel').className = lay === 'all' ? 'dense' : ''; $('panel').innerHTML = RENDER[lay](); $('panel').scrollTop = top; if (keep) $(keep)?.focus({ preventScroll: true });
    for (const b of $('lays').children) b.setAttribute('aria-pressed', b.dataset.v === lay); for (const b of $('scenes').children) b.setAttribute('aria-pressed', b.dataset.v === scene); plot();
  }

  // ---- giving orders
  const back = { speed: v => ['Helm', `Make turns for ${v} knots, aye.`], depth: v => ['Diving officer', v === 60 ? 'Periscope depth, aye.' : v ? `Make my depth ${v} feet, aye.` : 'Surface, aye.'], silent: v => ['XO', v ? 'Rig for silent running, aye.' : 'Secure from silent running, aye.'] };
  function act(a, v) {
    if (drill && !drill.end) drill.presses++;
    if (a === 'man') man = v; else if (a === 'call') called = v; else if (a === 'turn') { O.course = norm(O.course + +v); said = ['Helm', `Come to ${brg3(O.course)}, aye.`]; }
    else if (a === 'speed' || a === 'depth') { O[a] = +v; said = back[a](+v); } else if (a === 'silent') { O.silent = !O.silent; said = back.silent(O.silent); }
    else if (a === 'leak') { leakPick = v; called = null; said = ['Diving officer', `${LEAK.find(l => l[0] === v)[1].replace(' (recommended)', '')}, aye.`]; } else said = { tubes: ['Torpedo room', v === 'shot' ? 'This opens the shot screen, as it does now.' : 'This opens the snapshot screen, as it does now.'], zig: ['Plot', 'Aye, zig. We need a look for his new course.'], time: ['XO', 'Three minutes, aye.'], scope: ['XO', 'Up scope. Try the motion at the top of the page.'] }[a];
    paint(); check();
  }
  $('panel').onclick = e => { const b = e.target.closest('button'); if (b) act(b.dataset.a, b.dataset.v); };
  $('panel').oninput = e => { if (e.target.id !== 'crs') return; O.course = +e.target.value; $('crsOut').textContent = brg3(O.course); const r = $('panel').querySelector('[data-r=Course]'); if (r) r.textContent = brg3(O.course); plot(); check(); };
  $('panel').onchange = e => { if (e.target.id === 'crs' && drill && !drill.end) { drill.presses++; check(); } };

  // ---- the drill
  const left = () => [['depth', `300 feet`, O.depth === 300], ['speed', `2 knots`, O.speed === 2], ['course', `course ${brg3(drill.course)}, within 5°`, Math.abs(diff(drill.course, O.course)) <= 5], ['silent', 'silent running', O.silent]];
  function start() { called = null; man = 'sonar'; setScene('hunted'); drill = { at: performance.now(), presses: 0, course: Math.round(norm(O.course + (Math.random() < .5 ? -1 : 1) * (60 + Math.random() * 80))) }; $('go').textContent = 'Start again'; paint(); check(); }
  function check() {
    if (!drill || drill.end) return; const L = left(); $('task').innerHTML = 'Order: ' + L.map(([, n, ok]) => ok ? `<s>${n}</s>` : `<b>${n}</b>`).join(', ') + '.';
    if (L.every(l => l[2]) && !$('crs')?.matches(':active')) { drill.end = (performance.now() - drill.at) / 1000; const b = best[lay] ||= { n: 0, s: 1e9 }; b.n++; if (drill.end < b.s) { b.s = drill.end; b.p = drill.presses; } $('task').textContent = `Done in ${drill.end.toFixed(1)} seconds and ${drill.presses} presses. Try another layout, then come back: the first go is always slow.`; times(); }
  }
  addEventListener('pointerup', () => setTimeout(check, 0));
  const times = () => { $('times').innerHTML = Object.entries(LAYS).map(([v, l]) => `<div><span>${l.name}</span><b>${best[v] ? best[v].s.toFixed(1) + ' s' : 'Not tried'}</b><span>${best[v] ? `best of ${best[v].n}, ${best[v].p} presses` : 'run the drill'}</span></div>`).join(''); };
  $('go').onclick = start;
  function choose(v) { lay = v; called = null; drill = null; $('go').textContent = 'Start the drill'; $('task').textContent = 'Same drill for each layout: four orders, as fast as you can give them.'; const L = LAYS[v]; $('layHow').textContent = L.how; $('tradeB').innerHTML = `<div><dt>What you gain</dt><dd>${L.gain}</dd></div><div><dt>What it costs</dt><dd>${L.cost}</dd></div>`; paint(); }
  $('lays').innerHTML = Object.entries(LAYS).map(([v, l]) => `<button id="lay-${v}" data-v="${v}">${l.name}</button>`).join(''); $('lays').onclick = e => e.target.dataset.v && choose(e.target.dataset.v);
  $('scenes').innerHTML = Object.entries(SCENES).map(([v, n]) => `<button id="scene-${v}" data-v="${v}">${n}</button>`).join(''); $('scenes').onclick = e => { if (e.target.dataset.v) { called = null; drill = null; setScene(e.target.dataset.v); } };
  setScene('approach'); choose('men'); times(); addEventListener('resize', plot); document.fonts?.ready.then(plot);
}
