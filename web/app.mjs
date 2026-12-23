import { BgmPlayer, cue } from './bgm.mjs';
import { coachTick, forget, skip, teach, tellOnce, wasRead } from './coach.mjs';
import { drawFreeMeter, drawMeter } from './hud.mjs';
import { getLang, obs, obsWith, setLang } from './i18n.mjs';
import { STAR_LY, setBar, setMark, setPips } from './icons.mjs';
import { FIRSTS, LESSONS } from './lessons.mjs';
import { startOrbits } from './orbits.mjs';
import createRider from './physics.mjs';
import { clearReach, reach } from './reach.mjs';
import { startSky } from './sky.mjs';
import { NAMES, SCENES, UI } from './story.mjs';

/** @typedef {import('./physics.mjs').RiderModule} RiderModule */
/** @typedef {import('./story.mjs').Words} Words */
/** @typedef {import('./story.mjs').Line} Line */
/** @typedef {import('./story.mjs').Scene} Scene */
/**
 * An element of the page; every id used here is in web/index.html.
 * @param {string} id
 * @returns {HTMLElement}
 */
const $ = (id) => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`#${id} is missing from the page`);
  return el;
};
/**
 * An element of the page that must be of the given kind.
 * @template {HTMLElement} T
 * @param {string} id
 * @param {new () => T} kind
 * @returns {T}
 */
const element = (id, kind) => {
  const el = $(id);
  if (!(el instanceof kind)) throw new Error(`#${id} is not a ${kind.name}`);
  return el;
};
/** @param {string} id */
const buttonById = (id) => element(id, HTMLButtonElement);
/**
 * The first child node of an element (a button's label text).
 * @param {HTMLElement} el
 */
const firstNode = (el) => {
  const node = el.firstChild;
  if (!node) throw new Error(`#${el.id} is empty`);
  return node;
};
/**
 * The first child element of a container (the first answer of a scene).
 * @param {HTMLElement} el
 */
const firstElement = (el) => {
  const child = el.firstElementChild;
  if (!(child instanceof HTMLElement)) throw new Error(`#${el.id} has no element`);
  return child;
};
/** The label over the spacetime diagram. */
const sceneLabel = () => {
  const el = document.querySelector('.scene-label');
  if (!(el instanceof HTMLElement)) throw new Error('.scene-label is missing from the page');
  return el;
};
/**
 * The named numbers of a C reader, in the order of its enum.
 * @template {string} K
 * @param {readonly K[]} keys
 * @param {(field: number) => number} value
 * @returns {Record<K, number>}
 */
const readFields = (keys, value) =>
  /** @type {Record<K, number>} */ (Object.fromEntries(keys.map((name, i) => [name, value(i)])));
/** @type {RiderField[]} */
const names = [
  'tau',
  't',
  'x',
  'v',
  'gamma',
  'phi',
  'thrust',
  'mode',
  'steps',
  'dest',
  'arrived',
  'halfTau',
  'dtau',
  'trail',
  'done',
  'gap',
  'maxV',
];
const scene = element('scene', HTMLCanvasElement),
  plot = element('plot', HTMLCanvasElement);
const sky = new Image(),
  rider = new Image(),
  twin = new Image();
sky.src = 'art/deep-sky.jpg';
rider.src = 'art/rider-portrait.png';
twin.src = 'art/twin-portrait.png';
const STEPS_PER_TICK = 2,
  TICK = 1 / 60;
const C = {
  world: '#e69f00',
  cone: '#56b4e9',
  star: '#f0e442',
  now: '#cc79a7',
  earth: '#009e73',
  ink: '#c9cfe3',
};
/** Dictionary keys (web/i18n.mjs) of the mode names and the experiment notes, by C mode (C1 #111). */
const modeNames = ['modeFlight', 'modeDemo'];
const notes = ['noteFlight', 'noteDemo'];
/** @type {RiderModule} */
let engine;
/** @type {RiderState} */
let state;
let paused = true,
  last = 0,
  accumulator = 0,
  held = 0;
/** @type {{tau: number, t: number}[]} */
let samples = [];
/** @type {number[][]} */
let trail = [];
// The story (mode 2): the C trip of src/courier.c. Field names follow enum CourierValue in src/courier.h.
/** @type {CourierField[]} */
const storyNames = [
  'x',
  't',
  'tau',
  'v',
  'gamma',
  'phi',
  'fuel',
  'red',
  'leg',
  'scene',
  'banner',
  'failures',
  'from',
  'target',
  'range',
  'brake',
  'brakeRead',
  'wobble',
  'cue',
  'echo',
  'gate',
  'calibrated',
  'call',
  'turned',
  'ending',
  'loud',
  'heavy',
  'command',
  'redLine',
  'held',
  'holdNeed',
  'leak',
  'drift',
  'gap',
];
/** @type {[number, Words][]} */
const MARKERS = [
  [0.8, { en: 'Gate', ja: 'ゲート' }],
  [2.0, { en: 'Depot · Midway', ja: '補給所 · 中間ブイ' }],
];
let story = false,
  shownScene = -2;
/** The story trip's C values; read by reset(2) before any use (every use is behind `story`). @type {Record<CourierField, number>} */
let cs;
/** @type {number[][]} */
let storyTrail = [];
/** @type {HeavyRow[]} */
let heavyLog = [];
/** Counts of the C trip's cleared legs and failures already shown (#103). */
let shownLoud = 0,
  shownFailures = 0;
/** @type {{kind: 'ok' | 'fail', leg: number, scene: string | null}[]} */
let reachLog = [];
/** #133 A4: the free flight or the 1 g demo arrival has already covered the diagram (once per run). */
let shownArrived = false;
/** @type {'en' | 'ja'} */
let lang = new URLSearchParams(location.search).get('lang') === 'ja' ? 'ja' : 'en';
/**
 * @template {keyof typeof UI.en} K
 * @param {K} key
 */
