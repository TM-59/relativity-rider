# Relativity Rider

A 1+1-dimensional special relativity simulator in C11 + libm. The physics source of truth is `src/relativity.c` (hyperbolic motion at constant proper acceleration, advanced in closed form).
It has the terminal version, CSV/SVG/GIF output, and a browser spacetime-diagram observation screen that runs the same C computation as WASM (`src/rider.c` + `web/`).

- Units are c = 1 (years, light-years). 1 g = 1.0323 ly/yr². The destination is 4.2 ly; arrival means within 0.05 ly and below 0.05 c (same as the terminal version).
- One browser step is a proper time of half_tau / 400 ≈ 0.0044 yr. JavaScript only draws and reads input; position, clocks, speed and world lines are computed in C.
  Only the "rocket's now" line on the spacetime diagram (t − t0 = v (x − x0)) is a geometric guide drawn in JS from C's v.
- The illustrated background and the two foxes (Vela on the rocket, Oren left on Earth) are decoration. The portrait markers are only placed at events computed by C (the current (x, t) and Earth at the same time in the Earth frame) (stated on screen and in the README).
- No randomness (except the fixed seed of the M3 star map), no saving and no server API. Keep the existing outputs (CSV/SVG/GIF) and the physics model.
- Verify with `make test` (comparison with analytic solutions and conservation laws + the adapter) / `make bench` (native trace) / `make plots` / `make web` / `make smoke`.
  On machines without a native cc, build the native parts with `make -j4 test bench time-rider` in a container with gcc
  (for example `docker run --rm -u $(id -u):$(id -g) -v $PWD:/src -w /src <an image with gcc> make -j4 test bench time-rider`),
  then enable Emscripten and run `make web && node scripts/smoke.cjs` locally.
- The theory handbook is `docs/theory/`. `make theory-figs` regenerates the figures and the table of measured values from `tests/theory_figs.c`, and `make theory-check`
  fails on gaps in the coverage table (statement → page → figure → function → test), broken links, vanished function names and public functions not listed. When adding a law or rule, add its page, figure and table row in the same PR.
  Keep the "39 statements" in the README equal to the number of rows in the table.
- On phones (width 720px or less, height 500px or less, touch first), every text in the DOM and on the canvas is 14 CSS px or more, controls are 44 CSS px or more, and the thrust buttons are fixed beside the spacetime diagram. `make smoke` measures at 390×844 and 844×390. `window.__tmGate` is read only.
- Format, lint and type-check with `make fmt` / `make check-style` after `uv sync --locked && npm ci` (clang-format, clang-tidy, -Werror, Ruff, mypy strict, Biome, tsc --checkJs; Markdown and YAML with Prettier, markdownlint-cli2 and yamllint; CMake with gersemi. Versions in uv.lock and package-lock.json; the ledger is `docs/style.md`). No suppression comments or exclusions. On machines where the C library headers are not in the default place, use `TIDY_EXTRA="-isystem <dir>"`.
  The Dockerfile and the Makefile are only linted, with the official releases of hadolint and checkmake (`~/.local/opt`; versions and sha256 in `docs/style.md`, checked by make lint). Neither has a standard formatter.
  Generated Markdown and JSON (values.md, gate.md, docs/narrative, the docs/bgm report and smoke) are written already formatted by their generators. Only docs/narrative is compared line by line, so its Biome width is 320 (overrides in biome.json). Outside the checks are only the regenerated SVGs and docs/run.csv (`make plots`, `make theory-figs`), uv.lock (`uv lock`) and binaries.
- CI is only the light PR gate (`make test && make plots` in docker build). The WASM build, screenshots and E2E are local only.
- Public repository. Commits and PRs carry no generative-AI signature and no private information (check for private information and review the diff before publishing).
- Real screenshots are in `docs/images/` (taken by `make smoke`); the original artwork, its prompts and the decisions are in `assets/art/` and `docs/art-direction.md`.

## M2 black hole orbits (general relativity)

