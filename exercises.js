/* exercises.js — the content objects. Each exercise carries the full loop:
   intent brief → predict → choose → change request (pre-authored outcomes)
   → takeaway → counter-context. Hard rule from the PRD: no exercise ships
   without its counter-context.

   AUTHORING CONTRACT — unit-bearing copy:
   These objects are built once at script load, but the mm/inch toggle can
   flip at any time. Any property whose TEXT embeds a converted length —
   anything calling fmtLen() in a template literal — must be a getter:

       get sub() { return `It sits ${fmtLen(60)} from the edge.`; },   // ✓
       sub: `It sits ${fmtLen(60)} from the edge.`,                    // ✗ freezes

   A plain string bakes in whichever unit was active at page load and never
   updates — no error, just silent staleness next to converted siblings.
   Text produced inside functions the player calls fresh per render
   (outcome(), features(), the scene functions) is naturally reactive and
   needs no getter. `qa/qa-check.mjs` audits this mechanically — run it
   after touching copy. */
'use strict';

/* Inch-authored sizes. Most scenes are authored in round millimeters, but
   the ones whose copy invites arithmetic — E1's half-width, E2's
   half-spacing, E4's lid = box + 2 × overhang — are authored in round inches
   (the default unit), with values chosen so the sums also add up in whole
   millimeters. */
const IN = 25.4;
const E1_W0 = 4 * IN, E1_W1 = 8 * IN;            // plate width, today → after the change
const E1_HALF = E1_W0 / 2;                       // centered today: half of the width (and the counter's bolt distance)
const E1_DRIFT = (E1_W1 - E1_W0) / 2;            // how far an edge-anchored hole ends up off center
const E2_S0 = 3 * IN, E2_S1 = 5.5 * IN;          // hole spacing, today → after the change
const E2_HALF = E2_S0 / 2;                       // each hole's distance from center today
const E2_DRIFT = (E2_S1 - E2_S0) / 2;            // how far a forgotten hole falls behind
const E2_C1 = E2_HALF + E2_DRIFT;                // counter: the connector's far position
const E2_W = 6.5 * IN;                           // bracket width
const E4_BOX0 = 4 * IN, E4_BOX1 = 6 * IN;        // box width, today → the bigger version
const E4_LIP = 0.08 * IN;                        // lid overhang per side
const E4_LID = E4_BOX0 + 2 * E4_LIP;             // the typed lid
const E4_SW = 0.75 * IN;                         // counter: the standard switch's diameter
const E4_P0 = 4 * E4_SW, E4_P1 = 8 * E4_SW;      // counter: panel width (hole = panel ÷ 4 today)

/* ---------------------------------------------------------------- E1 scenes
   A plate whose width changes. The hole's anchoring scheme is the decision.
   Main scene: the plate grows about its own center (the part changed shape;
   did your hole keep the promise?). Counter scene: the same plate hung on a
   wall, growing rightward, where the hole must stay on a bolt line
   E1_HALF (2 in) from that wall — same two schemes, opposite winner. */

function e1MainScene(stage, { t, path }) {
  const cx = 260, cy = 160;
  const W = lerp(E1_W0, E1_W1, t);           // mm
  const Wpx = W * MM, Hpx = 60 * MM;
  const left = cx - Wpx / 2, right = cx + Wpx / 2;
  const top = cy - Hpx / 2, bot = cy + Hpx / 2;

  if (path === null) {
    // Before any scheme is chosen: show where the width is headed.
    const gW = E1_W1 * MM;
    svgEl('rect', { x: cx - gW / 2, y: top, width: gW, height: Hpx, class: 'ghost' }, stage);
    sceneLabel(stage, cx + gW / 2, top - 10, 'where the width is headed', 'ghost-label', 'end');
  }

  svgEl('rect', { x: left, y: top, width: Wpx, height: Hpx, class: 'part' }, stage);

  const hx = path === 'a' ? left + E1_HALF * MM : cx;
  const offMm = Math.abs(hx - cx) / MM;
  const bad = t >= 0.02 && offMm > 0.5;

  intentMark(stage, cx, cy, 'intent: dead center');
  svgEl('circle', {
    cx: hx, cy: cy, r: 5 * MM,
    class: 'hole' + (path ? (bad ? ' is-bad' : ' is-good') : ''),
  }, stage);

  if (path === 'a') {
    dimH(stage, {
      x1: left, x2: hx, y: top - 22, ext1: top, ext2: cy - 5 * MM,
      label: fmtLen(E1_HALF), cls: 'anchor',
    });
  } else if (path === 'b') {
    centerlineV(stage, cx, top - 34, bot + 18);
    dimH(stage, { x1: left, x2: cx, y: top - 22, ext1: top, label: '=', cls: 'anchor' });
    dimH(stage, { x1: cx, x2: right, y: top - 22, ext2: top, label: '=', cls: 'anchor' });
  }

  dimH(stage, {
    x1: left, x2: right, y: bot + 30, ext1: bot, ext2: bot,
    label: fmtLen(W), cls: 'live',
  });

  if (path && offMm >= 3) {
    // The readout sits just past the dimension's right end, clear of its extension lines.
    const y = cy - 5 * MM - 18;
    const g = dimH(stage, { x1: hx, x2: cx, y, ext1: cy - 5 * MM, ext2: cy - 12, cls: 'bad' });
    svgEl('text', {
      x: Math.max(hx, cx) + 6, y: y - 4.5, class: 'dimtext', 'text-anchor': 'start', text: `${fmtLen(offMm)} off`,
    }, g);
  }
}

function e1CounterScene(stage, { t, path }) {
  const wallX = 96, cy = 160;
  const W = lerp(E1_W0, E1_W1, t);
  const Wpx = W * MM, Hpx = 60 * MM;
  const top = cy - Hpx / 2, bot = cy + Hpx / 2;
  const right = wallX + Wpx;

  // The wall (and the anchor bolt already set in it, a fixed distance over).
  const hatchId = stage.ownerSVGElement.querySelector('[data-pattern="hatch"]').id;
  svgEl('rect', { x: wallX - 30, y: 50, width: 30, height: 200, fill: `url(#${hatchId})`, class: 'wall' }, stage);
  svgEl('line', { x1: wallX, y1: 50, x2: wallX, y2: 250, class: 'wall-face' }, stage);
  sceneLabel(stage, wallX - 15, 42, 'wall', 'muted');

  svgEl('rect', { x: wallX, y: top, width: Wpx, height: Hpx, class: 'part' }, stage);

  const intentX = wallX + E1_HALF * MM;               // the bolt line: fixed, forever
  const hx = path === 'b' ? wallX + Wpx / 2 : intentX;
  const offMm = Math.abs(hx - intentX) / MM;
  const bad = t >= 0.02 && offMm > 0.5;

  centerlineV(stage, intentX, 76, cy - 34, 'bolt-line');
  sceneLabel(stage, intentX, 70, 'bolt line', 'muted');
  intentMark(stage, intentX, cy, 'intent: on the bolt');

  svgEl('circle', {
    cx: hx, cy: cy, r: 5 * MM,
    class: 'hole' + (bad ? ' is-bad' : ' is-good'),
  }, stage);

  if (path === 'a') {
    dimH(stage, {
      x1: wallX, x2: hx, y: top - 22, ext1: top, ext2: cy - 5 * MM,
      label: fmtLen(E1_HALF), cls: 'anchor',
    });
  } else {
    const mid = wallX + Wpx / 2;
    centerlineV(stage, mid, top - 34, bot + 18);
    dimH(stage, { x1: wallX, x2: mid, y: top - 22, ext1: top, label: '=', cls: 'anchor' });
    dimH(stage, { x1: mid, x2: right, y: top - 22, ext2: top, label: '=', cls: 'anchor' });
  }

  dimH(stage, {
    x1: wallX, x2: right, y: bot + 30, ext1: bot, ext2: bot,
    label: fmtLen(W), cls: 'live',
  });

  if (offMm >= 3) {
    // The readout sits just past the dimension's right end, clear of the midline and extension lines.
    const y = cy - 5 * MM - 18;
    const g = dimH(stage, { x1: intentX, x2: hx, y, ext1: cy - 12, ext2: cy - 5 * MM, cls: 'bad' });
    svgEl('text', {
      x: Math.max(intentX, hx) + 6, y: y - 4.5, class: 'dimtext', 'text-anchor': 'start', text: `${fmtLen(offMm)} off`,
    }, g);
  }
}

/* E1, everyday. Main: a seesaw whose pivot pin is the hole — the plank
   rotates about the pin toward its longer side, while the dashed blue trace
   (your drawing) stays level. Counter: a key rack that hangs on a screw
   already in the wall — the hole has to land on that screw. */

const e1MainEveryday = {
  thing: 'A seesaw — the hole is its pivot pin.',
  fill: '#e2c393',
  trace: true,
  under(stage, { t, path }) {
    const cx = 260, cy = 160;
    const Wpx = lerp(E1_W0, E1_W1, t) * MM, Hpx = 60 * MM;
    const left = cx - Wpx / 2, top = cy - Hpx / 2;
    const hx = path === 'a' ? left + E1_HALF * MM : cx;
    const tilt = Math.min((Math.abs(hx - cx) / MM) * 0.45, 16);   // degrees, toward the long side

    edBackdrop(stage, 'ed-sky');
    svgEl('rect', { x: 0, y: 262, width: SCENE_W, height: SCENE_H - 262, class: 'ed-ground' }, stage);
    svgEl('path', { d: `M ${hx} ${cy + 6} L ${hx - 34} 264 L ${hx + 34} 264 Z`, class: 'ed-red' }, stage);

    const plank = svgEl('g', { transform: `rotate(${tilt} ${hx} ${cy})` }, stage);
    svgEl('rect', { x: left, y: top, width: Wpx, height: Hpx, rx: 5, class: 'ed-wood' }, plank);
    for (const f of [0.34, 0.66]) {
      svgEl('line', { x1: left + 10, y1: top + Hpx * f, x2: left + Wpx - 10, y2: top + Hpx * f, class: 'ed-grain' }, plank);
    }
  },
  over(stage, { t, path }) {
    const cx = 260, cy = 160;
    const left = cx - (lerp(E1_W0, E1_W1, t) * MM) / 2;
    const hx = path === 'a' ? left + E1_HALF * MM : cx;
    svgEl('circle', { cx: hx, cy, r: 3.5, class: 'ed-metal-dark' }, stage);
    if (!path) return;
    if (Math.abs(hx - cx) / MM > 1) {
      edSay(stage, cx, 44, 'Tips toward the long side — the pin left the middle', 'bad');
    } else {
      edSay(stage, cx, 44, t > 0.02 ? 'Still balanced, at every length' : 'Balanced', 'good');
    }
  },
};

const e1CounterEveryday = {
  thing: 'A key rack that hangs on a screw already in the wall — the hole has to land on it.',
  fill: '#e2c393',
  trace: true,
  under(stage, { t, path, tone }) {
    const wallX = 96, cy = 160;
    const Wpx = lerp(E1_W0, E1_W1, t) * MM, Hpx = 60 * MM;
    const top = cy - 30 * MM, bot = cy + 30 * MM;
    edBackdrop(stage, 'ed-wall');

    // The real rack: when the hole misses its screw, it slips and tilts off
    // it, while the dashed trace (your drawing) stays put. Pivoting on the
    // wall-side bottom corner keeps it out of the wall and its hooks off the
    // width dimension.
    const rack = svgEl('g', tone === 'bad' ? { transform: `rotate(1.5 ${wallX} ${bot})` } : {}, stage);
    svgEl('rect', { x: wallX, y: top, width: Wpx, height: Hpx, rx: 3, class: 'ed-wood' }, rack);

    // Key hooks along the bottom edge (short, clear of the width dimension).
    const labelX = wallX + Wpx / 2;   // the width dimension's label sits here
    for (let x = wallX + 22; x < wallX + Wpx - 12; x += 30) {
      if (tone === 'bad' && Math.abs(x + 4 - labelX) < 30) continue;
      svgEl('path', { d: `M ${x} ${bot} v 7 a 4 4 0 0 0 8 0`, class: 'ed-line' }, rack);
    }
  },
  over(stage, { tone }) {
    const wallX = 96, cy = 160;
    const screwX = wallX + E1_HALF * MM;
    // Keyed to the chip, so screw, line and chip agree. While the chip only
    // warns, the screw stays neutral and the scene says nothing yet.
    edScrew(stage, screwX, cy, tone === 'bad' ? 'bad' : tone === 'warn' ? '' : 'good', 5);
    if (tone === 'bad') edSay(stage, 300, 44, 'The hole missed its screw — the rack won’t hang', 'bad');
    else if (tone !== 'warn') edSay(stage, 300, 44, 'Hangs right on its screw', 'good');
  },
};

/* ---------------------------------------------------------------- E2 scenes
   A bracket with two mounting holes that must stay symmetric while their
   spacing changes. Main scene: independent holes mean two dimensions to
   remember — the demo plays the classic miss, where you edit one and forget
   its twin. Counter scene: the same plate, but the two holes have two
   different jobs, and mirroring welds them together exactly when they need
   to move apart. */

function e2MainScene(stage, { t, path }) {
  const cx = 260, cy = 160;
  const Wpx = E2_W * MM, Hpx = 56 * MM;
  const left = cx - Wpx / 2, right = cx + Wpx / 2;
  const top = cy - Hpx / 2, bot = cy + Hpx / 2;
  const r = 5 * MM;

  const S = lerp(E2_S0, E2_S1, t);                    // hole spacing, mm
  const targetL = cx - (S / 2) * MM;
  const targetR = cx + (S / 2) * MM;

  svgEl('rect', { x: left, y: top, width: Wpx, height: Hpx, class: 'part' }, stage);

  if (path === null) {
    // Before any scheme is chosen: show where the spacing is headed. Drawn
    // after the plate — the ghosts sit inside it, so the plate would hide them.
    svgEl('circle', { cx: cx - (E2_S1 / 2) * MM, cy, r, class: 'ghost' }, stage);
    svgEl('circle', { cx: cx + (E2_S1 / 2) * MM, cy, r, class: 'ghost' }, stage);
    sceneLabel(stage, right, top - 10, 'where the spacing is headed', 'ghost-label', 'end');
  }

  const hxL = targetL;                           // the hole you remembered to edit
  const hxR = path === 'b' ? cx + E2_HALF * MM : targetR;   // …and the one you forgot
  const offMm = (targetR - hxR) / MM;
  const badR = t >= 0.02 && offMm > 0.5;

  intentMark(stage, targetL, cy);
  intentMark(stage, targetR, cy);
  sceneLabel(stage, right - 6, cy + 37, 'intent: a symmetric pair', 'intent-label', 'end');   // kept inside the plate

  svgEl('circle', { cx: hxL, cy, r, class: 'hole' + (path ? ' is-good' : '') }, stage);
  svgEl('circle', { cx: hxR, cy, r, class: 'hole' + (path ? (badR ? ' is-bad' : ' is-good') : '') }, stage);

  if (path === 'b') {
    centerlineV(stage, cx, top - 30, bot + 14);
    dimH(stage, { x1: hxL, x2: cx, y: top - 22, ext1: cy - r, label: fmtLen(S / 2), cls: 'anchor' });
    dimH(stage, { x1: cx, x2: hxR, y: top - 22, ext2: cy - r, label: fmtLen(E2_HALF), cls: badR ? 'bad' : 'anchor' });
  } else if (path === 'a') {
    centerlineV(stage, cx, top - 30, bot + 14);
    dimH(stage, { x1: hxL, x2: hxR, y: top - 22, ext1: cy - r, ext2: cy - r, label: fmtLen(S), cls: 'anchor' });
    sceneLabel(stage, Math.min(hxR, right - 53), cy + r + 14, 'mirrored copy', 'muted');
  }

  dimH(stage, { x1: left, x2: right, y: bot + 28, ext1: bot, ext2: bot, label: fmtLen(E2_W) });

  if (path === 'b' && offMm >= 3) {
    dimH(stage, {
      x1: hxR, x2: targetR, y: cy - r - 16, ext1: cy - r, ext2: cy - 12,
      label: `${fmtLen(offMm)} short`, cls: 'bad',
    });
  }
}

