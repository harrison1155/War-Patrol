// Plays one whole attack by pressing the real buttons, like a player would.
// Paste into the browser console with the game open. It reads the true
// positions, then adds a player's usual errors.
globalThis.autoplay = async seed => {
  const $ = id => document.getElementById(id), wait = s => new Promise(r => setTimeout(r, s * 1000)), g = () => { const a = Math.random(); return Math.sqrt(-2 * Math.log(1 - a)) * Math.cos(6.283 * Math.random()); };
  if ($('intro').open) $('begin').click(); Game.start(seed); const notes = [];
  const { bearing, dist, aobOf, project, shotPlan, go, diff } = Sim;
  const set = (id, v) => { $(id).value = v; $(id).dispatchEvent(new Event('input')); };
  const over = () => Game.S.phase === 'over', phase = () => Game.S.phase;
  const run = async () => { $('watch').click(); while (!over()) { await wait(.5); if (Game.ui.visible) Game.ui.brg = bearing(Game.S.own, Game.S.tgt); } };
  while (!over()) {
    $('look').click(); await wait(5); $('power').click(); if (over()) break;
    for (let i = 0; i < 20; i++) { Game.ui.brg = bearing(Game.S.own, Game.S.tgt); await wait(.25); }
    $('mark').click(); $('down').click(); const S = Game.S, r = dist(S.own, S.tgt) * Math.exp(g() * .12);
    set('range', 1000 * Math.log(r / 500) / Math.log(28)); set('angle', Math.round(aobOf(S.tgt, S.own) + g() * 10)); $('plotIt').click(); await wait(.3);
    const k = shotPlan(S); if (phase() === 'over') break;
    if (k.ok && S.looks.length > 1 && (k.run < 2200 || phase() === 'alarm')) { $('shoot').click(); await wait(.3); if (!$('fire').disabled) { $('fire').click(); await wait(.3); notes.push('fired'); await run(); break; } $('noFire').click(); }
    if (phase() === 'alarm') { $('deepNow').click(); await wait(.5); break; }
    // Head for a spot 1,200 yards off his track, bow toward him when close.
    const near = k.run < 3300, him = project(S.sol, S.t + (near ? 0 : 900)), offTrack = go(him, S.sol.course + (Sim.aobOf({ ...him, course: S.sol.course }, S.own) > 0 ? 90 : -90), 1200);
    set('course', Math.round(near ? k.course : bearing(S.own, offTrack))); set('speed', near ? 2 : 5); notes.push(`${Math.round(dist(S.own, S.tgt))}yd`);
    $('next').click(); while (Game.ui.fast > 0) await wait(.1); await wait(.3);
    if (phase() === 'alarm') { $('deepNow').click(); await wait(.5); }
  }
  await wait(1); return { ...Sim.summary(Game.S), notes: notes.join(' '), text: $('why').textContent, minutes: Game.ui.played / 60 };
};
