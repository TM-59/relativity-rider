// The Long Echo's corner meter (#104 A2): legs done, the way to the marker, the tank and the two clocks in
// one corner of the diagram while a leg runs. Every value is a C field of the trip (src/courier.c); the
// meter only places them. The fill is the true distance; the brake tick is the read (wobbling) brake distance.

/** @param {string} id */
const el = (id) => /** @type {HTMLElement} */ (document.getElementById(id));

/** The tank's scale on the meter, the same as the readout's gauge (8 units of rapidity). */
const TANK_SCALE = 8;

/**
 * @param {Record<CourierField, number>} cs
 * @param {boolean} show  false while a scene covers the diagram or the trip is over
 */
export function drawMeter(cs, show) {
  const box = el('meter');
  box.dataset.mode = 'story';
  box.hidden = !show;
  if (!show) return;
  const pips = el('meter-legs').children;
  for (let i = 0; i < pips.length; i++)
    /** @type {HTMLElement} */ (pips[i]).dataset.state =
      i < cs.leg ? 'done' : i === cs.leg ? 'now' : 'next';
  const leg = Math.max(Math.abs(cs.target - cs.from), 1e-9);
  const done = Math.min(1, Math.max(0, 1 - Math.abs(cs.range) / leg));
  el('meter-way').style.width = `${(done * 100).toFixed(1)}%`;
  const brakeAt = Math.min(1, Math.max(0, 1 - cs.brakeRead / leg));
  el('meter-brake').style.left = `${(brakeAt * 100).toFixed(1)}%`;
  el('meter-brake').dataset.reached = String(cs.brakeRead >= Math.abs(cs.range));
  el('meter-left').textContent = Math.abs(cs.range).toFixed(2);
  el('meter-fuel').style.width = `${Math.min(100, (cs.fuel / TANK_SCALE) * 100).toFixed(1)}%`;
  box.dataset.red = String(cs.fuel < cs.redLine);
  el('meter-tau').textContent = cs.tau.toFixed(2);
  el('meter-t').textContent = cs.t.toFixed(2);
}

/**
 * The same corner during free flight (#133 A4): the way to the star, the speed and the two clocks. Every value is
 * the C state of the flight (src/rider.c); the arrival rule (0.05 ly, 0.05 c) stays in C.
 * @param {{ x: number, v: number, dest: number, tau: number, t: number }} s
 * @param {boolean} show  true only while the rocket is flying freely (not before the first step, not after arrival)
 */
export function drawFreeMeter(s, show) {
  const box = el('meter');
  box.dataset.mode = 'free';
  box.hidden = !show;
  if (!show) return;
  const done = Math.min(1, Math.max(0, s.x / Math.max(s.dest, 1e-9)));
  el('meter-way').style.width = `${(done * 100).toFixed(1)}%`;
  el('meter-left').textContent = Math.abs(s.dest - s.x).toFixed(2);
  el('meter-speed').style.width = `${Math.min(100, Math.abs(s.v) * 100).toFixed(1)}%`;
  el('meter-v').textContent = Math.abs(s.v).toFixed(2);
  el('meter-tau').textContent = s.tau.toFixed(2);
  el('meter-t').textContent = s.t.toFixed(2);
}