function e2CounterScene(stage, { t, path }) {
  const cx = 260, cy = 160;
  const Wpx = E2_W * MM, Hpx = 56 * MM;
  const left = cx - Wpx / 2, right = cx + Wpx / 2;
  const top = cy - Hpx / 2, bot = cy + Hpx / 2;
  const r = 5 * MM;

  const R = lerp(E2_HALF, E2_C1, t);                     // connector target, mm right of center
  const sensorX = cx - E2_HALF * MM;                  // the sensor pad: glued down, forever
  const connX = cx + R * MM;
  const hxL = path === 'a' ? cx - R * MM : sensorX;
  const offMm = (sensorX - hxL) / MM;
  const badL = t >= 0.02 && offMm > 0.5;

  svgEl('rect', { x: left, y: top, width: Wpx, height: Hpx, class: 'part' }, stage);
  centerlineV(stage, cx, top - 30, bot + 14);

  // Intent labels anchored just inside the plate's edges.
  intentMark(stage, sensorX, cy);
  intentMark(stage, connX, cy);
  sceneLabel(stage, left + 6, cy + 37, 'intent: stay on the sensor', 'intent-label', 'start');
  sceneLabel(stage, right - 6, cy - 51, 'intent: follow the connector', 'intent-label', 'end');

  svgEl('circle', { cx: hxL, cy, r, class: 'hole' + (badL ? ' is-bad' : ' is-good') }, stage);
  svgEl('circle', { cx: connX, cy, r, class: 'hole is-good' }, stage);

  if (path === 'b') {
    dimH(stage, { x1: sensorX, x2: cx, y: top - 22, ext1: cy - r, label: fmtLen(E2_HALF), cls: 'anchor' });
    dimH(stage, { x1: cx, x2: connX, y: top - 22, ext2: cy - r, label: fmtLen(R), cls: 'anchor' });
  } else {
    dimH(stage, { x1: hxL, x2: connX, y: top - 22, ext1: cy - r, ext2: cy - r, label: fmtLen(2 * R), cls: 'anchor' });
    sceneLabel(stage, Math.max(hxL, left + 53), cy + r + 14, 'mirrored copy', 'muted');
  }

  dimH(stage, { x1: left, x2: right, y: bot + 28, ext1: bot, ext2: bot, label: fmtLen(E2_W) });

  if (offMm >= 3) {
    // Readout anchored inside the plate's left edge, on the dimension's old label baseline.
    dimH(stage, { x1: hxL, x2: sensorX, y: cy - r - 16, ext1: cy - r, ext2: cy - 12, cls: 'bad' });
    sceneLabel(stage, left + 6, cy - r - 20.5, `${fmtLen(offMm)} off the sensor`, 'bad', 'start');
  }
}

/* E2, everyday. Main: a cabinet door whose two holes take the two posts of
   a handle — the new, longer handle drops in only if both holes moved.
   Counter: a wall shelf whose left screw has to bite the stud hidden in the
   wall — the mirror drags it off into plain drywall. */

const e2MainEveryday = {
  thing: 'A cabinet door — its two holes take the two posts of a handle.',
  fill: '#e8d6b6',
  under(stage) {
    edBackdrop(stage, 'ed-wall');
  },
  over(stage, { t, path }) {
    const cx = 260, cy = 160;
    const S = lerp(E2_S0, E2_S1, t);
    const targetL = cx - (S / 2) * MM, targetR = cx + (S / 2) * MM;
    const hxR = path === 'b' ? cx + E2_HALF * MM : targetR;
    const barY = cy - 16;          // low enough to clear the "short" dimension at cy − 24
    let fits = true;

    // The longer handle: one post over each target, a foot where it meets the door.
    for (const [x, hx] of [[targetL, targetL], [targetR, hxR]]) {
      if (Math.abs(hx - x) / MM > 0.5) {
        fits = false;
        svgEl('circle', { cx: x, cy, r: 7, class: 'ed-red' }, stage);   // no hole under this post
      }
      svgEl('rect', { x: x - 3.5, y: barY, width: 7, height: cy - barY, class: 'ed-metal' }, stage);
      svgEl('circle', { cx: x, cy, r: 4.5, class: 'ed-metal-dark' }, stage);
    }
    svgEl('rect', {
      x: targetL - 10, y: barY - 4, width: targetR - targetL + 20, height: 8, rx: 4, class: 'ed-metal',
    }, stage);

    if (!path) return;
    if (fits) {
      edSay(stage, cx, 44, t > 0.02 ? 'The longer handle drops right in' : 'The handle fits', 'good');
    } else {
      edSay(stage, cx, 44, 'One post hits solid wood — the handle won’t go on', 'bad');
    }
  },
};

const e2CounterEveryday = {
  thing: 'A wall shelf — its left screw has to bite the wooden stud hidden in the wall.',
  fill: '#e8d6b6',
  under(stage) {
    const studX = 260 - E2_HALF * MM;   // the sensor pad's spot: fixed, forever
    edBackdrop(stage, 'ed-drywall');
    // Drawn narrower than a real stud on purpose: the glued sensor forgives
    // almost nothing, so the screw should leave the stud when the chip fails.
    svgEl('rect', { x: studX - 12, y: 20, width: 24, height: 260, class: 'ed-stud' }, stage);
    edSay(stage, studX, 272, 'stud', 'muted');   // at its foot: the top belongs to the response line
  },
  over(stage, { t, path, tone }) {
    const cx = 260, cy = 160, bot = cy + 28 * MM;
    const R = lerp(E2_HALF, E2_C1, t);
    const studX = cx - E2_HALF * MM, connX = cx + R * MM;
    const hxL = path === 'a' ? cx - R * MM : studX;
    const exact = tone !== 'warn' && tone !== 'bad';
    const onStud = tone !== 'bad';

    // A shelf bracket hanging under the right screw (clear of the width dimension).
    svgEl('path', { d: `M ${connX} ${bot} H ${connX - 16} L ${connX} ${bot + 20} Z`, class: 'ed-metal' }, stage);

    edScrew(stage, hxL, cy, exact ? 'good' : onStud ? '' : 'bad', 5);
    edScrew(stage, connX, cy, 'good', 5);
    // Wording follows the chip: bites (good) → creeping (warn) → off the stud (bad).
    edSay(stage, cx, 44,
      exact ? 'Left screw still bites the stud'
        : onStud ? 'Still on the stud — but creeping toward its edge'
          : 'Left screw slid off the stud — into plain drywall',
      exact ? 'good' : onStud ? 'muted' : 'bad');
  },
};

/* ---------------------------------------------------------------- E3 scenes
   A tab profile that looks finished either way. Main scene: a pull lands on
   the apex; the fully defined sketch has no slack to give, the loose one
   squirms away from the drawing. Counter scene: a ten-minute-old concept
   sketch, where the same lock that saved you now fights every proportion
   you want to try. */

/* A tug on a sketch point: line + barbs + label, aimed along (ux, uy). */
function pullArrow(stage, x, y, t, ux = 0.794, uy = -0.607) {
  if (t < 0.02) return;
  const len = lerp(12, 42, t);
  const tx = x + ux * len, ty = y + uy * len;
  const g = svgEl('g', { class: 'pull' }, stage);
  svgEl('line', { x1: x, y1: y, x2: tx, y2: ty, class: 'pull-line' }, g);
  const bx = -ux, by = -uy, bl = 8;
  for (const a of [0.5, -0.5]) {
    const rx = bx * Math.cos(a) - by * Math.sin(a);
    const ry = bx * Math.sin(a) + by * Math.cos(a);
    svgEl('line', { x1: tx, y1: ty, x2: tx + rx * bl, y2: ty + ry * bl, class: 'pull-line' }, g);
  }
  sceneLabel(g, tx + ux * 8 + 4, ty + uy * 8, 'pull', 'muted', ux >= 0 ? 'start' : 'end');
}

/* The sketch's tie to the origin: a dot on the corner, labeled. */
function originMark(stage, x, y) {
  svgEl('circle', { cx: x, cy: y, r: 4, class: 'origin-dot' }, stage);
  sceneLabel(stage, x - 8, y + 16, 'on origin', 'muted', 'end');
}

function e3MainScene(stage, { t, path }) {
  const A = [172, 225], B = [348, 225];
  const C0 = [348, 153], D0 = [260, 105], E0 = [172, 153];
  const w = path === 'b' ? t : 0;                // only the loose sketch gives way
  const C = C0;                                  // the drawing's numbers hold the right corner…
  const D = [D0[0] + 27 * MM * w, D0[1]];        // …and the peak's height, but not where it sits
  const off = Math.round(27 * w);                // thresholds only; readouts print the exact value

  const outline = (p1, p2, p3, p4, p5) => `M ${p1} L ${p2} L ${p3} L ${p4} L ${p5} Z`;

  if (path === 'b' && t > 0.02) {
    svgEl('path', { d: outline(A, B, C0, D0, E0), class: 'ghost' }, stage);
    sceneLabel(stage, 246, 97, 'the drawing', 'ghost-label', 'end');   // by the drawing's apex — the right corner no longer moves
  }

  svgEl('path', { d: outline(A, B, C, D, E0), class: 'part' + (path === 'a' ? '' : ' is-loose') }, stage);

  intentMark(stage, D0[0], D0[1], 'intent: hold this shape', 95);

  if (path === 'a') {
    centerlineV(stage, 260, 92, 126);
    sceneLabel(stage, 244, 96, 'symmetric', 'muted', 'end');
  }
  if (path) {
    // The drawing's three numbers, in both schemes. The peak-height extension
    // follows the apex, so every number stays true even as the peak slides.
    dimH(stage, { x1: 172, x2: 348, y: 255, ext1: 225, ext2: 225, label: fmtLen(110), cls: 'anchor' });
    dimV(stage, { y1: 153, y2: 225, x: 378, ext1: 348, ext2: 348, label: fmtLen(45), cls: 'anchor' });
    dimV(stage, { y1: 105, y2: 225, x: 148, ext1: D[0], ext2: 172, label: fmtLen(75), cls: 'anchor', labelSide: 'left' });
  }
  if (path === 'a') originMark(stage, A[0], A[1]);

  pullArrow(stage, D[0], D[1], path ? t : 0);

  if (path === 'b' && off >= 3) {
    svgEl('line', { x1: D0[0], y1: D0[1], x2: D[0], y2: D[1], class: 'offline' }, stage);
    // Right of the apex, in the gap between the pull arrow and the right edge.
    sceneLabel(stage, D[0] + 12, D[1] + 3.5, `${fmtLen(27 * w)} adrift`, 'bad', 'start');
  }
}

function e3CounterScene(stage, { t, path }) {
  // Two hand-authored proportion variants of a rough bracket profile.
  const s0 = [[204, 235], [316, 235], [316, 203], [244, 203], [244, 115], [204, 115]];
  const s1 = [[164, 235], [356, 235], [356, 191], [244, 191], [244, 159], [164, 159]];
  const k = path === 'b' ? t : 0;                // the locked sketch won't explore
  const pts = s0.map((p, i) => [lerp(p[0], s1[i][0], k), lerp(p[1], s1[i][1], k)]);
  const d = 'M ' + pts.map((p) => p.join(',')).join(' L ') + ' Z';

  svgEl('path', { d, class: 'part' + (path === 'a' ? '' : ' is-loose') }, stage);

  if (path === 'a') {
    sceneLabel(stage, 260, 284, 'concept sketch — fully defined, every line locked', 'muted');
    dimH(stage, { x1: 204, x2: 316, y: 259, ext1: 235, ext2: 235, label: fmtLen(70), cls: 'anchor' });
    dimV(stage, { y1: 115, y2: 235, x: 176, ext1: 204, ext2: 204, label: fmtLen(75), cls: 'anchor', labelSide: 'left' });
    dimH(stage, { x1: 204, x2: 244, y: 97, ext1: 115, ext2: 115, label: fmtLen(25), cls: 'anchor' });
    dimV(stage, { y1: 203, y2: 235, x: 344, ext1: 316, ext2: 316, label: fmtLen(20), cls: 'anchor' });
    originMark(stage, 204, 235);
    pullArrow(stage, 316, 203, t, 0.958, -0.287);   // the foot's corner, tugged where B's morph takes it
  } else {
    sceneLabel(stage, 260, 284, 'rough concept — proportions still on trial', 'muted');
  }
}

/* E3, everyday. Main: a birdhouse front whose roof boards were cut to the
   drawn slopes — the locked front holds under the tug, the loose one
   squirms out from under its roof. Counter: a bookend that's still just an
   idea — plywood screwed together fights every new proportion, cardboard
   and tape reshape freely. */