const t$ = (key) => UI[lang][key];
const readStory = () => readFields(storyNames, (i) => engine._cw_value(i));
/**
 * The view of the story trip in the observatory's terms: position, both clocks and the engine's direction.
 * @returns {RiderState}
 */
function storyView() {
  const dir =
    cs.command === 1
      ? Math.sign(cs.range) || 1
      : cs.command === 2 && cs.phi
        ? -Math.sign(cs.phi)
        : 0;
  return {
    ...cs,
    mode: 2,
    dest: 4.2,
    thrust: cs.drift > 0 || cs.held > 0 || cs.fuel <= 0 ? 0 : dir,
    done: cs.leg >= 5,
    arrived: cs.leg >= 5,
    steps: storyTrail.length,
    trail: storyTrail.length,
    halfTau: 0,
    dtau: 0.001,
    maxV: 0,
  };
}
const read = () => readFields(names, (i) => engine._rr_value(i));
const overshot = () => state.x > state.dest + 0.05;

function pull() {
  if (story) {
    cs = readStory();
    state = storyView();
    trail = storyTrail;
    return;
  }
  state = read();
  trail = Array.from({ length: state.trail }, (_, i) => [
    engine._rr_trail_x(i),
    engine._rr_trail_t(i),
  ]);
}
function sample() {
  samples.push({ tau: state.tau, t: state.t });
}
function reset(mode = 0, run = false) {
  story = mode === 2;
  held = 0;
  storyTrail = [];
  heavyLog = [];
  shownLoud = shownFailures = 0;
  shownArrived = false;
  reachLog = [];
  clearReach();
  shownScene = -2;
  document.body.dataset.mode = story ? 'story' : 'flight';
  if (story) {
    engine._cw_reset();
    cs = readStory();
    storyTrail.push([cs.x, cs.t]);
  } else engine._rr_reset(mode);
  pull();
  paused = !run;
  accumulator = 0;
  samples = [];
  sample();
  showScene();
  render();
}
/** @param {number} sign */
function setThrust(sign) {
  if (!engine || (state.mode !== 0 && !story) || (story && cs.scene >= 0)) return;
  held = sign;
  if (!story) engine._rr_thrust(sign);
  if (sign) burned = true;
  if (sign && paused && !state.done) {
    paused = false;
    accumulator = 0;
  }
  pull();
  render();
}
function togglePause() {
  if (!engine || state.done || (story && cs.scene >= 0)) return;
  paused = !paused;
  accumulator = 0;
  render();
}
$('pause').onclick = togglePause;
$('reset').onclick = () => reset(0);
$('demo').onclick = () => reset(1, true);
$('story').onclick = () => reset(2, false);
$('lang').onclick = () => {
  lang = lang === 'en' ? 'ja' : 'en';
  shownScene = -2;
  if (engine) {
    showScene();
    render();
  } else applyLang();
  // The black-hole and sky cards (#109) follow the page language.
  orbits?.rerender();
  skyPanel?.rerender();
};
/** @type {[string, number][]} */
const thrustButtons = [
  ['accel', 1],
  ['decel', -1],
];
for (const [id, sign] of thrustButtons) {
  const button = $(id);
  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    button.setPointerCapture?.(event.pointerId);
    setThrust(sign);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    button.addEventListener(type, () => {
      if (held === sign) setThrust(0);
    });
  button.addEventListener('contextmenu', (event) => event.preventDefault());
}
document.addEventListener('keydown', (event) => {
  if (
    !engine ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    (event.target instanceof Element && event.target.matches('input,textarea,select'))
  )
    return;
  const key = event.key.toLowerCase();
  if (!['w', 's', 'p', 'r'].includes(key)) return;
  event.preventDefault();
  if (event.repeat) return;
  if (key === 'p') return togglePause();
  if (key === 'r') return reset(story ? 2 : 0);
  setThrust(key === 'w' ? 1 : -1);
});
document.addEventListener('keyup', (event) => {
  const key = event.key.toLowerCase();
  if ((key === 'w' && held === 1) || (key === 's' && held === -1)) setThrust(0);
});
const stop = () => {
  if (held) setThrust(0);
  paused = true;
  accumulator = 0;
  if (engine) render();
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop();
});
window.addEventListener('blur', stop);

// On a phone (narrow, short or touch-first screen) every canvas label is at least 14 CSS px.
const phone = matchMedia('(max-width:720px),(max-height:500px),(pointer:coarse)');
/** @param {number} desktop */
const textPx = (desktop) => (phone.matches ? Math.max(14, desktop) : desktop);
/** @type {DrawnText[]} */
let canvasTexts = [];
/** @param {HTMLCanvasElement} canvas */
function canvasSize(canvas) {
  const bounds = canvas.getBoundingClientRect(),
    dpr = Math.min(devicePixelRatio || 1, 2);
  // Floor, not round: a backing store larger than the box would shrink every drawn text below its CSS px.
  const w = Math.floor(bounds.width * dpr),
    h = Math.floor(bounds.height * dpr);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error(`#${canvas.id} has no 2D context`);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: bounds.width, h: bounds.height };
}
/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {HTMLImageElement} img
 * @param {number} w
 * @param {number} h
 */
function cover(ctx, img, w, h) {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  ctx.drawImage(
    img,
    (w - img.naturalWidth * scale) / 2,
    (h - img.naturalHeight * scale) / 2,
    img.naturalWidth * scale,
    img.naturalHeight * scale,
  );
}
/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {HTMLImageElement} img
 * @param {number} x
 * @param {number} y
 * @param {number} r
 * @param {string} ring
 */
