// Plays one whole attack by pressing the real buttons, like a player would.
// Paste into the browser console with the game open. It reads the true
// positions, then adds a player's usual errors.
globalThis.autoplay = async seed => {
  const $ = id => document.getElementById(id), wait = s => new Promise(r => setTimeout(r, s * 1000)), g = () => { const a = Math.random(); return Math.sqrt(-2 * Math.log(1 - a)) * Math.cos(6.283 * Math.random()); };
  if ($('intro').open) $('begin').click(); Game.start(seed); const notes = [];
  const { bearing, dist, aobOf, project, shotPlan, go, diff } = Sim;
  const set = (id, v) => { $(id).value = v; $(id).dispatchEvent(new Event('input')); };
  const over = () => Game.S.phase === 'over';
  while (!over()) {
    $('look').click(); await wait(5); if (over() || !Game.ui.scopeOpen) break; $('power').click();
    for (let i = 0; i < 20 && Game.ui.scopeOpen; i++) { Game.ui.brg = bearing(Game.S.own, Game.S.tgt); await wait(.25); }
    if (!Game.ui.scopeOpen) break;
    $('mark').click(); $('down').click(); const S = Game.S, r = dist(S.own, S.tgt) * Math.exp(g() * .12);
    Game.setRange(r); set('angle', Math.round(aobOf(S.tgt, S.own) + g() * 10)); if (S.sol && Math.abs(diff(S.sol.course, bearing(S.own, S.tgt) + 180 - +$('angle').value)) > 26 && !$('newLeg').disabled) { $('newLeg').click(); notes.push('called a zig'); } $('plotIt').click(); await wait(.3);
    if (S.looks.length === 3 && !S.removed.length && notes.push('removed a call')) { Game.ui.menu = { who: 'target', i: 0 }; $('rub').click(); }
    const k = shotPlan(S);
    if (k.ok && S.looks.length > 1 && (k.run < 2200 || S.alarm != null)) {
      $('shoot').click(); await wait(.4); $('count').querySelector('[data-v="3"]').click(); await wait(.2);
      if ($('fire').disabled) $('noFire').click(); else { notes.push('fired: ' + $('covers').textContent); $('fire').click(); $('noFire').click(); set('course', Math.round(S.own.course + 60) % 360); set('speed', 3); while (Sim.running(S).length && !over()) await wait(.5); continue; }
    }
    if (over()) break;
    if (S.alarm != null && S.tubes && !S.esc.sinkAt && !S.blind && !notes.includes('snapshot')) { // turn on him, call him, shoot at him
      notes.push('snapshot'); set('course', Math.round(bearing(S.own, S.esc))); set('speed', 4); await wait(20); if (over()) break;
      $('look').click(); for (let i = 0; i < 32 && Game.ui.scopeOpen; i++) { Game.ui.brg = bearing(S.own, S.esc); await wait(.25); }
      if (!$('snapScope').disabled && Game.ui.scopeOpen) { $('snapScope').click(); await wait(.4); if (!$('fire').disabled) { $('fire').click(); notes.push('shot at escort'); } else if (!$('firing').hidden) $('noFire').click(); } else if (Game.ui.scopeOpen) { if (S.scope.up) $('down').click(); if (Game.ui.scopeOpen) $('discard').click(); }
      continue;
    }
    if (S.shots.length && (S.tgt.sinkAt || !S.tubes || dist(S.own, S.esc) < 1200)) { break; }
    if (S.shots.length || S.alarm != null) { if (!k.ok && S.alarm != null && !S.shots.length) { break; } set('course', Math.round(k.course)); await wait(15); continue; }
    // Head for a spot 1,200 yards off his track, bow toward him when close.
    const near = k.run < 3300, him = project(S.sol, S.t + (near ? 0 : 900)), offTrack = go(him, S.sol.course + (aobOf({ ...him, course: S.sol.course }, S.own) > 0 ? 90 : -90), 1200);
    set('course', Math.round(near ? k.course : bearing(S.own, offTrack))); set('speed', near ? 2 : 5); notes.push(`${Math.round(dist(S.own, S.tgt))}yd`);
    $('next').click(); while (Game.ui.fast > 0) await wait(.1); await wait(.3);
  }
  // Go deep, turn away from him, run while he's loud and creep while he listens.
  if (!over()) { if (Game.ui.scopeOpen) $('discard').click(); $('depth').querySelector('[data-v="200"]').click(); notes.push('deep'); }
  while (!over()) { const S = Game.S; set('course', Math.round(bearing(S.esc, S.own)) % 360); set('speed', S.searching != null || S.leaving != null ? 2 : Sim.inContact(S) ? 5 : 8); if (!S.clearing && !$('clear').disabled) $('clear').click(); await wait(1); }
  await wait(1); return { ...Sim.summary(Game.S), notes: notes.join(' | '), text: $('why').textContent, playMinutes: +(Game.ui.played / 60).toFixed(1) };
};