const e3MainEveryday = {
  thing: 'A birdhouse front — the roof boards are already cut to fit this exact shape.',
  fill: '#e2c393',
  under(stage) {
    const C0 = [348, 153], D0 = [260, 105], E0 = [172, 153];
    edBackdrop(stage, 'ed-sky');
    svgEl('rect', { x: 0, y: 262, width: SCENE_W, height: SCENE_H - 262, class: 'ed-ground' }, stage);

    // Two roof boards cut to the ORIGINAL slopes (they never move), set 3–11px
    // outside the drawn edges and mitered at the ridge. Drawn under, not over:
    // the CAD pull arrow crosses the right-hand board, and a front whose peak
    // slid sideways now visibly pokes out through the right board and pulls
    // away from the left one.
    const k = Math.hypot(88, 48);
    const nx = 48 / k, ny = -88 / k;                 // outward normal, right slope
    const ridgeY = (d) => D0[1] - (d * k) / 88;      // an offset line meets x = 260
    for (const s of [-1, 1]) {
      const P = s < 0 ? E0 : C0;
      const pts = [
        [P[0] + s * nx * 3, P[1] + ny * 3], [D0[0], ridgeY(3)],
        [D0[0], ridgeY(11)], [P[0] + s * nx * 11, P[1] + ny * 11],
      ];
      svgEl('path', { d: 'M ' + pts.map((p) => p.join(' ')).join(' L ') + ' Z', class: 'ed-wood-dark' }, stage);
    }
  },
  over(stage, { t, path }) {
    const off = path === 'b' ? Math.round(27 * t) : 0;

    // Entrance hole and perch, kept above the intent label (y≈200).
    svgEl('circle', { cx: 260, cy: 154, r: 13, class: 'ed-ink' }, stage);
    svgEl('rect', { x: 250, y: 175, width: 20, height: 5, rx: 2, class: 'ed-wood-dark' }, stage);

    // y≈26: well clear of the CAD "pull" label (y≈75 at full pull).
    if (path === 'a' && t > 0.02) {
      edSay(stage, 260, 26, 'Every line is fixed on the plan — the roof still fits', 'good');
    } else if (path === 'b' && off >= 3) {
      edSay(stage, 260, 26, 'Nothing held the peak — the roof boards don’t fit', 'bad');
    }
  },
};

const e3CounterEveryday = {
  thing: 'A bookend that’s still just an idea — you’re testing proportions.',
  fill: ({ path }) => (path === 'b' ? '#d6b07a' : '#e2c393'),   // cardboard vs plywood
  under(stage) {
    edBackdrop(stage, 'ed-wall');
    svgEl('rect', { x: 0, y: 235, width: SCENE_W, height: 14, class: 'ed-floor' }, stage);
  },
  over(stage, { t, path }) {
    const footY = lerp(203, 191, path === 'b' ? t : 0);   // the foot's top, as the CAD scene morphs it

    // Three books standing on the foot, just right of the upright (its right edge is x = 244).
    for (const [x, w, h, cls] of [[246, 14, 52, 'ed-blue'], [261, 12, 40, 'ed-red'], [274, 16, 58, 'ed-green']]) {
      svgEl('rect', { x, y: footY - h, width: w, height: h, rx: 1.5, class: cls }, stage);
    }
    if (path === 'a') {
      for (const [x, y] of [[212, 227], [236, 123], [308, 211]]) edScrew(stage, x, y, '', 3.5);
    }

    if (t <= 0.02) {
      edSay(stage, 260, 44, path === 'a' ? 'Plywood, already cut and screwed together' : 'Cardboard and tape — easy to reshape', 'muted');
    } else if (path === 'a') {
      edSay(stage, 260, 44, 'Every new idea means cutting it all again', 'bad');
    } else {
      edSay(stage, 260, 44, 'Reshape it as often as you like — that’s the point', 'good');
    }
  },
};

/* ---------------------------------------------------------------- E4 scenes
   A lid that owes the box 2 mm of overhang. Main scene: the box grows; the
   typed lid stops fitting, the linked lid tracks. Counter scene: a panel
   hole for a standard ⌀E4_SW (0.75 in) switch, where linking passes along
   a change the standard never asked for. */

function e4MainScene(stage, { t, path }) {
  const cx = 260;
  const B = lerp(E4_BOX0, E4_BOX1, t);                   // box outer width, mm
  const Bpx = B * MM;
  const boxL = cx - Bpx / 2, boxR = cx + Bpx / 2;
  const boxTop = 142, boxBot = 230, wall = 8 * MM;
  const innerBot = boxBot - wall;

  if (path === null) {
    svgEl('rect', { x: cx - (E4_BOX1 / 2) * MM, y: boxTop, width: E4_BOX1 * MM, height: boxBot - boxTop, class: 'ghost' }, stage);
    sceneLabel(stage, cx + (E4_BOX1 / 2) * MM, 120, 'where the box is headed', 'ghost-label', 'end');
  }

  // Open-topped box, drawn as a U cross-section.
  svgEl('path', {
    d: `M ${boxL} ${boxTop} L ${boxL} ${boxBot} L ${boxR} ${boxBot} L ${boxR} ${boxTop} ` +
       `L ${boxR - wall} ${boxTop} L ${boxR - wall} ${innerBot} L ${boxL + wall} ${innerBot} L ${boxL + wall} ${boxTop} Z`,
    class: 'part',
  }, stage);
  sceneLabel(stage, cx, boxBot - 2.5, 'box', 'muted');

  const Lmm = path === 'b' ? B + 2 * E4_LIP : E4_LID;        // the lid: linked, or frozen at day one
  const Lpx = Lmm * MM;
  const lidL = cx - Lpx / 2, lidR = cx + Lpx / 2;
  const lidTop = 126;

  svgEl('rect', { x: lidL, y: lidTop, width: Lpx, height: 14, class: 'part alt' }, stage);
  sceneLabel(stage, lidL - 8, 134, 'lid', 'muted', 'end');

  const tickL = cx - (B / 2 + E4_LIP) * MM, tickR = cx + (B / 2 + E4_LIP) * MM;
  svgEl('line', { x1: tickL, y1: 64, x2: tickL, y2: 148, class: 'intent-line' }, stage);
  svgEl('line', { x1: tickR, y1: 64, x2: tickR, y2: 148, class: 'intent-line' }, stage);

  dimH(stage, {
    x1: lidL, x2: lidR, y: 94, ext1: lidTop, ext2: lidTop,
    label: path === 'b' ? `= box width + ${fmtLen(2 * E4_LIP)}` : path === 'a' ? fmtLen(E4_LID) : `? ${getUnit()}`,
    cls: path ? 'anchor' : '',
  });
  dimH(stage, { x1: boxL, x2: boxR, y: boxBot + 26, ext1: boxBot, ext2: boxBot, label: fmtLen(B), cls: 'live' });

  if (path === 'a') {
    const expPx = boxR - lidR;                   // box sticking out past the lid, per side
    if (expPx > 1) {
      if (lidR < boxR - wall) {
        // The cavity itself is uncovered — the lid has lost its one job.
        svgEl('rect', { x: lidR, y: 136, width: boxR - wall - lidR, height: 12, class: 'gap-bad' }, stage);
        svgEl('rect', { x: boxL + wall, y: 136, width: lidL - (boxL + wall), height: 12, class: 'gap-bad' }, stage);
      }
      dimH(stage, {
        x1: lidR, x2: boxR, y: 118, ext1: lidTop, ext2: boxTop,
        label: `${fmtLen(expPx / MM)} short`, cls: 'bad',
      });
    }
  } else if (path === 'b') {
    dimH(stage, { x1: boxR, x2: lidR, y: 118, ext1: boxTop, ext2: lidTop, label: fmtLen(E4_LIP), cls: 'anchor' });
  }

  svgEl('text', { x: tickL + 6, y: 74, class: 'intent-label', 'text-anchor': 'start', text: `intent: ${fmtLen(E4_LIP)} past the box` }, stage);
}

function e4CounterScene(stage, { t, path }) {
  const cx = 260, cy = 168;
  const P = lerp(E4_P0, E4_P1, t);                    // panel width, mm
  const Ppx = P * MM;
  const pTop = 106, pBot = 238;
  const dHole = path === 'b' ? P / 4 : E4_SW;       // linked scales; typed holds
  const rH = (dHole / 2) * MM;
  const rS = (E4_SW / 2) * MM;                            // the switch: ⌀E4_SW (0.75 in), off a shelf
  const oversize = dHole - E4_SW;
  const bad = oversize > 0.5;

  svgEl('rect', { x: cx - Ppx / 2, y: pTop, width: Ppx, height: pBot - pTop, class: 'part' }, stage);

  svgEl('circle', { cx, cy, r: rH, class: 'hole' + (bad ? ' is-bad' : ' is-good') }, stage);
  svgEl('circle', { cx, cy, r: rS, class: 'switch-part' }, stage);
  svgEl('line', { x1: cx - 7, y1: cy, x2: cx + 7, y2: cy, class: 'switch-mark' }, stage);
  svgEl('line', { x1: cx, y1: cy - 7, x2: cx, y2: cy + 7, class: 'switch-mark' }, stage);

  sceneLabel(stage, cx, 98, `a standard ⌀${fmtLen(E4_SW)} switch must drop in here`, 'muted');
  svgEl('circle', { cx, cy, r: rS + 3, class: 'intent-ring' }, stage);
  svgEl('text', { x: cx, y: pBot + 46, class: 'intent-label', 'text-anchor': 'middle', text: `intent: fit the switch — ⌀${fmtLen(E4_SW)}, forever` }, stage);

  // Two short lines, so the label fits inside the narrow day-one panel.
  sceneLabel(stage, cx, cy + rH + 18, `⌀${fmtLen(dHole)}`, bad ? 'bad' : 'accent');
  sceneLabel(stage, cx, cy + rH + 32, path === 'b' ? '= panel ÷ 4' : 'typed in', bad ? 'bad' : 'accent');

  if (oversize >= 4) {
    dimH(stage, { x1: cx + rS, x2: cx + rH, y: cy, cls: 'bad' });
    sceneLabel(stage, cx + rH + 6, cy + 4, `${fmtLen(oversize / 2)} gap`, 'bad', 'start');
  }

  dimH(stage, { x1: cx - Ppx / 2, x2: cx + Ppx / 2, y: pBot + 26, ext1: pBot, ext2: pBot, label: fmtLen(P), cls: 'live' });
}

/* E4, everyday. Main: a lunch box on the counter whose lid has to hang just
   past the rim to snap shut — the typed lid gets left behind as the box
   grows and the lunch is out in the open. Counter: an arcade button that
   only comes in one size — the linked hole outgrows it and it drops through. */

const e4MainEveryday = {
  thing: 'A lunch box — the lid has to hang just past the rim to snap shut.',
  fill: '#bfe3dc',
  fillAlt: '#f3a65a',
  under(stage) {
    edBackdrop(stage, 'ed-wall');
    svgEl('rect', { x: 0, y: 230, width: SCENE_W, height: SCENE_H - 230, class: 'ed-floor' }, stage);
  },
  over(stage, { t, path, tone }) {
    const cx = 260;
    const B = lerp(E4_BOX0, E4_BOX1, t);
    const wall = 8 * MM;
    const innerBot = 230 - wall;

    // Lunch on the cavity floor, either side of the CAD "box" label.
    const ax = cx - 38, ay = innerBot - 11;
    svgEl('circle', { cx: ax, cy: ay, r: 11, class: 'ed-red' }, stage);
    svgEl('path', { d: `M ${ax} ${ay - 9} q 0.5 -4 3 -7`, class: 'ed-line' }, stage);
    svgEl('ellipse', {
      cx: ax + 7, cy: ay - 13, rx: 4.5, ry: 2.2, transform: `rotate(-25 ${ax + 7} ${ay - 13})`, class: 'ed-green',
    }, stage);
    const sl = cx + 16, sr = cx + 60, st = innerBot - 34;
    svgEl('path', { d: `M ${sl} ${innerBot} L ${sl} ${st - 3} L ${sr + 3} ${innerBot} Z`, class: 'ed-green' }, stage);
    svgEl('path', { d: `M ${sl} ${innerBot} L ${sl} ${st} L ${sr} ${innerBot} Z`, class: 'ed-tan' }, stage);

    if (!path) return;
    const boxR = cx + (B * MM) / 2;
    const lidR = cx + ((path === 'b' ? B + 2 * E4_LIP : E4_LID) * MM) / 2;
    if (path === 'a' && tone === 'bad') {
      // Keyed to the chip; worded by the same tests e4MainScene draws with
      // (1px "short", and its red cavity rects once lidR < boxR - wall).
      edSay(stage, cx, 40,
        !(boxR - lidR > 1) ? 'Flush with the box — no lip to lift it by'
          : lidR < boxR - wall ? 'Lid’s too small now — lunch is out in the open'
            : 'Lid’s too small now — it won’t close over the rim',
        'bad');
    } else {
      edSay(stage, cx, 40, t > 0.02 ? 'The lid snaps on at every size' : 'The lid snaps on', 'good');
    }
  },
};

const e4CounterEveryday = {
  thing: 'An arcade button — it only comes in one size.',
  fill: '#d5dbe4',
  // Oversize (the chip says so): the CAD switch body becomes an outline where the button belongs.
  fillAlt: ({ tone }) => (tone === 'bad' ? 'none' : '#e2574c'),
  under(stage) {
    edBackdrop(stage, 'ed-wall');
  },
  over(stage, { t, path, tone }) {
    const cx = 260, cy = 168;
    const dHole = path === 'b' ? lerp(E4_P0, E4_P1, t) / 4 : E4_SW;
    const rH = (dHole / 2) * MM, rS = (E4_SW / 2) * MM;
    const oversize = tone === 'bad';   // keyed to the chip: while it only warns, the button still sits

    // The button — body, dome and a glint. Oversize, it sinks into the hole.
    const btn = svgEl('g', oversize ? { transform: `translate(0 ${rH - rS})`, opacity: '0.85' } : {}, stage);
    svgEl('circle', { cx, cy, r: rS, class: 'ed-red' }, btn);
    svgEl('circle', { cx, cy, r: rS - 5, class: 'ed-red' }, btn);
    svgEl('ellipse', {
      cx: cx - 4, cy: cy - 4.5, rx: 3.2, ry: 1.8, transform: `rotate(-35 ${cx - 4} ${cy - 4.5})`, class: 'ed-paper',
    }, btn);

    if (oversize) {
      // Nothing left for its rim to sit on: a small arrow in the gap below it.
      const y1 = cy + rS + 3, y2 = Math.min(y1 + 10, cy + rH + 5);
      if (y2 - y1 >= 5) {
        svgEl('path', { d: `M ${cx} ${y1} V ${y2} M ${cx - 3.5} ${y2 - 4} L ${cx} ${y2} L ${cx + 3.5} ${y2 - 4}`, class: 'ed-line' }, stage);
      }
      edSay(stage, cx, 60, 'The hole outgrew the button — it drops right through', 'bad');
    } else if (tone !== 'warn') {
      edSay(stage, cx, 60, t > 0.02 ? 'The button clicks in at every panel size' : 'The button clicks in', 'good');
    }
  },
};

