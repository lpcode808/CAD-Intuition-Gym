/* svg.js — tiny SVG helpers for the pre-authored scenes.
   There is no solver here, on purpose: every scene is a hand-choreographed
   function of (t, path), so the gotcha lands exactly where we aimed it. */
'use strict';

const SVGNS = 'http://www.w3.org/2000/svg';

function svgEl(name, attrs = {}, parent = null) {
  const node = document.createElementNS(SVGNS, name);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'text') node.textContent = v;
    else node.setAttribute(k, v);
  }
  if (parent) parent.appendChild(node);
  return node;
}

function clearNode(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

const lerp = (a, b, t) => a + (b - a) * t;

const SCENE_W = 520;
const SCENE_H = 300;
const MM = 1.6; // px per mm — one scale for every exercise keeps proportions honest

/* ---------------------------------------------------------------- units
   Every scene is authored in mm — that stays the source of truth for all
   geometry. The unit toggle only changes how a length is *printed*. */

const UNIT_KEY = 'cad-gym.unit';

// Cached in memory — a slider drag can call fmtLen() dozens of times per
// second, and localStorage reads are synchronous. Only localStorage itself
// is the source of truth across page loads; this variable just avoids
// re-reading it on every draw. Storage access is guarded because this read
// runs at script load — a locked-down classroom browser that blocks storage
// shouldn't take the whole app down, just forget the preference.
// Inches by default (the audience is US classrooms); a stored choice wins.
let cachedUnit = 'in';
try { if (localStorage.getItem(UNIT_KEY) === 'mm') cachedUnit = 'mm'; } catch { /* default in */ }

function getUnit() {
  return cachedUnit;
}
function setUnit(unit) {
  cachedUnit = unit === 'in' ? 'in' : 'mm';
  try { localStorage.setItem(UNIT_KEY, cachedUnit); } catch { /* session-only */ }
}
function toggleUnit() {
  setUnit(getUnit() === 'in' ? 'mm' : 'in');
}

const MM_PER_IN = 25.4;

/* Format a millimeter quantity in whichever unit the toggle is set to. */
function fmtLen(mm, { mmDecimals = 0, inDecimals = 2 } = {}) {
  const snap = (x) => Math.round(x * 1e9) / 1e9;
  return getUnit() === 'in'
    ? `${snap(mm / MM_PER_IN).toFixed(inDecimals)} in`
    : `${snap(mm).toFixed(mmDecimals)} mm`;
}

/* A scene viewport: grid background + a stage group that scenes draw into. */
let sceneSvgId = 0;

function makeSceneSvg() {
  const id = ++sceneSvgId;
  const gridId = `grid-${id}`;
  const hatchId = `hatch-${id}`;
  const svg = svgEl('svg', {
    viewBox: `0 0 ${SCENE_W} ${SCENE_H}`,
    class: 'scene',
    role: 'img',
    'aria-label': 'CAD modeling consequence scene',
  });
  const defs = svgEl('defs', {}, svg);

  const grid = svgEl('pattern', {
    id: gridId, width: 16, height: 16, patternUnits: 'userSpaceOnUse',
  }, defs);
  svgEl('path', { d: 'M 16 0 H 0 V 16', class: 'grid-line' }, grid);

  const hatch = svgEl('pattern', {
    id: hatchId, 'data-pattern': 'hatch', width: 7, height: 7,
    patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)',
  }, defs);
  svgEl('line', { x1: 0, y1: 0, x2: 0, y2: 7, class: 'hatch-line' }, hatch);

  svgEl('rect', { x: 0, y: 0, width: SCENE_W, height: SCENE_H, fill: `url(#${gridId})` }, svg);
  const stage = svgEl('g', {}, svg);
  return { svg, stage };
}

/* Horizontal linear dimension: extension lines from the geometry (ext1/ext2 are
   the y-coords being measured from), a dimension line at y, arrowheads, label. */
