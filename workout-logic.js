(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PWLogic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var SCREEN_KEYS = ['balance', 'overhead', 'hinge'];

  var LOCKS = {
    balance: ['slrdl', 'stepup', 'swing', 'swing_1a', 'kb_clean', 'bulgarian', 'lateral_lunge'],
    overhead: ['hkpress', 'windmill', 'tgu_half', 'swing', 'swing_1a', 'pullup', 'hang'],
    hinge: ['rdl', 'slrdl', 'swing', 'swing_1a', 'kb_clean', 'windmill']
  };

  // Workout B swing slot: two-hand Russian, one-arm Russian, windmill, half get-up.
  var SWING_SWAP = ['swing', 'swing_1a', 'windmill', 'tgu_half'];
  var CLEAN_SWAP = ['kb_clean', 'suitcase'];

  function uniq(list) {
    var out = [];
    list.forEach(function (x) { if (out.indexOf(x) === -1) out.push(x); });
    return out;
  }

  function isFailedScreen(val) {
    return val === false;
  }

  function isAnsweredScreen(val) {
    return val === true || val === false;
  }

  function screenComplete(screen) {
    screen = screen || {};
    if (screen.skipped) return true;
    return SCREEN_KEYS.every(function (k) { return isAnsweredScreen(screen[k]); });
  }

  function lockedIdsFromScreen(screen) {
    screen = screen || {};
    var locked = [];
    SCREEN_KEYS.forEach(function (k) {
      if (isFailedScreen(screen[k])) locked = locked.concat(LOCKS[k]);
    });
    return uniq(locked);
  }

  function resolveTemplateIds(ids, locked, alts, exerciseIds) {
    locked = locked || [];
    alts = alts || {};
    exerciseIds = exerciseIds || [];
    var used = {};
    var out = [];
    (ids || []).forEach(function (id) {
      var pick = id;
      if (locked.indexOf(pick) !== -1 || used[pick]) {
        var pool = (alts[id] || []).concat(exerciseIds);
        pick = null;
        for (var i = 0; i < pool.length; i++) {
          if (locked.indexOf(pool[i]) === -1 && !used[pool[i]]) { pick = pool[i]; break; }
        }
        if (!pick) return;
      }
      if (locked.indexOf(pick) !== -1) return;
      used[pick] = true;
      out.push(pick);
    });
    return out;
  }

  var HIPS_MODES = ['daily', 'load', 'pattern'];
  var HIPS_STEP_SECS = 30;
  var HIPS_DAILY_ROUNDS = 4;
  var HIPS_DAILY_STEPS = [
    {id: 'hamstrings', name: 'Activate hamstrings', secs: HIPS_STEP_SECS},
    {id: 'left_groin', name: 'Activate left groin / IR', secs: HIPS_STEP_SECS},
    {id: 'left_owns', name: 'Remove the right side', secs: HIPS_STEP_SECS}
  ];
  var HIPS_LOAD_IDS = ['hips_iso_hinge', 'hips_kickstand_rdl', 'hips_ir_hinge'];
  var HIPS_LABELS = {daily: 'Daily', load: 'Load', pattern: 'Pattern'};

  function isHipsMode(mode) {
    return HIPS_MODES.indexOf(mode) !== -1;
  }

  function hipsHistoryLabel(mode) {
    return 'Hips · ' + (HIPS_LABELS[mode] || 'Daily');
  }

  function isHipsRecord(h) {
    return !!(h && (h.type === 'hips' || h.id === '_hips'));
  }

  var GUTCHECK_IDS = ['swing', 'goblet', 'row'];
  var GUTCHECK_TARGET = 100;
  var GUTCHECK_SETS = 5;
  var GUTCHECK_SET_REPS = 20;

  function isGutcheckKind(kind) {
    return kind === '300' || kind === 'gutcheck';
  }

  function isGutcheckRecord(h) {
    return !!(h && (isGutcheckKind(h.type) || h.id === '_300'));
  }

  var PREROUND_STEPS = [
    {
      id: 'plank_circles',
      name: 'Plank hip circles',
      reps: '8 per side',
      how: 'Plank position. One foot circles. Up, out, and around. Make a circle, not a triangle.',
      cues: 'One foot. Up, out, and around. Circle, not a triangle.'
    },
    {
      id: 'trail_reach',
      name: 'Trail-hip load + reach',
      reps: 'Light band or cable',
      how: 'Light band or cable. Load into the trail hip (right for a righty). Reach across.',
      cues: 'Big toe down. Push the foot into the ground. Rotate and reach. Light pattern, not a heavy set.'
    },
    {
      id: 'push_rotate',
      name: 'Push-and-rotate snaps',
      reps: '6-8 per side',
      how: 'Push into the ground and rotate. Fast. Chest turns. The arm stays connected.',
      cues: 'Push and rotate. Chest turns. Arm stays connected. Speed, not max load.'
    },
    {
      id: 'hips_pattern',
      name: 'Hips Pattern with club',
      reps: 'Optional',
      optional: true,
      hipsMode: 'pattern'
    }
  ];

  var HIPS_PATTERN = {
    title: 'Left hip clears first',
    meta: '8–10 slow reps · ~5 min',
    how: 'Stand tall. Set arm structure with a club. Hinge. LEFT hip clears FIRST, THEN the torso shifts toward the target. Trail sidebend is the result, not the start. Do not compress the spine from the top down.',
    cues: 'Left hip first. Then torso toward target. Trail sidebend follows. Spine long.'
  };

  function isPreroundRecord(h) {
    return !!(h && (h.type === 'preround' || h.id === '_preround'));
  }

  var MOBILITY_VIDEO = 'https://www.youtube.com/watch?v=3VUP7jIzVXU';
  var MOBILITY_HOLD_CHOICES = [30, 60];
  var MOBILITY_STEPS = [
    {
      id: 'hip_airplanes',
      name: 'Hip airplanes',
      dose: '2 sets of 8 rotations per side',
      sets: 2,
      kind: 'sets',
      setNote: '8 rotations per side',
      how: 'Stand on one leg with a soft knee. Hinge into a T. Rotate the hips open toward the ceiling, then closed toward the floor. Hold a wall or chair at first. Progress to freestanding.',
      cues: 'Soft knee. Hinge into a T. Open toward the ceiling, then close toward the floor. Slow. Breathe.'
    },
    {
      id: 'squat_reach',
      name: 'Deep squat hold with arm reach',
      dose: '2 sets of 5 reaches per side',
      sets: 2,
      kind: 'sets',
      setNote: '5 reaches per side',
      how: 'Feet about shoulder width. Toes slightly out. Heels flat. Chest up. One hand on the floor. Reach the other arm up toward the ceiling, rotating through the upper back.',
      cues: 'Heels flat. Chest up. One hand on the floor. Reach the other arm up. Rotate through the upper back.'
    },
    {
      id: 'couch',
      name: 'Couch stretch',
      dose: '30 to 60 seconds per side, 2 rounds',
      kind: 'hold',
      rounds: 2,
      holdChoices: MOBILITY_HOLD_CHOICES,
      how: 'Back knee on the floor, shin up on a couch or chair. Front foot flat, knee about 90 degrees. Tall chest. Tuck the tailbone and squeeze the glute on the back leg. Hold 30 to 60 seconds. Switch sides. Two rounds.',
      cues: 'Tall chest. Tailbone tucked. Glute on. Breathe. Do not rush the hold.'
    },
    {
      id: 'open_books',
      name: 'Thoracic open books',
      dose: '2 sets of 10 per side',
      sets: 2,
      kind: 'sets',
      setNote: '10 per side',
      how: 'Lie on your side. Knees bent. Rotate the top arm open. Keep the knees stacked. Move slow and breathe.',
      cues: 'Side lying. Knees bent and stacked. Top arm opens. Slow.'
    },
    {
      id: 'hip_switches',
      name: '90/90 hip switches',
      dose: '2 sets of 8 switches',
      sets: 2,
      kind: 'sets',
      setNote: '8 switches',
      how: 'Sit with both knees bent to 90 degrees. Front shin across, back shin to the side. Use the hips, not the hands, to rotate. Slow and controlled.',
      cues: 'Hips rotate. Hands stay quiet. Slow and controlled.',
      progressions: 'Pause a few breaths per side. Add a fold over the front shin. Or switch with no hands.'
    }
  ];

  function isMobilityRecord(h) {
    return !!(h && (h.type === 'mobility' || h.id === '_mobility'));
  }

  function mobilityHistoryLabel() {
    return 'Daily Mobility';
  }

  function mobilitySessionRecord(opts) {
    opts = opts || {};
    return {
      date: opts.date || '',
      id: '_mobility',
      type: 'mobility',
      name: mobilityHistoryLabel(),
      duration: opts.duration || 0,
      elapsed: opts.elapsed || ''
    };
  }

  function mobilityAdvance(step, nSteps) {
    nSteps = nSteps || MOBILITY_STEPS.length;
    var next = (step || 0) + 1;
    if (next >= nSteps) return {done: true, step: Math.max(0, nSteps - 1)};
    return {done: false, step: next};
  }

  function mobilityHoldAdvance(round, side, rounds) {
    rounds = rounds || 2;
    round = round || 1;
    side = side || 0;
    if (side === 0) return {done: false, round: round, side: 1};
    var nextRound = round + 1;
    if (nextRound > rounds) return {done: true, round: rounds, side: 1};
    return {done: false, round: nextRound, side: 0};
  }

  function preroundHistoryLabel() {
    return 'Pre-round';
  }

  function preroundSessionRecord(opts) {
    opts = opts || {};
    return {
      date: opts.date || '',
      id: '_preround',
      type: 'preround',
      name: preroundHistoryLabel(),
      pattern: !!opts.pattern,
      duration: opts.duration || 0,
      elapsed: opts.elapsed || ''
    };
  }

  function preroundAdvance(step, nSteps) {
    nSteps = nSteps || PREROUND_STEPS.length;
    var next = (step || 0) + 1;
    if (next >= nSteps) return {done: true, step: Math.max(0, nSteps - 1)};
    return {done: false, step: next};
  }

  function isLiftSession(h) {
    return !!(h && h.id === '_session' && !isHipsRecord(h) && !isGutcheckRecord(h) && !isPreroundRecord(h) && !isMobilityRecord(h));
  }

  function suggestedWhich(lastLabel, hasLast) {
    if (hasLast && lastLabel === 'Workout A') return 'A';
    if (hasLast && lastLabel === 'Workout B') return 'B';
    return 'C';
  }

  function gutcheckHistoryLabel() {
    return '300';
  }

  function gutcheckSessionRecord(opts) {
    opts = opts || {};
    return {
      date: opts.date || '',
      id: '_300',
      type: '300',
      name: gutcheckHistoryLabel(),
      duration: opts.duration || 0,
      elapsed: opts.elapsed || ''
    };
  }

  function gutcheckRepsFromSets(sets, defaultReps) {
    defaultReps = defaultReps == null ? GUTCHECK_SET_REPS : defaultReps;
    var sum = 0;
    (sets || []).forEach(function (s) {
      if (!s || !s.done) return;
      var n = parseInt(s.reps, 10);
      sum += isNaN(n) ? defaultReps : n;
    });
    return sum;
  }

  function gutcheckProgress(logged, target) {
    logged = parseInt(logged, 10);
    if (isNaN(logged) || logged < 0) logged = 0;
    target = target == null ? GUTCHECK_TARGET : target;
    return {
      logged: logged,
      target: target,
      remain: Math.max(0, target - logged),
      label: logged + '/' + target
    };
  }

  function hipsSessionRecord(opts) {
    opts = opts || {};
    var mode = isHipsMode(opts.mode) ? opts.mode : 'daily';
    return {
      date: opts.date || '',
      id: '_hips',
      type: 'hips',
      mode: mode,
      name: hipsHistoryLabel(mode),
      duration: opts.duration || 0,
      elapsed: opts.elapsed || ''
    };
  }

  function hipsFloorAdvance(round, step, rounds, nSteps) {
    rounds = rounds || HIPS_DAILY_ROUNDS;
    nSteps = nSteps || HIPS_DAILY_STEPS.length;
    var nextStep = step + 1;
    var nextRound = round;
    if (nextStep >= nSteps) {
      nextStep = 0;
      nextRound = round + 1;
    }
    if (nextRound > rounds) {
      return {phase: 'ql', round: rounds, step: nSteps - 1};
    }
    return {phase: 'floor', round: nextRound, step: nextStep};
  }

  function swapPoolIds(originId, currentId, locked, taken, alts, exercises) {
    locked = locked || [];
    taken = taken || [];
    alts = alts || {};
    exercises = exercises || [];
    var byId = {};
    exercises.forEach(function (e) { byId[e.id] = e; });
    var origin = byId[originId] || byId[currentId];
    var current = byId[currentId] || origin;
    var cycle = [];
    function tryAdd(id) {
      if (!id || taken.indexOf(id) !== -1 || locked.indexOf(id) !== -1) return;
      if (cycle.indexOf(id) !== -1) return;
      if (byId[id]) cycle.push(id);
    }
    tryAdd(originId);
    if (SWING_SWAP.indexOf(originId) !== -1) {
      SWING_SWAP.forEach(tryAdd);
      if (originId === 'windmill') tryAdd('halo');
      if (originId === 'tgu_half') {
        tryAdd('deadbug');
        tryAdd('halo');
      }
      return cycle;
    }
    if (originId === 'kb_clean') {
      CLEAN_SWAP.forEach(tryAdd);
      return cycle;
    }
    exercises.forEach(function (e) {
      if (origin && current && (e.cat === origin.cat || e.cat === current.cat)) tryAdd(e.id);
    });
    (alts[originId] || []).forEach(tryAdd);
    (alts[currentId] || []).forEach(tryAdd);
    return cycle;
  }

  return {
    SCREEN_KEYS: SCREEN_KEYS,
    SWING_SWAP: SWING_SWAP,
    CLEAN_SWAP: CLEAN_SWAP,
    HIPS_MODES: HIPS_MODES,
    HIPS_STEP_SECS: HIPS_STEP_SECS,
    HIPS_DAILY_ROUNDS: HIPS_DAILY_ROUNDS,
    HIPS_DAILY_STEPS: HIPS_DAILY_STEPS,
    HIPS_LOAD_IDS: HIPS_LOAD_IDS,
    isHipsMode: isHipsMode,
    hipsHistoryLabel: hipsHistoryLabel,
    isHipsRecord: isHipsRecord,
    GUTCHECK_IDS: GUTCHECK_IDS,
    GUTCHECK_TARGET: GUTCHECK_TARGET,
    GUTCHECK_SETS: GUTCHECK_SETS,
    GUTCHECK_SET_REPS: GUTCHECK_SET_REPS,
    isGutcheckKind: isGutcheckKind,
    isGutcheckRecord: isGutcheckRecord,
    PREROUND_STEPS: PREROUND_STEPS,
    HIPS_PATTERN: HIPS_PATTERN,
    isPreroundRecord: isPreroundRecord,
    preroundHistoryLabel: preroundHistoryLabel,
    preroundSessionRecord: preroundSessionRecord,
    preroundAdvance: preroundAdvance,
    MOBILITY_VIDEO: MOBILITY_VIDEO,
    MOBILITY_HOLD_CHOICES: MOBILITY_HOLD_CHOICES,
    MOBILITY_STEPS: MOBILITY_STEPS,
    isMobilityRecord: isMobilityRecord,
    mobilityHistoryLabel: mobilityHistoryLabel,
    mobilitySessionRecord: mobilitySessionRecord,
    mobilityAdvance: mobilityAdvance,
    mobilityHoldAdvance: mobilityHoldAdvance,
    isLiftSession: isLiftSession,
    suggestedWhich: suggestedWhich,
    gutcheckHistoryLabel: gutcheckHistoryLabel,
    gutcheckSessionRecord: gutcheckSessionRecord,
    gutcheckRepsFromSets: gutcheckRepsFromSets,
    gutcheckProgress: gutcheckProgress,
    hipsSessionRecord: hipsSessionRecord,
    hipsFloorAdvance: hipsFloorAdvance,
    isFailedScreen: isFailedScreen,
    isAnsweredScreen: isAnsweredScreen,
    screenComplete: screenComplete,
    lockedIdsFromScreen: lockedIdsFromScreen,
    resolveTemplateIds: resolveTemplateIds,
    swapPoolIds: swapPoolIds
  };
});