function portrait(ctx, img, x, y, r, ring) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.closePath();
  ctx.fillStyle = '#f4efe2';
  ctx.fill();
  if (img.complete && img.naturalWidth) {
    ctx.clip();
    ctx.drawImage(img, x - r, y - r, 2 * r, 2 * r);
  }
  ctx.restore();
  ctx.strokeStyle = ring;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.stroke();
}
/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x0
 * @param {number} y0
 * @param {number} x1
 * @param {number} y1
 */
function line(ctx, x0, y0, x1, y1) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
}

// ------------------------------------------------------------------ the story: scenes and readouts
function applyLang() {
  if (getLang() !== lang) {
    setLang(lang);
    setMuted(muted);
  }
  $('lang').textContent = t$('lang');
  // C3 (#113): the cue over the pinned choices follows the page language (set after setLang above).
  $('story-options').dataset.more = obs('storyMore');
  $('lang').lang = lang === 'en' ? 'ja' : 'en';
  $('lang').setAttribute('aria-label', t$('langLabel'));
  $('story-label').textContent = t$('storyButton');
  $('story-eyebrow').textContent = t$('storyEyebrow');
  $('story-note').textContent = t$('storyNote');
  /** @type {[string, 'tank' | 'red' | 'failures' | 'marker' | 'brakeRead' | 'echo'][]} */
  const labels = [
    ['l-tank', 'tank'],
    ['l-red', 'red'],
    ['l-failures', 'failures'],
    ['l-marker', 'marker'],
    ['l-brake', 'brakeRead'],
    ['l-echo', 'echo'],
  ];
  for (const [id, key] of labels) $(id).textContent = t$(key);
  $('u-red').textContent = t$('yr');
  $('u-range').textContent = $('u-brake').textContent = $('meter-ly').textContent = t$('ly');
}
/**
 * @param {Scene} s
 * @returns {Line[]}
 */
function storyLines(s) {
  if (s.endings) return s.endings[cs.ending === 0 ? 0 : 1].map((line) => ['', line]);
  return (s.lines ?? []).filter(
    ([, , when]) => !when || (when === 'calibrated') === Boolean(cs.calibrated),
  );
}
function showScene() {
  const box = $('story-scene'),
    index = story && cs ? cs.scene : -1;
  if (index === shownScene) return;
  shownScene = index;
  if (index < 0) {
    box.hidden = true;
    return;
  }
  const s = SCENES[index];
  if (held) setThrust(0);
  box.hidden = false;
  box.className = s.heavy ? 'heavy' : s.endings ? 'ending' : '';
  box.dataset.scene = s.id;
  // A heavy scene gets the screen to itself: no success layer left over from a moment just before.
  if (s.heavy) clearReach();
  if (s.heavy)
    heavyLog.push({
      id: s.id,
      banner: cs.banner,
      loud: cs.loud,
      bannerShown: !$('banner').hidden,
      reachShown: !$('reach').hidden,
    });
  $('story-title').textContent = s.title[lang];
  const text = $('story-text');
  text.replaceChildren();
  for (const [who, words] of storyLines(s)) {
    const p = document.createElement('p');
    if (who) {
      const b = document.createElement('b');
      b.textContent = NAMES[lang][who];
      b.className = who;
      p.append(b, ' ');
    } else p.className = 'narration';
    p.append(words[lang]);
    text.append(p);
  }
  if (s.endings) {
    const p = document.createElement('p');
    p.className = 'clocks';
    p.textContent = t$('clocks')(cs.tau, cs.t);
    text.append(p);
    text.append(tally());
  }
  if (s.note) {
    const p = document.createElement('p');
    p.className = 'note';
    p.textContent = s.note[lang];
    text.append(p);
  }
  const options = $('story-options');
  options.replaceChildren();
  s.options.forEach((label, option) => {
    const button = document.createElement('button');
    button.textContent = label[lang];
    if (!option) button.className = 'primary';
    button.onclick = () => answer(option);
    options.append(button);
  });
  if (s.endings) {
    const back = document.createElement('button');
    back.textContent = t$('toObservatory');
    back.onclick = () => reset(0);
    options.append(back);
  }
  $('banner').hidden = true;
  box.scrollTop = 0;
  firstElement(options).focus({ preventScroll: true });
  markMore();
}
/**
 * C3 (#113): the reading layer scrolls under the pinned choices. While words are still hidden below them, mark the
 * layer so the choices show a fade and a "more below" cue; reading to the end (or a taller screen) removes it.
 */
function markMore() {
  const box = $('story-scene');
  box.classList.toggle(
    'more',
    !box.hidden && box.scrollHeight - box.scrollTop - box.clientHeight > 4,
  );
}
$('story-scene').addEventListener('scroll', markMore, { passive: true });
new ResizeObserver(markMore).observe($('story-scene'));
// ------------------------------------------------------------------ the first-time walk-through (#106–#108)
/**
 * @param {string[]} targets
 * @param {import('./lessons.mjs').Words[]} words
 * @param {(() => boolean)[]} done
 * @returns {import('./coach.mjs').Step[]}
 */
const steps = (targets, words, done) =>
  words.map((w, i) => ({ target: targets[i], words: w, done: done[i] }));
