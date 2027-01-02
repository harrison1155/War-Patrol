// EVERY NUMBER THAT SHAPES THE HUNTER'S SOUNDS LIVES HERE.
// Times are seconds, pitches are hertz, loudness runs from 0 to 1.
// "SOURCE" means a crew or the Navy reported it. Everything else was chosen
// by Claude and is waiting for Harry's ear.
globalThis.SOUND_NUMBERS = {
  // "near" always runs from 0 (barely heard) to 1 (right on top of you).

  fans: {
    loud: 0.20, hum: 120, whine: 410,
    windDown: 4.5,            // not used: the blowers coast to a stop
    cutOff: 0.12,             // HARRY'S CALL: they stop all at once. "This is what it really feels like"
  },

  quietBoat: { loud: 0.008, hum: 58 }, // what is left: your own motors, creeping

  pings: {
    longScale: 4,             // SOURCE: "long scale" is over 2 seconds apart
    shortScale: 1.2,          // SOURCE: "short scale" is clearly less than 2
    thud: { pitch: 430, lasts: 0.13 },   // SOURCE: "dull thuds"
    peep: { pitch: 2350, lasts: 0.16 },  // SOURCE: "sometimes shrill peeps"
    // Round two, after Harry found the plain peep "better but not amazing":
    sea: { pitch: 2350, lasts: 0.17, echo: 0.55, echoLoud: 0.26, smear: 28 }, // the sea throws it back; smear is how wide the echo spreads, in hertz
    hull: { pitch: 2900, lasts: 0.07 },  // short and hard, striking the plating
    loudFar: 0.10, loudNear: 0.5,
  },

  screws: {
    turnsFar: 150, turnsNear: 265,       // shaft turns a minute
    secondShaft: 1.017,                  // two shafts never turn quite together
    blades: 3, accent: 1,                // SOURCE: "CHUG, chug, chug" for three blades
    loudFar: 0.03, loudNear: 1,
    swish: { muffledAt: 420, openAt: 3600, rumble: 0.35 },   // HARRY'S CALL. SOURCE "rhythmic, swishing beats"
    train: { muffledAt: 260, openAt: 2100, rumble: 1.25 },   // not used. SOURCE "a steam locomotive crossing a trestle"
  },

  charge: {
    gapFar: 1.6,              // SOURCE: Salmon's crew counted one to two seconds from click to boom
    gapNone: 0.02,            // SOURCE: close up, the two arrive practically together
    gapGoneAt: 0.85,          // from this near, there is no gap left to hear
    loudFar: 0.11, loudNear: 1,
    clickFar: 1.9, clickNear: 1, // how loud the click is beside its own boom
    waterFrom: 0.35,          // from this near, you hear the water come back
    threeWavesFrom: 0.85,     // SOURCE: Pargo, "three separate and distinct pressure waves"
    waves: [0, 0.34, 0.74],
  },

  // One whole pass. "at" is seconds from the start, and "sink" is the wait
  // between the splashes and the first charge, which the page lets you switch.
  pass: {
    fansStop: 6,
    longPings: [13, 33], shortPings: [33, 49],
    screws: [[15, 0], [33, 0.3], [44, 0.72], [51, 1], [55, 0.8], [64, 0.35], [80, 0.05], [90, 0]],
    splashes: [50.2, 51.3, 52.5, 53.6],
    sinkShort: 10,           // HARRY'S CALL: 10 seconds, not the real 33
    sinkReal: 32,  // SOURCE: Type 95 charges sank about 6 feet a second, so about 33 seconds to 197 feet
    charges: [[0, 0.45], [3.4, 0.8], [6.3, 1], [10.5, 0.25]], // seconds after the first, how near
    quietAfter: 9,
  },
};
