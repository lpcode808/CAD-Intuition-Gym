# HANDOFF — CAD Intuition Gym

Last updated: 2026-12-25 (added HTML `.ftree-strip` + `narrowBox` cropping for
E5/E6 on narrow viewports; verified 446/446 QA).

## What changed in this round (2026-12-25)

Closed the open E5/E6 narrow-viewport feature-tree legibility item:

- **Feature-tree strip (`svg.js`, `app.js`, `style.css`):** `featureTree()` now
  exposes `rows` and optional `note` on the owner SVG. When a scene renders
  narrower than 480px and crops to `narrowBox` (390px phones and 1400×900
  side-by-side compare panes, which are ~451px wide), `app.js` renders a compact
  2-column HTML `.ftree-strip` above the SVG (11px mono, matching active/error
  states and forced-colors outlines) and hides the cropped SVG `.ftree` and
  `.leader` with `.scene.is-ftree-cropped`. `fitScenes()` accounts for strip
  height when deciding whether to crop beside the rail in short landscape
  windows (`844×390`).
- **E5/E6 `narrowBox` & captions (`exercises.js`, `style.css`):** Added
  `narrowBox` to E5 main (`156 6 364 290`), E5 counter (`164 6 356 288`), E6
  main (`154 6 366 290`), and E6 counter (`158 6 362 288`); moved the E5/E6
  pre-choice tree notes into `featureTree()`; centered E5/E6 Everyday `edSay`
  captions on `x = 340` so they stay inside the crop; scaled `.scope-label` and
  `.ed-say` cleanly inside cropped narrow scenes so nothing clips.
- **QA (`qa/qa-check.mjs`):** Added `checkFtreeStrip()` across E5/E6 single,
  compare, and counter views at both `1400×900` and `390×844` (verifying strip
  visibility whenever `svgW < 480`, hidden state when uncropped, exact row/state
  parity with the SVG tree, and `font-size >= 11px`). Result: **446/446** pass,
  0 console/page errors, visually inspected at `390×844` and `1400×900`.

**Still open:** `ASK.md` (3 product calls for Justin).

## What changed in this round (2026-12-24)

Fast-forward merged the three Nov 6 commits from `claude/practical-clarke-ihmuo7`
(`cf43275`, `be240f0`, `db8b473`) into `main`, plus small housekeeping:

- **Scenes & copy (`exercises.js`, `svg.js`):** E2 ghost target circles now draw
  above the opaque plate; E4 shares one flush threshold across chip, scene, and
  Everyday; E5 outline slip fires as a single mis-click at halfway; E5/E6 readouts
  print exact values and E6's counter chip/scene/slider agree at every stop;
  labels cleared off edges/extension lines (`dimV` `labelSide`); `narrowBox`
  added on E1–E4 for portrait phone cropping.
- **App, scoring & layout (`app.js`, `style.css`):** Restart preserves the first
  committed guess and call; redos no longer award `"Felt the miss"`; route
  changes shield the pointer for 400ms; 981–1180px and short landscape windows
  use side-by-side `scene | rail` with height-aware crop fallback; focus moves to
  new views on route changes; stepper and step heading agree (`Name + flip`).
- **QA & docs (`qa/qa-check.mjs`, `qa/README.md`, `CLAUDE.md`):** Added optional
  `PLAYWRIGHT_EXECUTABLE_PATH` env support to `qa-check.mjs`; updated stale `E6+`
  → `E7+` in `CLAUDE.md` and outdated E5/E6 marker strings in `qa/README.md`.
- **Verification:** `node qa/qa-check.mjs` passed **406/406** across desktop
  (`1400×900`), mobile portrait (`390×844`), and mobile landscape (`844×390`)
  with 0 console/page errors. Pruned the 10 already-merged remote branches.
- **CI (`.github/workflows/qa.yml`):** Runs `node qa/qa-check.mjs` on pushes to
  `main` and PRs using globally installed `playwright` + Chromium (no
  `package.json` or `node_modules` added to the repo).
- **Agent notes (`AGENTS.md`):** Documented `.github/workflows/qa.yml` and the
  4-repo suite boundary (`CAD-History`, `CAD-in-the-Cloud`, `cad-via-code`).

**Still open:** `ASK.md` (3 product calls for Justin) and E5/E6 in-scene
feature-tree text size on 390px phones (E5/E6 cannot use `narrowBox`).

## What changed in this round (multi-agent fresh review, 2026-10-23)

PR #8 was merged by Justin. This round ran a multi-lens review as a
workflow (learner, instructional design, Onshape accuracy, a11y, visual,
state/robustness, QA coverage), with every finding adversarially
re-checked before anything was changed: 52 confirmed, 3 dropped (one was
already fixed, two didn't reproduce). A completeness critic then looked
for what the lenses missed. Fixes landed in four commits on top of the
first batch (932201b); builders worked in isolated worktrees on E1–E3 and
E4–E6, and I integrated, re-read their diffs and settled their open
questions.

**First batch (932201b) — reachable controls, no giveaways, true to Onshape**
- Short windows (phone landscape, 150–200% zoom) no longer pin a scene
  taller than the window over every control.
- Rebuilding the rail keeps scroll and focus on the pressed control; the
  guess locks once the change has landed; the verdict and "Called it" wait
  until both schemes have run.
- Before the flip call, the losing scheme's labels describe structure,
  not outcome.
- E5's stranded notch shows no red error row (Onshape shows nothing
  wrong); E6's bridge says Onshape lets you reorder and the sketch turns
  red.
- Sliders carry `aria-valuetext`; verdicts are announced once; arrows
  move 5%.

**App (`app.js`, `style.css`)**
- Structure: the player has an `h1` (exercise title), a `main`, and an
  `h2` per step; each step change focuses that heading. After a finish
  focus lands on the rep-complete card; "See what you leave with ↓"
  moves focus to the recap heading and respects reduced motion.
- The both-schemes gate counts a scheme as watched only once it's past
  halfway **and** its chip shows its final verdict (E6 B was counted
  while still "warn").
- Compare: the rail note says which scheme it explains ("B · midline-tied
  — …").
- Robustness: restart forgets the earlier attempt's badges; Reset clears
  the rep card and any rep in progress; Done can't run twice; storage that
  reads but won't write keeps the session copy (no more re-toasting
  "Called it" on every render); an in-progress rep survives Back/Forward
  or a peek at home (memory only — no new storage key) until it's
  finished.
- Recap rows name their exercise and add an "In Onshape…?" reveal
  (`takeaway.tool`) next to "Unless…?"; the bridge card sits after Done
  as the postscript V2 scoped; home says "About five minutes."
- Phones: player badges go to the rep card instead of toasting over the
  pinned scene; "restart" stays on one line in the header.
- Focus rings draw inset inside clipped containers (segmented toggles,
  exercise rows, Features summary). Contrast: `--faint` #5f6c7a passes AA
  on chrome, panel-2 and white (it only passed on white); the toast kicker
  uses `--warn`; muted Everyday lines #76684f pass on their halo.
- The unit pill is `position: absolute` at every width (it covered rail
  text on laptops and "restart" at 200% zoom); the header grid now applies
  at ≤700px.

**Content (`exercises.js`, `svg.js`)**
- True to Onshape: E1 names Coincident to a centered origin (and Midpoint
  to a corner-to-corner construction line in the counter); E2 a sketch
  Mirror across a construction line; E3 "fully defined" includes tying the
  sketch to the origin (scheme A and the counter now show an origin mark);
  E4 adds the Variable row at the top of the Feature list; E5 names the
  Feature list; E6 lists each sketch + feature pair.
- E3 is honest now: scheme B carries every number on the drawing, and the
  pull slides the peak sideways — matching the numbers isn't the same as
  fully defined.
- Feature lists put Extrude 1 right after Sketch 1; thicknesses are
  authored in inches (0.25 in).