- `src/schwarzschild.c` integrates geodesics of Schwarzschild spacetime (massive particles, light, and Newtonian for comparison) in geometric units G = c = M = 1 (Yoshida's fourth-order symplectic composition, stopping at the horizon 2M(1 + 1e-3)). The special relativity model `src/relativity.c`, its outputs and the story do not change.
- `src/orbit.c` is the adapter for the browser's "Orbit a black hole" and the terminal's `--orbit` (docs/orbit.svg). JS (`web/orbits.mjs`) only draws and reads input.
- `tests/test_schwarzschild.c` compares with closed forms (circular orbits, ISCO 6M, photon sphere 3M, b_c, perihelion shift by elliptic integrals, 4M/b, free fall) and the order of convergence, and smoke compares `--trace` with the WASM. The theory is `docs/theory/05-schwarzschild.md` (S19–S30).

## M3 the view from the window (aberration, Doppler)

- `src/aberration.c` is the source of truth for aberration, the Doppler factor D, the solid angle 1/D², brightness (I_ν/ν³ invariant, point-star flux D²), the black-body colour temperature D T and the visible flux. `src/skyview.c` is the adapter for the browser's "The view from the window" and the terminal's `--sky` (docs/sky.svg), applied to a fixed star map of 600 stars (splitmix64 from SV_SEED; position and colour/magnitude use separate seeds and do not depend on β). JS (`web/sky.mjs`) only draws and reads input.
- `tests/test_aberration.c` checks known values, round trips, velocity addition, agreement with the Lorentz transformation, solid angle and star counts, powers of D, Wien, colour and the adapter, and smoke compares `--trace` with the WASM. The theory is `docs/theory/06-aberration.md` (S31–S37). The story layer and its JSON do not change.

## The twin paradox with a turnaround (issue #141)

- `src/twin.c` integrates the round trip (accelerate, coast, reverse, coast, stop) in Earth time with RK4 and the traveller's proper time as the integral of dτ. Only `./time-rider --twins` and page 7 of the handbook (S38) use it; `src/relativity.c`, the demonstration and the story are unchanged.

## Thomas precession (issue #142)

- `src/thomas.c` transports a gyroscope's spin round a circle by Fermi–Walker (RK4 in lab time) and reads its angle in the rest frame. Only `./time-rider --thomas` and page 8 of the handbook (S39) use it.

## M5 the story layer "The Long Echo"

- `src/courier.c` is the story's round trip (Earth → gate 0.8 → depot 2.0 → Kestrel 4.2 → midway buoy 2.0 → Earth). The rocket moves only through `rocket_step` (thrust ±1 g, braking, coasting).
  The story numbers (fuel, waiting, display wobble, leak, rescue) can be removed with `CE_*` bits. The scene text is in `web/story.mjs` (English and Japanese).
- `make story` writes docs/narrative/{play-order,ablation,tension}.json, and `make test` recomputes the rows and enforces a character-for-character match and no duplicate seeds.
  If the numbers change, rewrite them with `make story` and pass `[mech]`, `[beat]` and `[choice]` in `tests/test_courier.c`. They must also match byte for byte on CI (Debian 13).
- Heavy scenes (dust, Kestrel, silence) are dark still panels and show no arrival banner (`[quiet]` and the smoke).
- Story playback controls (#20): there are 0 time-driven story scenes (a scene waits until a choice is pressed; the bar, the demo and the clock run on game time). A PR that adds a time-driven scene must add skip, 2x fast-forward, 0.5x slow motion, pause and resume at the same time.

## BGM (2026-11-27, issue #25)

- Only the browser version has BGM. `cue()` in `web/bgm.mjs` picks the track from the screen: manual flight, the 1 g demo, the black hole and the window view = drift (the base ballad); The Long Echo legs = leg (the battle role, pulse, 0.4x while paused); scenes = story (0.7x, 0.4x in heavy scenes); Home = home. All instrumental. The terminal version, GIF and CSV/SVG are silent.
- The tracks are original generations with ACE-Step 1.5 (MIT), made from `docs/bgm/plan.json`, and only those that passed the gate in `scripts/bgm_bake.py` without loosening it (`docs/bgm.md`). No third-party audio. Nothing is loaded before the first interaction.
- Mute with ♪ (44px) or M. It is also cut at the output (master). `node scripts/bgm-smoke.cjs` (local only) checks it.

## Exception for the original M4 artwork

Original artwork generated with a local Stable Diffusion 1.5 (stable-diffusion.cpp, CPU, no API key)
(the space background and the portraits of the two foxes) is allowed. It is drawn as the spacetime diagram background, the clock cards and the markers on the world lines.
No names or designs from existing works, real people, third-party images, external audio or external fonts. Keep the distribution, artwork included, at 10,000,000 B or less.

## Instrument figures (#131 C6)

- The figures for numbers and states are in `web/icons.mjs` (bars, sectors, state marks, the rescue mark). They only turn C values into widths, angles and marks and never remove the numbers (the observatory is read in numbers). The list, how many became figures and why the rest stay text are in `docs/icons.md`; `make smoke` checks the figures.

## Branches

- Work branch → pull request into `dev` (development and checks) → production only through a pull request from `dev` into `main` (merge commit). `main` is protected: pull request required, no force push, no deletion. Do not push to `main` directly.
