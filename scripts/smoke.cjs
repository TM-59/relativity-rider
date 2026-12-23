/* Local verification: native/WASM comparison, real controls and actual screenshots. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { execFileSync } = require('node:child_process');
/** @typedef {import('playwright').Page} Page */
/** @typedef {import('playwright').Locator} Locator */
const root = path.resolve('dist');
/** @type {Record<string, string>} */
const mime = {
  '.html': 'text/html',
  '.mjs': 'text/javascript',
  '.wasm': 'application/wasm',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};
const server = http.createServer((req, res) => {
  const file = path.resolve(
    root,
    `.${decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname)}`,
  );
  const target = file === root ? path.join(root, 'index.html') : file;
  if (!target.startsWith(root + path.sep)) {
    res.writeHead(403).end();
    return;
  }
  fs.readFile(target, (error, data) => {
    if (error) res.writeHead(404).end();
    else {
      res.setHeader('Content-Type', mime[path.extname(target)] || 'application/octet-stream');
      res.end(data);
    }
  });
});
/** @type {import('playwright').Browser | undefined} */
let browser;
let checks = 0;
/**
 * @param {unknown} value
 * @param {string} message
 */
const check = (value, message) => {
  assert.ok(value, message);
  checks++;
};
/** @param {Page} page */
const snapshot = (page) => page.evaluate(() => window.rrView.snapshot);
/**
 * @param {Page} page
 * @param {string} name
 */
const capture = (page, name) =>
  page.screenshot({ path: `docs/images/${name}.jpg`, type: 'jpeg', quality: 86, fullPage: true });
/**
 * #131 C6: a figure's state — the bar's fill as a fraction, the wedge's half angle, the mark's tone.
 * @param {Page} page
 * @param {string} id
 */
const figure = (page, id) =>
  page.locator(`#${id}`).evaluate((el) => {
    const e = /** @type {HTMLElement} */ (el);
    const parent = /** @type {HTMLElement} */ (e.parentElement);
    return {
      frac: parent.clientWidth
        ? e.getBoundingClientRect().width / parent.getBoundingClientRect().width
        : 0,
      half: Number.parseFloat(e.style.getPropertyValue('--half')),
      tone: e.dataset.tone ?? '',
      text: e.textContent ?? '',
    };
  });
/**
 * The laid-out box of an element; the checks below need one.
 * @param {Locator} locator
 */
async function boxOf(locator) {
  const box = await locator.boundingBox();
  assert.ok(box, 'the element is laid out');
  return box;
}
/**
 * @param {Page} page
 * @param {string} url
 */
async function ready(page, url) {
  await page.goto(url);
  await page.waitForFunction(() => window.rrView?.snapshot?.artReady);
  await page.clock.install();
}
// The demo is 800 model steps at 2 steps per 1/60 s tick = 6.7 s.
const DEMO_MS = 7200;

// Same scripted manual thrust as tests/test_rider.c --trace.
/** @param {number} step */
const manualThrust = (step) => (step < 500 ? 1 : step < 700 ? 0 : step < 1200 ? -1 : 1);
async function compareWasm() {
  const createRider = (await import(pathToFileURL(path.resolve('dist/physics.mjs')).href)).default;
  const engine = await createRider({ wasmBinary: fs.readFileSync('dist/physics.wasm') });
  const rows = fs
    .readFileSync('build/native-trace.csv', 'utf8')
    .trim()
    .split('\n')
    .slice(1)
    .map((line) => line.split(',').map(Number));
  let row = 0,
    maxError = 0;
  for (let mode = 0; mode < 2; mode++) {
    engine._rr_reset(mode);
    for (let step = 0; step <= 1800; step++) {
      if (step % 100 === 0) {
        const native = rows[row++];
        assert.equal(native[0], mode);
        assert.equal(native[1], step);
        const n = engine._rr_value(13);
        const values = [...Array(17).keys()]
          .map((f) => engine._rr_value(f))
          .concat([engine._rr_trail_t(n - 1), engine._rr_trail_x(n - 1)]);
        values.forEach((value, i) => {
          const error = Math.abs(value - native[i + 2]);
          maxError = Math.max(maxError, error);
          assert.ok(
            Number.isFinite(error) && error < 1e-9,
            `WASM/native mode=${mode} step=${step} column=${i}: ${error}`,
          );
        });
      }
      if (mode === 0) engine._rr_thrust(manualThrust(step));
      engine._rr_step(1);
    }
  }
  check(row === rows.length, 'all native samples checked');
  return { rows: row, columns: rows[0].length - 2, maxError, tolerance: 1e-9 };
}

// The black-hole panel (src/orbit.c): the same scripted runs as `./test_schwarzschild --trace`.
const ORBIT_RUNS = [
  [0, 20, 4.2],
  [0, 7, 3.5],
  [0, 40, 3.2],
  [1, 0, 6],
  [1, 0, 5.2],
];
async function compareOrbits() {
  const createRider = (await import(pathToFileURL(path.resolve('dist/physics.mjs')).href)).default;
  const engine = await createRider({ wasmBinary: fs.readFileSync('dist/physics.wasm') });
  const lines = fs.readFileSync('build/orbit-trace.csv', 'utf8').trim().split('\n');
  const rows = lines.slice(1).map((line) => line.split(',').map(Number)),
    fields = lines[0].split(',').filter((c) => /^f\d+$/.test(c)).length;
  let row = 0,
    maxError = 0;
  ORBIT_RUNS.forEach(([kind, r0, L], run) => {
    engine._so_reset(kind, r0, L);
    for (let step = 0; step <= 3000; step += 300) {
      const native = rows[row++];
      assert.equal(native[0], run);
      assert.equal(native[1], step);
      const n = engine._so_value(37),
        a = engine._so_value(18);
      const values = [...Array(fields).keys()]
        .map((f) => engine._so_value(f))
        .concat([
          engine._so_trail_x(n - 1),
          engine._so_trail_y(n - 1),
          engine._so_ntrail_x(n - 1),
          engine._so_ntrail_y(n - 1),
          engine._so_curve(step % 240),
          engine._so_ncurve(step % 240),
          engine._so_apsis(a > 0 ? a - 1 : 0),
        ]);
      values.forEach((value, i) => {
        const error = Math.abs(value - native[i + 2]) / Math.max(1, Math.abs(native[i + 2]));
        maxError = Math.max(maxError, error);
        assert.ok(
          Number.isFinite(error) && error < 1e-9,
          `orbit WASM/native run=${run} step=${step} column=${i}: ${error}`,
        );
      });
      engine._so_step(300);
    }
  });
  check(row === rows.length, 'all native orbit samples checked');
  return { rows: row, columns: rows[0].length - 2, maxError, tolerance: 1e-9 };
}

// The view from the window (src/aberration.c, src/skyview.c): the same samples as `./test_aberration --trace`.
async function compareSky() {
  const createRider = (await import(pathToFileURL(path.resolve('dist/physics.mjs')).href)).default;
  const engine = await createRider({ wasmBinary: fs.readFileSync('dist/physics.wasm') });
  const lines = fs.readFileSync('build/sky-trace.csv', 'utf8').trim().split('\n'),
    head = lines[0].split(',');
  let maxError = 0,
    values = 0;
  for (const line of lines.slice(1)) {
    const native = line.split(',').map(Number);
    engine._sv_reset(native[0]);
    head.forEach((name, c) => {
      if (c === 0) return;
      const field = /^f(\d+)$/.exec(name);
      const star = /^s(\d+)_(\d+)$/.exec(name);
      const curve = /^c(\d+)_(\d+)$/.exec(name);
      const value = field
        ? engine._sv_value(+field[1])
        : star
          ? engine._sv_star(+star[1], +star[2])
          : curve
            ? engine._sv_curve(+curve[1], +curve[2])
            : NaN;
      const error = Math.abs(value - native[c]) / Math.max(1, Math.abs(native[c]));
      maxError = Math.max(maxError, error);
      values++;
      assert.ok(
        Number.isFinite(error) && error < 1e-9,
        `sky WASM/native beta=${native[0]} ${name}: ${error}`,
      );
    });
  }
  check(values === (lines.length - 1) * (head.length - 1), 'all native sky samples checked');
  return { rows: lines.length - 1, columns: head.length - 1, maxError, tolerance: 1e-9 };
}