- Plain words: no "standoffs", "bezel" or "sprint"; option subs describe,
  not argue.
- No zero-length readouts at the first nudge (E3, E4, E5, E6, both
  units); `fmtLen` snaps float noise (E4's gap reads 0.38 in, not 0.37).
- E1 counter Everyday: the key rack slips off its screw at the bad tone
  while the dashed trace stays put; E4 counter Everyday: the button sinks
  into an oversize hole.

**QA (`qa/qa-check.mjs`)** — 406/406 (with the critic and verification checks below). New state-machine pass: locked guess
after the reveal, compare note label, restart badges, reset clearing the
rep card, focus on the rep card, double-clicked Done, Back/Forward rep
memory, blocked storage writes, E6's settled gate, no zero-length warn/bad
headline in either unit, focus and scroll after A/B and the call on a
phone, quiet phone toasts, slider reachability in phone landscape
(844×390). runExercise checks the bridge card sits after Done; the recap
check wants each title and Onshape move.

**Completeness critic (what the lenses missed), all fixed:**
- A stalled Google Fonts request left the app blank (the render-blocking
  stylesheet held back all three scripts). The fonts link is now
  non-blocking (`media="print" onload`); the harness checks home renders
  while the fonts request hangs. Fallback fonts show until they land.
- A redo overwrote the cold prediction, so the recap score and "Called
  it"/"Called the flip" rewarded an answer already seen. A redo now keeps
  the first attempt's guess and earns only "Second set".
- Learners who finished before badges existed saw "6 done" next to an
  empty locker. Home now quietly awards what stored progress proves
  (First rep, Full circuit, Sharp eye, Called it, Felt the miss).
- Windows contrast themes (forced colors) hid every selected option and
  segment; a forced-colors block gives them an outline and weight.
- `og-preview.png` was stale (mm, retired copy) — recaptured from the
  current app at the same approved moment, in inches; alt text updated.
- `ASK.md` created (the AGENTS.md convention no round had used yet) with
  the three calls that were sitting in HANDOFF prose; README marks the
  July prompt superseded.

**Settled from earlier "flagged" lists (10-20, 10-21):** E5's counter vs E6
(reframed 10-21); E5's V-bite (932201b: a mis-edited width now); E6's
"refuses to drag" bridge (932201b: Onshape lets you reorder and the sketch
turns red); E5's "only your hole feature rebuilds" (now a drag-the-edge
test); "Engrave" (now Text); "bezel"/"weld bead" (plain words).

**Open for Justin → `ASK.md`:** Everyday as the default layer; the share
card showing E1's answer; the predictable flip call. Still in HANDOFF
prose only: inches as decimals vs re-authored round values (10-20 #2) and
whether this everyday layer is the one he meant (10-20 #1).

**Still open (not done):** F19 — in-scene labels render below ~8px on
phones (a bump clips five strings; needs a layout pass). The E4 counter
hole label crosses the narrow panel at t=0, E3's peak-height label
crosses the left wall at 390, and two E1/E2 label overlaps at 390 are
pre-existing and unchanged.

**Independent verification (5 lenses + an adversarial verifier each), all
fixed:** 28 confirmed, 6 dropped. A double-tap's second half no longer
lands on the next step's controls (the rail ignores the pointer for 400ms
after a step change or the call — this was a phone regression from the
new landing scroll); in short windows each step scrolls its heading into
view; the rep card takes focus once, not on every units toggle; phone
badges earned before a restart stay on the rep card; past halfway with a
verdict not yet landed, the hint says "Keep going"; home says "resume →"
for a rep in progress; the units pill is first in Tab order; the selected
dark segment's focus ring passes 3:1; screen readers hear "Badges earned"
and which exercise each recap reveal belongs to. Content: E3 counter
labels its toggle "left loose", E3 option A leads with plain words ("Pin
every line down"), E4's bridge creates the Variable first (Onshape inserts
features at the rollback bar), E4's counter tree shows its Variable, E6's
counter says Extrude 2, E5's counter says weld (not bead), E6 B prints no
zero gap, E1's tilted rack leaves the width label clear, E4's counter
Everyday follows the chip, and E2's recap no longer repeats its title.
QA 406/406.

## What changed in the round before (UX + learning-design review, 2026-10-21)

PR #7 (everyday layer, inches, badges) was merged by Justin; this round
restarted the branch from `main`. Two independent read-only reviews ran in
parallel — a beginner walkthrough on a phone and a laptop, and an
instructional-design pass over every content object — plus my own pass.
They converged on the same core problems; all the fixes below are inside
the existing loop (no new exercises, light predict tap kept).

**Learning flow (`app.js`)**
- **Both schemes must be watched before the lesson is named.** A learner
  could predict right, build the winner, nudge the slider and leave without
  ever seeing the failure — the comparison the PRD calls core (§5) was
  optional. "Name the lesson" now waits until A and B have each run past
  the reveal point (compare mode counts for both), with a hint saying
  what's left. Same rule in "Flip it" for the moral and Done.
- **"Flip it" asks for a call first.** The counters asked "Which serves you
  now?" and recorded nothing. Now a light tap (same shape as Predict), then
  both schemes run, then "You called the flip" / "The flip caught you" next
  to the moral. A one-line **New job** card (`counter.job`) states the
  changed intent before the paragraph.
- **Prediction feedback explains the mechanism.** The old chip was fixed
  text and could say "watching it fail" while the working scheme was on
  screen. Now: "You called it." / "Not what you predicted — good" + a
  per-exercise `predict.why` sentence (the mechanism, not the symptom).
- **The answer isn't on screen during the prediction.** The header shows
  the situation (`brief.heading`) until "Name it", then the principle;
  home rows show the situation + job until done, then the principle +
  tagline. Option subs now describe what each scheme does instead of
  arguing for it ("perfectly centered today", "feels tidy" are gone); E3's
  brief no longer states the answer.
- **Choose** starts on the learner's guess (one tap to build it, or pick
  the other) and is framed as the modeling decision.
