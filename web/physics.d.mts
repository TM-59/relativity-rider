// Types of dist/physics.mjs, the WebAssembly module `make web` builds from the C sources (the
// EXPORTED_FUNCTIONS list in the Makefile). Used only by `tsc --checkJs`; nothing is emitted.

/** The C functions of src/rider.c, src/courier_web.c, src/orbit.c and src/skyview.c. */
export interface RiderModule {
  _rr_reset(mode: number): number;
  _rr_thrust(sign: number): void;
  _rr_step(steps: number): void;
  _rr_value(field: number): number;
  _rr_trail_t(i: number): number;
  _rr_trail_x(i: number): number;
  _cw_reset(): void;
  _cw_tick(frames: number, command: number): void;
  _cw_answer(option: number): number;
  _cw_value(field: number): number;
  _so_reset(kind: number, r0: number, L: number): number;
  _so_step(steps: number): void;
  _so_value(field: number): number;
  _so_trail_x(i: number): number;
  _so_trail_y(i: number): number;
  _so_ntrail_x(i: number): number;
  _so_ntrail_y(i: number): number;
  _so_apsis(i: number): number;
  _so_curve(i: number): number;
  _so_ncurve(i: number): number;
  _sv_reset(beta: number): number;
  _sv_value(field: number): number;
  _sv_star(i: number, field: number): number;
  _sv_curve(i: number, which: number): number;
}

/** The Emscripten factory (MODULARIZE, EXPORT_ES6). */
export default function createRider(options?: { wasmBinary?: Uint8Array }): Promise<RiderModule>;