/** @param {Page} page */
async function skyWindow(page) {
  const sv = () => page.evaluate(() => window.skyView.snapshot);
  /**
   * @param {string} id
   * @param {number} value
   */
  const setRange = (id, value) =>
    page.locator(id).evaluate((/** @type {HTMLInputElement} */ el, v) => {
      el.value = String(v);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }, value);
  await page.locator('#sky').scrollIntoViewIfNeeded();
  let v = await sv();
  check(
    v.beta === 0.9 && v.stars === 600 && v.starsDrawn === 600,
    'sky: default 0.9 c with 600 stars read from C',
  );
  check(
    Math.abs(v.halfCone - Math.acos(0.9)) < 1e-12 &&
      Math.abs(v.dAhead - Math.sqrt(19)) < 1e-12 &&
      Math.abs(v.dBehind - 1 / Math.sqrt(19)) < 1e-12,
    'half cone and D ahead/behind from C',
  );
  check(
    Math.abs(v.forward - v.forwardExpected) < 4 * Math.sqrt(600 * 0.95 * 0.05),
    `stars ahead ${v.forward} vs expected ${v.forwardExpected}`,
  );
  check(
    (await page.locator('#sky-cone').textContent()) === '25.8' &&
      (await page.locator('#sky-gamma').textContent()) === '2.294',
    'readouts show the half cone and gamma',
  );
  const wedge = await figure(page, 'wedge-sky-cone');
  check(
    Math.abs(wedge.half - 25.8) < 0.05 && (await figure(page, 'sky-status-mark')).tone === 'coast',
    `sky: the wedge draws the half cone (${wedge.half}°) and the state has a mark`,
  );
  await page.locator('#sky').evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await page.screenshot({ path: 'docs/images/sky.jpg', type: 'jpeg', quality: 86 });
  await setRange('#sky-beta', 0.3);
  v = await sv();
  check(
    v.beta === 0.3 && Math.abs(v.gamma - 1 / Math.sqrt(1 - 0.09)) < 1e-12,
    'the slider reaches C',
  );
  await page.locator('#sky-09').click();
  const at09 = (await sv()).bandAhead;
  await page.locator('#sky-099').click();
  v = await sv();
  check(
    v.beta === 0.99 &&
      v.bandAhead < at09 &&
      v.tAhead > 80000 &&
      (await page.locator('#sky-099').getAttribute('aria-pressed')) === 'true',
    `0.99 c: a 5800 K star ahead is ${v.tAhead} K and dimmer in the visible band than at 0.9 c (x${v.bandAhead} < x${at09})`,
  );
  await page.locator('#sky-sweep').click();
  await page.clock.runFor(4000);
  v = await sv();
  check(v.sweeping && v.beta > 0.2 && v.beta < 0.8, `the sweep runs (beta ${v.beta})`);
  await page.clock.runFor(5000);
  v = await sv();
  check(!v.sweeping && v.beta === 0.99, 'the sweep ends at 0.99 c');
  await page.locator('#sky-09').click();
  for (const width of [1440, 1024]) {
    await page.setViewportSize({ width, height: 1050 });
    await page.clock.runFor(100);
    check(
      await page.locator('body').evaluate((el) => el.scrollWidth <= innerWidth),
      `${width}px with the sky panel has no horizontal overflow`,
    );
  }
  await page.setViewportSize({ width: 1440, height: 1050 });
  v = await sv();
  return {
    beta: v.beta,
    forward: v.forward,
    expected: v.forwardExpected,
    halfConeDeg: (v.halfCone * 180) / Math.PI,
    dAhead: v.dAhead,
    bandAhead: v.bandAhead,
  };
}

/** @param {Page} page */
async function blackHole(page) {
  const bh = () => page.evaluate(() => window.bhView.snapshot);
  /**
   * @param {string} id
   * @param {number} value
   */
  const setRange = (id, value) =>
    page.locator(id).evaluate((/** @type {HTMLInputElement} */ el, v) => {
      el.value = String(v);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }, value);
  await page.locator('#black-hole').scrollIntoViewIfNeeded();
  let b = await bh();
  check(
    b.kind === 0 && b.r0 === 20 && Math.abs(b.L - 4.2) < 1e-12 && b.paused && b.steps === 0,
    'black hole: default start read from C',
  );
  check(
    b.bound === 0 && Math.abs(b.ra - 20) < 1e-9 && b.rp > 10.3 && b.rp < 10.4,
    `bound orbit between ${b.rp} and ${b.ra} M`,
  );
  check(
    b.isco === 6 && b.photon === 3 && Math.abs(b.bcrit - 3 * Math.sqrt(3)) < 1e-12,
    'ISCO, photon sphere and b_c from C',
  );
  await page.locator('#bh-launch').click();
  await page.clock.runFor(30000);
  b = await bh();
  check(!b.paused && b.state === 0 && b.apses >= 6, `the orbit runs (${b.apses} periapses)`);
  {
    // The C state and the bars are read in one evaluate: a frame between two reads moves the orbit (#134).
    const seen = await page.evaluate(() => {
      const frac = (/** @type {string} */ id) => {
        const e = /** @type {HTMLElement} */ (document.getElementById(id));
        const parent = /** @type {HTMLElement} */ (e.parentElement);
        return e.getBoundingClientRect().width / parent.getBoundingClientRect().width;
      };
      const s = window.bhView.snapshot;
      return { r: s.r, clockRate: s.clockRate, bar: frac('bar-bh-r'), clock: frac('bar-bh-clock') };
    });
    const want = Math.log(seen.r / 2) / Math.log(20);
    check(
      Math.abs(seen.bar - want) < 0.02 &&
        Math.abs(seen.clock - seen.clockRate) < 0.02 &&
        (await figure(page, 'bh-status-mark')).tone === 'orbit',
      `black hole: the radius bar (${seen.bar.toFixed(3)} vs ${want.toFixed(3)}), the clock bar and the orbit mark`,
    );
  }
  check(
    Math.abs(b.prec - b.precExact) < 1e-6 && b.prec > 2 && b.prec < 2.3,
    `turn per lap ${b.prec} vs elliptic integral ${b.precExact}`,
  );
  check(b.precWeak < b.precExact, 'the weak-field formula is short in the strong field');
  check(
    b.trailPoints > 1000 && b.drift < 1e-10 && b.apsesDrawn === b.apses,
    `trail ${b.trailPoints} points, energy error ${b.drift}`,
  );
  check(b.nbound === 0 && Math.abs(b.nra - 20) < 1e-9, "Newton's orbit from the same start");
  check(
    b.clockRate < b.staticRate && b.staticRate < 1,
    'the orbiting clock runs slower than a static one',
  );
  const rosette = {
    apses: b.apses,
    precession: b.prec,
    precExact: b.precExact,
    precWeak: b.precWeak,
    drift: b.drift,
    trailPoints: b.trailPoints,
  };
  check(
    b.labelInfo && b.labelInfo.hits === 0 && b.labelInfo.outside === 0 && b.labelInfo.labels > 0,
    `ring labels clear of the periapsis ticks (${JSON.stringify(b.labelInfo)})`,
  );
  await page.locator('#bh-freeze').click();
  const frozen = await bh();
  await page.clock.runFor(1000);
  check(frozen.paused && (await bh()).steps === frozen.steps, 'Freeze stops the C integration');
  await page.locator('#black-hole').evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await page.screenshot({ path: 'docs/images/black-hole.jpg', type: 'jpeg', quality: 86 });
  // Too little angular momentum: falls in, while Newton's orbit with the same L does not.
  await setRange('#bh-l', 3.3);
  b = await bh();
  check(
    Math.abs(b.L - 3.3) < 1e-12 && b.bound === 2 && b.preset === null,
    'the L slider reaches C: L = 3.3 has no turning point',
  );
  await page.locator('#bh-launch').click();
  await page.clock.runFor(20000);
  b = await bh();
  check(b.state === 1 && b.nstate === 0, 'captured by the hole; the Newtonian twin keeps orbiting');
  await setRange('#bh-r0', 12);
  b = await bh();
  check(b.r0 === 12 && b.steps === 0, 'the r0 slider reaches C');
  // Light grazing the photon sphere: winds round and escapes, bent by more than a full turn.
  await page.locator('#bh-graze').click();
  await page.clock.runFor(15000);
  b = await bh();
  check(
    b.kind === 1 && Math.abs(b.L - 5.21) < 1e-12 && b.state === 2,
    `grazing light escapes (state ${b.state})`,
  );
  check(
    Math.abs(b.deflect - b.deflectInner) < 1e-3 && b.deflect > Math.PI,
    `bent by ${b.deflect} rad (quadrature ${b.deflectInner})`,
  );
  const graze = {
    b: b.L,
    deflect: b.deflect,
    deflectInner: b.deflectInner,
    deflectTotal: b.deflectTotal,
  };
  check(
    (await page.locator('#bh-r0').isDisabled()) &&
      (await page.locator('#bh-l-name').textContent()) === 'Impact parameter b',
    'light mode relabels the slider',
  );
  await page.locator('#black-hole').evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await page.screenshot({ path: 'docs/images/black-hole-light.jpg', type: 'jpeg', quality: 86 });
  await page.locator('#bh-capture').click();
  await page.clock.runFor(10000);
  b = await bh();
  check(b.state === 1 && b.nstate !== 1, 'light with b = 5 is captured; the straight line is not');
  await page.locator('#bh-isco').click();
  await page.clock.runFor(5000);
  b = await bh();
  check(
    b.kind === 0 &&
      Math.abs(b.rp - 7) < 1e-6 &&
      Math.abs(b.ra - 7) < 1e-6 &&
      Math.abs(b.r - 7) < 1e-6,
    `circular orbit at 7 M stays (r ${b.r})`,
  );
  await page.locator('#bh-rosette').click();
  await page.clock.runFor(8000);
  for (const width of [1440, 1024]) {
    await page.setViewportSize({ width, height: 1050 });
    await page.clock.runFor(100);
    check(
      await page.locator('body').evaluate((el) => el.scrollWidth <= innerWidth),
      `${width}px with the black-hole panel has no horizontal overflow`,
    );
  }
  await page.setViewportSize({ width: 1440, height: 1050 });
  return { rosette, grazingLight: graze };
}