- **Consolidation:** the recap appears as exercises are finished, flips
  sit behind an "Unless…?" reveal (self-test, not re-reading), with a
  prediction score. Finishing an exercise lands on a rep-complete card with
  the takeaway, any badges earned, and a Next button (or "See what you
  leave with" after the circuit).
- **Badges** reward learning moves: "Kilos & pounds" → "Called the flip";
  "Second set" needs a later day (spaced practice).

**UX (`app.js`, `style.css`)**
- The scene stays in view while the rail scrolls (sticky on desktop; on
  phones during "The change" and "Flip it", not in stacked compare). The
  flip-it slider used to sit ~600px below the scene on a phone.
- Home: a one-line "how a rep works", a Start / Continue button, the
  flight-simulator note rewritten as the pitch, and an empty locker
  collapsed to one line.
- Toasts on phones sit at the top (they covered the prediction feedback).
- 40px+ tap targets on phones (segmented toggles, restart, slider); faint
  text darkened to pass AA (`--faint` #8a97a5 → #6b7886).
- "Flip" now means the counter only ("switch to B", "see a scene in the
  everyday layer").

**Content (`exercises.js`)**
- Round inches where the copy does arithmetic: E1 (4.00 in plate, hole at
  2.00 in, out to 8.00 in), E2 (3.00 in spacing, 1.50 in a side), E4
  (4.00 in box + 0.08 in a side = 4.16 in lid; switch 0.75 in on a 3.00 in
  panel) — values chosen so the mm readouts add up too. Before, E4 said
  3.94 + 2 × 0.08 = 4.09.
- E1 terms: Onshape's Symmetric needs two entities and a line, so the term
  note and feature subs now say Midpoint (or Coincident to a centered
  origin, as the bridge does).
- Failures named by structure, not by a slip (E2 B, E5 A).
- E5's counter reframed as "one decision, two homes" (E2's lesson), which
  no longer contradicts E6; E6's takeaway now says the reference carries
  the screws, not the order alone.
- E4's counter states the temptation ("the hole happened to be a quarter
  of the panel, so the link habit says panel ÷ 4").
- E3 everyday copy talks about the plan, not physical strength; the
  everyday caption says each slider position is a fresh build.

QA: 372/372 — the harness now drives both schemes before naming the
lesson, makes the flip-it call, checks the gate hints, the mechanism
feedback, the call verdict, and reads recap flips through the reveal.

Independent `qa-verifier` pass: PASS on every claim (all six exercises,
both units, both widths, gate edge cases, scene sweep showing no new
collisions vs `main`). Its follow-ups, fixed after: on phones the
flip-it "switch to B" hint had slid below the bridge card (it now sits
right under the counter readout); compare mode showed a "switch to A"
hint with both panes on screen; "Called the flip" toasted onto the
rep-complete card (now listed on the card with the rep's other badges);
the rep card vanished on a units toggle; slider and layer toggle are now
40px on phones; small copy nits.

Flagged by the verifier, not changed: the flip-it call can be answered by
pattern — every counter's winner is the scheme that lost the main lesson,
and the heading says "Now flip it". That is the PRD's hard rule (a
counter-context always flips), so the call's value is in reading the New
job; varying it would break the rule. Worth Justin's eye.

**Still open / flagged (not done):**
1. E5/E6 in-scene feature-tree text is ~7px on phones; an HTML tree above
   the scene on narrow screens would fix it (new rendering path).
2. E3/E5/E6 inch values still read as conversions (1.06 in, 0.47 in,
   0.31 in) — no arithmetic is broken there, so left as is.
3. Counter morals still lead with the rule reversal; the learning-design
   review suggested leading with the intent.
4. Everyday stays opt-in (CAD default). The UX review found it the
   strongest phone "aha"; making it the default is still Justin's call.

## What changed in the round before (everyday layer, inches, badges — 2026-10-20)

Justin asked for three things in one message: default to inches; "a layer
to toggle to trace everyday objects… fine if it's not actually Onshape
looking — we're looking for understanding action and response"; and
badges/achievements with light gym vibes. Scope note: this is new scope
beyond `_planning/V3-SCOPE.md`, directed by Justin himself.

- **Inches by default** (`svg.js`): a stored `cad-gym.unit` still wins.
  Geometry is still authored in round millimeters, so inch values read as
  decimals (4.72 in, 0.08 in). Re-authoring the scenes around round inch
  values is possible but touches every scene and its copy — not done.
  The QA harness pins mm for its mm-authored assertions and separately
  checks that a cold load comes up in inches.
- **Everyday layer** (interpretation taken: each CAD part shown as the
  everyday object it stands for, reacting to the same slider, with the CAD
  drawing kept on top as the trace). A CAD / Everyday toggle sits above
  every scene (`cad-gym.layer`, default CAD) with a one-line caption naming
  the object. Contract in `svg.js` ("everyday layer"): exercises opt in
  with `everyday: { thing, fill, fillAlt, trace, under, over }` on the main
  object and on `counter`; `paintScene()` in `app.js` draws under → CAD
  scene → over. `over()` gets `{ t, path, tone }`, and the framework
  removes any "good" everyday line while the outcome chip warns or fails,
  so the two never contradict. Objects: E1 seesaw (tips toward its long
  side while the dashed drawing stays level) / key rack on a wall screw;
  E2 cabinet-door handle / wall shelf screwed into a stud; E3 birdhouse
  front under fixed roof boards / bookend mockup (plywood vs cardboard);
  E4 lunch box / arcade button; E5 paper template with pencil marks vs
  sticky notes / shelf bracket clearing a water pipe; E6 desk cable notch
  with a cord clip / luggage tag with a key ring. E1 and the framework were
  built here; E2–E6 by two `slice-builder` agents from exact specs and
  copy, reviewed and merged (E2's stud got a "creeping toward its edge"
  middle state so the everyday line doesn't overrule the CAD warn).
- **Gym badges** (`app.js`, `style.css`): ten badges in `cad-gym.badges`
  (First rep, Called it, Felt the miss, Spotter, Cross-trainer, Kilos &
  pounds, Sharp eye, Second set, Into the cockpit, Full circuit), a
  "Your locker" section on home, a toast when one lands, "· N done" on
  the exercise list, Reset clears badges too. `cad-gym.v1`'s per-exercise
  schema is unchanged.
- QA: 312/312 — new checks for the inches default, badges + locker +
  reset, and the everyday layer at every step/scheme/compare for all six.
- Independent `qa-verifier` pass: PASS (16,968 swept states, no everyday
  "good" line under a warning chip). Its medium findings were fixed after:
  chips rounded to whole mm before converting, so in inches they disagreed
  with the scene by 0.01 in (now print the exact value, thresholds still in
  whole mm); E6's clip screws stayed green under a warning chip (now follow
  the chip); E2's stud reassured while the chip failed (stud drawn narrower,
  wording follows the chip); illustrations muddied CAD labels (heavier
  label halos in Everyday mode). Also: focus stays on the layer toggle,
  at most three toasts at once, locker 5×2 and placed after the recap.
  Not re-verified by a second verifier pass — re-checked here by QA and
  screenshots.

**Open for Justin:**
1. Is this the everyday layer you meant? The alternative reading was a
   tracing exercise (learner traces a real object's outline). Objects and
   reaction lines are all in `exercises.js` (`eNMainEveryday` /
   `eNCounterEveryday`) and easy to swap.
2. Inches as decimals vs re-authoring scenes to round inch values.
3. Default layer is CAD; flip `cachedLayer` in `svg.js` to make Everyday
   the first thing beginners see.

## What changed in the previous round (fresh-eyes review, 2026-10-20)

No new scope. A cold review of the live app (all six exercises driven at
1400×900 and 390×844, plus 1024/1280 spot checks) and a `copy-auditor`
sweep of `exercises.js`. Fixed what was clearly broken or inaccurate;
flagged the lesson-level questions below instead of rewriting lessons.

**Layout (`app.js`, `style.css`)**
- The fixed units pill covered "↺ restart" at every width under ~1400px
  (1024, 1280, phones) — the link was unclickable. Restart now follows the
  title; on ≤600px the back link takes its own line beside the pill.
- Compare mode was the weakest moment in the app: at 1400px each pane was
  ~266px wide, so in-scene text (E5/E6 feature trees, gap labels) rendered
  at ~5px. Compare now hides the Features panel (it can only describe one
  scheme anyway), the player max-width went 1220→1360, and panes are ~450px
  at 1400. A container query stacks the panes whenever the column is under
  700px (e.g. 1024px laptops) rather than shrinking them.
- The ≤480px label bump used to apply only to compare panes, on the stated
  assumption that panes are narrower than the single view — not true on
  phones, where both are full width. The bump is now a container query on
  the scene's actual width, so single view on phones and 1024px laptops gets
  it too. Feature-tree row text is no longer bumped: E6's "Sketch 1 ·
  faceplate" overflowed its box at 11px.
- Small: first undone exercise reads "next →" once any are done; focus
  moves to the new step's rail on step change (Tab no longer restarts at
  the page top); the mobile Features panel stays open across steps once
  opened.

**Content (`exercises.js`, QA markers updated to match)**
- E6's flip-step toggle read "A · downstream / B · upstream", but the
  counter isn't about order at all. Counters can now carry `counter.short`
  for the toggle (E6: chained / plate-anchored; E2: mirrored /
  independent), and `counter.pathLabels` — authored for every exercise but
  never rendered — now shows as the toggle's hover title.
- Onshape fidelity (PRD §8): a sketch mirror adds no feature-list row (E2
  showed "Mirror 1"); a hole drawn in its own sketch needs its own cut, so
  E1/E2/E4-counter trees gain "Extrude 2 — cut" (E5's vocabulary);
  Onshape has no "Cut" feature, so E6's "Cut 1" is "Extrude 2" and
  "Holes" is "Hole 1".
- Bridge tasks: E1's didn't reproduce E1 (an origin-anchored circle in an
  ordinary rectangle "holds" but isn't centered) — now uses a center-point
  rectangle. E6's told you to drag "the hole feature" without ever making
  one. E2 "centerline" → construction line. E4 term/bridge: the variable
  comes first, the equation references it.
- Copy slips: E3 counter said "six numbers" with four on screen; E6 brief
  warned of the wrong failure; E6 option B's sub stated the answer before
  the prediction; one off-register line in E6's counter; recap flip for E6
  had an ambiguous "it"; "Friday".
- Scene label collisions fixed in E2 counter, E3 main + counter, E4 main +
  counter.

QA: 282/282 after every step. The independent `qa-verifier` pass
confirmed the layout fixes but caught regressions from the first cut of
the label moves (E4's intent label hid part of the red "N in short"
readout; E3/E2/E6 collisions at the bumped size; a full-row back-link tap
target on phones that could abandon an exercise). All fixed in the
follow-up commit; compare also stacks again under 980px (the rail sits
below the scene there anyway), which keeps phones correct in browsers
without container-query support.

**Flagged, not changed — Justin's call:**
1. **E5's counter now contradicts E6.** E5's flip says a notch filed as its
   own feature gets left behind when the outline changes ("still drawn
   against the old edge"); E6 then teaches that a downstream feature
   referencing an upstream edge rides along for free. What actually breaks
   in E5's scene is a broken reference (the "!" row), which the copy never
   says. Suggest re-framing E5's counter around the broken reference, or
   accepting it as a deliberate simplification.
2. **E5's main outcome copy vs scene.** The note says deleting the old
   holes "took a stray edge along"; the scene shows a V-shaped bite "out of
   true". A deleted outline edge would leave an open profile (Extrude 1
   fails), and a bite implies an under-defined outline — the thing E3 just
   taught against.
3. **Option subs telegraph the answer** across the set: the accident
   option rationalizes ("perfectly centered today", "feels tidy") and the
   intent option promises ("whatever happens"). Letter balance is clean
   (3A/3B); the wording is the easier tell.
4. **Unverified Onshape claims:** E6's bridge says Onshape refuses to drag a
   feature above one it references (vs. allowing it and erroring) — worth a
   hands-on check. E5's bridge "watch the feature list: only your hole
   feature rebuilds" isn't something Onshape shows.
5. Minor: "Engrave" isn't an Onshape feature (reads fine as a renamed one);
   beginner-unfriendly words remain ("bezel", "weld bead", "inboard", "out
   of true"); E2 calls its part both "bracket" and "plate".

## What changed in the previous round (v3 build, 2026-07-13)

Justin answered the three `_planning/V3-SCOPE.md` decision points with
"Triple yes." All three items are built on `claude/sub-agent-setup-favz3d`,
smallest-first, one commit each, **deliberately not merged**: E6 and the
recap are new content/scene material, and the standing rule gates those on
Justin's own playthrough.

- **Share/OG polish** (`index.html`, `og-preview.png`): meta description +
  Open Graph/Twitter card with absolute URLs to the live Pages site. The
  preview image is a real 1200×630 screenshot of E1's compare moment
  ("hole is 34 mm off center" vs. "dead center, at every width"), captured
  from the app itself, per the scope's "real screenshot, not a logo".
- **Completion recap** (`app.js`, `exercises.js`, `style.css`, QA): once
  every available exercise is done, the home screen gains a quiet "What
  you leave with" card — each exercise's `takeaway.line` beside a new
  one-sentence `takeaway.flip` ("Unless…"), the counter-moral distilled.
  Reads live from `EXERCISES`, so it inherited E6 automatically when E6
  landed one commit later; no progress-schema change; flips are digit-free
  so the getter contract is untouched; gone on reset. Implementation was
  delegated to the committed `slice-builder` subagent from exact authored
  copy (the agent's environment died on a session limit mid-verification;
  its finished diff was recovered from its worktree, graded line-by-line,
  and verified here — the two-seat rule held even with a dead builder).
- **E6 — "Put it downstream"** (`exercises.js`, `app.js` home label "Six
  decisions", QA): feature order and dependency, the full E1–E5 template
  with both scenes reusing E5's `featureTree()`/`leaderLine()` vocabulary.
  Main scene: a faceplate's connector opening keeps growing; two cover
  screws either hang off the opening's edge (downstream — they ride every
  spec change) or sit above it in the tree (upstream — the opening
  swallows them, red, with drift lines, while "the tree still reads
  clean"). The compare view shows the same four rows in both panes with
  only the ORDER different — the structural argument made visible.
  Counter-context: a nameplate whose label gets chained to a mounting
  hole "for organization"; moving the hole drags the label off center —
  a false dependency deputizes every edit to vandalize a bystander.
  Predict answers now balance 3 A / 3 B across the six exercises.
- **One authored deviation from V3-SCOPE §1's draft**, recorded there too:
  the drafted fillet-vs-holes scene was reshaped to the connector opening
  — at the app's fixed 1.6 px/mm scale a growing corner round removes only
  a few visible px of material (tangent geometry cuts ~0.414 r along the
  diagonal), which would have violated the "visually undeniable" rule.
  Same judgment, stronger scene.

Division of labor: all copy, both E6 scenes, and the interaction shape
were authored in the orchestrating seat; the recap implementation ran
through `slice-builder`; the E6 QA extension was implemented inline
because subagent capacity was exhausted this session (deviation from the
usual split, noted). The copy-audit sweep (getter contract, letter bias,
register, counter integrity) also ran inline against the committed
`copy-auditor` checklist.

QA now stands at **282/282** (up from 212 on `main`): the generic loop
walks all six exercises plus recap presence/absence/verbatim-copy and
six-exercise reset at both widths, and E6 gets its own scene pass per
viewport — tree presence, exactly one active row, leader line, the
four-row ORDER swap asserted from the row text itself, pane-A-holds vs.
pane-B-breached (two `.hole.is-bad` + two `.offline` in B only), chip
verdicts, counter "off center" drift under the chained scheme only. The
first full run FAILED 4 checks — my own new order assertions used
`allInnerTexts()`, which returns empty for SVG nodes — fixed to
`textContent` and re-run clean; the app itself never had a defect. The E6
flow was also driven by hand at 1400×900 and 390×844 across two
authoring iterations; screenshots caught six real layout collisions
(clipped breach dimension, size-dim/label collisions, scope-label
overflow, ghost-label run-on, tree-row text overflow, intent/dim overlap)
that were fixed before the harness ever ran. Zero real console errors; no
horizontal overflow at 390 px.

**Status: pushed to `claude/sub-agent-setup-favz3d`, NOT merged.** Justin
should play E6 and the all-done recap, then merge; the live Pages site
updates from `main` on merge. After merge, `og-preview.png` becomes
reachable at its absolute URL — worth one card-validator check on the
next login.

## What changed in this round (v2 closeout + sub-agent setup, 2026-07-12)

**E5 is merged.** PR #5 landed on `main` on 2026-07-11 (merged by Justin
after his playthrough — the human-review gate on the feature-tree scene
vocabulary is cleared). That closes out `_planning/V2-SCOPE.md` entirely:
deploy, predict decision, bridge cards, and E5 are all shipped. No app code
(`index.html`, `app.js`, `exercises.js`, `svg.js`, `style.css`, `qa/`) was
touched this round.

Baseline verified first in this fresh container: `node qa/qa-check.mjs` on
the merged `main` passed **212/212, exit 0** — zero real console/page
errors (the 18 Google-Fonts entries are the documented environmental
bucket), no favicon failures, and the home-screen screenshot read back
clean with all five exercises and the "start here →" cue intact.

Then this round's actual deliverable — durable sub-agent infrastructure so
future rounds don't re-improvise the orchestrator/executor split that the
bridge-card and E5 rounds proved out ad hoc:

- **`.claude/agents/slice-builder.md`** — the bounded mechanical execution
  seat (content-object wiring, rail rendering, scene primitives, styling,
  QA extensions). Encodes the hard rules it kept needing to be told: exact
  scope only, getter contract, no invented copy, no `railPredict()` or
  progress-schema changes, run QA before reporting, report shaped for
  line-by-line grading.
- **`.claude/agents/qa-verifier.md`** — the independent grading seat: rerun
  the harness itself, drive the full flow at 1400×900 and 390×844, read
  screenshots back, report PASS/FAIL with evidence and an explicit
  "unverified in this environment" list. Never edits the app.
- **`.claude/agents/copy-auditor.md`** — read-only content sweep of
  `exercises.js`: getter-contract borderline cases, plain-language-first
  register, counter-context integrity, option-letter bias (the E2-flip
  lesson), intent-first briefs.
- **`CLAUDE.md`** (new, repo root) — points Claude Code at `AGENTS.md` as
  canonical, documents when to use each subagent, and restates the standing
  do-not-reopen decisions. Prior FABLE prompts had to say "there is no
  CLAUDE.md, don't wait for one"; now there is one.
- **`_planning/V3-SCOPE.md`** — v3 candidates scoped but NOT built, exactly
  like the 2026-07-03 v2 scoping move: E6-order (the tree is a sequence;
  newly cheap because E5's `featureTree()`/`leaderLine()` vocabulary
  exists), a completion recap screen, and share meta/OG polish. Ends with
  the three yes/no decisions Justin needs to make. **Nothing in it is
  approved.**
- **`_planning/FABLE-PROMPT-2026-07-12.md`** — the next-round orchestration
  prompt (supersedes the 2026-07-10 one, whose two PRs both merged). Its
  core gate: if Justin has answered V3-SCOPE's decision points, build the
  approved items smallest-first, one PR each, using the committed
  subagents; if not, the round is maintenance-only and must not guess an
  approval.
- **Doc truth restored:** `README.md` (was still "E1-E4, E5 on an open
  PR") and `_planning/V2-SCOPE.md` (was still "PR open, gated") now state
  the merged reality.

**Next:** Justin answers the three decision points at the bottom of
`_planning/V3-SCOPE.md` (E6-order? recap screen? share polish?). Until
then, nothing new gets built — the standing hard stop on E6/analytics/
anything-beyond-approved-scope remains in force.

## What changed in this round (E5, 2026-07-11, second round of the day)

Baseline verified first: PR #4 (bridge cards) merged on `main`, and
`node qa/qa-check.mjs` re-run clean at 152/152 before any new work.

Then E5 — **"Give it its own line"** (sketch-level vs. part-level features,
`_planning/V2-SCOPE.md` §3), authored in full on the E1–E4 template:

- **Main scene:** a plate whose outline is settled forever, carrying four
  bezel holes marketing keeps redrawing. Path A draws the holes inside the
  base sketch; path B files them as their own sketch + cut. The change
  request ("four holes down to two, moved — do not move my outline") plays
  out as: path A's rework gouges a visible red bite out of the settled
  outline (against a blue dashed intent outline, with a "N mm out of true"
  dimension) because everything shares one crowded sketch; path B reworks
  the holes while the outline is never even in the room.
- **Counter-context:** a one-off bracket, shipping Friday, whose notch is
  intrinsic to the silhouette. Filing the notch as its own feature (the
  main lesson's hero move) lets the final reshape leave it behind — the
  stale cut floats off the moved edge, "N mm off the bead," and its tree
  row flags red with a `!` glyph. One sketch wins: the notch was never a
  separate decision. Moral: one line per decision you'll revisit on its own.
- **New scene vocabulary** (the real lift V2-SCOPE predicted): an in-scene
  mini feature tree — `featureTree()` and `leaderLine()` in `svg.js`, 2–4
  rows with `''`/`active`/`error` states — drawn inside each scene SVG so
  both compare panes carry their own tree (the left Features panel can only
  show one). A new violet "edit scope" hue (`--scope` in `style.css`,
  deliberately distinct from intent-blue and consequence-red) links the
  edited row, via a curved leader line, to a wash over exactly the geometry
  that edit session can touch: the whole plate in path A, per-hole halos in
  path B. The 2-row vs 4-row tree contrast side-by-side in compare mode is
  the structural argument made visible.
- **app.js:** one line — the home section label is now "Five decisions."
- **Getter contract:** E5's static copy embeds no converted lengths, so no
  new getters were needed; all unit-bearing strings live in scene functions
  and `outcome()` calls, which are naturally reactive. The two-direction QA
  unit audit (now walking E5 too) confirms zero violations.

Division of labor: scene design, all copy, and the interaction shape were
authored directly; only the mechanical QA extension was delegated to a
subagent and its diff reviewed line-by-line before running. QA now stands
at **212/212** (up from 152): E5 gets the full generic loop (predict/choose
gating, compare panes, counter moral gating, done-marking, bridge card,
progress schema, reset now asserting five exercises) plus 15 new
E5-specific scene checks per viewport (tree presence/row counts, exactly
one active row, leader + edit scope present, "out of true" only in pane A,
error row + "off the bead" only under the counter's scheme B). Independently
re-run after review: 212/212, exit 0, zero real console/page errors (the
16–18 Google Fonts entries are the documented environmental bucket), no
horizontal overflow at 390 px.

Visual verification: the complete E5 flow was driven in real headless
Chromium at 1400×900 and 390×844 — brief, both paths at high slider travel,
compare, both counter schemes — and every screenshot read back. Two visual
defects were caught and fixed this way before the PR: the "where the
pattern is headed" ghost label sat on top of the fading holes (moved above
the plate), and the gouge dimension text crossed a hole (moved to the top
corner with extension lines).

**Status: PR open, deliberately NOT merged.** E5 introduces new scene
vocabulary, and the standing rule from the 2026-07-10 round is that it
needs Justin's own visual playthrough before it lands. Do not merge, do
not start E6, public analytics, or anything beyond `_planning/V2-SCOPE.md`
without his sign-off.

## What changed in this round (branch cleanup + bridge cards, 2026-07-11)

Two pieces of housekeeping landed first, both stranded on unmerged branches
from prior rounds: PR #2 merged the 2026-07-10 reliability-hardening commit
(defensive progress parsing, unique compare-SVG pattern IDs, named scene
images, accessible unit toggle, opt-in Playwright bootstrap — the baseline
this round's build brief assumed as its starting state) and PR #3 merged a
2026-07-06 QA-harness fix (the Google-Fonts environmental-error classifier
needed to also check `msg.location().url`) that had never made it off its
branch. Both are now on `main`; the five now-fully-merged branches are inert
and safe to delete from GitHub's UI.

Then, v2 item 1 from `_planning/V2-SCOPE.md` §1: an optional, skippable
"Try the real thing" card on each exercise's takeaway step (step 5), linking
out to `https://cad.onshape.com` with one concrete micro-task per exercise,
phrased in that exercise's own vocabulary and verified against current
Onshape help-center terminology (Symmetric constraint, sketch Mirror tool,
blue-vs-black sketch entities, `#variable` dimension autofill):

- **E1:** dimension a circle from a rectangle edge, drag the edge, then
  redo it anchored to the origin (Symmetric constraint) and drag again.
- **E2:** sketch one circle, mirror it with the sketch Mirror tool, then
  edit the source once and watch the copy follow.
- **E3:** find blue (under-defined) sketch geometry, drag it, then add
  constraints until it's black and drag again — nothing gives.
- **E4:** create a `#base` variable, use it in one dimension, type a plain
  number into a second, then change `#base` and watch only the linked one
  move.

Card copy and the placement decision (one card per exercise, not a single
completion-screen block) were mine; the repeatable implementation — four
`bridge` content blocks in `exercises.js`, the card's rendering in
`railTakeaway()` in `app.js`, `.bridge-card` styling in `style.css`, and 40
new QA assertions (card presence + correct per-exercise copy, official
`https://cad.onshape.com` link with safe `target="_blank"` /
`rel="noopener noreferrer"`, Done-gate unaffected, saved-progress schema
unchanged — all at both 1400×900 and 390×844) — was delegated to a
subagent in an isolated worktree and graded before merging: full diff read
(four files touched, no scope creep, no unit-bearing text so no getter
violations), `node qa/qa-check.mjs` independently re-run
(**152/152 pass**, up from 112), and the complete E1–E4 flow driven in a
real headless-Chromium browser at both widths — slider, compare toggle,
counter-context, unit toggle, Done gate, and the new card and its outbound
link (confirmed via direct attribute read: `https://cad.onshape.com`,
`target="_blank"`, `rel="noopener noreferrer"`; the popup itself couldn't
render past a blank tab in this sandbox's no-network environment, same
class of limitation as the Google Fonts stylesheet, not an app bug).
Screenshots at both widths for all four exercises show no clipping,
overflow, or register mismatch — the card reads as a quiet postscript
(dashed border, muted kicker) consistent with `.intent-card`/`.change-card`.

What was deliberately excluded, per scope: no Onshape API/login/screenshots,
no per-task deep links (all four cards point at the same
`https://cad.onshape.com` landing page — safer than betting on a specific
Onshape URL staying valid), no change to `railPredict()` or any exercise's
core loop.

Remaining uncertainty: the Onshape wording was checked against current
help-center docs but not against a live Onshape session (this environment
has no outbound network) — worth a quick human skim on next login. E5 is
next per `_planning/V2-SCOPE.md`.

## What changed in this round (reliability hardening, 2026-07-10)

Synced `main` to `origin/main` (fast-forward to `2d6773f`) while preserving
the pre-existing local edit to `_planning/FABLE-PROMPT-2026-07-05.md`.
Three independent read-only audits covered code/accessibility, browser QA,
and roadmap state; the concrete findings below were implemented.

- **Progress storage is defensive** (`app.js`): valid JSON with the wrong
  shape (a string, number, array, or `null`) now safely falls back to empty
  progress instead of crashing on completion. When browser storage is blocked,
  progress now survives for the active session rather than disappearing on the
  first re-render.
- **Compare SVGs are deterministic** (`svg.js`, `exercises.js`): every scene
  now has unique pattern IDs, including the E1 wall hatch. Two side-by-side
  scenes no longer create duplicate document IDs or browser-dependent pattern
  references.
- **Accessibility basics tightened**: the unit toggle announces its current
  unit and action via an explicit accessible label/state; consequence scenes
  are named images rather than anonymous `role="img"` elements.
- **QA bootstrap is explicit and safer** (`qa/qa-check.mjs`, `qa/README.md`):
  an absent Playwright no longer triggers a surprise network install. A clean
  machine must opt in with `QA_ALLOW_INSTALL=1`; the pinned install runs with
  lifecycle scripts, audit, and funding requests disabled.
- **QA coverage expanded to 112 checks**: malformed saved-progress values,
  duplicate SVG IDs in compare mode, named scene images, and unit-control
  accessibility now run at both 1400×900 and 390×844. Full result: **112/112
  pass**, zero console/page errors, no horizontal overflow, and no stale unit
  strings. Visual mobile compare review also passed.

**Live status:** GitHub Pages was already configured from `main` at
https://lpcode808.github.io/CAD-Intuition-Gym/. A live browser smoke check
confirmed the root/subpath, four-exercise home screen, Google Fonts stylesheet,
no console errors, and no desktop overflow. These local hardening edits are
not live until they are committed and pushed.

**Next:** build the approved per-exercise, skippable bridge-to-Onshape cards;
then E5. Do not reopen predict friction — Justin approved the shipped light
tap. E5 needs its own human visual/playthrough check because it adds new
feature-tree scene vocabulary. `_planning/V2-SCOPE.md` was updated to reflect
the cleared gate and live deployment, rather than leaving the old gate active.
`_planning/FABLE-PROMPT-2026-07-10.md` is the Claude Code Web orchestration
prompt for that two-PR sequence. It assumes this hardening batch has first been
committed and pushed so the web runner can see the 112-check baseline.

## What changed in this round (gate cleared, 2026-07-09)

Justin played E1–E4 end-to-end and said **"yes, ship it."** This clears the
human-review gate that HANDOFF.md and `_planning/V2-SCOPE.md` both named as
the blocker on v2 build work and public deploy. It also resolves the
predict-friction open call from PRD §11.5 / V2-SCOPE.md §2: the light "which
do you think?" tap feels like enough friction as shipped — **`railPredict()`
is not being upgraded to a commit-a-guess lock-in.** Treat V2-SCOPE.md §2 as
closed, not just deferred.

No app code changed this round. What did change: `_planning/FABLE-PROMPT-2026-07-09.md`,
a new orchestration prompt for the next Fable/Opus thread that skips the now-
cleared gate check and goes straight to the v2 build order — GitHub Pages
deploy, then bridge-to-Onshape cards, then E5 (in that order, per
V2-SCOPE.md's recommendation). The prior prompt, `_planning/FABLE-PROMPT-2026-07-05.md`,
is now superseded but left in place as a record of the gate-check round.

What remains unchanged: no v2 app work has started yet. Next thread's first
real task is the GitHub Pages deploy, then bridge cards, then E5.
## What changed in this round (gate check + QA re-run, 2026-07-06)

This was a scheduled Fable pickup in a cloud container. Per the gate in
`_planning/FABLE-PROMPT-2026-07-05.md`, **no v2 work was started** — Justin's
E1–E4 playthrough answer (and his predict-friction verdict) is still
outstanding, and this run could only ask, not wait for an answer. Bridge
cards, E5, predict changes, and public deploy all remain untouched and gated.

What did happen:

- **`qa/qa-check.mjs` re-run in a fresh environment: 98/98 pass** (real
  headless Chromium, `file://` cold load, both widths). First re-run since
  the harness was written, on a different machine than authored it — good
  signal the harness is genuinely portable (it resolved Playwright from the
  container's global install, resolution path 2 in `qa/README.md`, which had
  never been exercised before).
- **One-line harness fix, `isFontRelated()` in `qa/qa-check.mjs`:** the
  documented Google-Fonts environmental exception never actually matched
  failed-stylesheet console errors, because Chromium puts the fonts URL in
  `msg.location().url` while the error *text* is just "Failed to load
  resource: net::ERR_CONNECTION_RESET" — and the classifier only checked
  `text`/`message`/`url`, never `location.url`. On the authoring machine
  fonts always loaded, so the gap was latent; this sandbox's network policy
  resets `fonts.googleapis.com` and surfaced it as a spurious 97/98 FAIL.
  The classifier now also checks `entry.location?.url`. Verified: the fonts
  reset is the *only* failing network request in the whole run (probed
  directly via `requestfailed` listeners), so nothing real is being masked —
  a genuine app error would still have a non-fonts location and still fail
  the run.
- **Visual spot-check from the harness screenshots** at 1400×900 and
  390×844: home screen, E1 consequence, compare, and counter-context all
  render correctly; system-font fallback (fonts blocked here) is fully
  legible. This supplements but does not replace Justin's human playthrough.

No app files (`index.html`, `app.js`, `exercises.js`, `svg.js`,
`style.css`) were touched this round.

## What changed in this round (handoff prompt check, 2026-07-05)

Claude Code added `_planning/FABLE-PROMPT-2026-07-05.md`, a ready-to-paste
orchestration prompt for the next Fable/Opus thread. It does not change app
behavior. The prompt correctly treats Justin's E1-E4 playthrough as the gate
before public deploy or v2 build work, points the next thread at
`AGENTS.md`, `HANDOFF.md`, and `_planning/V2-SCOPE.md`, and preserves the
Fable/Codex role split for future mechanical implementation.

Codex also refreshed `README.md`, which was stale and still described the
older "E1 playable, E2-E4 locked" state. The README now matches this handoff:
MVP complete, E1-E4 covered by QA, v2 gated on Justin's playthrough.

What remains unchanged: no v2 app work has started yet; bridge cards,
predict-friction changes, E5, and GitHub Pages deploy still wait on Justin's
playthrough/ship decision.

## What changed in this round (Fable orchestration, 2026-07-03 evening)

Planner/evaluator round per `_planning/FABLE-2026-07-03.md` — polish and
scoping only, no new exercises (deliberately: Justin's human review of E1–E4
gates any new content, see `_planning/V2-SCOPE.md`).

- **Favicon** (`index.html`): inline SVG data-URI of the app's own
  intent-mark motif (dashed ring + crosshair, accent blue). Kills the
  `/favicon.ico` 404 with zero extra network requests. Note: Safari ignores
  SVG favicons and may still quietly request `favicon.ico` — cosmetic,
  Chromium-verified clean.
- **Unit-copy footgun, resolved as policy + tooling** (the architecture call
  the brief flagged): the getter convention stays — no restructuring — but it
  no longer depends on authors remembering. (1) An AUTHORING CONTRACT comment
  now sits at the top of `exercises.js` with a ✓/✗ example; (2) the new QA
  harness audits it mechanically (below). A gpt-5.5 sweep of all ~995 lines
  found zero remaining getter violations and two borderline strings — E4's
  "box width + 4" label and its `#box_width + 4` takeaway equation — both now
  converted (`${fmtLen(4)}`), which also reads better in mm mode ("+ 4 mm").
- **`qa/qa-check.mjs` — durable Playwright QA harness** (new, committed):
  `node qa/qa-check.mjs`, no repo deps (resolves Playwright from a scratch
  install outside the repo — see `qa/README.md`). Covers the full E1–E4 loop
  at 1400×900 and 390×844, slider gating, compare panes, counter morals,
  done-marking, reset, zero-console-error bar, favicon, overflow, and a
  two-direction unit-staleness audit (cold-load mm → flip to in and vice
  versa, deep-walking `EXERCISES` incl. getters). Validated with a
  negative-control run (deliberately frozen getter → correctly flagged by
  exact property path). Current state: **98/98 pass.**
- **Storage guards** (`app.js`, `svg.js`): all `localStorage` access is now
  try/catch-guarded. Previously the unguarded read at `svg.js` script load
  could take the whole app down in browsers that block storage (locked-down
  classroom machines, strict privacy modes). Now the app degrades to
  session-only progress/unit preference instead of failing to render.
- **localStorage wrapper duplication — resolved: leave as-is.** The progress
  blob (`app.js`, JSON) and unit cache (`svg.js`, string, per-frame read
  pressure) have genuinely different shapes; unifying two tiny helpers adds
  abstraction without payoff.
- **Deploy readiness — confirmed.** Relative asset paths only, hash routing
  (subpath-safe), no fetches/CDN scripts; the only external requests are the
  Google Fonts stylesheet + preconnects. GitHub-Pages-ready as-is.
- **v2 scoped, not built:** `_planning/V2-SCOPE.md` — bridge-to-Onshape
  cards, the commit-a-guess predict dial (gated on Justin's playthrough
  verdict), and E5 shaped into the full template with its real cost named
  (a small feature-tree visualization is new scene vocabulary — that's the
  lift, not the copy). Recommended order is in the doc.

## What changed in this session (unit toggle)

Added a persistent mm/inch toggle (`.unit-toggle`, fixed pill top-right, `localStorage` key `cad-gym.unit`) that switches every dimension label, slider readout, and outcome note between millimeters and inches. Geometry stays in mm internally — a `fmtLen(mm, opts)` helper in `svg.js` is the single place that converts for display, and `getUnit()`/`setUnit()`/`toggleUnit()` live there too, backed by an in-memory cache (not a bare `localStorage.getItem()` per call) since scene draws hit `fmtLen()` many times per slider-drag frame.

Toggling calls `rerenderCurrent()` (a module-level function reference in `app.js`, reassigned by `renderHome()` and `renderPlayer()`) so it repaints whatever's on screen without resetting exercise progress or slider position.

**A real gotcha, worth knowing before touching `exercises.js` again:** most exercise-copy fields (`brief`, `predict`, `paths`, `change`, `counter`) are plain object literals built once when the script loads. A field like `label: fmtLen(60)` bakes in whichever unit was active at page load and **never updates again** — no error, just silent staleness. Any field whose text embeds a converted length must be a **getter** (`get label() { return \`...${fmtLen(60)}...\`; }`), not a plain string, so it re-evaluates on every read. Fields inside functions that are already called fresh per render (`outcome()`, `features()`, the `eNMainScene`/`eNCounterScene` scene functions) don't need this — they're naturally reactive.

A code-review pass (8-angle diff review, medium effort) on the first cut of this feature caught exactly this failure mode live in the field: `paths.a.sub` in E1 and E4, an `outcome()` note in E4, and two `⌀20`-quoting strings in E4's counter-context had unconverted mm numbers sitting next to correctly-converted siblings. All fixed and re-verified with a Playwright pass showing consistent units across the same screen in inch mode. If a future edit adds a new unit-bearing string to these objects, check whether it needs `get`.

## Status: MVP complete

All four exercises (E1–E4) are authored, playable end-to-end, and QA'd in a real
browser at desktop and mobile widths. The app remains a vanilla static
HTML/CSS/JS artifact — no backend, no build step, no solver, no Onshape bridge.

## What changed in this session

Starting point: E1 playable, E2–E4 locked placeholders (`available: false`).

- **E2 — One source of truth** (mirror, don't maintain twins), authored in full:
  - Main scene: a 160 mm bracket with two mounting holes whose spacing changes
    80→140 mm. Path B (two independent dimensions) plays the classic miss — you
    edit the left dimension, the forgotten right one glows red and the hole
    lands up to 30 mm short of its intent mark. Path A (sketch mirror) keeps
    the pair symmetric at every spacing. (Letters flipped in the 2026-07-03
    polish batch below — mirror moved from B to A.)
  - Counter-context: same plate, but the left hole sits over a glued-down
    sensor and the right one follows a connector the client keeps moving.
    Mirroring now drags the sensor hole off its pad — independence is the
    intent.
- **E3 — Pin it down** (fully define), authored in full:
  - Main scene: a five-line tab profile that looks identical either way. A
    "pull on the apex" slider tugs the sketch: the fully defined version
    (black, dimensioned) doesn't give; the loose version (blue, per Onshape's
    vocabulary) squirms up to 27 mm off the ghosted drawing with a visible
    pull arrow and drift line.
  - Counter-context: a ten-minute-old concept sketch. Fully defined refuses to
    explore ("nothing budges"); loose morphs freely between two pre-authored
    proportion variants. Slack matched to intent.
  - Note: at the time of authoring, this was the one exercise where the
    intent path was option **A** — since the 2026-07-03 polish batch also
    moved E2's intent path to **A**, that's no longer unique to E3, which is
    the point: option letters no longer correlate with "intent" anywhere.
- **E4 — Link what belongs together** (relate, don't hardcode), authored in
  full:
  - Main scene: box + lid cross-section. Box grows 100→160 mm. The hardcoded
    104 mm lid goes flush, then the box sticks out past it with red-hatched
    exposed-cavity regions and a "mm short" dimension. The linked lid
    (= box width + 4) holds its 2 mm overhang at every size.
  - Counter-context: a panel hole for a standard ⌀20 mm push-button switch.
    Linking the hole to the panel width scales it to ⌀40 and the switch swims
    in it; the typed ⌀20 is correct because the reference is a standard, not a
    neighbor.
- `app.js`: the two step-gating hint strings ("drag the width first…") were
  E1-specific hardcoded copy; they now read from `ex.change.hint` /
  `ex.counter.hint` with generic fallbacks. E1's original lines moved into its
  content object. No other player changes were needed — E1's loop generalized
  cleanly.
- `style.css`: added scene vocabulary for the new exercises — `.part.is-loose`
  (Onshape blue for under-defined entities), `.part.alt` (lid fill),
  `.pull-line`, `.offline` (drift indicator), `.gap-bad` (exposed cavity),
  `.switch-part`/`.switch-mark`, and `bad`/`accent` scene-label tints.

All four exercises follow the E1 template exactly: intent brief → light
predict tap → choose → change-request slider with pre-authored outcomes →
toggle + side-by-side compare → takeaway → required counter-context with its
own slider and scheme toggle. No counter-context is a placeholder.

## What changed in this batch (2026-07-03 polish pass)

Three small, targeted fixes on top of the completed MVP:

- **E2 choice order flipped.** Every exercise before this one happened to put
  the "intent" strategy under option **B**, which risked training "always
  pick B" instead of actually reading the two schemes. In `exercises.js`,
  E2's mirror strategy ("Sketch one hole, mirror it") is now path **A** and
  the two-independent-dimensions strategy is now path **B** — in the predict
  answer, the `paths` object, both `outcome()` functions, both `features()`
  functions, `e2MainScene`, `e2CounterScene`, and the counter's
  `defaultPath`/`pathLabels`. All copy text is unchanged; only which letter
  it sits under moved. Confirmed `app.js` never assumed a fixed letter→kind
  mapping — it always reads `ex.paths[p]` / `ex.predict.answer` generically,
  so no player-logic changes were needed.
- **Mobile compare-pane label legibility.** `style.css` gained a
  `@media (max-width: 480px)` rule that bumps `.compare .scenelabel`,
  `.compare .ghost-label`, `.compare .intent-label` (10px → 12px) and
  `.compare .dimtext` (11px → 13px). Compare panes render the same fixed
  520×300 SVG viewBox at a smaller on-screen width than the single-view
  scene does, so their labels were disproportionately tight at narrow
  widths — this only touches text inside `.compare`, so the single-view
  scene and desktop compare view are unaffected.
- **First-visit cue on the home screen.** In `app.js`, when no exercise has
  been completed yet, Exercise 1's action link reads "start here →" instead
  of "start →"; the other three still read the plain "start →". Once any
  exercise is marked done, all four revert to "start →". Text-only change,
  same `.ex-status` styling.

Verified with a real-Chromium Playwright pass (`file://` cold load) at
1400×900 and 390×844: E2 plays end-to-end after the flip (A/mirror = good,
B/two-copies = the forgotten-hole "mm short" failure; counter-context A/
mirror = the sensor-hole-dragged failure, B/two-copies = holds), the home
screen shows "start here →" on E1 only and reverts after completing an
exercise, zero console/page errors at both widths, and no horizontal
overflow at 390px.

## Design / stack choices (unchanged from the recovered session)

- Register: quiet product UI that mirrors CAD software chrome; the consequence
  moments carry the energy.
- Stack: vanilla HTML/CSS/JS — static, hand-authored, no build step.
- Predict friction: light "which do you think?" tap (PRD §11.5). Upgrading to
  a fuller commit-a-guess later only touches `railPredict()` in `app.js`.
- Scene model: pre-authored SVG states driven by a slider; no solver.

## QA notes (2026-07-03)

Automated Playwright run against a real Chromium, `file://` cold load, at
1400×900 (desktop) and 390×844 (mobile). Full pass at both widths:

- E1–E4 all appear startable on the home screen and complete from cold load.
- Continue stays disabled until the change slider moves; the prediction chip
  reveals past ~55% travel; compare mode shows two panes with per-path outcome
  chips; the counter-context slider and scheme toggle work in every exercise;
  the moral stays hidden until the counter slider moves.
- Completing each exercise marks it done on the home screen; Reset progress
  clears `cad-gym.v1` and returns all four to startable.
- No horizontal overflow at 390 px; compare panes stack vertically.
- Zero console/page errors from the app itself. The only console error in the
  sandboxed QA environment was the Google Fonts stylesheet being blocked by
  that sandbox's network policy (`fonts.googleapis.com`, ERR_CONNECTION_RESET)
  — environmental, not an app bug; font stacks fall back to system fonts and
  the page is fully usable. Worth a one-time re-check on a normal connection
  after deploy.
- Visual spot-checks (screenshots reviewed): each exercise's failure state is
  visually undeniable — red off-dimensions against blue dashed intent marks in
  E1/E2, the blue sketch squirming off its ghosted drawing in E3, the box
  outgrowing its lid / the switch swimming in its hole in E4.

## What remains (post-MVP / v2 candidates)

- **Human final review: cleared 2026-07-09.** Justin played E1–E4 end-to-end
  and said "yes, ship it." Predict-friction stays as the light tap; no
  `railPredict()` change. See `_planning/FABLE-PROMPT-2026-07-09.md` for the
  next thread's build order.
- Deploy target: GitHub Pages, confirmed ready as-is (static root, relative
  paths, hash routing), now authorized. One-time post-deploy check: fonts
  load on a normal connection (the sandboxed QA box couldn't reach Google
  Fonts once).
- v2 items: scoped with recommendations and decision points in
  `_planning/V2-SCOPE.md` (bridge cards → E5, in that order, now that
  predict-friction and deploy are both resolved).

## QA checklist (verified this session)

- [x] E1–E4 appear as startable exercises on the home screen.
- [x] Each exercise can be completed from cold load.
- [x] The prediction chip appears after dragging far enough.
- [x] The continue button remains disabled until the learner has moved the change slider.
- [x] Compare mode shows both paths side by side.
- [x] The counter-context slider and scheme toggle work.
- [x] Completing an exercise marks it done on the home screen.
- [x] Reset progress clears `cad-gym.v1`.
- [x] Desktop width has no console errors or incoherent overlap.
- [x] Mobile width has no horizontal overflow or clipped controls.

### 2026-07-13-2159 — desktop cloud-lineage reconciliation — Codex
- Fast-forwarded the checked-out `codex/reliability-fable-handoff` branch and local `main` to current `origin/main` (`147ca92`), preserving the pre-existing `_planning/FABLE-PROMPT-2026-07-05.md` edit.
- The checkout now contains the merged v2/E5 and QA work; the old remote feature-branch upstream still points behind this merged state.
- No project code was edited, committed, or pushed during reconciliation.

### 2026-07-16 — v3 merged to main and pushed — Devin CLI (Fable)
- Merged `claude/sub-agent-setup-favz3d` (all three approved v3 items:
  share/OG polish, completion recap, E6 "Put it downstream") into `main`
  and pushed, at Justin's explicit direction during a repo-wide sync
  sweep. QA re-run locally pre-merge: **282/282 PASS** at both 1400×900
  and 390×844, zero real console errors.
- Note on the standing gate: the 07-13 round held this branch for
  Justin's playthrough of E6 and the recap. Justin ordered the merge, so
  the gate is cleared by his call — but the playthrough itself may not
  have happened yet. **Next steps, in order:**
  1. Justin plays E6 and the all-done recap on the live Pages site
     (https://lpcode808.github.io/CAD-Intuition-Gym/) and flags any
     copy/scene fixes as a follow-up round.
  2. One-time check that `og-preview.png` unfurls correctly at its
     absolute URL (a card-validator or a paste into a chat client).
  3. No E7+ or new scope without Justin's sign-off (standing rule).
     v4 scoping, if any, should wait for his playthrough feedback.
- The app is now six exercises, live from `main`. `_planning/V3-SCOPE.md`
  carries the matching status note.