/* ---------------------------------------------------------------- E5 scenes
   A plate whose outline is settled but whose hole pattern keeps changing.
   The decision is structural: where in the tree does the hole pattern live?
   Main scene: the rework lands — in one crowded sketch the outline catches
   a stray edit; as its own feature, the outline is never even in the room.
   Counter scene: a one-off bracket whose notch IS the silhouette — filing
   it as a separate feature lets the part disagree with itself. */

function e5MainScene(stage, { t, path }) {
  const cx = 340, cy = 163;
  const Wpx = 130 * MM, Hpx = 70 * MM;
  const left = cx - Wpx / 2, right = cx + Wpx / 2;
  const top = cy - Hpx / 2, bot = cy + Hpx / 2;
  const r = 4 * MM;
  const shift = path === 'a' && t >= 0.5 ? 12 : 0;   // mm the right edge slid in: one mis-edited width, at halfway
  const gpx = shift * MM;

  const rows = path === 'a'
    ? [{ label: 'Sketch 1 · plate', state: 'active' }, { label: 'Extrude 1' }]
    : path === 'b'
      ? [{ label: 'Sketch 1 · outline' }, { label: 'Extrude 1' },
         { label: 'Sketch 2 · holes', state: 'active' }, { label: 'Extrude 2 · cut' }]
      : [{ label: 'Sketch 1 · outline' }, { label: 'Extrude 1' }];
  const anchors = featureTree(stage, 14, 30, rows, path === null ? '+ four holes — where?' : '');

  // The plate — on path a its right edge slides in: the width got the wrong number.
  svgEl('rect', { x: left, y: top, width: Wpx - gpx, height: Hpx, class: 'part' }, stage);

  // Where the outline is supposed to be — the promise, visible when broken.
  svgEl('rect', { x: left, y: top, width: Wpx, height: Hpx, class: 'intent-outline' }, stage);
  svgEl('text', {
    x: cx, y: bot + 26, class: 'intent-label', 'text-anchor': 'middle',
    text: 'intent: the outline is settled — it never moves',
  }, stage);

  // Four holes reworking into two: two travel to the new pattern, two fade out.
  const k1 = [lerp(cx - 30 * MM, cx - 45 * MM, t), lerp(cy - 16 * MM, cy, t)];
  const k2 = [lerp(cx + 30 * MM, cx + 45 * MM, t), lerp(cy + 16 * MM, cy, t)];
  const faders = [[cx + 30 * MM, cy - 16 * MM], [cx - 30 * MM, cy + 16 * MM]];

  if (path === null) {
    for (const gx of [cx - 45 * MM, cx + 45 * MM]) {
      svgEl('circle', { cx: gx, cy, r, class: 'ghost' }, stage);
    }
    sceneLabel(stage, right, top - 10, 'where the pattern is headed', 'ghost-label', 'end');
  }

  const scoped = path === 'b';                   // scope halos on the holes only
  for (const [hx, hy] of [k1, k2]) {
    if (scoped) svgEl('circle', { cx: hx, cy: hy, r: r + 5, class: 'edit-scope' }, stage);
    svgEl('circle', { cx: hx, cy: hy, r, class: 'hole' + (path ? ' is-good' : '') }, stage);
  }
  for (const [hx, hy] of faders) {
    if (t < 0.98) {
      const g = svgEl('g', { opacity: String(1 - t) }, stage);
      if (scoped) svgEl('circle', { cx: hx, cy: hy, r: r * (1 - t) + 5, class: 'edit-scope' }, g);
      svgEl('circle', { cx: hx, cy: hy, r: r * (1 - t), class: 'hole' }, g);
    }
  }

  if (path === 'a') {
    svgEl('rect', {
      x: left - 12, y: top - 12, width: Wpx + 24, height: Hpx + 24, rx: 8, class: 'edit-scope',
    }, stage);
    svgEl('text', {
      x: left - 12, y: top - 20, class: 'scope-label', 'text-anchor': 'start',
      text: 'open for edit: everything — outline included',
    }, stage);
    leaderLine(stage, anchors[0].x, anchors[0].y, left - 14, 130);
  } else if (path === 'b') {
    svgEl('text', {
      x: left - 12, y: top - 20, class: 'scope-label', 'text-anchor': 'start',
      text: 'open for edit: just the holes',
    }, stage);
    leaderLine(stage, anchors[2].x, anchors[2].y, k1[0] - r - 8, k1[1]);
  }

  if (path === 'a' && shift >= 1) {
    svgEl('rect', { x: right - gpx, y: top, width: gpx, height: Hpx, class: 'gap-bad' }, stage);
  }
  if (path === 'a' && shift >= 3) {
    dimH(stage, {
      x1: right - gpx, x2: right, y: 123, ext1: top, ext2: top,
      label: `${fmtLen(shift)} narrower`, cls: 'bad',
    });
  }
}

function e5CounterScene(stage, { t, path }) {
  const bot = 216;
  const L = lerp(234, 210, t), R = lerp(426, 450, t);  // the silhouette, reshaping
  const top = lerp(152, 164.8, t);
  const nHalf = 7 * MM, nDeep = 12 * MM;         // the notch: 14 mm wide, 12 mm deep
  const oldX = 362, oldTop = 152;                // where the notch was on day one
  const beadX = lerp(oldX, 402, t);              // the weld bead the notch must clear
  const offMm = 25 * t;                          // the notch's drift off the weld, exact
  const bad = Math.round(offMm) >= 4;            // thresholds in whole mm, as outcome()

  const rows = path === 'a'
    ? [{ label: 'Sketch 1 · bracket', state: 'active' }, { label: 'Extrude 1' }]
    : [{ label: 'Sketch 1 · outline', state: 'active' }, { label: 'Extrude 1' },
       { label: 'Sketch 2 · notch' }, { label: 'Extrude 2 · cut' }];
  const anchors = featureTree(stage, 14, 30, rows);

  sceneLabel(stage, 330, 86, 'one-off — ships Friday, never opens again', 'muted');

  if (path === 'a') {
    // One sketch: the notch is part of the silhouette, so it rides the reshape.
    svgEl('path', {
      d: `M ${L} ${top} L ${beadX - nHalf} ${top} L ${beadX - nHalf} ${top + nDeep} ` +
         `L ${beadX + nHalf} ${top + nDeep} L ${beadX + nHalf} ${top} L ${R} ${top} ` +
         `L ${R} ${bot} L ${L} ${bot} Z`,
      class: 'part',
    }, stage);
  } else {
    svgEl('rect', { x: L, y: top, width: R - L, height: bot - top, class: 'part' }, stage);
    // The notch feature, still cutting where the old edge used to be.
    svgEl('rect', {
      x: oldX - nHalf, y: oldTop, width: nHalf * 2, height: nDeep,
      class: 'hole' + (bad ? ' is-bad' : ''),
    }, stage);
    if (bad) {
      svgEl('rect', { x: beadX - nHalf, y: top, width: nHalf * 2, height: nDeep, class: 'ghost' }, stage);
      svgEl('line', { x1: oldX, y1: oldTop + nDeep / 2, x2: beadX, y2: top + nDeep / 2, class: 'offline' }, stage);
      dimH(stage, {
        x1: oldX, x2: beadX, y: 128, ext1: oldTop, ext2: top,
        label: `${fmtLen(offMm)} off the weld`, cls: 'bad',
      });
    }
  }

  svgEl('circle', { cx: beadX, cy: top + 8, r: 7, class: 'switch-part' }, stage);
  intentMark(stage, beadX, top + 8, 'intent: clear the weld', 96 - top);

  svgEl('rect', {
    x: L - 10, y: top - 10, width: R - L + 20, height: bot - top + 20, rx: 8, class: 'edit-scope',
  }, stage);
  svgEl('text', {
    x: L - 10, y: bot + 28, class: 'scope-label', 'text-anchor': 'start',
    text: path === 'a' ? 'open for edit: the whole story' : 'open for edit: outline only',
  }, stage);
  leaderLine(stage, anchors[0].x, anchors[0].y, L - 12, top + 20);
}

/* E5, everyday. Main: a paper template on a desk. In one sketch the holes
   are pencil marks on the sheet itself, so erasing the old ones scuffs its
   edge; as their own feature each hole sits on its own sticky note, and the
   old notes peel off without touching the sheet. Counter: a shelf bracket
   whose notch has to clear a water pipe — the weld bead becomes the pipe. */

const e5MainEveryday = {
  thing: 'A paper template with marks for the holes.',
  fill: '#fffdf7',
  under(stage) {
    edBackdrop(stage, 'ed-floor');
  },
  over(stage, { t, path }) {
    const cx = 340, cy = 163;
    const right = cx + (130 * MM) / 2;
    const r = 4 * MM;
    const shift = path === 'a' && t >= 0.5 ? 12 : 0;   // one slip, at halfway — as e5MainScene
    const gpx = shift * MM;
    const keep = [
      [lerp(cx - 30 * MM, cx - 45 * MM, t), lerp(cy - 16 * MM, cy, t)],
      [lerp(cx + 30 * MM, cx + 45 * MM, t), lerp(cy + 16 * MM, cy, t)],
    ];
    const old = [[cx + 30 * MM, cy - 16 * MM], [cx - 30 * MM, cy + 16 * MM]];
    const S = 24;                                  // sticky-note side

    if (path === 'b') {
      // Each hole on its own sticky note; the CAD halo and hole redrawn on top.
      keep.forEach(([x, y], i) => {
        svgEl('rect', {
          x: x - S / 2, y: y - S / 2, width: S, height: S, class: 'ed-sticky',
          transform: `rotate(${i ? 5 : -6} ${x} ${y})`,
        }, stage);
        svgEl('circle', { cx: x, cy: y, r: r + 5, class: 'edit-scope' }, stage);
        svgEl('circle', { cx: x, cy: y, r, class: 'hole is-good' }, stage);
      });
      if (t < 0.98) {
        // The old two peel away as their holes fade.
        old.forEach(([x, y], i) => {
          const g = svgEl('g', { opacity: String(1 - t) }, stage);
          svgEl('rect', {
            x: x - S / 2, y: y - S / 2, width: S, height: S, class: 'ed-sticky',
            transform: `translate(${6 * t} ${-8 * t}) rotate(${(i ? -4 : 7) + 16 * t} ${x} ${y})`,
          }, g);
          svgEl('circle', { cx: x, cy: y, r: r * (1 - t) + 5, class: 'edit-scope' }, g);
          svgEl('circle', { cx: x, cy: y, r: r * (1 - t), class: 'hole' }, g);
        });
      }
      if (t > 0.02) edSay(stage, 340, 284, 'Peeled off the old notes — the sheet never noticed', 'good');
      return;
    }

    // One sketch: the holes are pencil marks on the sheet; the old two get erased.
    for (const [x, y] of keep) svgEl('circle', { cx: x, cy: y, r: r + 3, class: 'ed-pencil' }, stage);
    if (t < 0.98) {
      const g = svgEl('g', { opacity: String(1 - t) }, stage);
      for (const [x, y] of old) svgEl('circle', { cx: x, cy: y, r: r + 3, class: 'ed-pencil' }, g);
    }
    if (path === 'a' && shift >= 1) {
      const sx = right - gpx / 2 - 2;
      svgEl('ellipse', {
        cx: sx, cy, rx: gpx / 2 + 7, ry: 30, transform: `rotate(-6 ${sx} ${cy})`, class: 'ed-smudge',
      }, stage);
      edSay(stage, 340, 284, 'One slip while redoing the marks trimmed the sheet’s edge', 'bad');
    }
  },
};

const e5CounterEveryday = {
  thing: 'A shelf bracket, redrawn so its notch clears a water pipe that got moved.',
  fill: '#c9d0d8',
  under(stage) {
    edBackdrop(stage, 'ed-wall');
  },
  over(stage, { t, path }) {
    const top = lerp(152, 164.8, t);
    const beadX = lerp(362, 402, t);
    const clear = path === 'a' || Math.round(25 * t) < 4;

    // The pipe, seen end-on, right where the CAD bead sits.
    svgEl('circle', { cx: beadX, cy: top + 8, r: 7, class: 'ed-metal-dark' }, stage);
    svgEl('circle', { cx: beadX, cy: top + 8, r: 3.5, class: 'ed-metal' }, stage);
    edSay(stage, 330, 52, clear ? 'The notch clears the pipe' : 'The bracket hits the pipe', clear ? 'good' : 'bad');
  },
};

/* ---------------------------------------------------------------- E6 scenes
   A faceplate with a connector opening that keeps growing, and two cover
   screws that must hug it. The decision is sequence: the screws can only
   reference the opening if the opening comes first. Main scene: the opening
   grows — downstream screws ride it, upstream screws get swallowed by it.
   Counter scene: a nameplate whose hole and label share nothing — chaining
   them "for organization" deputizes every hole edit to drag the label. */