/* A pilot at the keyboard: hold W toward the marker until Oren calls "turn now" (or, without his call, until the brake
 * distance readout reaches the distance left), then hold S until the rocket stops; repeat from there. On a hold it waits. */
/**
 * @param {RiderSnapshot} s
 * @returns {asserts s is StorySnapshot}
 */
function assertStory(s) {
  assert.ok(s.story && s.leg !== undefined, 'the story is running');
}

/**
 * @param {Page} page
 * @param {{gate: number, star: number}} choices
 * @param {boolean} shoot
 */
async function flyStory(page, choices, shoot) {
  await page.locator('#story').click();
  /** @type {string | null} */
  let key = null;
  let phase = 'burn';
  /** @type {StorySnapshot | undefined} */
  let s;
  let guard = 0;
  /** @type {string[]} */
  const seen = [];
  /** @type {Record<string, boolean>} */
  const heavy = {};
  /** @type {Record<string, boolean>} */
  const reached = {};
  /** @type {boolean | null} */
  let meter = null;
  /** @param {string | null} next */
  const hold = async (next) => {
    if (key === next) return;
    if (key) await page.keyboard.up(key);
    key = next;
    if (key) await page.keyboard.down(key);
  };
  while (guard++ < 20000) {
    const now = await snapshot(page);
    assertStory(now);
    s = now;
    if (s.sceneId) {
      await hold(null);
      if (!seen.includes(s.sceneId)) {
        seen.push(s.sceneId);
        const box = page.locator('#story-scene');
        if (['dust', 'star', 'silence'].includes(s.sceneId)) {
          heavy[s.sceneId] =
            (await box.getAttribute('class')) === 'heavy' &&
            (await page.locator('#banner').isHidden()) &&
            !s.bannerShown;
        }
        if (['gate', 'depot'].includes(s.sceneId)) {
          // #103 A1: a cleared leg covers the diagram over the scene that opens.
          reached[s.sceneId] =
            s.reachShown &&
            s.reachLog.at(-1)?.kind === 'ok' &&
            s.reachLog.at(-1)?.scene === s.sceneId;
          if (shoot) await capture(page, `story-reach-${s.sceneId}`);
        }
        if (shoot) await capture(page, `story-${s.sceneId}`);
        else if (s.sceneId === 'home') await capture(page, 'story-home-turned');
      }
      if (s.sceneId === 'home') break;
      const option = s.sceneId === 'gate' ? choices.gate : s.sceneId === 'star' ? choices.star : 0;
      await page.locator('#story-options button').nth(option).click();
      phase = 'burn';
      continue;
    }
    if (s.paused && !key) {
      await hold('w');
    }
    if (meter === null && !s.paused && s.leg === 1) {
      // #104 A2: the corner meter while a leg runs: legs done, the way, the tank, both clocks.
      meter = await page.evaluate(() => {
        const box = document.querySelector('#meter');
        const pips = [...document.querySelectorAll('.meter-pip')].map((p) =>
          p.getAttribute('data-state'),
        );
        return Boolean(
          box instanceof HTMLElement && !box.hidden && pips.join() === 'done,now,next,next,next',
        );
      });
    }
    let step = 17;
    if (s.holdNeed > 0 && Math.abs(s.range) < 0.049) {
      await hold(Math.abs(s.v) > 0.004 ? 's' : null);
      if (!key && s.paused) await page.keyboard.press('p');
      step = key ? 17 : 200;
    } else if (s.drift > 0) {
      await hold(null);
      step = 100;
      if (s.paused) await page.keyboard.press('p');
    } else if (phase === 'burn') {
      if (s.range * s.v < 0 && Math.abs(s.v) > 0.002) phase = 'brake';
      else if (s.call ? s.cue === 1 : s.range * s.v > 0 && s.brakeRead >= Math.abs(s.range))
        phase = 'brake';
      await hold(phase === 'burn' ? 'w' : 's');
      if (phase === 'burn' && s.brake < 0.4 * Math.abs(s.range) && !s.call) step = 50;
    } else {
      if (Math.abs(s.v) < 1e-9) {
        phase = 'burn';
        await hold('w');
      } else await hold('s');
    }
    await page.clock.runFor(step);
  }
  await hold(null);
  assert.ok(s, 'the story ran');
  check(s.sceneId === 'home' && s.done, `story reaches home (${seen.join(' > ')})`);
  check(seen.join(',') === 'pad,gate,depot,dust,star,silence,home', 'scenes in the designed order');
  check(heavy.dust && heavy.star && heavy.silence, 'heavy scenes: dark panel, no banner');
  check(
    s.heavyLog.every((row) => !row.bannerShown),
    'no banner on screen when a heavy scene opens',
  );
  check(reached.gate && reached.depot, 'cleared legs cover the diagram (gate, depot)');
  check(meter === true, 'the corner meter shows the legs while leg 2 runs');
  const tally = await page.evaluate(() =>
    [...document.querySelectorAll('.tally-row')].map((row) => [
      row.className,
      row.querySelector('.tally-value')?.textContent,
    ]),
  );
  check(
    tally.length === 5 &&
      tally[0][1] === '5/5' &&
      String(tally[4][0]).includes('cost') &&
      tally[4][1] === String(s.failures) &&
      !(await page.locator('#meter').isVisible()),
    `Home sums up gains and costs from the C trip (${JSON.stringify(tally)})`,
  );
  check(
    s.heavyLog.every((row) => !row.reachShown),
    'no success layer when a heavy scene opens',
  );
  check(
    s.reachLog.filter((row) => row.kind === 'ok').length === s.loud &&
      s.reachLog.filter((row) => row.kind === 'fail').length === s.failures,
    `one success per cleared leg, one amber frame per failure (${JSON.stringify(s.reachLog)})`,
  );
  const ended = await page.locator('#story-text').textContent();
  check(
    ended?.includes(choices.star === 0 ? 'The window lamp is not.' : 'You come in on fumes'),
    'the ending of the chosen path',
  );
  check(s.t > s.tau && Math.abs(s.gap - (s.t - s.tau)) < 1e-9, 'Oren has aged more than Vela');
  return {
    ending: s.ending,
    ended,
    tau: s.tau,
    t: s.t,
    failures: s.failures,
    red: s.red,
    steps: guard,
  };
}

/**
 * #106–#108: the walk-through waits for real input and moves one step per input the C model reports.
 * @param {Page} page
 */
const coachState = (page) =>
  page.evaluate(() => {
    const box = document.querySelector('#coach');
    const target = document.querySelector('.coach-target');
    return {
      shown: box instanceof HTMLElement && !box.hidden,
      count: document.querySelector('#coach-count')?.textContent ?? '',
      target: target ? `#${target.id || target.className.split(' ')[0]}` : '',
    };
  });
/**
 * Runs the page clock in short slices until the coach shows `count` (at most `ms`).
 * @param {Page} page
 * @param {string} count
 * @param {number} ms
 */
async function coachUntil(page, count, ms = 8000) {
  for (let spent = 0; spent < ms; spent += 200) {
    if ((await coachState(page)).count === count) return true;
    await page.clock.runFor(200);
  }
  return (await coachState(page)).count === count;
}
/**
 * @param {() => Promise<Page>} newPage  a tracked page of the main context
 * @param {string} origin
 */