function dimH(parent, { x1, x2, y, ext1 = null, ext2 = null, label = '', cls = '' }) {
  const g = svgEl('g', { class: `dim ${cls}`.trim() }, parent);
  const a = Math.min(x1, x2);
  const b = Math.max(x1, x2);
  if (ext1 !== null) svgEl('line', { x1: x1, y1: ext1, x2: x1, y2: y, class: 'ext' }, g);
  if (ext2 !== null) svgEl('line', { x1: x2, y1: ext2, x2: x2, y2: y, class: 'ext' }, g);
  svgEl('line', { x1: a, y1: y, x2: b, y2: y, class: 'dimline' }, g);
  if (b - a > 18) {
    svgEl('path', { d: `M ${a} ${y} l 7 -2.6 v 5.2 z`, class: 'arrowhead' }, g);
    svgEl('path', { d: `M ${b} ${y} l -7 -2.6 v 5.2 z`, class: 'arrowhead' }, g);
  }
  if (label) {
    svgEl('text', {
      x: (a + b) / 2, y: y - 4.5, class: 'dimtext', 'text-anchor': 'middle', text: label,
    }, g);
  }
  return g;
}

/* Vertical linear dimension: extension lines from the geometry (ext1/ext2 are
   the x-coords being measured from), a dimension line at x, arrowheads, label.
   labelSide 'left' puts the label left of the line, for a line that sits
   just outside the part's left edge. */
function dimV(parent, { y1, y2, x, ext1 = null, ext2 = null, label = '', cls = '', labelSide = 'right' }) {
  const g = svgEl('g', { class: `dim ${cls}`.trim() }, parent);
  const a = Math.min(y1, y2);
  const b = Math.max(y1, y2);
  if (ext1 !== null) svgEl('line', { x1: ext1, y1: y1, x2: x, y2: y1, class: 'ext' }, g);
  if (ext2 !== null) svgEl('line', { x1: ext2, y1: y2, x2: x, y2: y2, class: 'ext' }, g);
  svgEl('line', { x1: x, y1: a, x2: x, y2: b, class: 'dimline' }, g);
  if (b - a > 18) {
    svgEl('path', { d: `M ${x} ${a} l -2.6 7 h 5.2 z`, class: 'arrowhead' }, g);
    svgEl('path', { d: `M ${x} ${b} l -2.6 -7 h 5.2 z`, class: 'arrowhead' }, g);
  }
  if (label) {
    const left = labelSide === 'left';
    svgEl('text', {
      x: left ? x - 5 : x + 5, y: (a + b) / 2 + 3.5, class: 'dimtext', 'text-anchor': left ? 'end' : 'start', text: label,
    }, g);
  }
  return g;
}

/* Vertical dash-dot construction centerline — classic drafting vocabulary. */
function centerlineV(parent, x, y1, y2, cls = '') {
  return svgEl('line', { x1: x, y1: y1, x2: x, y2: y2, class: `centerline ${cls}`.trim() }, parent);
}

/* Intent marker: a dashed crosshair showing where the intent says something
   must live. Deviation from this mark is the whole show. */
function intentMark(parent, x, y, label = '', labelDy = 34) {
  const g = svgEl('g', { class: 'intent' }, parent);
  svgEl('circle', { cx: x, cy: y, r: 12, class: 'intent-ring' }, g);
  svgEl('line', { x1: x - 18, y1: y, x2: x + 18, y2: y, class: 'intent-line' }, g);
  svgEl('line', { x1: x, y1: y - 18, x2: x, y2: y + 18, class: 'intent-line' }, g);
  if (label) {
    svgEl('text', { x: x, y: y + labelDy, class: 'intent-label', 'text-anchor': 'middle', text: label }, g);
  }
  return g;
}

function sceneLabel(parent, x, y, text, cls = '', anchor = 'middle') {
  return svgEl('text', {
    x, y, class: `scenelabel ${cls}`.trim(), 'text-anchor': anchor, text,
  }, parent);
}

/* ---------------------------------------------------------------- feature tree
   E5's and E6's consequences live partly in the feature tree, so the tree is drawn
   inside the scene itself (each compare pane needs its own copy — the left
   Features panel can only show one). Rows: { label, state } where state is
   '' | 'active' (open in the editor right now) | 'error' (fails to rebuild —
   Onshape's red; never for a feature that rebuilds but lands in the wrong place).
   Returns one { x, y } anchor per row (right edge, mid-height) so a leader
   line can tie the edited row to the geometry it puts on the table. */
