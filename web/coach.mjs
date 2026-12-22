// The first-time walk-through (#106 B1, #107 B2, #108 B3). Each step points at one control and waits until
// the C model reports that you used it (thrust, mode, pause, the story's command); the coach never presses
// anything and never changes a C value. What was read is kept for this tab only (no storage).

/** @typedef {'en' | 'ja'} Lang */
/** @typedef {{target: string, words: Record<Lang, string>, done: () => boolean}} Step */

/** @type {Set<string>} */
const seen = new Set();
/** @type {{name: string, steps: Step[]} | null} */
let lesson = null;
let index = 0;
/** When the current step appeared (ms); a step counts only after it has been on screen for DWELL ms. */
let shownAt = 0;
const DWELL = 800;
/** @type {Record<Lang, string>} */
let note = { en: '', ja: '' };
let noteUntil = 0;
/** @type {Set<string>} */
const told = new Set();

/** @param {string} id */
const el = (id) => /** @type {HTMLElement} */ (document.getElementById(id));

/** @type {Record<Lang, string>} */
const SKIP = { en: 'Skip', ja: '飛ばす' };

/**
 * Starts the lesson `name` unless this tab has already finished or skipped it.
 * @param {string} name
 * @param {Step[]} steps
 */
export function teach(name, steps) {
  if (seen.has(name) || lesson?.name === name) return;
  lesson = { name, steps };
  index = 0;
  shownAt = -Infinity;
}

/** Ends the running lesson and marks it read for this tab. */
export function skip() {
  if (lesson) seen.add(lesson.name);
  lesson = null;
}

/**
 * Forgets that `name` was read, so the next teach() runs it again (the how-to-play page's "practise again").
 * @param {string} name
 */
export function forget(name) {
  seen.delete(name);
}

/** @param {string} name */
export const wasRead = (name) => seen.has(name);

/**
 * A short note the first time something new shows up (a leak, a rescue, a hold on the marker).
 * @param {string} key
 * @param {Record<Lang, string>} words
 * @param {number} now  milliseconds
 */
export function tellOnce(key, words, now) {
  if (told.has(key)) return;
  told.add(key);
  note = words;
  noteUntil = now + 6000;
}

let timer = 0;
/**
 * Paints again after `ms` even when nothing else redraws (a paused page draws only on input).
 * @param {() => void} again
 * @param {number} ms
 */
function later(again, ms) {
  window.clearTimeout(timer);
  timer = window.setTimeout(again, Math.max(16, ms + 16));
}

/**
 * Moves at most one step per call (a step only counts while it is the current one) and paints the card.
 * @param {Lang} lang
 * @param {number} now  milliseconds
 * @param {() => void} again  redraws the page; called once a waiting step or note is due
 */
export function coachTick(lang, now, again) {
  for (const old of document.querySelectorAll('.coach-target'))
    old.classList.remove('coach-target');
  const box = el('coach');
  if (shownAt === -Infinity || now < shownAt) shownAt = now;
  // One step per call, and only once it has been read for a moment (a fast hand does not skip the next card).
  const ready = lesson?.steps[index]?.done();
  if (ready && now - shownAt >= DWELL) {
    index++;
    shownAt = now;
  } else if (ready) later(again, DWELL - (now - shownAt));
  if (lesson && index >= lesson.steps.length) {
    skip();
    // The next lesson starts on the next paint, which a paused page would not make by itself.
    later(again, 0);
  }
  const step = lesson?.steps[index];
  const showNote = now < noteUntil;
  if (showNote && !step) later(again, noteUntil - now);
  box.hidden = !step && !showNote;
  if (box.hidden) return;
  box.dataset.kind = step ? 'step' : 'note';
  el('coach-text').textContent = step ? step.words[lang] : note[lang];
  el('coach-count').textContent = step && lesson ? `${index + 1}/${lesson.steps.length}` : '';
  el('coach-skip').hidden = !step;
  el('coach-skip').textContent = SKIP[lang];
  if (step) document.querySelector(step.target)?.classList.add('coach-target');
}