// Each step waits for the C model to report your input; nothing here presses a control or sets a C value.
const flightSteps = steps(
  ['#accel', '#accel', '.clockcard.twin', '#decel', '#reset'],
  LESSONS.flight,
  [
    () => !story && state.mode === 0 && state.thrust > 0,
    () => !story && state.mode === 0 && state.thrust === 0 && state.v > 0.01,
    () => !story && state.gap > 0.05,
    () => !story && state.mode === 0 && state.thrust < 0,
    () => !story && state.mode === 0 && state.tau === 0,
  ],
);
const demoSteps = steps(['#demo', '#scene', '#pause', '#reset'], LESSONS.demo, [
  () => !story && state.mode === 1,
  () => !story && state.mode === 1 && state.v > 0.5,
  () => !story && state.mode === 1 && paused,
  () => !story && state.mode === 0,
]);
const storySteps = steps(['#story-options', '#accel', '#decel', '#meter'], LESSONS.story, [
  () => story && cs.scene < 0,
  () => story && cs.command === 1,
  () => story && cs.command === 2,
  () => story && (cs.loud >= 1 || cs.failures >= 1 || cs.scene >= 0),
]);
// ------------------------------------------------------------------ how to play (#110 B5)
/** @typedef {'flight' | 'demo' | 'story' | 'orbit' | 'sky'} LessonName */
/** @type {[LessonName, string, string][]} lesson, dictionary key of its name, the panel to bring into view */
const HOW_TO = [
  ['flight', 'htpFlight', '#scene'],
  ['demo', 'htpDemo', '#scene'],
  ['story', 'htpStory', '#scene'],
  ['orbit', 'htpOrbit', '#bh-orbit'],
  ['sky', 'htpSky', '#sky-view'],
];
let howToKey = '';
/** @param {LessonName} name */
const lessonRead = (name) =>
  name === 'orbit'
    ? Boolean(orbits?.read())
    : name === 'sky'
      ? Boolean(skyPanel?.read())
      : wasRead(name);
/**
 * Runs `name` once more: the coach forgets it for this tab and teaches it again when its panel is in use. Nothing
 * here touches a C value, the story's progress or the samples of the trip.
 * @param {LessonName} name
 * @param {string} panel
 */
function practise(name, panel) {
  if (name === 'orbit') orbits?.practise();
  else if (name === 'sky') skyPanel?.practise();
  else {
    forget(name);
    // The experiment's lesson comes after free flight's (teachTick): practising it keeps free flight read.
    if (name === 'flight') forget('demo');
  }
  document.querySelector(panel)?.scrollIntoView({ block: 'center' });
  howToKey = '';
  if (engine) render();
}
/** Builds the page once and repaints it only when the language or a lesson's read state changes. */
function paintHowTo() {
  const list = $('htp-list');
  const key = lang + HOW_TO.map(([name]) => (lessonRead(name) ? 1 : 0)).join('');
  if (key === howToKey) return;
  howToKey = key;
  list.replaceChildren(
    ...HOW_TO.map(([name, title, panel]) => {
      const box = document.createElement('article');
      box.className = 'htp-lesson';
      box.dataset.lesson = name;
      const h = document.createElement('h3');
      h.className = 'htp-name';
      h.textContent = obs(title);
      const read = lessonRead(name);
      const state = document.createElement('span');
      state.className = 'htp-state';
      state.dataset.read = String(read);
      state.textContent = obs(read ? 'htpRead' : 'htpUnread');
      const steps = document.createElement('ol');
      steps.className = 'htp-steps';
      for (const words of LESSONS[name]) {
        const li = document.createElement('li');
        li.textContent = words[lang];
        steps.append(li);
      }
      const again = document.createElement('button');
      again.type = 'button';
      again.className = 'htp-again';
      again.textContent = obs('htpAgain');
      again.onclick = () => practise(name, panel);
      box.append(h, state, steps, again);
      return box;
    }),
  );
}
function teachTick() {
  if (!engine) return;
  if (story) teach('story', storySteps);
  else if (!wasRead('flight')) teach('flight', flightSteps);
  else teach('demo', demoSteps);
  const now = performance.now();
  if (story) {
    if (cs.held > 0) tellOnce('hold', FIRSTS.hold, now);
    if (cs.fuel < cs.redLine) tellOnce('red', FIRSTS.red, now);
    if (cs.leak > 0) tellOnce('leak', FIRSTS.leak, now);
    if (cs.failures > 0) tellOnce('rescue', FIRSTS.rescue, now);
  }
  coachTick(lang, now, () => engine && render());
}
$('coach-skip').onclick = () => {
  skip();
  render();
};
/**
 * A3 (#105): the trip's gains and costs at Home, each one a C field of the trip (no number is worked out here).
 * Gains are green, costs amber; a rescue is listed as a cost, never as an achievement.
 */