function featureTree(parent, x, y, rows, note = '') {
  const ROW_W = 146, ROW_H = 21, GAP = 4;
  const svg = parent.ownerSVGElement;
  if (svg) {
    svg._ftreeRows = rows;
    svg._ftreeNote = note;
  }
  const g = svgEl('g', { class: 'ftree' }, parent);
  sceneLabel(g, x, y - 8, 'feature tree', 'muted', 'start');
  const anchors = rows.map((row, i) => {
    const ry = y + i * (ROW_H + GAP);
    const state = row.state ? ` is-${row.state}` : '';
    const r = svgEl('g', { class: `ftree-row${state}` }, g);
    svgEl('rect', { x, y: ry, width: ROW_W, height: ROW_H, rx: 4, class: 'ftree-box' }, r);
    svgEl('rect', { x: x + 7, y: ry + ROW_H / 2 - 3, width: 6, height: 6, rx: 1.5, class: 'ftree-dot' }, r);
    svgEl('text', { x: x + 19, y: ry + ROW_H / 2 + 3.5, class: 'ftree-text', text: row.label }, r);
    if (row.state === 'error') {
      svgEl('text', { x: x + ROW_W - 10, y: ry + ROW_H / 2 + 3.5, class: 'ftree-glyph', 'text-anchor': 'middle', text: '!' }, r);
    }
    return { x: x + ROW_W, y: ry + ROW_H / 2 };
  });
  if (note) {
    sceneLabel(g, x, y + rows.length * (ROW_H + GAP) + 12, note, 'muted', 'start');
  }
  return anchors;
}

/* Curved leader tying an edited tree row to its edit scope in the geometry. */
function leaderLine(parent, x1, y1, x2, y2) {
  const mx = (x1 + x2) / 2;
  return svgEl('path', { d: `M ${x1} ${y1} C ${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`, class: 'leader' }, parent);
}

/* ---------------------------------------------------------------- everyday layer
   An optional skin over the same scenes: the part drawn as the everyday
   thing it stands for, reacting to the same (t, path) — a plank that tips, a
   screw that misses its stud. The CAD drawing stays on top as the trace.
   Still no solver: every reaction is hand-choreographed like the scenes.
   Each exercise opts in with `everyday: { thing, fill, trace?, under, over }`
   (and the same on its counter); under() draws beneath the CAD scene, over()
   on top of it. Colors come from the .ed-* classes in style.css. */

const LAYER_KEY = 'cad-gym.layer';

let cachedLayer = 'cad';
try { if (localStorage.getItem(LAYER_KEY) === 'everyday') cachedLayer = 'everyday'; } catch { /* default cad */ }

function getLayer() {
  return cachedLayer;
}
function setLayer(layer) {
  cachedLayer = layer === 'everyday' ? 'everyday' : 'cad';
  try { localStorage.setItem(LAYER_KEY, cachedLayer); } catch { /* session-only */ }
}

/* Full-bleed background (wall, sky, desk…) — covers the CAD grid. */
function edBackdrop(parent, cls = 'ed-wall') {
  return svgEl('rect', { x: 0, y: 0, width: SCENE_W, height: SCENE_H, class: cls }, parent);
}

/* A screw head seen from the front: disc + slot. tone: '' | 'good' | 'bad'. */
function edScrew(parent, x, y, tone = '', r = 6) {
  const g = svgEl('g', { class: `ed-screw ${tone}`.trim() }, parent);
  svgEl('circle', { cx: x, cy: y, r, class: 'ed-screw-head' }, g);
  svgEl('line', { x1: x - r * 0.6, y1: y - r * 0.35, x2: x + r * 0.6, y2: y + r * 0.35, class: 'ed-screw-slot' }, g);
  return g;
}

/* What the real object does, in plain words. tone: '' | 'good' | 'bad' | 'muted'. */
function edSay(parent, x, y, text, tone = '', anchor = 'middle') {
  return svgEl('text', { x, y, class: `ed-say ${tone}`.trim(), 'text-anchor': anchor, text }, parent);
}
