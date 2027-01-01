// EVERY NUMBER THAT SHAPES AN ATTACK LIVES HERE.
// Change a value, save, reload the page. Nothing else needs touching.
// Distances are yards, speeds are knots, angles are degrees, times are seconds
// unless the note says otherwise. "SOURCE" means it comes from history (see
// docs/DESIGN.md, Attack sources). "TUNED" means it was picked by simulation
// to reach the targets in docs/MILESTONES.md section 8.
globalThis.NUMBERS = {
  turnSeconds: 180,          // the speed-up button jumps this far (Harry's call)

  start: {
    range: [9500, 12500],    // how far away the freighter is first sighted
    angleOnBow: [4, 30],     // of his average course; bigger is harder to reach
    battery: [35, 65],       // percent
    clock: [390, 960],       // time of day, minutes after midnight
  },

  freighter: {
    speed: [7.5, 11],
    zigAngle: [18, 30],      // each leg is this far either side of his average course
    zigEvery: [180, 600],    // seconds on each leg, steady through one attack (SOURCE: patrol reports, docs/research/attack-numbers.md)
    turnRate: 1.2,           // degrees a second
    length: 140, beam: 19,   // 420 feet long
    mastHeight: 30,          // 90 feet, waterline to masthead
    fleeAfter: 30,           // seconds from alarm until he turns away
  },

  escort: {
    ahead: 1300,             // his station, ahead of the freighter
    weave: 1500,             // how far he sweeps to each side
    weavePeriod: 600,        // seconds for one full sweep, side to side and back
    speed: 16, chaseSpeed: 18, turnRate: 3,
    length: 75, beam: 9, mastHeight: 21,
    dodgeInside: 800, dodgeChance: 0.05, dodgeTurn: 55, // he turns away from wakes he sees coming: yards, per second, degrees
  },

  boat: {
    surfaceMax: 20,          // knots (SOURCE: Gato class about 21)
    submergedMax: 9,         // knots (SOURCE)
    turnRateSubmerged: 0.7,  // degrees a second. GUESS: ask Harry
    turnRateSurface: 1.5,    // GUESS: ask Harry
    speedChange: 0.08,       // knots gained or lost each second. GUESS: ask Harry
    diveSeconds: 50, surfaceSeconds: 60,
    // Battery use per hour = steady + 100 x (speed / 8.75) cubed.
    // SOURCE: 48 hours at 2 knots, about one hour flat out.
    batterySteady: 0.9, batteryFullSpeed: 8.75,
    chargePerHour: 12,       // percent an hour on the surface
    flatBatterySpeed: 2,
  },

  scope: {
    raiseSeconds: 4,
    lowDegrees: 32, highDegrees: 8,  // width of view, 1.5 and 6 power
    markDegrees: 0.25,       // one small mark on the high-power scale
    safeSeconds: 30, eyeHeight: 2,         // SOURCE: doctrine wanted looks under 30 seconds
    bearingError: 0.3,
  },

  // How likely you are to be seen, each second the scope is up:
  // base x e^(-range / fade), then multiplied for speed and for long looks.
  spotted: {
    base: 0.0095, fade: 2600,         // TUNED: long looks from far off now cost something
    freighterShare: 0.35,             // merchant lookouts are less alert
    feather: [[3, 1], [5, 1.8], [7, 3], [99, 5]], // up to this speed, multiply by
    // Harry's call: risk climbs steadily, and climbs faster after safeSeconds.
    // Risk multiplier by seconds the scope has been up, with a straight line
    // between points. Short looks are rarely seen (patrol reports); a long look
    // is fully dangerous by 45 seconds.
    climb: [[0, 0.33], [30, 0.5], [45, 2.25], [100, 5]],
    // Harry's call: surfaced by day is as good as seen. This is about 65% in
    // 3 minutes at 10,000 yards, and near certain at 8,000.
    surfaceAt: 10000, surfaceBase: 0.006, surfaceFade: 1400,
    alertFactor: 1.5,                 // they look harder once they know you're here
    // Each running torpedo leaves a wake. Chance per second, per torpedo,
    // fading with its distance from the lookouts. TUNED
    wake: 0.0042, wakeFade: 900, wakeFreighterShare: 0.8,
  },

  // One of each is drawn for every attack. hide multiplies how easily the scope
  // is seen; bob is how much it rolls; haze is how fast ships fade with range.
  sea: { calm: { hide: 1, bob: 1 }, slight: { hide: 0.85, bob: 2.2 }, choppy: { hide: 0.7, bob: 4 } },
  sky: { clear: { hide: 1, haze: 14000 }, overcast: { hide: 0.92, haze: 11000 }, hazy: { hide: 0.8, haze: 7000 } },

  guns: {                  // the escort shoots at a scope he can see
    range: 2000, every: 6, // yards, seconds between salvos
    hitChance: 0.2, fade: 900, // chance per salvo at point-blank, fading with range
    contactFor: 25,
  },

  zigs: {                  // hints only. Harry's call: the captain alone calls a zig
    sonarChance: 0.6, sonarDelay: [20, 70], falsePerMinute: 0.02,
    xoError: 11, xoNotices: 25, // degrees off what the track expected
  },

  snapshot: { soundAsOf: 60, count: 3, spread: 'tight', speed: 18 },

  hunt: {                  // the escort after an alarm
    firingPointError: 350,   // how well an explosion tells him where you fired from
    arrive: 250,             // this close to the spot, he starts to search
    searchSpeed: 10, searchStart: 250, searchGrow: 2.2, searchTurn: 1.6, // yards and degrees a second
    // He can only listen when he slows down. He hears you inside
    // hear + hearPerKnot x (your speed above 2 knots). GUESS: ask Harry
    hear: 500, hearPerKnot: 350, hearChance: 0.02,
    dropRange: 300,          // with contact and this close, he drops: attack over
    graceSeconds: 20, contactFor: 40,
  },

  damage: { hitsToSink: 2, escortHitsToSink: 1, crippledSpeed: 3.5, breakUpAfter: 60 },

  sonar: {
    every: 60, speakEvery: 180, huntedEvery: 20,  // seconds between bearings
    error: 3, errorPer1000: 0.35,     // degrees; gets worse with range. Our estimate, no wartime figure found; Harry says it's good (1 Jan 2027)
    steady: 0.93,                     // how much of one line's error carries into the next, so lines don't jump about
    maxOwnSpeed: 5,                   // faster than this and you're deaf
    openingRight: 0.88,               // how often "opening" or "closing" is right
  },

  plotTeam: {              // one fixed skill level until milestone 3
    angleHintError: 11,
    guessSpeed: 9.5, guessSpread: 2,  // before there's anything to go on
    escortSpeed: 15, escortSpread: 3,
    rangeTrust: 0.16,                 // how far off they assume your ranges are
    courseBlend: 0.33, rangeBlend: 0.5,
    zigCall: 22,                      // course change that makes them say "zig"
  },

  torpedo: {
    speed: 46, maxRun: 4500,          // SOURCE: Mark 14, high speed
    minRun: 500,                      // SOURCE: doctrine's minimum firing range
    tubes: 6,                         // bow tubes only for now (Harry's call)
    interval: 8,                      // seconds between shots
    maxGyro: 45,                      // how far off the bow a torpedo can turn
    poorTrack: 35,                    // flatter than this and the game warns you
    courseError: 0.35, gyroError: 0.012,
    // SOURCE: doctrine's spreads ran from 80% to 200% of target length
    spreads: { tight: 0.8, medium: 1.4, wide: 2.0 },
  },

  escape: { maxMinutes: 90, lostRange: 15000, passedAngle: 100, passedRange: 6500 },
};