function tally() {
  const words = t$('tally');
  const box = document.createElement('section');
  box.className = 'tally';
  const title = document.createElement('h4');
  title.className = 'tally-title';
  title.textContent = words.title;
  box.append(title);
  /** @type {['gain' | 'cost', string, string, string][]} */
  const rows = [
    ['gain', `${Math.min(cs.leg, 5)}/5`, '', words.legs],
    ['gain', cs.gap.toFixed(2), t$('yr'), words.gap],
    ['gain', cs.fuel.toFixed(2), '', words.fuel],
    ['cost', cs.red.toFixed(2), t$('yr'), words.red],
    ['cost', String(cs.failures), '', words.rescues],
  ];
  for (const [kind, value, unit, label] of rows) {
    const row = document.createElement('div');
    row.className = `tally-row ${kind}`;
    const big = document.createElement('strong');
    big.className = 'tally-value';
    big.textContent = value;
    const small = document.createElement('small');
    small.className = 'tally-unit';
    small.textContent = unit;
    const name = document.createElement('span');
    name.className = 'tally-name';
    name.textContent = label;
    row.append(big, small, name);
    box.append(row);
  }
  return box;
}
/** @param {number} option */
function answer(option) {
  if (!story || cs.scene < 0) return;
  if (SCENES[cs.scene].endings) {
    reset(2, false);
    return;
  }
  engine._cw_answer(option);
  pull();
  showScene();
  // A hold on the marker (the Gate's calibration, Kestrel's tanker) runs by itself; otherwise the clock waits for your first burn.
  paused = cs.scene >= 0 || !(cs.holdNeed > 0);
  accumulator = 0;
  render();
}
function storyStatus() {
  if (cs.leg >= 5) return SCENES[6].title[lang];
  const name = t$('leg')(cs.leg + 1, t$('legs')[cs.leg]);
  if (cs.drift > 0) return `${name} · ${t$('drifting')}`;
  if (cs.held > 0) return `${name} · ${t$('holding')(Math.max(0, cs.holdNeed - cs.held))}`;
  if (cs.cue) return t$('turnNow');
  if (cs.command === 1) return `${name} · ${t$('burning')}`;
  if (cs.command === 2) return `${name} · ${t$('braking')}`;
  if (Math.abs(cs.range) < 0.05 && Math.abs(cs.v) < 0.05) return `${name} · ${t$('onMark')}`;
  return `${name} · ${t$('coasting')(cs.v)}`;
}
/** @returns {import('./icons.mjs').StateTone} */
function flightTone() {
  if (story) {
    if (cs.leg >= 5) return 'arrived';
    if (cs.drift > 0 || (cs.fuel <= 0 && cs.leg < 5)) return 'out';
    if (paused) return 'paused';
    if (cs.command === 1) return 'burn';
    if (cs.command === 2) return 'brake';
    return 'coast';
  }
  if (state.arrived) return 'arrived';
  if (state.done) return 'out';
  if (paused) return state.steps ? 'paused' : 'ready';
  if (state.thrust > 0) return 'burn';
  if (state.thrust < 0) return state.v > 0 ? 'brake' : 'burn';
  return 'coast';
}
function renderStory() {
  $('s-fuel').textContent = cs.fuel.toFixed(2);
  $('fuel-row').dataset.red = String(cs.fuel < cs.redLine);
  $('fuel-bar').style.width = `${Math.min(100, (cs.fuel / 8) * 100)}%`;
  $('s-red').textContent = cs.red.toFixed(2);
  $('s-failures').textContent = String(cs.failures);
  setPips($('pips-failures'), cs.failures);
  $('s-range').textContent = Math.abs(cs.range).toFixed(2);
  $('s-brake').textContent = cs.brakeRead.toFixed(2);
  $('s-echo').textContent = !cs.echo
    ? cs.leg < 4
      ? '—'
      : t$('echoOff')
    : cs.call
      ? t$('echoOn')
      : t$('echoDust');
  // A1: a cleared leg covers the diagram; a failure only frames it. Heavy scenes raise neither (C clears the banner).
  if (cs.loud > shownLoud) {
    reach('ok', t$('banners')[1], t$('reached')(cs.leg, t$('legs')[cs.leg - 1] ?? ''));
    reachLog.push({ kind: 'ok', leg: cs.leg, scene: cs.scene >= 0 ? SCENES[cs.scene].id : null });
  } else if (cs.failures > shownFailures) {
    reach('fail', t$('banners')[cs.banner] || t$('banners')[2], t$('failed')(cs.failures));
    reachLog.push({ kind: 'fail', leg: cs.leg, scene: null });
  }
  shownLoud = cs.loud;
  shownFailures = cs.failures;
  const banner = $('banner');
  banner.textContent = t$('banners')[cs.banner] || '';
  banner.dataset.kind = cs.banner >= 2 ? 'fail' : 'ok';
  // A scene on screen always hides the banner; the C trip also clears it when a heavy scene opens.
  banner.hidden = !cs.banner || cs.scene >= 0;
  sceneLabel().hidden = cs.scene >= 0;
  // A2: the corner meter while a leg runs (hidden under a scene and at Home).
  drawMeter(cs, cs.scene < 0 && cs.leg < 5);
}