function e6MainScene(stage, { t, path }) {
  const cy = 163;
  const left = 240, right = 440;                 // 125 mm faceplate
  const Hpx = 84 * MM;
  const top = cy - Hpx / 2, bot = cy + Hpx / 2;
  const holeR = 3 * MM;
  const cutHalf = lerp(12, 25, t) * MM;          // opening: 24 mm → 50 mm tall
  const cutDeep = 20 * MM;                       // how far it bites into the plate
  const cutL = right - cutDeep;
  const gapMm = 8;                               // the spec: wall between opening and screw edge
  const wallMm = 8 - 13 * t;                     // what's left of that wall in path b (20 mm − cutHalf), as outcome() prints it

  const rows = path === 'a'
    ? [{ label: 'Sketch 1 · faceplate' }, { label: 'Extrude 1' },
       { label: 'Extrude 2 · opening', state: 'active' }, { label: 'Hole 1 · screws' }]
    : path === 'b'
      ? [{ label: 'Sketch 1 · faceplate' }, { label: 'Extrude 1' },
         { label: 'Hole 1 · screws' }, { label: 'Extrude 2 · opening', state: 'active' }]
      : [{ label: 'Sketch 1 · faceplate' }, { label: 'Extrude 1' }];
  const anchors = featureTree(stage, 14, 30, rows, path === null ? '+ an opening and two screws — which order?' : '');

  // The plate with the connector opening notched out of its right edge.
  svgEl('path', {
    d: `M ${left} ${top} L ${right} ${top} L ${right} ${cy - cutHalf} L ${cutL} ${cy - cutHalf} ` +
       `L ${cutL} ${cy + cutHalf} L ${right} ${cy + cutHalf} L ${right} ${bot} L ${left} ${bot} Z`,
    class: 'part',
  }, stage);

  const hx = right - 10 * MM;
  const ideal = cutHalf + (gapMm + 3) * MM;      // where a screw riding the opening sits
  const fixed = (12 + gapMm + 3) * MM;           // where day-one screws were drilled
  const hy = path === 'b' ? fixed : ideal;

  if (path === null) {
    const gHalf = 25 * MM;
    svgEl('line', { x1: cutL, y1: cy - gHalf, x2: right, y2: cy - gHalf, class: 'ghost' }, stage);
    svgEl('line', { x1: cutL, y1: cy + gHalf, x2: right, y2: cy + gHalf, class: 'ghost' }, stage);
    sceneLabel(stage, right, top - 26, 'where the opening is headed', 'ghost-label', 'end');
  }

  // Intent: the screws hug the opening, wherever it ends up.
  intentMark(stage, hx, cy - ideal);
  intentMark(stage, hx, cy + ideal, 'intent: ride the opening', 40);

  const breached = path === 'b' && Math.round(wallMm) <= 0;   // same rounding as outcome()
  // B's screws never get green once the opening starts closing in on them.
  const holeTone = !path ? '' : breached ? ' is-bad' : (path === 'b' && t >= 0.02 ? '' : ' is-good');
  for (const sgn of [-1, 1]) {
    const y = cy + sgn * hy;
    if (path === 'a') svgEl('circle', { cx: hx, cy: y, r: holeR + 5, class: 'edit-scope' }, stage);
    svgEl('circle', { cx: hx, cy: y, r: holeR, class: 'hole' + holeTone }, stage);
    if (breached) {
      svgEl('line', { x1: hx, y1: cy + sgn * ideal, x2: hx, y2: y, class: 'offline' }, stage);
    }
  }

  if (path === 'a') {
    // The held gap, hung off the opening's own edge — shown on the top screw.
    dimV(stage, {
      y1: cy - cutHalf, y2: cy - ideal + holeR, x: right + 14,
      ext1: right, ext2: hx + holeR, label: fmtLen(gapMm), cls: 'anchor',
    });
    svgEl('text', {
      x: 170, y: top - 20, class: 'scope-label', 'text-anchor': 'start',
      text: 'open for edit: the opening — the screws ride along',
    }, stage);
    leaderLine(stage, anchors[2].x, anchors[2].y, cutL - 4, cy - cutHalf - 6);
  } else if (path === 'b') {
    svgEl('rect', {
      x: cutL - 6, y: cy - cutHalf - 6, width: cutDeep + 6, height: cutHalf * 2 + 12, rx: 6, class: 'edit-scope',
    }, stage);
    svgEl('text', {
      x: 170, y: top - 20, class: 'scope-label', 'text-anchor': 'start',
      text: 'open for edit: the opening — the screws can’t see it',
    }, stage);
    leaderLine(stage, anchors[3].x, anchors[3].y, cutL - 4, cy - cutHalf - 6);
    if (Math.round(wallMm) > 0) {
      dimV(stage, {
        y1: cy - cutHalf, y2: cy - fixed + holeR, x: right + 14,
        ext1: right, ext2: hx + holeR,
        // The chip's reading: 'still 8 mm' while it rounds to 8, then the exact gap.
        label: fmtLen(Math.round(wallMm) >= gapMm ? gapMm : wallMm), cls: wallMm < 5 ? 'bad' : 'live',
      });
    }
  }

  dimV(stage, {
    y1: cy - cutHalf, y2: cy + cutHalf, x: cutL + 8, ext1: cutL, ext2: cutL,
    label: fmtLen(24 + 26 * t), cls: 'live',       // = cutHalf × 2, printed exactly as the slider
  });
}

function e6CounterScene(stage, { t, path }) {
  const cy = 170;
  const left = 220, right = 460;                 // 150 mm nameplate
  const Hpx = 50 * MM;
  const top = cy - Hpx / 2, bot = cy + Hpx / 2;
  const cx = (left + right) / 2;
  const holeX = left + lerp(18, 48, t) * MM;     // the hole, moving inboard
  const chain = 57 * MM;                         // day-one offset the chain memorized
  const labelX = path === 'a' ? holeX + chain : cx;
  const offMm = path === 'a' ? 30 * t : 0;       // the label's drift: 30 mm × t by construction, printed exactly
  const bad = Math.round(offMm) >= 4;            // thresholds in whole mm, as outcome()

  const rows = [
    { label: 'Sketch 1 · plate' }, { label: 'Extrude 1' },
    { label: 'Hole 1 · mount', state: 'active' },
    { label: path === 'a' ? 'Label · off hole' : 'Label · off plate' },
  ];
  const anchors = featureTree(stage, 14, 30, rows);

  svgEl('rect', { x: left, y: top, width: right - left, height: Hpx, class: 'part' }, stage);

  centerlineV(stage, cx, top - 30, bot + 16);
  intentMark(stage, cx, cy, 'intent: label dead center', 82);

  svgEl('circle', { cx: holeX, cy: cy, r: 4 * MM, class: 'hole is-good' }, stage);
  leaderLine(stage, anchors[2].x, anchors[2].y, holeX - 4 * MM - 6, cy - 10);

  // The engraved label.
  const lw = 64, lh = 20;
  svgEl('rect', {
    x: labelX - lw / 2, y: cy - lh / 2, width: lw, height: lh, rx: 3, class: 'switch-part',
  }, stage);
  svgEl('text', {
    x: labelX, y: cy + 4, class: 'scenelabel' + (bad ? ' bad' : ''),
    'text-anchor': 'middle', text: 'ACME · 04',
  }, stage);
  if (bad) {
    svgEl('line', { x1: cx, y1: cy, x2: labelX - lw / 2, y2: cy, class: 'offline' }, stage);
  }

  if (path === 'a') {
    dimH(stage, {
      x1: holeX, x2: labelX, y: top - 18, ext1: cy - 4 * MM, ext2: cy - lh / 2,
      label: `${fmtLen(57)} — chained`, cls: 'anchor',
    });
    if (bad) {
      dimH(stage, {
        x1: cx, x2: labelX, y: bot + 26, ext1: bot, ext2: cy + lh / 2,
        label: `${fmtLen(offMm)} off center`, cls: 'bad',
      });
    }
  } else {
    dimH(stage, { x1: left, x2: cx, y: top - 18, ext1: top, label: '=', cls: 'anchor' });
    dimH(stage, { x1: cx, x2: right, y: top - 18, ext2: top, label: '=', cls: 'anchor' });
  }
}

/* E6, everyday. Main: a desk seen from above, a cable notch in its back
   edge and a cord clip screwed down either side of it; more cords keep
   arriving, so the notch keeps growing. Screws placed off the notch ride
   along; screws placed off the desk edges get chewed through. Counter: a
   luggage tag — moving the ring hole must not drag the name off center. */

const e6MainEveryday = {
  thing: 'A desk with a cable notch in its edge — more cords keep showing up.',
  fill: '#e2c393',
  under(stage, { t, path, tone }) {
    const cy = 163, right = 440, holeR = 3 * MM;
    const cutHalf = lerp(12, 25, t) * MM;
    const cutL = right - 20 * MM, hx = right - 10 * MM;
    const hy = path === 'b' ? 23 * MM : cutHalf + 11 * MM;
    const breached = path === 'b' && (tone === 'bad' || 20 - cutHalf / MM <= 0);

    edBackdrop(stage, 'ed-floor');

    // Cords, drawn beneath the desk: they show in the notch and past its edge,
    // under the CAD dimensions. Two at first, five by the end.
    const n = Math.round(2 + 3 * t);
    const step = (2 * cutHalf - 12) / n;
    const kinds = ['ed-ink', 'ed-blue', 'ed-red', 'ed-yellow', 'ed-green'];
    for (let i = 0; i < n; i++) {
      const y = cy + (i - (n - 1) / 2) * step;
      const y2 = y + (y - cy) * 0.3;                 // fanning out once past the edge
      svgEl('path', {
        d: `M ${cutL - 4} ${y - 2} H ${right + 8} C ${right + 30} ${y - 2} ${right + 40} ${y2 - 2} ${SCENE_W} ${y2 - 2} ` +
           `V ${y2 + 2} C ${right + 40} ${y2 + 2} ${right + 30} ${y + 2} ${right + 8} ${y + 2} H ${cutL - 4} Z`,
        class: kinds[i],
      }, stage);
    }

    // The clip's bridge across the notch — or, once breached, its two snapped halves.
    if (!breached) {
      svgEl('rect', { x: hx - 4, y: cy - cutHalf, width: 8, height: cutHalf * 2, class: 'ed-metal' }, stage);
    } else {
      for (const sgn of [-1, 1]) {
        const y0 = cy + sgn * (hy - holeR), y1 = cy + sgn * 9;
        svgEl('rect', {
          x: hx - 4, y: Math.min(y0, y1), width: 8, height: Math.abs(y1 - y0), class: 'ed-metal',
          transform: `rotate(${sgn * -8} ${hx} ${y0})`,
        }, stage);
      }
    }
  },
  over(stage, { t, path, tone }) {
    const cy = 163, right = 440, holeR = 3 * MM;
    const cutHalf = lerp(12, 25, t) * MM;
    const hx = right - 10 * MM;
    const hy = path === 'b' ? 23 * MM : cutHalf + 11 * MM;
    const breached = path === 'b' && (tone === 'bad' || 20 - cutHalf / MM <= 0);

    if (!breached) {
      // The clip's ends, on the desk, screwed down at the CAD screw spots.
      for (const sgn of [-1, 1]) {
        const yIn = cy + sgn * cutHalf, yS = cy + sgn * hy;
        svgEl('rect', { x: hx - 4, y: Math.min(yIn, yS), width: 8, height: Math.abs(yS - yIn), class: 'ed-metal' }, stage);
        edScrew(stage, hx, yS, tone === 'good' ? 'good' : '', holeR);   // green only once the chip agrees
      }
    }

    if (path === 'a' && t > 0.02) {
      edSay(stage, 340, 286, 'The cord clip rides along with the notch', 'good');
    } else if (breached) {
      edSay(stage, 340, 286, 'The bigger notch chewed through the clip’s screws', 'bad');
    }
  },
};

const e6CounterEveryday = {
  thing: 'A luggage tag — a ring hole near one end, a name that should sit dead center.',
  fill: '#f3a65a',
  under(stage) {
    edBackdrop(stage, 'ed-wall');
  },
  over(stage, { t, path }) {
    const cy = 170, left = 220, cx = 340;
    const holeX = left + lerp(18, 48, t) * MM;
    const labelX = path === 'a' ? holeX + 57 * MM : cx;
    const bad = path === 'a' && Math.round(30 * t) >= 4;   // the chip's threshold, as e6CounterScene

    // A split ring through the hole, and a strap looping off it up-left.
    const rx = holeX - 10, ry = cy - 10;
    svgEl('circle', { cx: rx, cy: ry, r: 14, class: 'ed-line' }, stage);
    svgEl('path', { d: `M ${rx - 10.4} ${ry + 6} A 12 12 0 0 1 ${rx - 2.1} ${ry - 11.8}`, class: 'ed-line' }, stage);
    const px = rx - 10, py = ry - 10;
    svgEl('path', {
      d: `M ${px + 2.1} ${py - 2.1} l -24 -24 a 3 3 0 0 0 -4.2 4.2 l 24 24`,
      class: 'ed-line',
    }, stage);

    if (bad) {
      edSay(stage, 340, 284, 'Moving the ring dragged the name off center', 'bad');
    } else {
      edSay(stage, 340, 284, t > 0.02 ? 'The name stays centered wherever the ring goes' : 'The name sits dead center', 'good');
    }
  },
};

/* ---------------------------------------------------------------- exercises */

