// Turns the rules' weight, leaks and depth (hunter.js) into what the ballast view draws.
// One unit of weight in hunter.js is 500 pounds here. SOURCE for the scale: War Damage
// Report 58, section 17, puts about 50,000 pounds on 6 knots and 20 degrees of angle.
globalThis.Ballast = (() => {
  const LB = 500, AFT = { 'in the after torpedo room': 0, 'in the maneuvering room': 1, 'in the after engine room': 2, 'in the after battery': 4 };
  const fresh = () => ({ angle: 0, rate: 0, neg: 0, men: 0, last: null, air: 0, airLeft: HUNTER.air.shots, hiss: 0, bubble: 0 });
  let b = fresh(); const ease = (v, to, by) => v + Math.max(-by, Math.min(by, to - v));
  // dt is game time, so she pitches faster when the clock runs fast.
  function feed(S, dt) {
    const o = S.own, t = S.boat, can = Hunter.canHold(S), v = Math.max(1.5, o.speed); if (b.last != null && dt > 0) b.rate += ((o.depth - b.last) / dt - b.rate) * Math.min(1, dt * 2); b.last = o.depth;
    const climb = Math.atan(-b.rate / (1.69 * v)) * 57.3, hold = can ? 15 * Math.min(1, t.weight / can) : 15, deep = S.orders.depth - o.depth;
    b.angle = ease(b.angle, Math.max(-20, Math.min(20, Math.max(-14, Math.min(14, climb)) + (t.weight > 1 ? hold : 0))), 1.8 * dt); b.neg = ease(b.neg, deep > 28 ? 1 : 0, .09 * dt); b.men = ease(b.men, t.menSent ? 1 : 0, dt / 10);
    if (t.airLeft < b.airLeft) { b.hiss = 4; if (t.bubbled) b.bubble = 10; } b.airLeft = t.airLeft; b.air = ease(b.air, 1 - t.airLeft / HUNTER.air.shots, dt / 4); b.hiss = Math.max(0, b.hiss - dt); b.bubble = Math.max(0, b.bubble - dt);
    const rooms = [...new Set(t.leaks.map(l => AFT[l.where]))], wet = {}; for (const r of rooms) wet[r] = t.weight * LB / rooms.length;
    return Object.assign(b, { depth: o.depth, v: o.speed, pumping: t.pump, trim: 0, mid: 0, own: 0, heavy: t.weight * LB, can: can * LB, wet, open: t.leaks.filter(l => !l.plugged).map(l => AFT[l.where]), sinking: t.sinking });
  }
  return { B: { trimMax: 1, safety: 1, negative: 1 }, feed, reset: () => { b = fresh(); }, trimWeight: q => q.heavy, holds: q => q.can, airLift: q => q.air };
})();