/* Spacetime diagram in the Earth frame: x in light-years across, Earth time t in years upwards. */
function drawScene() {
  const { ctx, w, h } = canvasSize(scene);
  ctx.clearRect(0, 0, w, h);
  if (sky.complete && sky.naturalWidth) cover(ctx, sky, w, h);
  else {
    ctx.fillStyle = '#141838';
    ctx.fillRect(0, 0, w, h);
  }
  ctx.fillStyle = '#0a0d20b0';
  ctx.fillRect(0, 0, w, h);
  const narrow = w < 560,
    big = phone.matches,
    left = big ? 40 : narrow ? 34 : 54,
    right = narrow ? 14 : 26,
    top = narrow ? 112 : 104,
    base = h - (big ? 52 : narrow ? 40 : 44);
  const axis = textPx(10),
    mark = textPx(11);
  canvasTexts = [
    { text: 'axis labels', px: axis },
    { text: 'clock labels', px: mark },
  ];
  const xMin = Math.min(-0.6, state.x - 0.6),
    xMax = Math.max(5.2, state.x + 0.6),
    tMax = Math.max(7, Math.ceil(state.t + 0.8));
  /** @param {number} x */
  const X = (x) => left + ((x - xMin) / (xMax - xMin)) * (w - left - right);
  /** @param {number} t */
  const Y = (t) => base - (t / tMax) * (base - top);
  // Grid, axes and units.
  ctx.font = `${axis}px system-ui`;
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#ffffff1c';
  const xStep = xMax - xMin > 9 ? 2 : 1,
    tStep = tMax > 14 ? 2 : 1;
  for (let x = Math.ceil(xMin / xStep) * xStep; x <= xMax; x += xStep)
    line(ctx, X(x), top, X(x), base);
  for (let t = 0; t <= tMax; t += tStep) line(ctx, left, Y(t), w - right, Y(t));
  ctx.strokeStyle = '#ffffff66';
  line(ctx, left, base, w - right, base);
  line(ctx, left, base, left, top);
  ctx.fillStyle = C.ink;
  ctx.textAlign = 'center';
  for (let x = Math.ceil(xMin / xStep) * xStep; x <= xMax; x += xStep)
    ctx.fillText(String(x), X(x), base + axis + 4);
  ctx.textAlign = 'right';
  ctx.fillText(obs('axisX'), w - right, base + 2 * axis + 10);
  for (let t = 0; t <= tMax; t += tStep) ctx.fillText(String(t), left - 6, Y(t) + axis / 3);
  ctx.textAlign = 'left';
  ctx.fillText(obs('axisT'), left + 4, top - 8);
  // Light cone of the departure event: light leaves Earth at t = 0 along x = t (and x = -t).
  ctx.strokeStyle = C.cone;
  ctx.setLineDash([7, 5]);
  ctx.lineWidth = 1.5;
  for (const sign of [1, -1]) {
    const tEnd = Math.min(tMax, sign > 0 ? xMax : -xMin);
    line(ctx, X(0), Y(0), X(sign * tEnd), Y(tEnd));
  }
  ctx.setLineDash([]);
  // Worldlines of Earth and the star (both at rest in this frame).
  ctx.lineWidth = 3;
  ctx.strokeStyle = C.earth;
  line(ctx, X(0), Y(0), X(0), top);
  ctx.strokeStyle = C.star;
  line(ctx, X(state.dest), Y(0), X(state.dest), top);
  ctx.fillStyle = C.star;
  ctx.beginPath();
  ctx.arc(X(state.dest), base, 6, 0, 2 * Math.PI);
  ctx.fill();
  ctx.fillStyle = '#f6f0a8';
  ctx.textAlign = 'center';
  ctx.fillText(obsWith('starLabel', { d: state.dest.toFixed(1) }), X(state.dest), top - 8);
  if (story) {
    // The trip's markers (at rest in this frame) and the marker of the current leg.
    ctx.setLineDash([3, 6]);
    ctx.lineWidth = 1.5;
    for (const [x, name] of MARKERS) {
      ctx.strokeStyle = Math.abs(cs.target - x) < 1e-9 ? '#ffffffcc' : '#ffffff55';
      line(ctx, X(x), Y(0), X(x), top);
      ctx.fillStyle = '#dfe3f5';
      ctx.fillText(name[lang], X(x), top - 8 - (x > 1 ? 0 : axis + 4));
    }
    ctx.setLineDash([]);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(X(cs.target), Y(state.t), 9, 0, 2 * Math.PI);
    ctx.stroke();
  }
  // The rocket's "now": events with the same ship time, t' = const, i.e. t − t0 = v (x − x0).
  /** @param {number} x */
  const nowAt = (x) => state.t + state.v * (x - state.x);
  ctx.strokeStyle = C.now;
  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 1.5;
  line(ctx, X(xMin), Y(nowAt(xMin)), X(xMax), Y(nowAt(xMax)));
  ctx.setLineDash([]);
  // The computed worldline (C trail plus the current event).
  ctx.strokeStyle = C.world;
  ctx.lineWidth = 3;
  ctx.beginPath();
  trail.forEach(([x, t], i) => {
    if (i) ctx.lineTo(X(x), Y(t));
    else ctx.moveTo(X(x), Y(t));
  });
  ctx.lineTo(X(state.x), Y(state.t));
  ctx.stroke();
  // Exhaust: a short flare against the thrust direction while the engine is on.
  if (state.thrust && !state.done) {
    const dir = -state.thrust,
      px = X(state.x),
      py = Y(state.t);
    const g = ctx.createLinearGradient(px, py, px + dir * 46, py + 10);
    g.addColorStop(0, '#ffd27acc');
    g.addColorStop(1, '#ffd27a00');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(px, py - 7);
    ctx.lineTo(px + dir * 46, py + 10);
    ctx.lineTo(px, py + 7);
    ctx.fill();
  }
  // Markers: Oren on Earth at the same Earth time, Vela at the current event. Both are computed events.
  const size = narrow ? 17 : Math.max(20, Math.min(30, w * 0.026));
  portrait(ctx, twin, X(0), Y(state.t), size * 0.8, C.earth);
  portrait(ctx, rider, X(state.x), Y(state.t), size, C.world);
  ctx.textAlign = 'left';
  ctx.font = `600 ${mark}px system-ui`;
  ctx.fillStyle = '#ffe2a8';
  const labelX = Math.min(X(state.x) + size + 6, w - right - 120);
  ctx.fillText(`τ = ${state.tau.toFixed(2)} ${obs('yr')}`, labelX, Y(state.t) - 4);
  ctx.fillStyle = '#b9e8d6';
  ctx.fillText(`t = ${state.t.toFixed(2)} ${obs('yr')}`, labelX, Y(state.t) + mark);
}

function drawPlot() {
  const small = textPx(9),
    { ctx, w, h } = canvasSize(plot),
    left = 44,
    right = 14,
    top = small + 11,
    bottom = small + 21;
  canvasTexts = canvasTexts
    .filter((row) => row.text !== 'chart labels')
    .concat({ text: 'chart labels', px: small });
  const last = samples[samples.length - 1] || { tau: 0, t: 0 };
  const tauMax = Math.max(4, Math.ceil(last.tau + 0.2)),
    yMax = Math.max(7, Math.ceil(last.t + 0.5));
  /** @param {number} tau */
  const X = (tau) => left + (tau / tauMax) * (w - left - right);
  /** @param {number} y */
  const Y = (y) => top + (1 - y / yMax) * (h - top - bottom);
  ctx.clearRect(0, 0, w, h);
  ctx.font = `${small}px system-ui`;
  ctx.lineWidth = 1;
  ctx.textAlign = 'right';
  const yStep = yMax > 14 ? 2 : 1;
  for (let y = 0; y <= yMax; y += yStep) {
    ctx.strokeStyle = '#2f3866';
    line(ctx, left, Y(y), w - right, Y(y));
    ctx.fillStyle = '#aab3c9';
    ctx.fillText(String(y), left - 8, Y(y) + small / 3);
  }
  ctx.textAlign = 'center';
  for (let tau = 0; tau <= tauMax; tau += tauMax > 10 ? 2 : 1)
    ctx.fillText(String(tau), X(tau), h - bottom + small + 4);
  ctx.textAlign = 'left';
  ctx.fillText(obs('plotYears'), 4, top - 7);
  ctx.textAlign = 'right';
  ctx.fillText(obs('plotShip'), w - right, h - 2);
  /** @type {['t' | 'tau', string][]} */
  const clocks = [
    ['t', C.earth],
    ['tau', C.world],
  ];
  for (const [key, colour] of clocks) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = 2;
    ctx.beginPath();
    samples.forEach((s, i) => {
      if (i) ctx.lineTo(X(s.tau), Y(s[key]));
      else ctx.moveTo(X(s.tau), Y(s[key]));
    });
    ctx.stroke();
  }
}