const EXERCISES = [
  {
    id: 'e1',
    num: 1,
    available: true,
    title: 'Anchor to intent',
    tagline: 'not to whatever edge is closest',
    principle: 'Anchor to a stable reference, not a convenient edge.',

    brief: {
      heading: 'A plate, a hole, one promise',
      body: 'This is a mounting plate. A sensor bolts through that one hole, and everything built around it assumes the hole sits dead center.',
      intent: 'Keep the hole at the exact center of the plate.',
      get change() { return `The plate’s width. It’s ${fmtLen(E1_W0)} today. The client is still deciding — the dashed outline is where it’s headed.`; },
    },

    predict: {
      prompt: 'There are two reasonable-looking ways to pin that hole down. The plate is about to get wider. Which one keeps the hole centered?',
      note: 'Just a guess — you’ll test both in a minute.',
      answer: 'b',
      why: 'A dimension remembers a reference, not a reason: the plate grew from its middle, so its left edge moved out — and took the edge-measured hole with it.',
    },

    choose: {
      prompt: 'You’re the modeler. Which one goes into the model? You’ll run both before we name the lesson.',
    },

    paths: {
      a: {
        get label() { return `Measure ${fmtLen(E1_HALF)} from the left edge`; },
        get sub() { return `One dimension: ${fmtLen(E1_HALF)} from the left edge — exactly half of today’s ${fmtLen(E1_W0)}.`; },
        short: 'edge-anchored',
        kind: 'accident',
      },
      b: {
        label: 'Tie it to the plate’s midline',
        sub: 'The hole’s center is held to the plate’s midline. No distance typed.',
        short: 'midline-tied',
        kind: 'intent',
      },
    },

    change: {
      get request() { return `“We’re going bigger — take the plate out toward ${fmtLen(E1_W1)}. The sensor still needs to be dead center.”`; },
      sliderLabel: 'Plate width',
      format: (t) => fmtLen(lerp(E1_W0, E1_W1, t)),
      hint: 'Drag the width first — feel it before we name it.',
    },

    scene: e1MainScene,
    everyday: e1MainEveryday,
    narrowBox: '60 6 420 288',   // viewBox used when the scene renders narrower than 480px (app.js)

    outcome(path, t) {
      const off = Math.round(E1_DRIFT * t);   // thresholds in whole mm; readouts print the exact value, as the scene does
      if (t < 0.02) {
        return {
          tone: 'idle',
          headline: 'width unchanged so far',
          note: 'Drag the width and play the change request through your scheme.',
        };
      }
      if (path === 'a') {
        if (off < 6) {
          return {
            tone: 'warn',
            headline: `hole is ${fmtLen(E1_DRIFT * t)} off center`,
            note: 'Only a hair off so far. Keep going.',
          };
        }
        return {
          tone: 'bad',
          headline: `hole is ${fmtLen(E1_DRIFT * t)} off center`,
          note: `The ${fmtLen(E1_HALF)} dimension is doing exactly what you said — not what you meant. It keeps the hole loyal to an edge that stopped mattering.`,
        };
      }
      return {
        tone: 'good',
        headline: 'dead center, at every width',
        note: 'The midline is the intent, so the hole never has to be told twice. Change the plate all you want.',
      };
    },

    features(path) {
      return [
        { label: 'Origin', sub: 'the one reference that never moves' },
        { label: 'Sketch 1 — plate outline', sub: 'its width is the thing that will change' },
        { label: 'Extrude 1', sub: `${fmtLen(0.25 * IN)} thick` },
        path === null
          ? { label: 'Sketch 2 — sensor hole', sub: 'not anchored yet. that’s your call', active: true }
          : path === 'a'
            ? { label: 'Sketch 2 — sensor hole', sub: `${fmtLen(E1_HALF)} off the left edge · a linear dimension`, active: true }
            : { label: 'Sketch 2 — sensor hole', sub: 'on the origin, the plate’s center · a Coincident constraint', active: true },
        { label: 'Extrude 2 — cut', sub: 'removes the hole, through all' },
      ];
    },

    takeaway: {
      line: 'Dimension to the thing that expresses your intent — here, the center — not to whatever edge is closest.',
      term: 'Plain words: “tie it to the middle.” Onshape’s word for it: Coincident — snap the hole’s center onto the origin of a plate drawn centered on it. Not centered? Draw a construction line — a helper line that isn’t part of the shape — corner to corner, and give the hole a Midpoint constraint to it.',
      tool: 'Coincident to a centered origin — or Midpoint to a corner-to-corner construction line.',
      flip: 'Unless the intent points at an edge — then edge-anchoring is exactly right.',
    },

    bridge: {
      task: 'In a new sketch, draw a center-point rectangle on the origin and a circle inside it. Dimension the circle from the left side, then drag the right side out — the rectangle grows both ways, and the circle rides off with the left edge. Now delete that dimension, snap the circle’s center onto the origin (a Coincident constraint), and drag again. Dead center, every width.',
      href: 'https://cad.onshape.com',
    },

    counter: {
      heading: 'Now flip it',
      job: 'Land the hole on a bolt already set in the wall, however wide the plate gets.',
      body: 'Same plate, same two schemes. This one is screwed to a wall beside a corner, and the client still wants it wider.',
      defaultPath: 'b',
      scene: e1CounterScene,
      everyday: e1CounterEveryday,
      narrowBox: '60 6 420 288',
      sliderLabel: 'Plate width',
      format: (t) => fmtLen(lerp(E1_W0, E1_W1, t)),
      hint: 'Run the width change one more time — this part has a different job.',
      pathLabels: {
        get a() { return `Measure ${fmtLen(E1_HALF)} from the wall edge`; },
        b: 'Tie it to the plate’s midline',
      },
      outcome(path, t) {
        const off = Math.round(E1_DRIFT * t);
        if (t < 0.02) {
          return {
            tone: 'idle',
            headline: 'width unchanged so far',
            note: 'Same change request as before. This time, watch the bolt line.',
          };
        }
        if (path === 'b') {
          if (off < 6) {
            return { tone: 'warn', headline: `hole is ${fmtLen(E1_DRIFT * t)} off the bolt`, note: 'Drifting already.' };
          }
          return {
            tone: 'bad',
            headline: `hole is ${fmtLen(E1_DRIFT * t)} off the bolt`,
            note: '“Stay centered” was never this part’s job. The midline moved; the bolt didn’t.',
          };
        }
        return {
          tone: 'good',
          headline: 'still on the bolt line',
          note: `${fmtLen(E1_HALF)} from the wall, at every width. Here, the edge is the intent.`,
        };
      },
      features(path) {
        return [
          { label: 'Origin', sub: 'the one reference that never moves' },
          { label: 'Sketch 1 — plate outline', sub: 'left edge sits on the wall' },
          { label: 'Extrude 1', sub: `${fmtLen(0.25 * IN)} thick` },
          path === 'a'
            ? { label: 'Sketch 2 — bolt hole', sub: `${fmtLen(E1_HALF)} off the wall edge · a linear dimension`, active: true }
            : { label: 'Sketch 2 — bolt hole', sub: 'midpoint of a corner-to-corner construction line · a Midpoint constraint', active: true },
          { label: 'Extrude 2 — cut', sub: 'removes the hole, through all' },
        ];
      },
      moral: 'Edge-anchoring — the “accident” from a minute ago — is exactly right here, because the intent flipped. The rule was never “edges are bad.” It’s: dimension from the thing your intent points at. Sometimes that’s an edge.',
    },
  },

  {
    id: 'e2',
    num: 2,
    available: true,
    title: 'One source of truth',
    tagline: 'mirror it, don’t maintain twins',
    principle: 'Mirror from one source, don’t keep two copies.',

    brief: {
      heading: 'One bracket, two holes, one promise',
      body: 'This bracket bolts onto two short posts. Two mounting holes — and the whole point of them is symmetry. They must sit the same distance either side of the center, or the bracket goes on crooked.',
      intent: 'Keep the two holes perfectly symmetric about the center.',
      get change() { return `The spacing between them. It’s ${fmtLen(E2_S0)} today, and the client is already muttering about moving the posts — the dashed circles are where the holes are headed.`; },
    },

    predict: {
      prompt: 'Two reasonable-looking ways to put two holes in a bracket. The spacing is about to change. Which one keeps the pair symmetric through the edit?',
      note: 'Just a guess — you’ll test both in a minute.',
      answer: 'a',
      why: 'Two dimensions are two separate facts: when the spacing changes, only the one you edit hears about it. A mirrored copy has nothing of its own to forget.',
    },

    choose: {
      prompt: 'You’re the modeler. Which one goes into the model? You’ll run both before we name the lesson.',
    },

    paths: {
      a: {
        label: 'Sketch one hole, mirror it',
        sub: 'Draw the left hole, then reflect it across the centerline to make the right one.',
        short: 'mirrored',
        kind: 'intent',
      },
      b: {
        label: 'Place two holes, one dimension each',
        get sub() { return `Left hole: ${fmtLen(E2_HALF)} from center. Right hole: ${fmtLen(E2_HALF)} from center. One dimension each.`; },
        short: 'one dimension each',
        kind: 'accident',
      },
    },

    change: {
      get request() { return `“The posts moved — take the hole spacing from ${fmtLen(E2_S0)} out to ${fmtLen(E2_S1)}. The pair still has to be dead symmetric.”`; },
      sliderLabel: 'Hole spacing',
      format: (t) => fmtLen(lerp(E2_S0, E2_S1, t)),
      hint: 'Drag the spacing first — feel it before we name it.',
    },

    scene: e2MainScene,
    everyday: e2MainEveryday,
    narrowBox: '60 6 420 288',   // viewBox used when the scene renders narrower than 480px (app.js)

    outcome(path, t) {
      const off = Math.round(E2_DRIFT * t);
      if (t < 0.02) {
        return {
          tone: 'idle',
          headline: 'spacing unchanged so far',
          note: 'Drag the spacing and play the change request through your scheme.',
        };
      }
      if (path === 'b') {
        if (off < 5) {
          return {
            tone: 'warn',
            headline: `right hole is ${fmtLen(E2_DRIFT * t)} behind`,
            note: 'Barely visible yet — but notice only one hole is listening to you.',
          };
        }
        return {
          tone: 'bad',
          headline: `right hole is ${fmtLen(E2_DRIFT * t)} out of place`,
          note: `In this model there is no “spacing” to change — only two separate distances, and the change reached one of them. The other is still ${fmtLen(E2_HALF)} from center. Two copies means two edits, every time, forever.`,
        };
      }
      return {
        tone: 'good',
        headline: 'symmetric at every spacing',
        note: 'One dimension drives both holes. The mirror isn’t decoration — it’s the promise “these two stay related,” built into the model itself.',
      };
    },

    features(path) {
      const base = [
        { label: 'Origin', sub: 'the one reference that never moves' },
        { label: 'Sketch 1 — bracket outline', sub: `${fmtLen(E2_W)} wide, and staying that way` },
        { label: 'Extrude 1', sub: `${fmtLen(0.25 * IN)} thick` },
      ];
      if (path === null) {
        base.push({ label: 'Sketch 2 — mounting holes', sub: 'two holes. how they stay symmetric is your call', active: true });
      } else if (path === 'a') {
        base.push({ label: 'Sketch 2 — mounting holes', sub: 'one hole drawn, its twin mirrored across the centerline · a sketch mirror', active: true });
      } else {
        base.push({ label: 'Sketch 2 — mounting holes', sub: `two holes, two separate ${fmtLen(E2_HALF)} dimensions`, active: true });
      }
      base.push({ label: 'Extrude 2 — cut', sub: 'removes the holes, through all' });
      return base;
    },

    takeaway: {
      line: 'If two things must stay related, don’t maintain them separately — make one drive the other.',
      term: 'Plain words: “draw one, reflect it.” Onshape’s word for it: a mirror — here a sketch mirror; there’s a feature-level Mirror too.',
      tool: 'A sketch Mirror across a construction line — draw one, reflect it.',
      flip: 'Unless the two must move independently — sometimes separateness is the intent.',
    },

    bridge: {
      task: 'Draw a vertical line and switch it to Construction — a helper line, not part of the shape. Draw one circle to its left and make its twin with the sketch Mirror tool. Then edit the original once — move it or resize it. The mirrored copy follows on its own; there was only ever one source to maintain.',
      href: 'https://cad.onshape.com',
    },

    counter: {
      heading: 'Now flip it',
      job: 'The left hole stays over a sensor glued in place; the right hole follows a connector that keeps moving.',
      body: 'Same bracket, same two schemes. The client’s request: “shift the connector outward — and don’t you dare touch my sensor.”',
      defaultPath: 'a',
      scene: e2CounterScene,
      everyday: e2CounterEveryday,
      narrowBox: '60 6 420 288',
      sliderLabel: 'Connector position',
      format: (t) => `${fmtLen(lerp(E2_HALF, E2_C1, t))} right of center`,
      hint: 'Move the connector — this pair has a different job.',
      pathLabels: {
        a: 'One hole, mirrored',
        b: 'Two holes, two dimensions',
      },
      outcome(path, t) {
        const off = Math.round(E2_DRIFT * t);
        if (t < 0.02) {
          return {
            tone: 'idle',
            headline: 'connector unmoved so far',
            note: 'Slide the connector outward and watch both holes.',
          };
        }
        if (path === 'a') {
          if (off < 5) {
            return { tone: 'warn', headline: `sensor hole dragged ${fmtLen(E2_DRIFT * t)}`, note: 'The left hole is moving. Nobody asked it to.' };
          }
          return {
            tone: 'bad',
            headline: `sensor hole dragged ${fmtLen(E2_DRIFT * t)} off the sensor`,
            note: 'The mirror is doing its one job: keeping the two identical. But these holes were never twins — they only matched by coincidence on day one.',
          };
        }
        return {
          tone: 'good',
          headline: 'sensor holds; connector moves alone',
          note: 'Two dimensions, two jobs. Independence isn’t laziness here — it is the intent.',
        };
      },
      features(path) {
        const base = [
          { label: 'Origin', sub: 'the one reference that never moves' },
          { label: 'Sketch 1 — bracket outline', sub: `${fmtLen(E2_W)} wide` },
          { label: 'Extrude 1', sub: `${fmtLen(0.25 * IN)} thick` },
        ];
        if (path === 'a') {
          base.push({ label: 'Sketch 2 — both holes', sub: 'connector hole drawn · sensor hole a mirrored copy of it', active: true });
        } else {
          base.push({ label: 'Sketch 2 — sensor hole', sub: `${fmtLen(E2_HALF)} left of center · its own dimension`, active: true });
          base.push({ label: 'Sketch 3 — connector hole', sub: 'its own dimension · free to move alone', active: true });
        }
        base.push({ label: 'Extrude 2 — cut', sub: 'removes the holes, through all' });
        return base;
      },
      moral: 'Mirroring — the hero a minute ago — is wrong here, because the intent changed. The rule was never “always mirror.” It’s: things that must stay related get one source; things that must move apart stay separate.',
    },
  },

  {
    id: 'e3',
    num: 3,
    available: true,
    title: 'Pin it down',
    tagline: 'looking right isn’t being right',
    principle: 'Fully define, so nothing drifts on you.',

    brief: {
      heading: 'A tab profile, ready to extrude',
      body: 'This tab profile is headed for an extrude, with more features stacked on top. It matches the drawing exactly.',
      intent: 'This profile must hold exactly this shape, no matter who touches it next.',
      change: 'Someone will bump it — a stray drag, an edited dimension upstream. In a shared model that’s a when, not an if. Today it’s a deliberate pull on the apex.',
    },

    predict: {
      prompt: 'Two copies of this sketch, pixel-identical today. Someone grabs the apex and pulls. Which one still matches the drawing afterward?',
      note: 'Just a guess — you’ll pull on both in a minute.',
      answer: 'a',
      why: 'Matching the drawing’s numbers isn’t the same as fully defined — nothing said the peak stays centered, so a pull slides it sideways.',
    },

    choose: {
      prompt: 'You’re the modeler. Which one goes into the model? You’ll run both before we name the lesson.',
    },

    paths: {
      a: {
        label: 'Pin every line down',
        sub: 'Add dimensions and constraints until nothing can move — Onshape draws every line black (it calls this fully defined).',
        short: 'pinned down',
        kind: 'intent',
      },
      b: {
        label: 'Dimension what the drawing shows',
        sub: 'Base, side and peak height typed in — every number on the drawing is in the sketch.',
        short: 'drawing’s numbers',
        kind: 'accident',
      },
    },

    change: {
      request: '“Stress-test that sketch before we build on it. Grab the apex and pull — if it can drift, I want to find out today, not five features from now.”',
      sliderLabel: 'Pull on the apex',
      format: (t) => `${fmtLen(lerp(0, 27, t))} of pull`,
      hint: 'Drag the pull slider first — that’s your hand on the apex.',
    },

    scene: e3MainScene,
    everyday: e3MainEveryday,
    narrowBox: '60 6 420 288',   // viewBox used when the scene renders narrower than 480px (app.js)

    outcome(path, t) {
      const off = Math.round(27 * t);
      if (t < 0.02) {
        return {
          tone: 'idle',
          headline: 'no pull yet',
          note: 'Drag the slider — that’s your hand on the apex.',
        };
      }
      if (path === 'a') {
        return {
          tone: 'good',
          headline: 'holds its shape',
          note: 'Pull as hard as you like. Every point is accounted for, so there’s no slack to steal — this sketch has exactly one possible shape, and it’s in it.',
        };
      }
      if (off < 4) {
        return { tone: 'warn', headline: `apex is ${fmtLen(27 * t)} adrift`, note: 'It moved. Nothing stopped it.' };
      }
      return {
        tone: 'bad',
        headline: `apex is ${fmtLen(27 * t)} adrift`,
        note: 'Every number on the drawing was in the sketch — but nothing said the peak stays centered between the walls. Under-defined geometry keeps looking right until something touches it, then it moves without asking.',
      };
    },

    features(path) {
      return [
        { label: 'Origin', sub: 'the one reference that never moves' },
        path === null
          ? { label: 'Sketch 1 — tab profile', sub: 'five lines, matching the drawing', active: true }
          : path === 'a'
            ? { label: 'Sketch 1 — tab profile', sub: 'fully defined — dimensioned and constrained, drawn black', active: true }
            : { label: 'Sketch 1 — tab profile', sub: 'under-defined — the drawing’s numbers are in, lines still blue', active: true },
        { label: 'Extrude 1', sub: 'waiting on this sketch' },
      ];
    },

    takeaway: {
      line: 'If it can move, eventually it will. Looking right isn’t being right — lock the sketch until nothing is left to chance.',
      term: 'Plain words: “no slack left.” Onshape’s phrase: a fully defined sketch — lines and points draw blue while they’re free, black once they’re locked (that includes tying the sketch to the origin).',
      tool: 'Dimensions and constraints until every line draws black — tied to the origin.',
      flip: 'Unless you’re still exploring — an early sketch earns its slack.',
    },

    bridge: {
      task: 'In a new sketch, draw a closed shape with the Line tool. It draws blue — Onshape’s color for “this can still move.” Drag a line and feel the slack. Then add dimensions and constraints, and snap one corner onto the origin, until everything turns black. Drag again: nothing gives.',
      href: 'https://cad.onshape.com',
    },

    counter: {
      heading: 'Now flip it',
      job: 'Find good proportions fast — nothing depends on this sketch yet.',
      body: 'Ten minutes into a brand-new idea, you’re roughing out a bracket profile just to find its proportions. It might not survive the afternoon.',
      defaultPath: 'a',
      scene: e3CounterScene,
      everyday: e3CounterEveryday,
      narrowBox: '60 6 420 288',
      sliderLabel: 'Push the proportions',
      format: (t) => `${Math.round(t * 100)}% toward a chunkier shape`,
      hint: 'Push the proportions around — this sketch has a different job.',
      pathLabels: {
        a: 'Fully define the concept sketch',
        b: 'Leave it loose while you explore',
      },
      short: { a: 'pinned down', b: 'left loose' },
      outcome(path, t) {
        if (t < 0.02) {
          return {
            tone: 'idle',
            headline: 'nothing tried yet',
            note: 'Push the slider — try a few shapes on.',
          };
        }
        if (path === 'a') {
          return {
            tone: 'bad',
            headline: 'nothing budges',
            note: 'It’s bolted down. Every proportion you want to try now costs a dimension edit — four numbers, changed one at a time. The lock you added for safety has become friction.',
          };
        }
        return {
          tone: 'good',
          headline: 'proportions flow',
          note: 'This sketch’s job is to be argued with. Loose isn’t sloppy here — exploring is the intent, and slack is the tool.',
        };
      },
      features(path) {
        return [
          { label: 'Origin', sub: 'the one reference that never moves' },
          path === 'a'
            ? { label: 'Sketch 1 — concept profile', sub: 'fully defined — dimensioned and constrained, drawn black', active: true }
            : { label: 'Sketch 1 — concept profile', sub: 'loose on purpose — blue and proud', active: true },
        ];
      },
      moral: 'Fully defining — the discipline you just learned — is the wrong move ten minutes into a new idea. The rule was never “always lock everything.” Match the slack to the intent: committing? Pin it down. Exploring? Let it breathe.',
    },
  },

  {
    id: 'e4',
    num: 4,
    available: true,
    title: 'Link what belongs together',
    tagline: 'a relationship beats a hardcoded number',
    principle: 'Relate features to each other, don’t hardcode independent numbers.',

    brief: {
      heading: 'A lid with one job',
      get body() { return `This box gets a snap-on lid. The lid must overhang the box by ${fmtLen(E4_LIP)} on each side — enough to grab, not enough to snag. The box is ${fmtLen(E4_BOX0)} wide today, so the correct lid is ${fmtLen(E4_LID)}.`; },
      get intent() { return `Keep the lid exactly ${fmtLen(E4_LIP)} past the box on each side.`; },
      change: 'The box. A bigger version keeps coming up in meetings — the dashed outline is where it’s headed.',
    },

    predict: {
      get prompt() { return `Two ways to size the lid, and both come out to ${fmtLen(E4_LID)} today. The box is about to grow. Which lid still fits the day it does?`; },
      note: 'Just a guess — you’ll test both in a minute.',
      answer: 'b',
      why: 'A typed number is a snapshot of one day: when the box grew, nothing told the lid. The linked lid asks the box again on every rebuild.',
    },

    choose: {
      prompt: 'You’re the modeler. Which one goes into the model? You’ll run both before we name the lesson.',
    },

    paths: {
      a: {
        get label() { return `Type the lid at ${fmtLen(E4_LID)}`; },
        get sub() { return `Box is ${fmtLen(E4_BOX0)}, plus ${fmtLen(E4_LIP)} per side. Add it up and type the lid’s width in.`; },
        short: 'typed number',
        kind: 'accident',
      },
      b: {
        get label() { return `Make the lid “box width + ${fmtLen(2 * E4_LIP)}”`; },
        sub: 'The lid’s width is written as the box’s width plus the overhang on both sides.',
        short: 'linked',
        kind: 'intent',
      },
    },

    change: {
      get request() { return `“The bigger version is approved — take the box out toward ${fmtLen(E4_BOX1)}. And yes, the lid still owes us its ${fmtLen(E4_LIP)}.”`; },
      sliderLabel: 'Box width',
      format: (t) => fmtLen(lerp(E4_BOX0, E4_BOX1, t)),
      hint: 'Grow the box first — feel it before we name it.',
    },

    scene: e4MainScene,
    everyday: e4MainEveryday,
    narrowBox: '60 6 420 288',   // viewBox used when the scene renders narrower than 480px (app.js)

    outcome(path, t) {
      const over = E4_LIP - ((E4_BOX1 - E4_BOX0) / 2) * t;                   // lid overhang per side, mm
      if (t < 0.02) {
        return {
          tone: 'idle',
          headline: 'box unchanged so far',
          note: 'Drag the box wider and watch the lid’s edges.',
        };
      }
      if (path === 'a') {
        if (over > 0.3) {
          return {
            tone: 'warn',
            headline: `overhang down to ${fmtLen(over, { mmDecimals: 1 })}`,
            note: `The lid isn’t growing. Its ${fmtLen(E4_LIP)} of grace is being spent.`,
          };
        }
        // Flush until the box sticks out by more than 1px: this must match
        // e4MainScene's "short" test and e4MainEveryday's line (boxR - lidR > 1).
        if (over > -1 / MM) {
          return {
            tone: 'bad',
            headline: 'the lid is flush — nothing left to grab',
            note: 'The overhang is gone. Keep going.',
          };
        }
        return {
          tone: 'bad',
          headline: `box sticks out ${fmtLen(Math.abs(over))} past the lid`,
          note: `${fmtLen(E4_LID)} was the right answer to a question the box stopped asking. The number didn’t drift — the world did, and a typed number never hears about it.`,
        };
      }
      return {
        tone: 'good',
        headline: `always ${fmtLen(E4_LIP)} past the box`,
        note: 'The lid doesn’t know a number — it knows a relationship. The box grew, the lid heard about it, and nobody edited anything.',
      };
    },

    features(path) {
      return [
        { label: 'Origin', sub: 'the one reference that never moves' },
        ...(path === 'b'
          ? [{ label: 'Variable — box width', sub: 'the one number both sketches read · the change request edits only this' }]
          : []),
        { label: 'Sketch 1 — box body', sub: path === 'b' ? 'width = box width (the variable)' : 'its width is the thing that will change' },
        { label: 'Extrude 1 — box', sub: 'the box the lid has to fit' },
        path === null
          ? { label: 'Sketch 2 — lid plate', sub: 'how wide? that’s your call', active: true }
          : path === 'a'
            ? { label: 'Sketch 2 — lid plate', sub: `width typed in: ${fmtLen(E4_LID)}`, active: true }
            : { label: 'Sketch 2 — lid plate', sub: `width = box width + ${fmtLen(2 * E4_LIP)} · reads the same variable`, active: true },
        { label: 'Extrude 2 — lid', sub: `${fmtLen(0.25 * IN)} thick` },
      ];
    },

    takeaway: {
      line: 'A relationship is intent made durable. When two dimensions belong together, link them — don’t make one memorize the other.',
      get term() { return `Plain words: “the lid asks the box.” Onshape’s tools for it: a variable, #box_width, that the box’s width and the lid’s both read — the lid’s dimension is the equation #box_width + ${fmtLen(2 * E4_LIP)}.`; },
      flip: 'Unless a standard already decided the number — then typing it is correct.',
      tool: 'A Variable placed above the sketches that read it, used in both dimensions as #name.',
    },

    bridge: {
      task: 'In a new Part Studio, add a Variable named base — give it any length — first, so it sits above the sketches that read it (a feature can only read Variables above it). Then sketch two lines: type #base as one line’s dimension, and type that same length as a plain number on the other. Now edit the Variable: the linked line follows, the typed one just sits there.',
      href: 'https://cad.onshape.com',
    },

    counter: {
      heading: 'Now flip it',
      job: 'Fit a switch that only comes in one size, however wide the panel gets.',
      get body() { return `Same instinct, different hole. This control panel takes a standard push-button switch, ${fmtLen(E4_SW)} across — ⌀${fmtLen(E4_SW)} on a drawing. The switch comes off a shelf and will never change — but the panel is about to get wider. On day one the hole happened to be exactly a quarter of the panel, so the link habit says: make it panel ÷ 4.`; },
      defaultPath: 'b',
      scene: e4CounterScene,
      everyday: e4CounterEveryday,
      narrowBox: '60 6 420 288',
      sliderLabel: 'Panel width',
      format: (t) => fmtLen(lerp(E4_P0, E4_P1, t)),
      hint: 'Grow the panel — this hole answers to a standard, not a neighbor.',
      pathLabels: {
        get a() { return `Type the hole at ⌀${fmtLen(E4_SW)}`; },
        b: 'Link the hole to the panel width',
      },
      outcome(path, t) {
        const g = Math.round(E4_SW * t);            // how oversize the linked hole runs, mm
        if (t < 0.02) {
          return {
            tone: 'idle',
            headline: 'panel unchanged so far',
            note: 'Widen the panel and watch the hole.',
          };
        }
        if (path === 'b') {
          if (g < 4) {
            return { tone: 'warn', headline: `hole is ${fmtLen(E4_SW * t, { mmDecimals: 1 })} oversize`, note: 'The hole is growing with the panel. The switch is not.' };
          }
          return {
            tone: 'bad',
            headline: `hole is ⌀${fmtLen(E4_SW + E4_SW * t)} — the switch is ⌀${fmtLen(E4_SW)}`,
            note: 'The link is doing what links do: passing the change along. But the switch doesn’t scale with your panel. This dimension answers to a standard, not to a neighbor.',
          };
        }
        return {
          tone: 'good',
          headline: `⌀${fmtLen(E4_SW)} at every panel size`,
          note: 'A typed number — the villain a minute ago — is exactly right here, because the real reference is a standard that never moves.',
        };
      },
      features(path) {
        return [
          { label: 'Origin', sub: 'the one reference that never moves' },
          ...(path === 'b'
            ? [{ label: 'Variable — panel width', sub: 'the one number the outline and the hole both read' }]
            : []),
          { label: 'Sketch 1 — panel outline', sub: path === 'b' ? 'width = panel width (the variable)' : 'its width is the thing that will change' },
          { label: 'Extrude 1', sub: `${fmtLen(3)} panel` },
          path === 'a'
            ? { label: 'Sketch 2 — switch hole', sub: `⌀${fmtLen(E4_SW)} typed in — quoting the standard`, active: true }
            : { label: 'Sketch 2 — switch hole', sub: '⌀ = panel width ÷ 4 · reads a variable', active: true },
          { label: 'Extrude 2 — cut', sub: 'removes the switch hole, through all' },
        ];
      },
      moral: 'Linking — the lesson you just banked — becomes the mistake the moment a dimension answers to a standard instead of a neighbor. The rule was never “never type numbers.” Link what varies together; hardcode what a standard has already decided.',
    },
  },

  {
    id: 'e5',
    num: 5,
    available: true,
    title: 'Give it its own line',
    tagline: 'a feature is a future edit, filed in advance',
    principle: 'Put each decision at the level where you’ll want to change it later.',

    brief: {
      heading: 'One part, two schedules',
      body: 'This mounting plate is two things at once. The outline already fits its enclosure — signed off, settled, done. The four holes are the opposite: they hold a front cover that marketing redesigns every few weeks. Two parts of one part, on very different schedules.',
      intent: 'The outline never moves. The holes stay easy to rework.',
      change: 'The hole pattern — count and positions. A two-hole cover design is already circulating, and when it lands, someone opens this part and reworks the holes.',
    },

    predict: {
      prompt: 'Two reasonable places for four circles to live. The hole pattern is about to be reworked — count, positions, everything. Which structure lets that rework land without putting the outline at risk?',
      note: 'Just a guess — you’ll test both in a minute.',
      answer: 'b',
      why: 'Editing the holes reopens whatever sketch they live in: share a sketch with the outline, and every rework puts the outline on the table too.',
    },

    choose: {
      prompt: 'You’re the modeler. Which one goes into the model? You’ll run both before we name the lesson.',
    },

    paths: {
      a: {
        label: 'Draw the holes inside the base sketch',
        sub: 'Outline and holes drawn together in one sketch — the holes get no line of their own in the tree.',
        short: 'one sketch',
        kind: 'accident',
      },
      b: {
        label: 'Give the holes their own feature',
        sub: 'The base sketch has only the outline. The holes get their own sketch and cut, further down the tree.',
        short: 'own feature',
        kind: 'intent',
      },
    },

    change: {
      request: '“The two-hole cover is approved — rework the pattern: four holes down to two, moved out toward the ends. And the outline is signed off. Do not move my outline.”',
      sliderLabel: 'Hole rework',
      format: (t) => `${Math.round(t * 100)}% reworked`,
      hint: 'Drag the rework through first — feel it before we name it.',
    },

    scene: e5MainScene,
    narrowBox: '156 6 364 290',   // crops out SVG feature tree when HTML .ftree-strip is shown
    everyday: e5MainEveryday,

    outcome(path, t) {
      const off = t >= 0.5 ? 12 : 0;   // the outline slips once, at halfway (as e5MainScene) — not a creep
      if (t < 0.02) {
        return {
          tone: 'idle',
          headline: 'rework not started',
          note: 'Drag the rework through and watch two things: the holes, and the outline.',
        };
      }
      if (path === 'a') {
        if (off < 4) {
          return {
            tone: 'warn',
            headline: 'holes moving — outline untouched so far',
            note: 'You’re inside the base sketch to touch holes — and every dimension of the outline is in there too, one mis-click away.',
          };
        }
        return {
          tone: 'bad',
          headline: `outline ${fmtLen(off)} narrower — signed off, and moved`,
          note: 'Reworking the holes reopened the sketch that defines the whole part. The outline is still fully defined — it just got the wrong number: in a crowded sketch, one mis-click edits the plate’s width instead of a hole’s. Holes in their own feature never put that number in front of you.',
        };
      }
      return {
        tone: 'good',
        headline: 'holes reworked — the outline never flinched',
        note: 'The rework happened down the tree, in a sketch whose only job is holes. The outline wasn’t just safe — it was never even in the room.',
      };
    },

    features(path) {
      const base = [
        { label: 'Origin', sub: 'the one reference that never moves' },
      ];
      if (path === 'a') {
        base.push({ label: 'Sketch 1 — outline + four holes', sub: 'one crowded sketch — the outline and the holes share every edit', active: true });
        base.push({ label: 'Extrude 1', sub: `${fmtLen(0.25 * IN)} thick` });
      } else if (path === 'b') {
        base.push({ label: 'Sketch 1 — plate outline', sub: 'clean — nothing in it but the part’s identity' });
        base.push({ label: 'Extrude 1', sub: `${fmtLen(0.25 * IN)} thick` });
        base.push({ label: 'Sketch 2 — hole pattern', sub: 'the part that keeps changing, on its own line', active: true });
        base.push({ label: 'Extrude 2 — cut', sub: 'removes the holes, through all' });
      } else {
        base.push({ label: 'Sketch 1 — plate outline', sub: 'settled — it already fits the enclosure' });
        base.push({ label: 'Extrude 1', sub: `${fmtLen(0.25 * IN)} thick` });
        base.push({ label: 'the four holes', sub: 'marketing keeps moving them. where they live is your call', active: true });
      }
      return base;
    },

    takeaway: {
      line: 'The base sketch is the part’s identity — keep it clean. Anything you expect to revisit deserves its own line in the tree: a feature is a future edit, filed in advance.',
      term: 'Plain words: “give the holes their own drawer.” Onshape’s shape for it: a second sketch plus an Extrude set to Remove — or a Hole feature — stacked after the base extrude in the tree, which Onshape calls the Feature list.',
      flip: 'Unless the decision was never separate — then one clean sketch wins.',
      tool: 'A second sketch plus an Extrude set to Remove — or a Hole feature — after the base extrude.',
    },

    bridge: {
      task: 'Extrude a simple plate from one rectangle sketch. Add two holes the filed-in-advance way: a new sketch on the plate’s face, two circles, then an Extrude set to Remove. Now edit that hole sketch and drag a circle. Then try dragging one of the plate’s edges: it won’t budge — its lines live in Sketch 1, not here. Exit the sketch: the holes follow, the plate doesn’t.',
      href: 'https://cad.onshape.com',
    },

    counter: {
      heading: 'Now flip it',
      job: 'Reshape a one-off bracket so its notch still clears the weld.',
      body: 'A one-off spacer bracket, shipping Friday, never to be opened again. Its silhouette has a notch that clears a lump of weld on the frame — and the notch isn’t a bolt-on decision, it is the silhouette. One last request lands: reshape the whole thing for where the weld ended up.',
      defaultPath: 'b',
      scene: e5CounterScene,
      narrowBox: '164 6 356 288',
      everyday: e5CounterEveryday,
      sliderLabel: 'Reshape the silhouette',
      format: (t) => `${Math.round(t * 100)}% toward the new shape`,
      hint: 'Reshape it — this part has a different job.',
      pathLabels: {
        a: 'Keep the notch in the outline sketch',
        b: 'File the notch as its own feature',
      },
      outcome(path, t) {
        const off = Math.round(25 * t);   // thresholds in whole mm; readouts print the exact value, as the scene does
        if (t < 0.02) {
          return {
            tone: 'idle',
            headline: 'nothing reshaped yet',
            note: 'Drag the reshape through and watch the notch.',
          };
        }
        if (path === 'b') {
          if (off < 4) {
            return { tone: 'warn', headline: `notch is ${fmtLen(25 * t)} off the weld`, note: 'The outline is moving. The notch feature isn’t.' };
          }
          return {
            tone: 'bad',
            headline: `notch is ${fmtLen(25 * t)} off the weld`,
            note: 'The notch and the silhouette now live in two sketches, so one reshape needs two edits — and the notch sketch never got its edit. It was one decision; you gave it two homes. That extra line in the tree wasn’t organization; it was a place for the part to disagree with itself.',
          };
        }
        return {
          tone: 'good',
          headline: 'notch rides the outline — still clear of the weld',
          note: 'One sketch, one identity. The notch was never a separate decision, so the reshape can’t leave it behind. For a one-off, the short tree is the honest tree.',
        };
      },
      features(path) {
        const base = [
          { label: 'Origin', sub: 'the one reference that never moves' },
        ];
        if (path === 'a') {
          base.push({ label: 'Sketch 1 — bracket + notch', sub: 'one sketch — the notch is part of the silhouette', active: true });
          base.push({ label: 'Extrude 1', sub: `${fmtLen(5)} thick` });
        } else {
          base.push({ label: 'Sketch 1 — bracket outline', sub: 'the silhouette, being reshaped', active: true });
          base.push({ label: 'Extrude 1', sub: `${fmtLen(5)} thick` });
          base.push({ label: 'Sketch 2 — notch', sub: 'its own sketch — just the notch' });
          base.push({ label: 'Extrude 2 — cut', sub: 'removes the notch, through all' });
        }
        return base;
      },
      moral: 'Filing things on their own line — the habit you just built — turns the tree to noise when the decision was never separate. The notch changes with the outline, so it belongs to the outline. The rule was never “more features.” It’s: one line per decision you’ll revisit on its own.',
    },
  },
  {
    id: 'e6',
    num: 6,
    available: true,
    title: 'Put it downstream',
    tagline: 'a feature only sees what came before it',
    principle: 'The tree is a sequence. Put a decision below the thing it must follow.',

    brief: {
      heading: 'The opening that keeps growing',
      body: 'This faceplate has a connector opening at its right end, and two screws that clamp the cover tight against a gasket. The screws have exactly one job: hold a thin, constant gap beside the opening — too close and the opening breaks into them, too far and the gasket leaks. The opening, meanwhile, answers to a connector spec that has already grown twice this year.',
      intent: 'The screws hug the opening — a set gap, wherever the opening ends up.',
      change: 'The opening’s size. Connector spec v3 is already in the mail, and it’s bigger.',
    },

    predict: {
      prompt: 'The same features, two possible orders in the tree. The opening is about to grow again. Which order lets the screws keep their gap — without anyone re-placing them?',
      note: 'Just a guess — you’ll test both in a minute.',
      answer: 'a',
      why: 'A feature can only measure from what’s above it in the tree: screws placed before the opening can’t see it, so they can’t follow it.',
    },

    choose: {
      prompt: 'You’re the modeler. Which one goes into the model? You’ll run both before we name the lesson.',
    },

    paths: {
      a: {
        label: 'Cut the opening first, drill the screws after',
        sub: 'When the screws go in, the opening is already in the tree, one line above them.',
        short: 'opening first',
        kind: 'intent',
      },
      b: {
        label: 'Drill the screws first, cut the opening after',
        sub: 'When the screws go in, the opening isn’t in the tree yet — it’s cut one line below them, wherever the spec says.',
        short: 'screws first',
        kind: 'accident',
      },
    },

    change: {
      request: '“Connector spec v3 is approved — the opening grows again. Open it out. The cover screws keep their gap beside it; the gasket won’t forgive slack.”',
      sliderLabel: 'Opening size',
      format: (t) => fmtLen(24 + 26 * t),
      hint: 'Open it out first — feel it before we name it.',
    },

    scene: e6MainScene,
    narrowBox: '154 6 366 290',   // crops out SVG feature tree when HTML .ftree-strip is shown
    everyday: e6MainEveryday,

    outcome(path, t) {
      const wall = Math.round(20 - (12 + 13 * t));   // thresholds in whole mm; readouts print the exact value, as the scene does
      if (t < 0.02) {
        return {
          tone: 'idle',
          headline: 'the opening hasn’t moved yet',
          note: 'Open it out and watch two things: the opening, and the screws beside it.',
        };
      }
      if (path === 'b') {
        if (wall > 0) {
          return {
            tone: 'warn',
            headline: wall >= 8 ? `gap still ${fmtLen(8)} — for now` : `gap down to ${fmtLen(8 - 13 * t)}`,
            note: 'The opening is coming for the screws — and the screws can’t see it coming. It sits below them in the tree, and a feature only sees what came before it.',
          };
        }
        return {
          tone: 'bad',
          headline: wall === 0 ? 'the gap is gone' : `opening broke ${fmtLen(13 * t - 8)} into the screws`,
          note: 'The screws were measured from edges that stopped mattering, and the opening they needed to watch didn’t exist yet on their line of the tree. Now they open into air — and the tree still reads clean. The part is wrong; no row turns red.',
        };
      }
      return {
        tone: 'good',
        headline: `gap held at ${fmtLen(8)}, at every size`,
        note: 'The screws hang off the opening’s own edge — downstream of the change. When the opening grew, the rebuild carried them along. Nobody re-placed anything.',
      };
    },

    features(path) {
      const base = [
        { label: 'Origin', sub: 'the one reference that never moves' },
        { label: 'Sketch 1 — faceplate', sub: 'the blank, already sized' },
        { label: 'Extrude 1', sub: `${fmtLen(4)} thick` },
      ];
      if (path === 'a') {
        base.push({ label: 'Sketch 2 — connector opening', sub: 'the profile that keeps growing', active: true });
        base.push({ label: 'Extrude 2 — cut', sub: 'removes the opening, through all' });
        base.push({ label: 'Sketch 3 — screw points', sub: `${fmtLen(8)} off the opening’s edge` });
        base.push({ label: 'Hole 1 — cover screws', sub: 'drilled at Sketch 3’s points' });
      } else if (path === 'b') {
        base.push({ label: 'Sketch 2 — screw points', sub: 'measured from the plate’s edges — final, they think' });
        base.push({ label: 'Hole 1 — cover screws', sub: 'drilled at Sketch 2’s points' });
        base.push({ label: 'Sketch 3 — connector opening', sub: 'arrives below the screws — they can’t see it', active: true });
        base.push({ label: 'Extrude 2 — cut', sub: 'removes the opening, through all' });
      } else {
        base.push({ label: 'an opening + two screws', sub: 'each a sketch plus a feature. the order is your call', active: true });
      }
      return base;
    },

    takeaway: {
      line: 'The tree is a sequence — a feature can only see what’s above it. Put a thing downstream of what it must follow, measure it from that thing, and every rebuild carries it along for free.',
      term: 'Plain words: “cut the opening first, then hang the screws on it.” In Onshape the feature list is that sequence, top to bottom — drag the rollback bar up the list and watch each feature’s world shrink to what came before it.',
      flip: 'Unless the link isn’t real — a chain nobody needed just drags bystanders.',
      tool: 'The order of the feature list — drag the rollback bar to see what each feature can see.',
    },

    bridge: {
      task: 'Extrude a thin plate, cut a notch in one edge, then sketch a circle dimensioned off the notch’s edge and cut it through. Edit the notch wider — the hole keeps its distance without you touching it. Then drag the hole’s sketch above the notch in the feature list. Onshape lets you — and the sketch turns red: up there, the edge it was measured from doesn’t exist yet. Undo, and it heals.',
      href: 'https://cad.onshape.com',
    },

    counter: {
      heading: 'Now flip it',
      job: 'Keep the label centered on the plate while the mounting hole moves.',
      body: 'A nameplate: one mounting hole near the left end, one engraved label that must sit dead center. The downstream habit is ready to “organize” this — chain the label to the hole so the tree reads connected. Then a request lands: move the hole in toward the middle.',
      defaultPath: 'a',
      scene: e6CounterScene,
      narrowBox: '158 6 362 288',
      everyday: e6CounterEveryday,
      sliderLabel: 'Move the hole',
      format: (t) => `${fmtLen(30 * t)} toward center`,
      hint: 'Move the hole — this part has a different job.',
      pathLabels: {
        a: 'Chain the label to the hole',
        b: 'Anchor each to the plate itself',
      },
      short: { a: 'chained', b: 'plate-anchored' },
      outcome(path, t) {
        const off = Math.round(30 * t);   // thresholds in whole mm; readouts print the exact value, as the scene does
        if (t < 0.02) {
          return {
            tone: 'idle',
            headline: 'nothing moved yet',
            note: 'Move the hole and watch the label.',
          };
        }
        if (path === 'a') {
          if (off < 4) {
            return { tone: 'warn', headline: `label dragged ${fmtLen(30 * t)} off center`, note: 'The hole is moving. The label is chained to it — so it’s moving too. Nobody asked it to.' };
          }
          return {
            tone: 'bad',
            headline: `label dragged ${fmtLen(30 * t)} off center`,
            note: 'The chain was a claim: “when the hole moves, I must move.” The claim was false — the label answers to the plate, not the hole. A dependency nobody needed just dragged a bystander along with the edit.',
          };
        }
        return {
          tone: 'good',
          headline: 'the hole moves alone — label dead center',
          note: 'Two features, two jobs, two anchors. The tree is still a sequence — but nothing in it pretends to depend on what it doesn’t. Independence was the intent.',
        };
      },
      features(path) {
        const base = [
          { label: 'Origin', sub: 'the one reference that never moves' },
          { label: 'Sketch 1 — nameplate', sub: 'the blank, already sized' },
          { label: 'Extrude 1', sub: `${fmtLen(3)} thick` },
          { label: 'Sketch 2 — mount point', sub: 'where the hole is drilled — the thing being moved', active: true },
          { label: 'Hole 1 — mount', sub: 'drilled at that point' },
        ];
        base.push(path === 'a'
          ? { label: 'Sketch 3 — label text', sub: 'chained: measured off the hole' }
          : { label: 'Sketch 3 — label text', sub: 'anchored to the plate outline' });
        base.push({ label: 'Extrude 2 — engrave', sub: 'cuts the text in, shallow' });
        return base;
      },
      moral: 'Chaining — the habit you just built — is a claim about dependency, and here the claim is false. The label answers to the plate, not the hole. Both trees list it below the hole; order was never the issue — the reference was. The rule was never “chain everything.” It’s: real dependents hang off what they follow; strangers anchor to the part.',
    },
  },
];
