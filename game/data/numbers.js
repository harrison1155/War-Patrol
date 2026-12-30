// EVERY NUMBER THAT SHAPES AN ATTACK LIVES HERE.
// Change a value, save, reload the page. Nothing else needs touching.
// Distances are yards, speeds are knots, angles are degrees, times are seconds
// unless the note says otherwise. "SOURCE" means it comes from history (see
// docs/DESIGN.md, Attack sources). "TUNED" means it was picked by simulation
// to reach the targets in docs/MILESTONES.md section 8.
globalThis.NUMBERS = {
  turnSeconds: 180,          // Harry's call: one turn is 3 minutes

  start: {
    range: [9500, 12500],    // how far away the freighter is first sighted
    angleOnBow: [4, 30],     // of his average course; bigger is harder to reach
    battery: [35, 65],       // percent
    clock: [390, 960],       // time of day, minutes after midnight
  },

  freighter: {
    speed: [7.5, 11],
    zigAngle: [12, 22],      // each leg is this far either side of his average course
    zigEvery: [420, 840],    // seconds on each leg, steady through one attack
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
    safeSeconds: 30,         // SOURCE: doctrine wanted looks under 30 seconds
    bearingError: 0.3,
  },

  // How likely you are to be seen, each second the scope is up:
  // base x e^(-range / fade), then multiplied for speed and for long looks.
  spotted: {
    base: 0.0135, fade: 1700,         // TUNED
    freighterShare: 0.35,             // merchant lookouts are less alert
    feather: [[3, 1], [5, 1.8], [7, 3], [99, 5]], // up to this speed, multiply by
    longLook: 3,                      // multiplier after safeSeconds
    surfaceAt: 10000, surfaceBase: 0.0006, surfaceFade: 1400,
    alarmSeconds: 90,                 // real time you have to fire or go deep
    graceSeconds: 20,                 // you always get at least this long
    forcedDeepRange: 700,             // escort this close: no choice left
  },

  sonar: {
    error: 3, errorPer1000: 0.35,     // degrees; gets worse with range
    maxOwnSpeed: 5,                   // faster than this and you're deaf
    openingRight: 0.88,               // how often "opening" or "closing" is right
  },

  plotTeam: {              // one fixed skill level until milestone 3
    angleHintError: 11,
    guessSpeed: 9.5, guessSpread: 2,  // before there's anything to go on
    rangeTrust: 0.16,                 // how far off they assume your ranges are
    courseBlend: 0.6, rangeBlend: 0.5,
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

  escape: { maxTurns: 30, lostRange: 15000, passedAngle: 100, passedRange: 6500 },
};