function render() {
  // The language first: the clock, the ages and Pause below read the dictionary (#112).
  applyLang();
  $('story-data').hidden = !story;
  if (story) renderStory();
  else {
    $('banner').hidden = true;
    sceneLabel().hidden = false;
    // A4: arriving at rest on the star (free flight or the 1 g demo) covers the diagram like a cleared leg.
    if (state.arrived && !shownArrived) {
      reach(
        'ok',
        obs('goalArrived'),
        obsWith('stArrived', { tau: state.tau.toFixed(2), t: state.t.toFixed(2) }),
      );
      reachLog.push({ kind: 'ok', leg: 0, scene: state.mode === 1 ? 'demo' : 'flight' });
    }
    shownArrived = Boolean(state.arrived);
    // A4: the corner meter while flying freely (not in the demo, not before the first step, not after arrival).
    drawFreeMeter(state, state.mode === 0 && state.steps > 0 && !state.arrived && !state.done);
  }
  $('mode-name').textContent = story ? t$('mode') : obs(modeNames[Math.min(state.mode, 1)]);
  $('clock').textContent = `τ = ${state.tau.toFixed(2)} ${obs('yr')}`;
  $('v').textContent = (Math.abs(state.v) < 5e-4 ? 0 : state.v).toFixed(3);
  $('gamma').textContent = state.gamma.toFixed(3);
  $('x').textContent = state.x.toFixed(2);
  $('gap').textContent = state.gap.toFixed(2);
  $('age-rider').textContent = `${state.tau.toFixed(2)} ${obs('yr')}`;
  $('age-twin').textContent = `${state.t.toFixed(2)} ${obs('yr')}`;
  let label;
  if (story) label = storyStatus();
  else if (state.arrived)
    label = obsWith('stArrived', { tau: state.tau.toFixed(2), t: state.t.toFixed(2) });
  else if (state.done) label = obs('stOut');
  else if (paused) label = obs(state.steps ? 'stPaused' : 'stReady');
  else if (overshot()) label = obs(state.v > 0 ? 'stPast' : 'stBack');
  else if (state.thrust > 0) label = obs('stBurn');
  else if (state.thrust < 0) label = obs(state.v > 0 ? 'stBraking' : 'stBurnHome');
  else label = obsWith('stCoast', { v: state.v.toFixed(2) });
  $('status').textContent = label;
  // #131 C6: the same state as a mark (shape + colour) and the speed and the way to the star as bars.
  const tone = flightTone();
  setMark($('status-mark'), tone);
  $('engine').dataset.tone =
    tone === 'burn' || tone === 'brake' || tone === 'arrived' || tone === 'out' ? tone : 'coast';
  setBar($('bar-v'), Math.abs(state.v));
  $('bar-v').style.background = state.v < 0 ? 'var(--accent)' : '';
  setBar($('bar-x'), state.x / STAR_LY);
  $('goal').hidden = !state.arrived || story;
  $('engine').textContent = story
    ? cs.leg >= 5
      ? t$('engineOff')
      : cs.drift > 0 || (cs.fuel <= 0 && cs.leg < 5)
        ? t$('engineDead')
        : state.thrust
          ? cs.command === 2
            ? t$('engineBrake')
            : t$('engineOn')
          : t$('engineOff')
    : obs(
        state.done
          ? state.arrived
            ? 'engOffRest'
            : 'engOff'
          : state.thrust > 0
            ? 'engOnFwd'
            : state.thrust < 0
              ? 'engOnBack'
              : 'engCoast',
      );
  $('accel').classList.toggle('held', state.thrust > 0 && !state.done);
  $('decel').classList.toggle('held', state.thrust < 0 && !state.done);
  const locked = (state.mode !== 0 && !story) || state.done || (story && cs.scene >= 0);
  buttonById('accel').disabled = buttonById('decel').disabled = Boolean(locked);
  firstNode($('accel')).textContent = `${story ? t$('burnKey') : obs('accel')} `;
  firstNode($('decel')).textContent = `${story ? t$('brakeKey') : obs('decel')} `;
  $('accel').setAttribute('aria-label', story ? t$('burn') : obs('accelName'));
  $('decel').setAttribute('aria-label', story ? t$('brake') : obs('decelName'));
  if (story) $('control-goal').textContent = t$('goal');
  else {
    // The dictionary sentence is trusted; only the two key caps become <kbd>.
    const goal = obs('flightGoal').replace(/\{([WS])\}/g, '<kbd>$1</kbd>');
    if ($('control-goal').innerHTML !== goal) $('control-goal').innerHTML = goal;
  }
  $('pause').textContent = obs(paused ? 'resume' : 'pause');
  buttonById('pause').disabled = Boolean(!engine || state.done || (!state.steps && paused));
  $('experiment-note').textContent = obs(notes[Math.min(state.mode, 1)]);
  teachTick();
  paintHowTo();
  drawScene();
  drawPlot();
  window.rrView = {
    snapshot: {
      ...state,
      paused,
      overshot: !story && overshot(),
      samples: samples.length,
      story,
      sceneId: story && cs.scene >= 0 ? SCENES[cs.scene].id : null,
      sceneText: $('story-scene').hidden ? '' : $('story-text').textContent,
      bannerShown: !$('banner').hidden,
      heavyLog: heavyLog.map((row) => ({ ...row })),
      reachLog: reachLog.map((row) => ({ ...row })),
      reachShown: !$('reach').hidden,
      lang,
      artReady: Boolean(sky.naturalWidth && rider.naturalWidth && twin.naturalWidth),
    },
    engine,
  };
}
/** @param {number} timestamp */
function frame(timestamp) {
  if (!last) last = timestamp;
  const dt = Math.min((timestamp - last) / 1000, 0.25);
  last = timestamp;
  if (engine && story && !paused && cs.scene < 0 && cs.leg < 5) {
    accumulator += dt;
    let moved = false;
    while (accumulator >= TICK && cs.scene < 0 && cs.leg < 5) {
      engine._cw_tick(1, held > 0 ? 1 : held < 0 ? 2 : 0);
      accumulator -= TICK;
      moved = true;
      cs = readStory();
      storyTrail.push([cs.x, cs.t]);
      samples.push({ tau: cs.tau, t: cs.t });
    }
    if (moved) {
      pull();
      if (cs.scene >= 0) {
        paused = true;
        showScene();
      }
      render();
    }
  } else if (engine && !story && !paused && !state.done) {
    accumulator += dt;
    let moved = false;
    while (accumulator >= TICK && !state.done) {
      engine._rr_step(STEPS_PER_TICK);
      accumulator -= TICK;
      moved = true;
      state = read();
      sample();
    }
    if (moved) {
      pull();
      if (state.done) {
        paused = true;
        held = 0;
      }
      render();
    }
  }
  musicFrame();
  requestAnimationFrame(frame);
}
// Music (docs/bgm.md): the ballad on manual flight, the demonstration, the black hole and the window view,
// a pulse track while flying a leg of The Long Echo, quiet music under a scene and its own track at Home.
// Nothing loads before the first press. M or the ♪ button toggles the music; mute also cuts the output.
const music = new BgmPlayer(),
  muteButton = $('mute');
