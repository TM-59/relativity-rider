// Figures for the readouts (#131 C6): a bar, a wedge or a state mark next to a number, so a player can tell
// the state at a glance. Every value comes from the C fields the readouts already show; this module only
// turns them into widths, angles and marks (no physics, no seed, no save). The list and the reasons a
// number stays text are in docs/icons.md.

/** @param {number} v */
export const clamp01 = (v) => (Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0);

/** The star of the free flight is 4.2 ly from Earth (src/rider.c). */
export const STAR_LY = 4.2;

/**
 * The black-hole radius on a log scale from the horizon 2M to 40M, so the horizon, the photon sphere 3M
 * and the ISCO 6M get room next to the start radii (12M–30M).
 * @param {number} r  radius in M
 */
export function radiusFrac(r) {
  if (!Number.isFinite(r) || r <= 2) return 0;
  return clamp01(Math.log(r / 2) / Math.log(40 / 2));
}

/** The state marks. Shape and colour both differ, so the mark reads without colour vision. */
export const STATE_MARKS = /** @type {const} */ ({
  ready: '●',
  burn: '▲',
  brake: '▼',
  coast: '→',
  paused: '‖',
  arrived: '★',
  out: '✕',
  orbit: '◎',
  fall: '↓',
  free: '↗',
  light: '✦',
  rest: '○',
});
/** @typedef {keyof typeof STATE_MARKS} StateTone */

/**
 * @param {HTMLElement} el
 * @param {StateTone} tone
 */
export function setMark(el, tone) {
  if (el.dataset.tone === tone) return;
  el.dataset.tone = tone;
  el.textContent = STATE_MARKS[tone];
}

/**
 * A bar: the fill's width is the fraction.
 * @param {HTMLElement} el
 * @param {number} frac
 */
export function setBar(el, frac) {
  el.style.width = `${(clamp01(frac) * 100).toFixed(1)}%`;
}

/**
 * The wedge of the sky that holds half of the stars: a cone of the given half angle (degrees, 0–90).
 * @param {HTMLElement} el
 * @param {number} halfDeg
 */
export function setWedge(el, halfDeg) {
  const a = Number.isFinite(halfDeg) ? Math.max(0, Math.min(90, halfDeg)) : 90;
  el.style.setProperty('--half', `${a.toFixed(1)}deg`);
}

/**
 * Rescues as marks: one per rescue, up to the shown count, then "+n".
 * @param {HTMLElement} el
 * @param {number} n
 * @param {number} [shown]
 */
export function setPips(el, n, shown = 5) {
  const k = Math.max(0, Math.floor(n));
  const text = '✚'.repeat(Math.min(k, shown)) + (k > shown ? `+${k - shown}` : '');
  if (el.textContent !== text) el.textContent = text;
}
