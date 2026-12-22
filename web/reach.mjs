// The Long Echo's moments of success, drawn over the diagram (#103 A1). The C trip says when they happen
// (src/courier.c raises CB_CLEAR and counts it in `loud`; a failure counts in `failures`); this layer only
// shows them. Nothing here changes the trip. Times and coverage are listed in docs/feedback.md.

const PIECES = 36;
/** Seconds the overlay stays: the flash, the big words and the falling pieces end together. */
export const REACH_SECONDS = { ok: 1.8, fail: 1.4 };
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

/** @param {string} id */
const el = (id) => /** @type {HTMLElement} */ (document.getElementById(id));

/**
 * Covers the diagram with the success of a cleared leg (kind 'ok'), or frames it in amber for a failure
 * (kind 'fail': no pieces, no flash, so a rescue never looks like an achievement).
 * Pieces sit on a fixed golden-angle pattern, not on random numbers.
 * @param {'ok' | 'fail'} kind
 * @param {string} big
 * @param {string} sub
 */
export function reach(kind, big, sub) {
  const box = el('reach');
  box.dataset.kind = kind;
  el('reach-big').textContent = big;
  el('reach-sub').textContent = sub;
  const rain = el('reach-rain');
  rain.replaceChildren();
  if (kind === 'ok' && !reduced.matches)
    for (let i = 0; i < PIECES; i++) {
      const piece = document.createElement('i');
      piece.className = 'reach-piece';
      piece.style.left = `${((i * 61.8) % 100).toFixed(1)}%`;
      piece.style.animationDelay = `${((i * 0.137) % 0.5).toFixed(2)}s`;
      piece.style.setProperty('--turn', `${(i * 137.5) % 360}deg`);
      piece.dataset.hue = String(i % 4);
      rain.append(piece);
    }
  box.hidden = false;
  // Restart the CSS animations when two moments follow each other; reduced motion keeps the words still.
  box.classList.remove('run');
  void box.offsetWidth;
  if (!reduced.matches) box.classList.add('run');
  clearTimeout(Number(box.dataset.timer));
  box.dataset.timer = String(setTimeout(() => (box.hidden = true), REACH_SECONDS[kind] * 1000));
}

/** Hides the overlay at once (a reset, or a heavy scene that wants the screen to itself). */
export function clearReach() {
  const box = el('reach');
  clearTimeout(Number(box.dataset.timer));
  box.hidden = true;
}
