// Types of the read-only views the page puts on `window` for the local checks (scripts/smoke.cjs,
// scripts/bgm-smoke.cjs). Used only by `tsc --checkJs`; nothing is emitted and nothing is shipped.

/** The fields of enum RiderValue (src/rider.h) that web/app.mjs reads into its state. */
type RiderField =
  | 'tau'
  | 't'
  | 'x'
  | 'v'
  | 'gamma'
  | 'phi'
  | 'thrust'
  | 'mode'
  | 'steps'
  | 'dest'
  | 'arrived'
  | 'halfTau'
  | 'dtau'
  | 'trail'
  | 'done'
  | 'gap'
  | 'maxV';

/** The fields of enum CourierValue (src/courier.h), present while The Long Echo runs. */
type CourierField =
  | 'x'
  | 't'
  | 'tau'
  | 'v'
  | 'gamma'
  | 'phi'
  | 'fuel'
  | 'red'
  | 'leg'
  | 'scene'
  | 'banner'
  | 'failures'
  | 'from'
  | 'target'
  | 'range'
  | 'brake'
  | 'brakeRead'
  | 'wobble'
  | 'cue'
  | 'echo'
  | 'gate'
  | 'calibrated'
  | 'call'
  | 'turned'
  | 'ending'
  | 'loud'
  | 'heavy'
  | 'command'
  | 'redLine'
  | 'held'
  | 'holdNeed'
  | 'leak'
  | 'drift'
  | 'gap';

/** A heavy scene as the page showed it (web/app.mjs). */
interface HeavyRow {
  id: string;
  banner: number;
  loud: number;
  bannerShown: boolean;
  reachShown: boolean;
}

/** A moment of the trip the success layer showed (web/reach.mjs, #103). */
interface ReachRow {
  kind: 'ok' | 'fail';
  leg: number;
  scene: string | null;
}

/**
 * web/app.mjs's state: the rider fields of the running mode. In The Long Echo it also carries the
 * courier fields, and done / arrived are booleans there (the story view derives them from the leg).
 */
type RiderState = Omit<Record<RiderField, number>, 'done' | 'arrived'> & {
  done: number | boolean;
  arrived: number | boolean;
} & Partial<Record<CourierField, number>>;

/** window.rrView.snapshot: the C values of the running mode and the page's own flags. */
type RiderSnapshot = RiderState & {
  paused: boolean;
  overshot: boolean;
  samples: number;
  story: boolean;
  sceneId: string | null;
  sceneText: string | null;
  bannerShown: boolean;
  heavyLog: HeavyRow[];
  reachLog: ReachRow[];
  reachShown: boolean;
  lang: string;
  artReady: boolean;
};

/** window.rrView.snapshot while The Long Echo runs: the courier fields are all present. */
type StorySnapshot = RiderSnapshot & Record<CourierField, number>;

/** The fields of enum OrbitValue (src/orbit.h). */
type OrbitField =
  | 'kind'
  | 'M'
  | 'r0'
  | 'L'
  | 'E'
  | 'h'
  | 'steps'
  | 's'
  | 't'
  | 'r'
  | 'phi'
  | 'x'
  | 'y'
  | 'pr'
  | 'state'
  | 'bound'
  | 'rp'
  | 'ra'
  | 'apses'
  | 'prec'
  | 'precExact'
  | 'precWeak'
  | 'drift'
  | 'clockRate'
  | 'staticRate'
  | 'isco'
  | 'photon'
  | 'bcrit'
  | 'circStable'
  | 'circUnstable'
  | 'nx'
  | 'ny'
  | 'nr'
  | 'nstate'
  | 'nbound'
  | 'nrp'
  | 'nra'
  | 'trail'
  | 'view'
  | 'curveN'
  | 'curveR0'
  | 'curveR1'
  | 'level'
  | 'nlevel'
  | 'deflect'
  | 'deflectInner'
  | 'deflectTotal'
  | 'deflectWeak';

/** Where the black-hole panel put its apsis labels (web/orbits.mjs). */
interface LabelInfo {
  angle: number;
  hits: number;
  gap: number;
  labels: number;
  outside: number;
}

/** window.bhView.snapshot. */
type OrbitSnapshot = Record<OrbitField, number> & {
  paused: boolean;
  trailPoints: number;
  apsesDrawn: number;
  labelInfo: LabelInfo | null;
  preset: string | null;
  kindInput: number;
  r0Input: number;
  LInput: number;
};

/** The fields of enum SkyValue (src/skyview.h). */
type SkyField =
  | 'beta'
  | 'gamma'
  | 'rapidity'
  | 'stars'
  | 'halfCone'
  | 'forward'
  | 'forwardExpected'
  | 'restForward'
  | 'dAhead'
  | 'dBehind'
  | 'tAhead'
  | 'tBehind'
  | 'bandAhead'
  | 'bandBehind'
  | 'fluxRest'
  | 'fluxShip'
  | 'curveN'
  | 'sunT';

/** window.skyView.snapshot. */
type SkySnapshot = Record<SkyField, number> & {
  betaInput: number;
  sweeping: boolean;
  starsDrawn: number;
};

/** window.musicView: the BGM cue and the player's state (web/bgm.mjs). */
interface MusicView {
  cue: { track: string; gain: number };
  want: string;
  playing: string;
  gain: number;
  muted: boolean;
  unlocked: boolean;
  running: boolean;
  fetched: string[];
  loaded: string[];
  failed: string[];
  level: number;
}

/** A label drawn on a canvas and its size in CSS px. */
interface DrawnText {
  text: string;
  px: number;
}

/** A point to tap, relative to the scene canvas. */
interface GatePoint {
  x: number;
  y: number;
  hold: boolean;
}

/** window.__tmGate: the read-only hook of the phone playability check. */
interface TmGate {
  version: number;
  readonly logical: { w: number; h: number };
  /** The canvas that `logical` and the tap points refer to. */
  canvas(): HTMLCanvasElement;
  scene(): string;
  goal(): boolean;
  objective(): string | null;
  texts(): DrawnText[];
  targets(): GatePoint[];
  player(): GatePoint | null;
  hint(): GatePoint | null;
}

/** The page sets these once its model has loaded; the checks wait for them before reading. */
interface Window {
  rrView: { snapshot: RiderSnapshot; engine: unknown };
  bhView: { snapshot: OrbitSnapshot };
  skyView: { snapshot: SkySnapshot };
  musicView: MusicView;
  __tmGate: TmGate;
}