async function walkThrough(newPage, origin) {
  const page = await newPage();
  await ready(page, `${origin}/`);
  await page.clock.runFor(100);
  let c = await coachState(page);
  check(
    c.shown && c.count === '1/5' && c.target === '#accel',
    `walk-through starts on Accelerate (${JSON.stringify(c)})`,
  );
  await capture(page, 'coach-flight');
  await page.keyboard.down('w');
  await page.clock.runFor(1200);
  await page.keyboard.up('w');
  // Letting go after a long burn may finish "let go" at once (the card was already read), so 2/5 or 3/5.
  c = await coachState(page);
  check(['2/5', '3/5'].includes(c.count), `burning moves the walk-through on (${c.count})`);
  check(await coachUntil(page, '4/5'), 'coasting and the twin gap move it on');
  c = await coachState(page);
  check(c.target === '#decel', `then it points at Decelerate (${c.target})`);
  await page.keyboard.down('s');
  await page.clock.runFor(1000);
  await page.keyboard.up('s');
  check(await coachUntil(page, '5/5', 1000), 'braking moves it to Back to Earth');
  await page.keyboard.press('r');
  check(
    await coachUntil(page, '1/4', 1000),
    'Back to Earth ends the flight lesson and opens the experiment',
  );
  c = await coachState(page);
  check(c.target === '#demo', `the experiment lesson points at the demo (${c.target})`);
  await page.locator('#demo').click();
  check(await coachUntil(page, '3/4', 8000), 'the demo runs in C until the rocket is fast');
  await page.keyboard.press('p');
  check(await coachUntil(page, '4/4', 1000), 'Pause moves it on');
  await page.keyboard.press('r');
  await page.clock.runFor(1200);
  check(!(await coachState(page)).shown, 'Back to Earth ends the walk-through for this tab');
  await page.close();
  // Skip: a fresh tab starts again (nothing is stored); Skip ends each lesson at once.
  const fresh = await newPage();
  await ready(fresh, `${origin}/`);
  await fresh.clock.runFor(100);
  check(
    (await coachState(fresh)).count === '1/5',
    'a new tab starts the walk-through again (no storage)',
  );
  await fresh.locator('#coach-skip').click();
  await fresh.clock.runFor(100);
  check((await coachState(fresh)).count === '1/4', 'Skip ends the flight lesson');
  await fresh.locator('#coach-skip').click();
  await fresh.clock.runFor(100);
  check(!(await coachState(fresh)).shown, 'Skip ends the experiment lesson');
  await fresh.locator('#story').click();
  await fresh.clock.runFor(100);
  c = await coachState(fresh);
  check(
    c.shown && c.count === '1/4' && c.target === '#story-options',
    `the story lesson starts on the answers (${JSON.stringify(c)})`,
  );
  await capture(fresh, 'coach-story');
  await fresh.locator('#story-options button').first().click();
  check(await coachUntil(fresh, '2/4', 1000), 'answering moves the story lesson to Burn');
  await fresh.keyboard.down('w');
  await fresh.clock.runFor(1000);
  check(await coachUntil(fresh, '3/4', 1000), 'burning moves it to Brake');
  await fresh.keyboard.up('w');
  await fresh.keyboard.down('s');
  await fresh.clock.runFor(1000);
  await fresh.keyboard.up('s');
  check(await coachUntil(fresh, '4/4', 1000), 'braking moves it to stopping on the marker');
  await fresh.close();
}

/**
 * #109: the black-hole and sky cards. Each step waits for real input on its own panel; the cards press nothing and
 * leave the C values as the controls set them. Skipping one card leaves the other running.
 * @param {() => Promise<Page>} newPage  a tracked page of the main context
 * @param {string} origin
 */
async function walkPanels(newPage, origin) {
  const page = await newPage();
  await ready(page, `${origin}/`);
  await page.clock.runFor(100);
  /** @param {string} id */
  const card = (id) =>
    page.evaluate((i) => {
      const box = document.getElementById(i);
      const target = box?.closest('.orbits')?.querySelector('.coach-target');
      return {
        shown: box instanceof HTMLElement && !box.hidden,
        count: box?.hidden ? '' : (document.getElementById(`${i}-count`)?.textContent ?? ''),
        target: target ? `#${target.id}` : '',
      };
    }, id);
  /**
   * @param {string} id
   * @param {string} count
   * @param {number} ms
   */
  const until = async (id, count, ms = 4000) => {
    for (let spent = 0; spent < ms; spent += 200) {
      if ((await card(id)).count === count) return true;
      await page.clock.runFor(200);
    }
    return (await card(id)).count === count;
  };
  let c = await card('bh-coach');
  check(
    c.shown && c.count === '1/4' && c.target === '#bh-launch',
    'the black-hole card points at Launch',
  );
  c = await card('sky-coach');
  check(
    c.shown && c.count === '1/3' && c.target === '#sky-beta',
    'the sky card points at the speed',
  );
  const idle = await page.evaluate(() => window.bhView.snapshot.steps);
  await page.clock.runFor(2000);
  check(
    (await page.evaluate(() => window.bhView.snapshot.steps)) === idle,
    'the card does not start the orbit by itself',
  );
  await page.locator('#bh-launch').click();
  check(await until('bh-coach', '2/4'), 'Launch moves the black-hole card to Freeze');
  await page.locator('#bh-freeze').click();
  check(await until('bh-coach', '3/4'), 'Freeze moves it to the angular momentum');
  await page.locator('#bh-l').fill('4.5');
  check(await until('bh-coach', '4/4'), 'moving L moves it to the plunge');
  check(
    (await page.evaluate(() => window.bhView.snapshot.LInput)) === 4.5,
    'L stays where the slider put it',
  );
  await page.locator('#bh-plunge').click();
  check(await until('bh-coach', '', 30000), 'falling into the hole ends the black-hole card');
  check(
    (await page.evaluate(() => window.bhView.snapshot.state)) === 1 &&
      !(await card('bh-coach')).shown,
    'the C orbit fell in and the card is gone',
  );
  await page.locator('#sky-beta').fill('0.6');
  check(await until('sky-coach', '2/3'), 'dragging β moves the sky card to 0.99 c');
  check((await page.evaluate(() => window.skyView.snapshot.betaInput)) === 0.6, 'β stays at 0.6');
  await page.locator('#sky-099').click();
  check(await until('sky-coach', '3/3'), '0.99 c moves it to the sweep');
  await page.locator('#sky-sweep').click();
  check(await until('sky-coach', ''), 'the sweep ends the sky card');
  await page.close();
  // A new tab starts both cards again (nothing is stored); Skip on one leaves the other.
  const fresh = await newPage();
  await ready(fresh, `${origin}/`);
  await fresh.clock.runFor(100);
  await fresh.locator('#bh-coach-skip').click();
  await fresh.clock.runFor(100);
  const after = await fresh.evaluate(() => ({
    bh: document.getElementById('bh-coach')?.hidden,
    sky: document.getElementById('sky-coach')?.hidden,
    main: document.getElementById('coach')?.hidden,
  }));
  check(
    after.bh === true && after.sky === false && after.main === false,
    'Skip ends only the black-hole card',
  );
  await fresh.close();
}

