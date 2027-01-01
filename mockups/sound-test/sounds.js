// The hunter's sounds, all made from scratch in code. No recordings are used,
// so there are no rights to clear. Every tunable number is in sound-numbers.js.
//
// How to use it (this file is meant to be lifted into the game):
//   const kit = makeSounds(audioContext, SOUND_NUMBERS, whereItPlaysInto);
//   kit.charge(time, near, 'nuts')      one depth charge: click, gap, boom ('nuts', 'hammer' or 'crack')
//   kit.prepare(near)                 build a charge early (about a quarter second of work)
//   kit.ping(time, near, 'thud')        one ping ('sea', 'hull', 'peep' or 'thud')
//   kit.splash(time)                    a charge hitting the water
//   const s = kit.screws('swish');      his screws, running until s.stop(time)
//     s.near(value, time)               move him closer or farther (0 to 1)
//   const f = kit.fans(); f.stop(time, 'cut' or 'down')
//   kit.pass(time, picks)               one whole pass, returns its moments
// "near" runs from 0 (barely heard) to 1 (right on top of you).
globalThis.makeSounds = (ctx, N, out) => {
  const rate = ctx.sampleRate, TAU = Math.PI * 2;
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = t => Math.min(1, Math.max(0, t));
  const sweep = (a, b, t) => a * (b / a) ** t; // even steps to the ear

  // Repeatable randomness: the same sound every time it is built.
  const dice = seed => () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // ---- drawing a sound into memory ----
  const draw = (seconds, fill) => {
    const b = ctx.createBuffer(1, Math.ceil(seconds * rate), rate);
    fill(b.getChannelData(0));
    return b;
  };
  const noise = (d, seed) => { const r = dice(seed); for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1; return d; };
  const rumble = (d, seed) => { // noise with the top taken off
    const r = dice(seed); let y = 0;
    for (let i = 0; i < d.length; i++) { y = (y + 0.02 * (r() * 2 - 1)) / 1.02; d[i] = y * 3.5; }
    return d;
  };
  const addTone = (d, at, hz, decay, loud, bend = 1) => { // a struck note that dies away
    let phase = 0;
    for (let i = Math.max(0, at * rate | 0), t = 0; i < d.length && t < decay * 7; i++, t += 1 / rate) {
      phase += TAU * hz * (bend + (1 - bend) * Math.exp(-t / 0.05)) / rate;
      d[i] += loud * Math.sin(phase) * Math.exp(-t / decay) * Math.min(1, t * 2500);
    }
  };
  const addNoise = (d, at, seed, { rise = 0.002, decay, from, to = from, low = 20, loud }) => {
    // noise whose top end closes down from "from" to "to" as it dies away
    const r = dice(seed); let a = 0, b = 0, h = 0;
    for (let i = Math.max(0, at * rate | 0), t = 0; i < d.length && t < rise + decay * 7; i++, t += 1 / rate) {
      const k = 1 - Math.exp(-TAU * (to + (from - to) * Math.exp(-t / (decay * 0.6))) / rate);
      a += k * (r() * 2 - 1 - a); b += k * (a - b);
      h += (1 - Math.exp(-TAU * low / rate)) * (b - h);
      d[i] += loud * (b - h) * (t < rise ? t / rise : Math.exp(-(t - rise) / decay)) * Math.sqrt(8000 / from);
    }
  };
  const addHullRing = (d, at, seed, loud, long) => { // a steel hull, struck: many notes that don't agree
    const r = dice(seed);
    for (let k = 0; k < 15; k++) {
      const hz = 130 * 1.27 ** k * (0.94 + 0.12 * r());
      addTone(d, at + r() * 0.004, hz, long / (1 + k * 0.28), loud * (0.4 + r() * 0.6) / (1 + k * 0.18));
    }
  };

  const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };

  const addStruckSteel = (d, at, seed, { from, to, modes, long, touch, loud }) => {
    // Real steel has no single note: dozens of them, unrelated, the high ones gone first.
    // "touch" is how long the blow is in contact. A longer touch sounds duller and heavier.
    const r = dice(seed), hit = new Float32Array(Math.ceil((long * 7 + 0.02) * rate));
    for (let k = 0; k < modes; k++) {
      const hz = from * (to / from) ** ((k + r()) / modes), decay = long * (from / hz) ** 0.55 * (0.5 + r());
      const a = (0.3 + r()) / (1 + (hz * touch * 2) ** 2), turn = r() * TAU, step = TAU * hz / rate;
      for (let i = 0, n = Math.min(hit.length, decay * 7 * rate); i < n; i++) hit[i] += a * Math.sin(turn + step * i) * Math.exp(-i / rate / decay);
    }
    for (let i = 0, n = touch * 2 * rate; i < n; i++) hit[i] += 2.5 * (r() * 2 - 1) * (1 - i / n); // the contact itself
    let top = 0; for (const v of hit) top = Math.max(top, Math.abs(v));
    for (let i = 0, o = at * rate | 0; i < hit.length && o + i < d.length; i++) d[o + i] += hit[i] / top * loud * Math.min(1, i / (0.0002 * rate));
  };

  // ---- the steel room you hear it all in ----
  const roomSound = (seed, ring) => draw(0.9, d => {
    noise(d, seed);
    for (let i = 0, y = 0; i < d.length; i++) { const t = i / rate; y += 0.25 * (d[i] - y); d[i] = y * Math.exp(-t / 0.13) * 0.5; }
    if (ring) addHullRing(d, 0, 12, 0.05, 0.3);
  });
  const seaSound = draw(4, d => { rumble(d, 13); for (let i = 0; i < d.length; i++) d[i] *= Math.exp(-i / rate / 1.1) * Math.min(1, i / rate * 30); });
  const bus = ctx.createGain(), room = ctx.createConvolver(), sea = ctx.createConvolver();
  const toRoom = ctx.createGain(), toSea = ctx.createGain(), limit = ctx.createDynamicsCompressor();
  room.buffer = roomSound(11, true); sea.buffer = seaSound; toRoom.gain.value = 0.3; toSea.gain.value = 0.3;
  limit.threshold.value = -5; limit.ratio.value = 12; limit.attack.value = 0.002; limit.release.value = 0.2;
  bus.connect(limit); bus.connect(toRoom).connect(room).connect(limit); toSea.connect(sea).connect(limit); 
  // A last safety net, so nothing ever clips or jumps past full volume.
  const ceiling = ctx.createWaveShaper(), curve = new Float32Array(2049);
  for (let i = 0; i < 2049; i++) curve[i] = 0.95 * Math.tanh((i / 1024 - 1) * 1.25);
  ceiling.curve = curve; limit.connect(gain(0.8, ceiling)); ceiling.connect(out);
  // Charges get the same room without its ring, which made the click sound like a chime.
  const chargeBus = ctx.createGain(), plainRoom = ctx.createConvolver();
  plainRoom.buffer = roomSound(14, false); chargeBus.connect(limit); chargeBus.connect(gain(0.3, plainRoom)); plainRoom.connect(limit);

  const long = { noise: draw(5, d => noise(d, 21)), rumble: draw(7, d => rumble(d, 22)) };
  const filter = (type, hz, q, to) => { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = hz; f.Q.value = q; f.connect(to); return f; };
  const loop = (buffer, to, speed = 1) => { const s = ctx.createBufferSource(); s.buffer = buffer; s.loop = true; s.playbackRate.value = speed; s.connect(to); return s; };
  const tone = (type, hz, to) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = hz; o.connect(to); return o; };
  const play = (buffer, at, loud, wet = 0, into = bus) => {
    const s = ctx.createBufferSource(), g = gain(loud, into); s.buffer = buffer; s.connect(g);
    if (wet) g.connect(gain(wet, toSea));
    s.start(at); return s;
  };

  // ---- your own boat ----
  const fans = (at = ctx.currentTime) => {
    const F = N.fans, all = gain(0, bus), air = filter('lowpass', 950, 0.4, gain(0.55, all));
    const parts = [loop(long.noise, air), tone('sawtooth', F.hum, filter('lowpass', 420, 0.5, gain(0.2, all))),
      tone('sine', F.whine, gain(0.06, all)), tone('sine', F.whine * 1.013, gain(0.05, all))];
    all.gain.setValueAtTime(0, at); all.gain.linearRampToValueAtTime(F.loud, at + 0.4);
    parts.forEach(p => p.start(at));
    return {
      stop(when, how = 'cut') {
        const lasts = how === 'cut' ? F.cutOff : F.windDown;
        all.gain.setValueAtTime(F.loud, when);
        if (how === 'cut') all.gain.linearRampToValueAtTime(0, when + lasts);
        else {
          all.gain.setTargetAtTime(0, when + 0.15, lasts / 3.4);
          air.frequency.setValueAtTime(950, when); air.frequency.exponentialRampToValueAtTime(90, when + lasts);
          parts.slice(1).forEach(p => { const f = p.frequency; f.setValueAtTime(f.value, when); f.exponentialRampToValueAtTime(f.value * 0.16, when + lasts * 1.15); });
        }
        play(switchClunk, when, 0.3);
        parts.forEach(p => p.stop(when + lasts * 2.5 + 0.1));
      },
      silence(when) { all.gain.cancelScheduledValues(when); all.gain.setTargetAtTime(0, when, 0.03); parts.forEach(p => p.stop(when + 0.3)); },
    };
  };
  const switchClunk = draw(0.4, d => { addTone(d, 0, 190, 0.03, 0.8); addTone(d, 0.006, 1240, 0.012, 0.35); addNoise(d, 0, 31, { decay: 0.015, from: 3000, loud: 0.6 }); addTone(d, 0.055, 150, 0.03, 0.4); });

  const quietBoat = (at = ctx.currentTime) => {
    const Q = N.quietBoat, all = gain(0, bus);
    const parts = [loop(long.rumble, gain(0.9, all)), tone('sine', Q.hum, gain(0.5, all)), tone('sine', Q.hum * 4.02, gain(0.35, all))];
    all.gain.setValueAtTime(0, at); all.gain.linearRampToValueAtTime(Q.loud, at + 1.5); parts.forEach(p => p.start(at));
    return { stop(when) { all.gain.setTargetAtTime(0, when, 0.15); parts.forEach(p => p.stop(when + 1)); } };
  };

  // ---- pings ----
  const pingSounds = Object.fromEntries(['thud', 'peep'].map(kind => [kind, draw(0.7, d => {
    const P = N.pings[kind];
    for (let i = 0; i < d.length; i++) {
      const t = i / rate, body = t < P.lasts ? Math.min(1, t / 0.006) : Math.exp(-(t - P.lasts) / 0.035);
      d[i] = 0.7 * body * Math.sin(TAU * P.pitch * t);
    }
    if (kind === 'thud') { addTone(d, 0, 170, 0.06, 0.7); addNoise(d, 0, 41, { decay: 0.02, from: 700, loud: 0.5 }); }
  })]));
  // "sea": the pulse, then the sea throwing it back from everywhere at once, which is what an operator calls reverberation.
  pingSounds.sea = draw(2.6, d => {
    const P = N.pings.sea, r = dice(43), k = 1 - Math.exp(-TAU * P.smear / rate); let a = 0, b = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / rate, w = TAU * P.pitch * t, tail = Math.min(1, t / P.lasts) * Math.exp(-Math.max(0, t - P.lasts) / P.echo);
      a += k * (r() * 2 - 1 - a); b += k * (r() * 2 - 1 - b);
      const pulse = t < P.lasts ? Math.min(1, t / 0.014, (P.lasts - t) / 0.03) : 0;
      d[i] = 0.62 * pulse * (Math.sin(w) + 0.12 * Math.sin(2 * w)) + P.echoLoud * tail * (a * Math.sin(w) + b * Math.cos(w)) / Math.sqrt(k);
    }
  });
  // "hull": a short hard pulse striking the plating, heard as steel more than as a note.
  pingSounds.hull = draw(0.8, d => {
    const P = N.pings.hull;
    for (let i = 0; i < P.lasts * rate; i++) { const t = i / rate; d[i] = 0.55 * Math.min(1, t / 0.002, (P.lasts - t) / 0.012) * Math.sin(TAU * P.pitch * t + 0.5 * Math.sin(TAU * P.pitch * 0.5 * t)); }
    addStruckSteel(d, 0, 44, { from: P.pitch * 0.45, to: P.pitch * 1.9, modes: 46, long: 0.11, touch: 0.0002, loud: 0.4 });
  });
  const ping = (at, near, kind = 'sea') => play(pingSounds[kind], at, sweep(N.pings.loudFar, N.pings.loudNear, clamp(near)) * (kind === 'thud' ? 1 : 0.45), 0.25);

  // ---- his screws ----
  const turn = draw(1, d => { // one turn of one shaft: CHUG, chug, chug
    const S = N.screws;
    for (let i = 0; i < d.length; i++) {
      const p = i / d.length * S.blades, blade = Math.floor(p), x = p - blade;
      d[i] = (blade ? 0.55 : S.accent) * (x < 0.18 ? x / 0.18 : Math.exp(-(x - 0.18) * 3.6));
    }
  });
  const screws = (kind = 'swish', at = ctx.currentTime) => {
    const S = N.screws, K = S[kind], all = gain(0, bus), top = filter('lowpass', K.muffledAt, 0.3, all);
    const swishes = [1, S.secondShaft].map((ratio, i) => {
      const beat = gain(0, top), shape = filter('bandpass', i ? 900 : 620, 0.45, beat);
      const src = loop(long.noise, shape, 1 - i * 0.07), chop = loop(turn, gain(i ? 0.9 : 1.3, beat.gain));
      return { src, chop, ratio };
    });
    const low = gain(K.rumble, all), lowBeat = gain(0.45, filter('lowpass', 300, 0.5, low));
    const lowSrc = loop(long.rumble, lowBeat), lowChop = loop(turn, gain(1.1, lowBeat.gain));
    const roar = gain(0, all), roarSrc = loop(long.rumble, filter('lowpass', 1500, 0.4, roar), 2.6);
    const chops = [...swishes.map(s => [s.chop, s.ratio]), [lowChop, 1]];
    const parts = [...swishes.flatMap(s => [s.src, s.chop]), lowSrc, lowChop, roarSrc];
    parts.forEach(p => p.start(at));
    const settings = v => [[all.gain, v <= 0 ? 0 : sweep(S.loudFar, S.loudNear, v)], [top.frequency, sweep(K.muffledAt, K.openAt, v)],
      [roar.gain, (kind === 'train' ? 1.5 : 0.55) * v ** 3], ...chops.map(([c, r]) => [c.playbackRate, mix(S.turnsFar, S.turnsNear, v) / 60 * r])];
    settings(0).forEach(([p, v]) => p.setValueAtTime(v, at));
    return {
      near(value, when = ctx.currentTime, glide = 0.15) { settings(clamp(value)).forEach(([p, v]) => p.setTargetAtTime(v, when, glide)); },
      stop(when = ctx.currentTime) { all.gain.cancelScheduledValues(when); all.gain.setTargetAtTime(0, when, 0.08); parts.forEach(p => p.stop(when + 0.6)); },
    };
  };

  // ---- depth charges ----
  const splashSound = draw(1.6, d => { addNoise(d, 0, 51, { rise: 0.03, decay: 0.16, from: 1500, to: 500, low: 180, loud: 1 }); addNoise(d, 0.18, 52, { rise: 0.12, decay: 0.28, from: 1100, to: 400, low: 200, loud: 0.5 }); addTone(d, 0.02, 120, 0.09, 0.3, 0.6); });
  const splash = at => play(splashSound, at, 0.3, 0.3);

  const C = N.charge;
  const gapFor = near => mix(C.gapFar, C.gapNone, clamp(near / C.gapGoneAt));
  const built = new Map();
  // HARRY'S CALL: nothing in a charge may ring or tinkle ("sounds like a xylophone").
  // So every part is made of noise, plus thumps too low to hear as notes. Water
  // against the plating deadens a hull, which is why a thud is right and a chime isn't.
  const CLICKS = { // n: 0 far, 1 close. Each grows heavier as he closes
    nuts(d, n, seed) { // SOURCE: Salmon, "two small nuts had been dropped" on the hull
      const tap = { rise: 0.0005, decay: mix(0.005, 0.014, n), from: mix(2600, 3600, n), to: 500, low: 260 };
      addNoise(d, 0, seed, { ...tap, loud: 1 }); addTone(d, 0, 165, 0.012, 0.5);
      if (n < 0.7) { addNoise(d, 0.085, seed + 1, { ...tap, loud: 0.65 * (1 - n) }); addTone(d, 0.085, 150, 0.01, 0.3 * (1 - n)); }
    },
    hammer(d, n, seed) { // SOURCE: "a child playing with a toy hammer", up to a "hard metallic" blow
      addNoise(d, 0, seed, { rise: 0.0008, decay: mix(0.014, 0.035, n), from: mix(1500, 3200, n), to: 260, low: 110, loud: 1 });
      addTone(d, 0, 105, 0.035, 1, 1.5);
    },
    crack(d, n, seed) { // the pressure front itself: a dry snap
      addNoise(d, 0, seed, { rise: 0.0003, decay: mix(0.0035, 0.008, n), from: 9000, to: 1200, low: 250, loud: 1 });
      addTone(d, 0, 120, 0.015, 0.35);
    },
  };
  const chargeSound = (near, click = 'hammer') => {
    const n = clamp(Math.round(near * 20) / 20), key = click + n.toFixed(2);
    if (!built.has(key)) built.set(key, draw(n < C.waterFrom ? 5.5 : 9, d => {
      const gap = gapFor(n), seed = 100 + Math.round(n * 20) * 7;
      // the boom: far off it swells and rolls, close in it hits
      const waves = n >= C.threeWavesFrom ? C.waves : [0];
      waves.forEach((w, i) => {
        const at = gap + w, big = waves.length > 1 ? [0.75, 0.6, 1][i] : 1, rise = mix(0.22, 0.002, clamp(n * 1.5));
        addNoise(d, at, seed + 2 + i, { rise, decay: mix(0.75, 0.38, n), from: mix(480, 5200, n ** 2), to: mix(90, 130, n), loud: mix(1.7, 2.1, n) * big });
        addNoise(d, at, seed + 6 + i, { rise, decay: mix(1.1, 0.8, n), from: 210, to: 70, loud: 1.5 * big });
        addTone(d, at, mix(58, 47, n), mix(0.5, 0.42, n), big * n, 1.9); addTone(d, at, 118, 0.2, 0.8 * big * n, 1.8);
        if (n > 0.6) addNoise(d, at + 0.05, seed + 10 + i, { rise: 0.12, decay: 0.7, from: 330, to: 110, low: 60, loud: 0.9 * (n - 0.5) * big }); // the hull groans
      });
      if (n > 0.7) { // loose gear and deck plates: dull knocks, thinning out
        const r = dice(seed + 20);
        for (let k = 0; k < 20 * n; k++) addNoise(d, gap + 0.2 + r() ** 2 * 1.9, seed + 40 + k, { rise: 0.001, decay: 0.01 + r() * 0.035, from: 450 + r() * 900, to: 200, low: 120, loud: (0.1 + 0.3 * r()) * n });
      }
      for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * mix(0.9, 1.9, n)); // overload, as the ear does
      const click1 = new Float32Array(rate); CLICKS[click](click1, n, seed); // kept out of the overload, so it stays clean
      let top = 0; for (const v of click1) top = Math.max(top, Math.abs(v));
      for (let i = 0; i < click1.length; i++) d[i] += click1[i] / top * (click === 'nuts' ? 1.7 : 1) * mix(C.clickFar, C.clickNear, n);
      if (n >= C.waterFrom) { // water falling back through the superstructure
        const q = (n - C.waterFrom) / (1 - C.waterFrom);
        addNoise(d, gap + 0.9, seed + 30, { rise: 0.7, decay: 1.25, from: 2300, to: 700, low: 260, loud: 0.1 + 0.2 * q });
        addNoise(d, gap + 2.0, seed + 31, { rise: 0.9, decay: 0.7, from: 1300, to: 500, low: 200, loud: 0.07 + 0.1 * q });
      }
      for (let i = 1, tail = rate * 0.3 | 0; i <= tail; i++) d[d.length - i] *= i / tail;
    }));
    return built.get(key);
  };
  const charge = (at, near, click) => play(chargeSound(near, click), at, sweep(C.loudFar, C.loudNear, clamp(near)), mix(0.5, 0.35, near), chargeBus);

  // ---- one whole pass ----
  const pass = (at, { fans: how = 'cut', ping: kind = 'sea', screws: turnKind = 'swish', click = 'hammer', real = false } = {}) => {
    const P = N.pass, moments = [], note = (t, text) => moments.push({ at: t, text });
    const nearAt = t => { const s = P.screws; let i = 1; while (i < s.length - 1 && s[i][0] < t) i++; return mix(s[i - 1][1], s[i][1], clamp((t - s[i - 1][0]) / (s[i][0] - s[i - 1][0]))); };
    const first = P.splashes[0] + (real ? P.sinkReal : P.sinkShort), last = first + P.charges.at(-1)[0];
    const total = last + 5 + P.quietAfter;
    fans(at).stop(at + P.fansStop, how); note(P.fansStop, 'Fans stop');
    quietBoat(at).stop(at + total - 1);
    note(P.longPings[0], 'Long scale');
    for (let t = P.longPings[0]; t < P.longPings[1] - 1; t += N.pings.longScale) ping(at + t, nearAt(t), kind);
    note(P.shortPings[0], 'Short scale');
    for (let t = P.shortPings[0]; t < P.shortPings[1]; t += N.pings.shortScale) ping(at + t, nearAt(t), kind);
    const s = screws(turnKind, at + P.screws[0][0]), end = P.screws.at(-1)[0];
    for (let t = P.screws[0][0]; t <= end; t += 0.25) s.near(nearAt(t), at + t, 0.2);
    s.stop(at + end); note(P.splashes[0], 'Overhead');
    P.splashes.forEach(t => splash(at + t));
    P.charges.forEach(([t, near]) => charge(at + first + t, near, click)); note(first, 'Charges'); note(last + 5, 'Quiet');
    return { moments, total, splashes: P.splashes.map(t => t), charges: P.charges.map(([t, near]) => ({ at: first + t, near })) };
  };

  return { fans, quietBoat, ping, screws, splash, charge, prepare: chargeSound, gapFor, pass };
};