let muted = false;
/** @param {boolean} value */
function setMuted(value) {
  muted = value;
  muteButton.setAttribute('aria-pressed', String(muted));
  muteButton.setAttribute('aria-label', obs(muted ? 'play' : 'mute'));
  muteButton.title = muted ? 'Music off · M plays' : 'Music on · M mutes';
}
muteButton.onclick = () => setMuted(!muted);
window.addEventListener('pointerdown', () => music.unlock(), true);
window.addEventListener(
  'keydown',
  (event) => {
    music.unlock();
    if (
      event.key.toLowerCase() === 'm' &&
      !event.repeat &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      !(event.target instanceof Element && event.target.matches('input,textarea,select'))
    )
      setMuted(!muted);
  },
  true,
);
const musicCue = () => {
  const s = engine && story && cs && cs.scene >= 0 ? SCENES[cs.scene] : null;
  return cue({
    story,
    scene: s ? s.id : null,
    heavy: Boolean(s?.heavy),
    ending: Boolean(s?.endings),
    paused,
    over: Boolean(story && cs && cs.leg >= 5),
  });
};
function musicFrame() {
  music.set(musicCue(), muted);
}
Object.defineProperty(window, 'musicView', { get: () => ({ cue: musicCue(), ...music.state() }) });
// Read-only hook for the phone playability check: sizes in CSS px of the scene canvas, the first goal, the next tap.
let burned = false;
/** @type {ReturnType<typeof startOrbits> | null} */
let orbits = null;
/** @type {ReturnType<typeof startSky> | null} */
let skyPanel = null;
/** @param {Element} el */
const fromScene = (el) => {
  const c = scene.getBoundingClientRect(),
    r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2 - c.left, y: r.top + r.height / 2 - c.top, hold: true };
};
window.__tmGate = {
  version: 1,
  get logical() {
    const r = scene.getBoundingClientRect();
    return { w: r.width || 1, h: r.height || 1 };
  },
  // The hint and the logical size are in the scene canvas; without this the check maps them onto the widest canvas.
  canvas: () => scene,
  scene: () =>
    !engine
      ? 'loading'
      : story && cs.scene >= 0
        ? `scene:${SCENES[cs.scene].id}`
        : state.done
          ? 'done'
          : paused
            ? 'paused'
            : 'play',
  goal: () => burned || Boolean(story && cs && cs.leg > 0),
  objective: () => $('control-goal').textContent,
  texts: () =>
    canvasTexts
      .map((row) => ({ ...row }))
      .concat(orbits ? orbits.texts() : [], skyPanel ? skyPanel.texts() : []),
  targets: () => [],
  player: () => null,
  hint: () => {
    if (!engine || state.done) return null;
    if (story)
      return cs.scene >= 0
        ? fromScene(firstElement($('story-options')))
        : fromScene($(cs.cue || cs.range * cs.v < 0 ? 'decel' : 'accel'));
    return state.mode !== 0 ? null : fromScene($(state.x < state.dest / 2 ? 'accel' : 'decel'));
  },
};
phone.addEventListener('change', () => {
  if (engine) render();
  if (orbits) orbits.rerender();
  if (skyPanel) skyPanel.rerender();
});
for (const img of [sky, rider, twin])
  img.onload = () => {
    if (engine) render();
  };
new ResizeObserver(() => {
  if (engine) render();
}).observe(scene);
try {
  engine = await createRider();
  if (engine._rr_reset(0)) throw new Error('reset');
  for (const id of ['accel', 'decel', 'reset', 'demo', 'story']) buttonById(id).disabled = false;
  reset();
  requestAnimationFrame(frame);
  orbits = startOrbits(engine, textPx, paintHowTo);
  skyPanel = startSky(engine, textPx, paintHowTo);
} catch {
  $('status').textContent = 'Rocket model unavailable — reload to retry';
  buttonById('story').disabled = true;
  $('experiment-note').textContent =
    'The model could not load. Serve the built files over HTTP with WebAssembly enabled.';
}