async function run() {
  const started = performance.now(),
    equivalence = await compareWasm(),
    orbitEquivalence = await compareOrbits(),
    skyEquivalence = await compareSky();
  fs.mkdirSync('docs/images', { recursive: true });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve(undefined));
  });
  const address = server.address();
  assert.ok(address && typeof address === 'object', 'the server listens on a port');
  const origin = `http://127.0.0.1:${address.port}`;
  browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
  });
  /** @type {string[]} */
  const errors = [];
  /** @type {string[]} */
  const external = [];
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1050 },
    deviceScaleFactor: 1,
  });
  /** @param {Page} page */
  const track = (page) => {
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('request', (req) => {
      if (!req.url().startsWith(origin) && !req.url().startsWith('data:')) external.push(req.url());
    });
  };
  // Before: the original terminal frame, captured as text.
  const before = await context.newPage();
  const terminal = execFileSync('./relativity-rider', ['--snapshot'], { encoding: 'utf8' });
  await before.setContent(
    '<html lang="en"><body style="margin:0;background:#080a18;color:#e6e6e6;padding:40px"><p style="font:16px monospace">Original terminal output / ./relativity-rider --snapshot</p><pre style="font:16px/1.3 monospace"></pre></body></html>',
  );
  await before.locator('pre').evaluate((el, text) => (el.textContent = text), terminal);
  await capture(before, 'before-terminal');
  await before.close();

  const page = await context.newPage();
  track(page);
  await ready(page, `${origin}/`);
  const initial = await snapshot(page);
  check(
    initial.paused && initial.steps === 0 && initial.x === 0 && initial.v === 0,
    'starts paused at rest on Earth',
  );
  check(
    initial.dest === 4.2 && Math.abs(initial.dtau - initial.halfTau / 400) < 1e-15,
    'C reports the star and the step size',
  );
  await capture(page, 'observatory');
  // Holding W accelerates in C; releasing coasts; S brakes; P freezes.
  await page.keyboard.down('w');
  await page.clock.runFor(2000);
  let s = await snapshot(page);
  check(
    s.thrust === 1 && !s.paused && s.v > 0.3 && s.t > s.tau,
    `holding W burns at 1 g (v ${s.v})`,
  );
  await page.keyboard.up('w');
  const released = await snapshot(page);
  check(released.thrust === 0, 'releasing W cuts the engine');
  await page.clock.runFor(1000);
  s = await snapshot(page);
  check(Math.abs(s.v - released.v) < 1e-12 && s.x > released.x, 'coasting keeps the speed');
  check(
    s.gamma > 1 && Math.abs(s.gamma - 1 / Math.sqrt(1 - s.v * s.v)) < 1e-9,
    'gamma = 1/sqrt(1 - v^2)',
  );
  await page.keyboard.down('w');
  await page.clock.runFor(1500);
  check(
    (await figure(page, 'status-mark')).tone === 'burn' &&
      (await page.locator('#engine').getAttribute('data-tone')) === 'burn',
    'burning shows the burn mark on the status and the engine',
  );
  await page.keyboard.up('w');
  await page.keyboard.press('p');
  {
    const at = await snapshot(page);
    const speed = await figure(page, 'bar-v');
    const way = await figure(page, 'bar-x');
    check(
      Math.abs(speed.frac - Math.abs(at.v)) < 0.02 &&
        Math.abs(way.frac - at.x / 4.2) < 0.02 &&
        (await figure(page, 'status-mark')).tone === 'paused',
      `the speed bar (${speed.frac.toFixed(3)} vs v ${at.v.toFixed(3)}) and the way to the star (${way.frac.toFixed(3)})`,
    );
  }
  await capture(page, 'burning');
  await page.keyboard.press('p');
  await page.keyboard.press('p');
  const frozenCheck = await snapshot(page);
  await page.clock.runFor(800);
  check(
    frozenCheck.paused && (await snapshot(page)).tau === frozenCheck.tau,
    'pause freezes the C state',
  );
  await page.keyboard.press('p');
  await page.keyboard.down('s');
  await page.clock.runFor(1500);
  s = await snapshot(page);
  const braking = (await figure(page, 'status-mark')).tone;
  await page.keyboard.up('s');
  check(s.thrust === -1 && s.v < frozenCheck.v, 'holding S brakes');
  check(braking === 'brake', `braking shows the brake mark (${braking})`);
  // Flying past the star is reported, not counted as arrival.
  await page.keyboard.down('w');
  await page.clock.runFor(4000);
  await page.keyboard.up('w');
  s = await snapshot(page);
  check(
    s.overshot && !s.arrived && (await page.locator('#goal').isHidden()) && s.reachLog.length === 0,
    `overshoot is not arrival (x ${s.x})`,
  );
  check(
    (await page.locator('#status').textContent()) === 'Past the star · decelerate to turn back',
    'overshoot status shown',
  );
  // R returns to Earth.
  await page.keyboard.press('r');
  s = await snapshot(page);
  check(s.steps === 0 && s.x === 0 && s.paused, 'R resets to Earth');

  // The scripted 1 g flip-and-burn trip arrives at rest on the star.
  await page.getByRole('button', { name: '1 g flip-and-burn trip' }).click();
  check(await page.locator('#accel').isDisabled(), 'demo locks the engine');
  await page.clock.runFor(DEMO_MS / 2 - 800);
  await page.keyboard.press('p');
  s = await snapshot(page);
  check(s.thrust === 1 && s.v > 0.9, `demo near the flip at ${s.v} c`);
  await capture(page, 'demo-flip');
  await page.keyboard.press('p');
  await page.clock.runFor(DEMO_MS);
  const demo = await snapshot(page);
  check(demo.done && demo.arrived && demo.paused, 'demo arrives');
  check(
    Math.abs(demo.x - 4.2) < 1e-9 && Math.abs(demo.v) < 1e-9,
    `demo stops on the star (x ${demo.x}, v ${demo.v})`,
  );
  check(
    demo.tau.toFixed(2) === '3.53' && demo.t.toFixed(2) === '5.82',
    `demo clocks ${demo.tau} / ${demo.t} yr`,
  );
  check(demo.maxV < 1, 'top speed below c');
  check(await page.locator('#goal').isVisible(), 'arrival banner shown');
  check(
    (await page.locator('#age-rider').textContent()) === '3.53 yr' &&
      (await page.locator('#age-twin').textContent()) === '5.82 yr',
    'clock cards show both ages',
  );
  await capture(page, 'arrived');
  check(
    await page.locator('body').evaluate((el) => el.scrollWidth <= innerWidth),
    'desktop has no horizontal overflow',
  );
  await page.getByRole('link', { name: 'How it works' }).click();
  check(page.url().endsWith('#field-notes'), 'field notes link');
  const blackHoleResult = await blackHole(page);
  const skyResult = await skyWindow(page);

  // A hand-flown trip with the real buttons can also stop on the star.
  const hand = await context.newPage();
  track(hand);
  await ready(hand, `${origin}/`);
  // Pilot with the real mouse buttons: burn to the half-way point, flip and burn back, then trim at low speed.
  /** @param {string} id */
  const hold = async (id) => {
    await hand.locator(id).hover();
    await hand.mouse.down();
  };
  await hold('#accel');
  for (let i = 0; i < 600 && (await snapshot(hand)).x < 2.05; i++) await hand.clock.runFor(17);
  await hand.mouse.up();
  s = await snapshot(hand);
  check(
    s.thrust === 0 && s.x > 2 && s.v > 0.9,
    `mouse hold on Accelerate burns to the half-way point (x ${s.x})`,
  );
  // #133 A4: flying freely, one corner shows the way to the star, the speed and both clocks (C values only).
  // The C state and the meter are read in one evaluate (a frame between two reads moves the rocket, #134).
  const freeMeter = await hand.evaluate(() => {
    const box = /** @type {HTMLElement} */ (document.getElementById('meter'));
    const text = (/** @type {string} */ id) => document.getElementById(id)?.textContent ?? '';
    const now = window.rrView.snapshot;
    return {
      want: {
        v: Math.abs(now.v).toFixed(2),
        left: Math.abs(now.dest - now.x).toFixed(2),
        tau: now.tau.toFixed(2),
      },
      shown: !box.hidden && box.dataset.mode === 'free',
      legs: getComputedStyle(/** @type {HTMLElement} */ (document.getElementById('meter-legs')))
        .display,
      v: text('meter-v'),
      left: text('meter-left'),
      tau: text('meter-tau'),
    };
  });
  check(
    freeMeter.shown &&
      freeMeter.legs === 'none' &&
      freeMeter.v === freeMeter.want.v &&
      freeMeter.left === freeMeter.want.left &&
      freeMeter.tau === freeMeter.want.tau,
    `the free-flight corner meter reads the C state (${JSON.stringify(freeMeter)})`,
  );
  await hold('#decel');
  for (
    let i = 0;
    i < 600 && !(await snapshot(hand)).arrived && (await snapshot(hand)).v > 0.03;
    i++
  )
    await hand.clock.runFor(17);
  await hand.mouse.up();
  let trims = 0;
  for (let i = 0; i < 1500; i++) {
    s = await snapshot(hand);
    if (s.arrived) break;
    const d = s.dest - s.x,
      want = Math.max(-0.04, Math.min(0.04, 0.8 * d));
    if (s.v < want - 0.01) {
      await hold('#accel');
      await hand.clock.runFor(17);
      await hand.mouse.up();
      trims++;
    } else if (s.v > want + 0.01) {
      await hold('#decel');
      await hand.clock.runFor(17);
      await hand.mouse.up();
      trims++;
    } else await hand.clock.runFor(Math.abs(d) > 0.1 ? 150 : 17);
  }
  check(
    s.arrived && Math.abs(s.x - 4.2) < 0.05 && Math.abs(s.v) < 0.05,
    `hand-flown trip arrives (x ${s.x}, v ${s.v}, trims ${trims})`,
  );
  // #133 A4: the free-flight arrival covers the diagram once, and the corner meter goes.
  check(
    s.reachLog.length === 1 &&
      s.reachLog[0]?.scene === 'flight' &&
      s.reachShown &&
      (await hand.locator('#meter').isHidden()),
    `the free-flight arrival covers the diagram once (${JSON.stringify(s.reachLog)})`,
  );
  await capture(hand, 'arrive-flight-pc-en');
  const handTrip = { tau: s.tau, t: s.t, x: s.x, v: s.v, trims };
  await hand.close();

  // The Long Echo: fly the whole story twice with the real keys (W burn, S brake), once down each path of the choices.
  /** @type {Record<string, Awaited<ReturnType<typeof flyStory>>>} */
  const story = {};
  /** @type {[string, {gate: number, star: number}][]} */
  const paths = [
    ['waited', { gate: 0, star: 0 }],
    ['turned', { gate: 1, star: 1 }],
  ];
  for (const [name, choices] of paths) {
    const pg = await context.newPage();
    track(pg);
    await ready(pg, `${origin}/`);
    story[name] = await flyStory(pg, choices, name === 'waited');
    await pg.close();
  }
  check(
    story.waited.ending === 0 && story.turned.ending === 1,
    'both endings reached with the real controls',
  );
  check(story.waited.ended !== story.turned.ended, 'the two endings read differently');
  await walkThrough(async () => {
    const pg = await context.newPage();
    track(pg);
    return pg;
  }, origin);
  await walkPanels(async () => {
    const pg = await context.newPage();
    track(pg);
    return pg;
  }, origin);
  // Japanese: the same scene in the other language, switched from the top bar.
  {
    const pg = await context.newPage();
    track(pg);
    await ready(pg, `${origin}/`);
    await pg.locator('#story').click();
    await pg.locator('#lang').click();
    s = await snapshot(pg);
    check(
      s.lang === 'ja' && s.sceneId === 'pad' && s.sceneText?.includes('母さんの時計'),
      'the pad scene in Japanese',
    );
    check(
      (await pg.locator('#story-options button').first().textContent()) === '発進する',
      'the answer in Japanese',
    );
    await capture(pg, 'story-ja');
    // #102: the observatory dictionary follows the same switch; words not yet translated stay English
    // and are marked lang="en" so the Japanese page does not announce them as Japanese.
    const words = await pg.evaluate(() => {
      const langOf = (/** @type {string} */ sel) =>
        document.querySelector(sel)?.closest('[lang]')?.getAttribute('lang');
      return {
        page: document.documentElement.lang,
        eyebrow: document.querySelector('.topbar .eyebrow')?.textContent,
        about: document.querySelector('.about-link')?.textContent?.trim(),
        orbit: langOf('#bh-status'),
        sky: langOf('#sky-status'),
        story: langOf('#story-title'),
        footer: langOf('footer span'),
        mute: document.querySelector('#mute')?.getAttribute('aria-label'),
      };
    });
    check(
      words.page === 'ja' && words.eyebrow === '時空の観測所' && words.about === 'しくみ ↘',
      `the observatory words in Japanese (${JSON.stringify(words)})`,
    );
    check(
      words.orbit === 'ja' && words.sky === 'ja' && words.story === 'ja' && words.footer === 'ja',
      'every panel stays Japanese: the story, the black hole, the window and the footer',
    );
    // #111: the flight panel, the two-clock chart, the field notes and the footer read in Japanese, no English marks.
    const flight = await pg.evaluate(() => {
      const text = (/** @type {string} */ sel) =>
        document.querySelector(sel)?.textContent?.trim() ?? '';
      return {
        h1: text('.intro h1'),
        legend: text('[data-i18n="keyWorld"]'),
        speed: text('[data-i18n="tSpeed"]'),
        engine: text('[data-i18n="engineEyebrow"]'),
        demo: text('#demo'),
        chart: text('.chart-heading h2'),
        notes: text('[data-i18n="notesTitle"]'),
        footer: text('footer'),
        scene: document.querySelector('#scene')?.getAttribute('aria-label') ?? '',
        marked: document.querySelectorAll('main [lang="en"], footer[lang="en"], footer [lang="en"]')
          .length,
      };
    });
    check(
      flight.h1.startsWith('4.2 光年先の星へ飛ぶ。') &&
        flight.legend === 'ロケットの世界線(計算)' &&
        flight.speed === '速さ v / c' &&
        flight.engine === 'あなたのエンジン' &&
        flight.demo.startsWith('1 g で反転噴射する旅') &&
        flight.chart === '2 つの時計' &&
        flight.notes === '同じ距離、船の上では短い時間。' &&
        flight.footer.includes('どの時計も正しい。') &&
        flight.scene.startsWith('地球系の時空図') &&
        flight.marked === 0,
      `the flight panel, the chart, the notes and the footer in Japanese (${JSON.stringify(flight)})`,
    );
    // #114: the black-hole orbit reads in Japanese, with no English marks left inside it.
    const orbit2 = await pg.evaluate(() => {
      const text = (/** @type {string} */ sel) => document.querySelector(sel)?.textContent ?? '';
      const panel = document.querySelector('#bh-orbit')?.closest('.orbit-layout');
      return {
        status: text('#bh-status'),
        mode: text('#bh-mode'),
        k1: text('#bh-k1'),
        freeze: text('#bh-freeze'),
        launch: text('#bh-launch'),
        name: text('#bh-l-name'),
        note: text('#bh-note'),
        view: document.querySelector('#bh-orbit')?.getAttribute('aria-label') ?? '',
        marked: panel ? panel.querySelectorAll('[lang="en"]').length : -1,
      };
    });
    check(
      /[ぁ-んァ-ン一-龯]/.test(orbit2.status) &&
        ['粒子', '光'].includes(orbit2.mode) &&
        ['1 周の回り(実測)', '30 M の内側で曲がった角(実測)'].includes(orbit2.k1) &&
        ['止める', '続ける'].includes(orbit2.freeze) &&
        orbit2.launch.startsWith('放つ') &&
        ['角運動量 L', '衝突パラメータ b'].includes(orbit2.name) &&
        /[ぁ-ん]/.test(orbit2.note) &&
        orbit2.view.startsWith('上から見た軌道面') &&
        orbit2.marked === 0,
      `the black-hole orbit in Japanese (${JSON.stringify(orbit2)})`,
    );
    // #115: the view from the window reads in Japanese, with no English marks left inside it.
    const window3 = await pg.evaluate(() => {
      const text = (/** @type {string} */ sel) => document.querySelector(sel)?.textContent ?? '';
      const panel = document.querySelector('#sky-view')?.closest('.orbit-layout');
      return {
        status: text('#sky-status'),
        sweep: text('#sky-sweep'),
        cone: text('.bh-telemetry [data-i18n="skyCone"]'),
        note: text('#sky-note'),
        title: document.querySelector('#sky-beta')?.closest('.control-panel')?.querySelector('h2')
          ?.textContent,
        view: document.querySelector('#sky-view')?.getAttribute('aria-label') ?? '',
        marked: panel ? panel.querySelectorAll('[lang="en"]').length : -1,
      };
    });
    check(
      /^β = \d\.\d\d: \d+ 個のうち \d+ 個の星が船の前方$/.test(window3.status) &&
        window3.sweep.startsWith('0 → 0.99 c まで通しで見る') &&
        window3.cone === '星の半分が入る角' &&
        /[ぁ-ん]/.test(window3.note) &&
        window3.title === '速さを上げて、空の動きを見る。' &&
        window3.view.startsWith('全天を示す') &&
        window3.marked === 0,
      `the view from the window in Japanese (${JSON.stringify(window3)})`,
    );
    check(words.mute === '音楽を消す', 'the mute button is named in Japanese');
    check(
      (await pg.locator('#story-options').getAttribute('data-more')) === '続きは下に ↓',
      'the story cue for hidden words is in Japanese',
    );
    // #112: the two clocks and the engine's Pause and Back to Earth follow the switch, without English marks.
    const clocks = await pg.evaluate(() => {
      const text = (/** @type {string} */ sel) => document.querySelector(sel)?.textContent ?? '';
      const marked = [
        '#clock',
        '#age-rider',
        '.clockcard.twin figcaption',
        '#pause',
        '#reset',
      ].filter(
        (sel) => document.querySelector(sel)?.closest('[lang]')?.getAttribute('lang') === 'en',
      );
      return {
        clock: text('#clock'),
        rider: text('.clockcard.rider figcaption'),
        twin: text('.clockcard.twin figcaption'),
        pause: text('#pause'),
        home: text('#reset'),
        marked,
      };
    });
    check(
      /^τ = \d+\.\d\d 年$/.test(clocks.clock) &&
        clocks.rider.includes('船の時計 τ') &&
        clocks.twin.includes('地球の時計 t') &&
        /年$/.test(clocks.twin) &&
        ['一時停止', '再開'].includes(clocks.pause) &&
        clocks.home === '地球に戻る' &&
        clocks.marked.length === 0,
      `the clocks and the engine's controls in Japanese (${JSON.stringify(clocks)})`,
    );
    await pg.locator('#lang').click();
    check(
      (await pg.locator('#clock').textContent())?.endsWith(' yr') &&
        (await pg.locator('#reset').textContent()) === 'Back to Earth',
      'switching back gives the clocks and Back to Earth in English',
    );
    check(
      /^β = \d\.\d\d: \d+ of \d+ stars ahead of the ship$/.test(
        (await pg.locator('#sky-status').textContent()) ?? '',
      ) && (await pg.locator('#sky-sweep').textContent())?.startsWith('Sweep 0 → 0.99 c'),
      'switching back gives the view from the window in English',
    );
    check(
      ['PARTICLE', 'LIGHT'].includes((await pg.locator('#bh-mode').textContent()) ?? '') &&
        ['Freeze', 'Continue'].includes((await pg.locator('#bh-freeze').textContent()) ?? ''),
      'switching back gives the black-hole orbit in English',
    );
    check(
      (await pg
        .evaluate(() => [
          document.documentElement.lang,
          document.querySelector('#bh-status')?.closest('[lang]')?.getAttribute('lang'),
          document.querySelector('.topbar .eyebrow')?.textContent,
        ])
        .then((r) => r.join('|'))) === 'en|en|A SPACETIME OBSERVATORY',
      'switching back restores English and drops the fallback marks',
    );
    await pg.close();
  }
  // #111: free flight opened in Japanese: the mode, the state, the engine, the buttons and the goal note.
  {
    const pg = await context.newPage();
    track(pg);
    await ready(pg, `${origin}/?lang=ja`);
    const ja = await pg.evaluate(() => {
      const text = (/** @type {string} */ sel) =>
        document.querySelector(sel)?.textContent?.trim() ?? '';
      return {
        mode: text('#mode-name'),
        status: text('#status'),
        engine: text('#engine'),
        accel: text('#accel'),
        name: document.querySelector('#accel')?.getAttribute('aria-label') ?? '',
        goal: document.querySelector('#control-goal')?.innerHTML ?? '',
        note: text('#experiment-note'),
        marked: document.querySelectorAll('main [lang="en"]').length,
      };
    });
    check(
      ja.mode === '手動飛行' &&
        ja.status === '地球で待機 ·「加速」を押し続ける' &&
        ja.engine === 'エンジン停止 · 慣性飛行' &&
        ja.accel.startsWith('加速') &&
        ja.name === '星へ向けて加速' &&
        ja.goal.includes('<kbd>W</kbd>') &&
        ja.goal.includes('固有加速度') &&
        ja.note.startsWith('あなたのエンジン、あなたの旅。') &&
        ja.marked === 0,
      `free flight in Japanese (${JSON.stringify(ja)})`,
    );
    await pg.close();
  }
  // #110: how to play: each lesson's steps and its read state for this tab; "practise again" runs a lesson once
  // more without touching the trip, and nothing is stored.
  {
    const pg = await context.newPage();
    track(pg);
    await ready(pg, `${origin}/`);
    const state = (/** @type {string} */ name) =>
      pg.locator(`.htp-lesson[data-lesson="${name}"] .htp-state`).getAttribute('data-read');
    check(
      (await pg.locator('.htp-lesson').count()) === 5 &&
        (await pg.locator('.htp-lesson[data-lesson="flight"] .htp-steps li').count()) === 5 &&
        (await state('flight')) === 'false',
      'how to play lists five lessons with their steps, free flight not read yet',
    );
    await pg.locator('#coach-skip').click();
    check((await state('flight')) === 'true', 'skipping the flight card marks it read in this tab');
    const before = await pg.evaluate(() => ({ ...window.rrView.snapshot }));
    await pg.locator('.htp-lesson[data-lesson="flight"] .htp-again').click();
    const after = await pg.evaluate(() => ({ ...window.rrView.snapshot }));
    check(
      !(await pg.locator('#coach').isHidden()) &&
        (await pg.locator('#coach-count').textContent()) === '1/5' &&
        (await state('flight')) === 'false' &&
        after.steps === before.steps &&
        after.tau === before.tau &&
        after.mode === before.mode,
      'practise again shows the flight card from 1/5 and leaves the trip as it was',
    );
    await pg.locator('#bh-coach-skip').click();
    check((await state('orbit')) === 'true', 'skipping the black-hole card marks it read');
    await pg.locator('.htp-lesson[data-lesson="orbit"] .htp-again').click();
    check(
      !(await pg.locator('#bh-coach').isHidden()) && (await state('orbit')) === 'false',
      'practise again shows the black-hole card again',
    );
    await pg.locator('#lang').click();
    check(
      (await pg.locator('#htp-title').textContent()) === '遊び方' &&
        (await pg.locator('.htp-lesson[data-lesson="sky"] .htp-again').textContent()) ===
          'もう一度練習',
      'how to play reads in Japanese',
    );
    check(
      (await pg.evaluate(() => localStorage.length + sessionStorage.length)) === 0,
      'how to play stores nothing',
    );
    await pg.close();
  }

  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
  });
  const mobile = await mobileContext.newPage();
  track(mobile);
  await ready(mobile, `${origin}/`);
  await mobile.locator('#accel').scrollIntoViewIfNeeded();
  const box = await boxOf(mobile.locator('#accel'));
  const cdp = await mobileContext.newCDPSession(mobile);
  /**
   * @param {'touchStart' | 'touchEnd'} type
   * @param {{x: number, y: number}[]} points
   */
  const touch = (type, points) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
  await touch('touchStart', [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }]);
  await mobile.clock.runFor(1500);
  s = await snapshot(mobile);
  check(s.thrust === 1 && s.v > 0.2, `touch hold reaches C (v ${s.v})`);
  await touch('touchEnd', []);
  await mobile.clock.runFor(100);
  check((await snapshot(mobile)).thrust === 0, 'lifting the finger cuts the engine');
  await mobile.getByRole('button', { name: 'Pause' }).tap();
  check(
    await mobile.locator('body').evaluate((el) => el.scrollWidth <= innerWidth),
    '390px has no overflow',
  );
  // #123: the name in the top bar wraps so the music button stays inside a 375 px screen.
  await mobile.setViewportSize({ width: 375, height: 812 });
  await mobile.clock.runFor(100);
  check(
    await mobile.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
    '375px keeps the music button inside the top bar',
  );
  await mobile.setViewportSize({ width: 390, height: 844 });
  await mobile.clock.runFor(100);
  for (const el of await mobile.locator('button').all()) {
    const rect = await boxOf(el);
    check(rect.width >= 44 && rect.height >= 44, 'buttons have 44px touch target');
  }
  for (const sel of ['a.brand', 'a.about-link']) {
    const box = await mobile.locator(sel).boundingBox();
    check(
      box && box.width >= 44 && box.height >= 44,
      `390x844: ${sel} is ${box?.width}x${box?.height}px`,
    );
  }
  // Phone legibility: every visible text at least 14 CSS px (DOM and canvas), in portrait and landscape.
  const sizes = () => {
    const out = { dom: 99, where: '', canvas: 99, gate: Boolean(window.__tmGate) };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const el = node.parentElement;
      if (!node.textContent?.trim() || !el) continue;
      const style = getComputedStyle(el),
        box = el.getBoundingClientRect();
      if (
        style.display === 'none' ||
        style.visibility === 'hidden' ||
        !box.width ||
        !box.height ||
        el.closest('[hidden]')
      )
        continue;
      const px = parseFloat(style.fontSize);
      if (px < out.dom) {
        out.dom = px;
        out.where = el.className || el.id || el.tagName;
      }
    }
    // The hook reports CSS px; a backing store taller than dpr x box shrinks every glyph, so scale by the smallest ratio.
    const dpr = Math.min(devicePixelRatio || 1, 2);
    let ratio = 1;
    for (const c of document.querySelectorAll('canvas')) {
      const b = c.getBoundingClientRect();
      if (b.height && c.height) ratio = Math.min(ratio, (dpr * b.height) / c.height);
    }
    for (const row of window.__tmGate.texts()) out.canvas = Math.min(out.canvas, row.px * ratio);
    return out;
  };
  let size = await mobile.evaluate(sizes);
  check(size.dom >= 14, `390x844: smallest DOM text ${size.dom}px (${size.where})`);
  check(size.canvas >= 14, `390x844: smallest canvas text ${size.canvas}px`);
  check(await mobile.evaluate(() => window.__tmGate.goal()), 'the hook reports the first burn');
  const thrustBox = await boxOf(mobile.locator('#accel')),
    sceneBox = await boxOf(mobile.locator('#scene'));
  await mobile.evaluate(() => document.getElementById('scene')?.scrollIntoView({ block: 'start' }));
  const pinned = await boxOf(mobile.locator('#accel'));
  check(
    pinned.y + pinned.height <= 844 && thrustBox.width >= 150 && sceneBox.width > 300,
    'engine buttons stay on screen beside the diagram',
  );
  await mobile.evaluate(() => scrollTo(0, 0));
  await capture(mobile, 'mobile');
  // The black-hole panel on the phone: sliders and buttons 44 px, the orbit drawn, a screenshot.
  await mobile.locator('#bh-launch').scrollIntoViewIfNeeded();
  await mobile.locator('#bh-launch').tap();
  await mobile.clock.runFor(8000);
  check(
    (await mobile.evaluate(() => window.bhView.snapshot)).apses >= 2,
    'black hole runs from a tap',
  );
  for (const id of ['#bh-r0', '#bh-l', '#bh-launch', '#bh-particle', '#bh-light']) {
    const rect = await boxOf(mobile.locator(id));
    check(
      rect.height >= 44 && rect.width >= 44,
      `390x844 ${id} is at least 44 px (${rect.width}x${rect.height})`,
    );
  }
  await mobile.locator('#black-hole').evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await mobile.screenshot({ path: 'docs/images/black-hole-mobile.jpg', type: 'jpeg', quality: 86 });
  check(
    (await mobile.evaluate(() => window.bhView.snapshot.labelInfo?.hits)) === 0,
    '390x844 ring labels clear of the ticks',
  );
  // The sky panel on the phone: controls 44 px, both discs drawn, a screenshot.
  await mobile.locator('#sky-099').scrollIntoViewIfNeeded();
  await mobile.locator('#sky-099').tap();
  check(
    (await mobile.evaluate(() => window.skyView.snapshot.beta)) === 0.99,
    'sky preset from a tap',
  );
  for (const id of ['#sky-beta', '#sky-05', '#sky-09', '#sky-099', '#sky-sweep']) {
    const rect = await boxOf(mobile.locator(id));
    check(
      rect.height >= 44 && rect.width >= 44,
      `390x844 ${id} is at least 44 px (${rect.width}x${rect.height})`,
    );
  }
  await mobile.locator('#sky-09').tap();
  await mobile.locator('#sky').evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await mobile.screenshot({ path: 'docs/images/sky-mobile.jpg', type: 'jpeg', quality: 86 });
  await mobile.setViewportSize({ width: 844, height: 390 });
  await mobile.clock.runFor(100);
  size = await mobile.evaluate(sizes);
  check(
    size.dom >= 14 && size.canvas >= 14,
    `844x390: smallest text DOM ${size.dom}px (${size.where}), canvas ${size.canvas}px`,
  );
  for (const id of ['#bh-r0', '#bh-l', '#sky-beta']) {
    const rect = await boxOf(mobile.locator(id));
    check(rect.height >= 44, `844x390 ${id} is at least 44 px high`);
  }
  check(
    await mobile.locator('body').evaluate((el) => el.scrollWidth <= innerWidth),
    '844x390 has no overflow',
  );
  // The playability check (#123): the diagram fills at least half of a landscape phone, both engine buttons stay
  // inside the screen, and the hook names the scene canvas its tap points refer to.
  const wide = await mobile.evaluate(() => {
    const s = document.getElementById('scene')?.getBoundingClientRect(),
      d = document.getElementById('decel')?.getBoundingClientRect();
    return {
      share: s ? (s.width * s.height) / (innerWidth * innerHeight) : 0,
      decel: d ? d.right <= innerWidth : false,
      canvas: window.__tmGate.canvas() === document.getElementById('scene'),
    };
  });
  check(
    wide.share >= 0.5,
    `844x390: the diagram covers ${(wide.share * 100).toFixed(0)}% of the screen`,
  );
  check(wide.decel, '844x390: Decelerate stays inside the screen');
  check(wide.canvas, 'the hook names the scene canvas');
  for (const el of await mobile.locator('button').all()) {
    const rect = await boxOf(el);
    check(
      rect.width >= 44 && rect.height >= 44,
      `landscape buttons have 44px touch target (${await el.getAttribute('id')} ${rect.width}x${rect.height})`,
    );
  }
  for (const sel of ['a.brand', 'a.about-link']) {
    const box = await mobile.locator(sel).boundingBox();
    check(
      box && box.width >= 44 && box.height >= 44,
      `844x390: ${sel} is ${box?.width}x${box?.height}px`,
    );
  }
  // A story scene on the phone: text at least 14 px, answers at least 44 px, in both orientations.
  await mobile.setViewportSize({ width: 390, height: 844 });
  await mobile.clock.runFor(100);
  await mobile.locator('#story').scrollIntoViewIfNeeded();
  await mobile.locator('#story').tap();
  await mobile.locator('#story-scene').scrollIntoViewIfNeeded();
  for (const [w, h] of [
    [390, 844],
    [844, 390],
  ]) {
    await mobile.setViewportSize({ width: w, height: h });
    await mobile.clock.runFor(100);
    size = await mobile.evaluate(sizes);
    check(
      size.dom >= 14 && size.canvas >= 14,
      `${w}x${h} story: smallest text DOM ${size.dom}px (${size.where}), canvas ${size.canvas}px`,
    );
    for (const el of await mobile.locator('#story-options button, #accel, #decel, #lang').all()) {
      const rect = await boxOf(el);
      check(rect.width >= 44 && rect.height >= 44, `${w}x${h} story controls have 44px targets`);
    }
    check(
      await mobile.locator('body').evaluate((el) => el.scrollWidth <= innerWidth),
      `${w}x${h} story has no overflow`,
    );
    // #117: the "How it works" words stay visible on phones (only the decorative arrow goes).
    check(
      await mobile.locator('[data-i18n="about"]').isVisible(),
      `${w}x${h} the How it works link keeps its words`,
    );
    // #121: the corner meter's unit keeps 14 px on phones too (a bare <small> shrinks to 14 / 1.2).
    const unit = await mobile.evaluate(() =>
      parseFloat(getComputedStyle(document.querySelector('#meter-ly') ?? document.body).fontSize),
    );
    check(unit >= 14, `${w}x${h} the corner meter's unit is ${unit}px`);
    // #113: words hidden under the pinned choices are marked with the cue; read to the end, the mark goes and the
    // last line sits above the choices.
    const more = await mobile.evaluate(() => {
      const box = /** @type {HTMLElement} */ (document.getElementById('story-scene'));
      const options = /** @type {HTMLElement} */ (document.getElementById('story-options'));
      const before = {
        hidden: box.scrollHeight - box.clientHeight,
        more: box.classList.contains('more'),
        cue: getComputedStyle(options, '::before').content,
      };
      box.scrollTop = box.scrollHeight;
      box.dispatchEvent(new Event('scroll'));
      const last = document.getElementById('story-text')?.lastElementChild?.getBoundingClientRect();
      const after = {
        more: box.classList.contains('more'),
        gap: Math.round(options.getBoundingClientRect().top - (last?.bottom ?? 0)),
      };
      box.scrollTop = 0;
      box.dispatchEvent(new Event('scroll'));
      return { before, after };
    });
    check(
      (more.before.hidden <= 4 || (more.before.more && more.before.cue.includes('More below'))) &&
        !more.after.more &&
        more.after.gap >= 0,
      `${w}x${h} hidden story words are marked and readable to the end (${JSON.stringify(more)})`,
    );
    if (w === 390) {
      await mobile.locator('#story-scene').scrollIntoViewIfNeeded();
      await capture(mobile, 'story-mobile');
    }
  }
  await mobileContext.close();

  // #133 A4: the 1 g demo's arrival covers the diagram, PC 1280x720 and portrait 390x844 in English and Japanese.
  // Two frames each (the flash, then 0.6 s later) = 8 frames in docs/images/arrive-demo-*.jpg.
  /** @type {[string, number, number][]} */
  const arriveViews = [
    ['pc', 1280, 720],
    ['portrait', 390, 844],
  ];
  for (const [view, w, h] of arriveViews)
    for (const lang of ['en', 'ja']) {
      const phone = view === 'portrait';
      const ctx = await browser.newContext({
        viewport: { width: w, height: h },
        deviceScaleFactor: 1,
        isMobile: phone,
        hasTouch: phone,
      });
      const pg = await ctx.newPage();
      track(pg);
      await ready(pg, `${origin}/?lang=${lang}`);
      if (phone) await pg.locator('#demo').tap();
      else await pg.locator('#demo').click();
      for (let ms = 0; ms < DEMO_MS * 2 && !(await snapshot(pg)).arrived; ms += 100)
        await pg.clock.runFor(100);
      const at = await snapshot(pg);
      check(
        at.arrived && at.reachShown && at.reachLog.length === 1 && at.reachLog[0]?.scene === 'demo',
        `${view} ${lang}: the 1 g demo arrival covers the diagram (${JSON.stringify(at.reachLog)})`,
      );
      check(await pg.locator('#meter').isHidden(), `${view} ${lang}: no corner meter in the demo`);
      await pg.locator('#scene').scrollIntoViewIfNeeded();
      await capture(pg, `arrive-demo-${view}-${lang}-1`);
      await pg.clock.runFor(600);
      await capture(pg, `arrive-demo-${view}-${lang}-2`);
      await ctx.close();
    }

  // Missing art must not block the physics.
  const fallback = await context.newPage();
  track(fallback);
  await fallback.route('**/art/**', (route) => route.fulfill({ status: 404, body: '' }));
  await fallback.goto(`${origin}/`);
  await fallback.waitForFunction(() => window.rrView?.snapshot);
  await fallback.clock.install();
  await fallback.getByRole('button', { name: '1 g flip-and-burn trip' }).click();
  await fallback.clock.runFor(600);
  check(
    (await snapshot(fallback)).steps > 0 && !(await snapshot(fallback)).artReady,
    'art failure leaves the model usable',
  );
  await fallback.close();
  const normalErrors = errors.filter((e) => !/404/.test(e));
  // Model failure is a visible, noninteractive error state.
  const broken = await context.newPage();
  await broken.route('**/physics.wasm', (route) => route.fulfill({ status: 200, body: '' }));
  await broken.goto(`${origin}/`);
  await broken.getByText('Rocket model unavailable — reload to retry').waitFor();
  check(
    (await broken.locator('#accel').isDisabled()) && (await broken.locator('#demo').isDisabled()),
    'WASM failure disables controls',
  );
  await broken.close();
  check(normalErrors.length === 0, `console/page errors ${normalErrors.join(';')}`);
  check(external.length === 0, 'no external requests');
  const result = {
    checks,
    seconds: (performance.now() - started) / 1000,
    equivalence,
    orbitEquivalence,
    skyEquivalence,
    blackHole: blackHoleResult,
    sky: skyResult,
    errors: normalErrors.length,
    externalRequests: external.length,
    handTrip,
    story,
    demo: { x: demo.x, v: demo.v, tau: demo.tau, t: demo.t, gap: demo.gap, maxV: demo.maxV },
    screenshots: fs
      .readdirSync('docs/images')
      .filter((file) => file.endsWith('.jpg'))
      .sort(),
  };
  fs.writeFileSync('docs/validation.json', `${JSON.stringify(result, null, 2)}\n`);
  console.log(JSON.stringify(result, null, 2));
}
run()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (browser) await browser.close();
    server.close();
  });
