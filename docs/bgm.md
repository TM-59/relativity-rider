# BGM (M63 #25)

Policy (the BGM rules shared by the series of works): the base is a ballad. The battle role and the story use separate tracks, switched with the scene. Songs with vocals only where no text is read.

## Playback path

Web Audio playback was added only to the browser version (the page that runs the C spacetime diagram, black hole and window view with Emscripten). The physics stays in C; JS only picks the track from the screen.
The terminal version and CSV/SVG/GIF stay silent. The tracks `bgm/list.json` and `bgm/<track>.ogg` are loaded after the first interaction (not in the initial load). A track that cannot be loaded or decoded stays silent without stopping play.

## Scene → track

| Screen                                                                                                           | Track                        | Level                                         |
| ---------------------------------------------------------------------------------------------------------------- | ---------------------------- | --------------------------------------------- |
| Manual flight on the spacetime diagram, the 1 g flip-and-burn demo, Orbit a black hole, The view from the window | drift (the base ballad)      | 1                                             |
| While flying a leg of The Long Echo                                                                              | leg (the battle role, pulse) | 1 (0.4 while paused or waiting before thrust) |
| Leg scenes (pad, gate, depot)                                                                                    | story                        | 0.7                                           |
| Heavy scenes (dust, star, silence)                                                                               | story                        | 0.4                                           |
| The Home scene (the ending) and after finishing the 5 legs                                                       | home                         | 1                                             |

There is no opponent or main fight. Flying the legs of the round trip on fuel and clocks takes the battle role. After a scene closes, the game is paused until thrust is pressed, so it is 0.4x during that wait too. Manual flight and the demo normally wait until pressed, so pausing does not lower them. Scenes wait until a choice is pressed (they are not time-driven). The decision is `cue()` in `web/bgm.mjs` (it reads only whether it is the story, the scene, its weight, whether it is the ending, pause and whether it is finished).

- Switching is a 2.5 s crossfade. Pause is 0.4x.
- **All instrumental**: every scene reads text or instruments, so no vocal tracks were made (the English and Japanese story text is read over instrumental music too).
- Mute: ♪ (44px) in the header and `M` (both new; M is not used by other controls). Not saved (this repository has no saving). Mute also cuts at the output (master), so a track still fading out in a crossfade goes silent at the same time (avoiding from the start the gap where the previous track keeps playing after muting).

## Tracks (chosen take and gate values)

| Scene (track) | Screens                                                                           | Gate                                         | Chosen        | Passed | Loop     | LUFS / peak       | Seam timbre | Dip / quiet window | Size      |
| ------------- | --------------------------------------------------------------------------------- | -------------------------------------------- | ------------- | ------ | -------- | ----------------- | ----------- | ------------------ | --------- |
| drift         | base (manual flight, demo, black hole, window view)                               | soft                                         | drift-c1-s944 | 11/12  | 27.097 s | -16.0 / -1.7 dBFS | 0.63        | 1.0 s / 0.056      | 603,104 B |
| leg           | battle role (while flying the 5 legs of The Long Echo)                            | pulse 57.7 BPM (planned 116, half-time beat) | leg-c1-s943   | 16/18  | 33.037 s | -16.0 / -1.2 dBFS | 0.53        | 0.0 s / 0.0        | 832,348 B |
| story         | story (leg scenes; 0.4x in the heavy scenes dust, star, silence and while paused) | soft                                         | story-c1-s941 | 3/12   | 21.429 s | -15.9 / -1.7 dBFS | 0.74        | 1.5 s / 0.19       | 441,128 B |
| home          | ending (the Home scene and after finishing)                                       | soft                                         | home-c0-s942  | 6/12   | 16.0 s   | -16.0 / -3.9 dBFS | 0.49        | 0.0 s / 0.0        | 384,742 B |

Total 2,261,322 B (4 tracks). 36/54 passed. The values of every candidate are in `docs/bgm/gate.md`, the raw values in `docs/bgm/report.json`.

## How they were made

1. Plan: `docs/bgm/plan.json` (scene × caption × 6 seeds, seeds 941 to 946. Only the pulse track leg has 3 captions, all asking for a beat from the very start. No caption or seed is shared with other works). Captions describe only the sound and never name a song, composer or work.
2. Generation: ACE-Step 1.5 turbo (MIT, 8 steps) on a Colab L4 in one allocation (54 takes, 367.3 s for one run from the terminal, compute units 587.33 → 587.33, under 0.01).
   The local generation tooling runs the `bgm` plan on a Colab L4 (output to `<dir>`).
   When Colab is not available, the fallback is `scripts/bgm_gen.py` (local CPU, in the Python environment for music generation).
3. Gate and export: `python scripts/bgm_bake.py --takes <dir>` in the Python environment for music generation (needs ffmpeg).
   The gate uses the same values as the other works, without loosening: soft (ballad, story, ending) uses the soft gate of the shared mood checker, pulse (battle role) uses PULSE_GATE + tempo ±5%; all have -16 LUFS ±1.5, peak -1 dBFS, a seam timbre jump of 2x or less and a 12 dB dip of 2 s or less; pulse has a quiet-window share of 0.10 or less, and soft loops are 16 s or longer.
   `scripts/bgm_bake.py` and `scripts/bgm_gen.py` are the same as in gravity-well #35 (they read, write and plot with ffmpeg instead of soundfile or matplotlib). The names keep the underscore because the local generation tooling looks for `scripts/bgm_gen.py` (the other scripts in this repository use hyphens).
4. Origin and terms: the tracks are original audio generated with ACE-Step 1.5 (MIT, no third-party rights claimed over the output) from the local plan. No third-party audio, lyrics or melodies are used. No external generative AI or API key is used.

## Waveforms and spectra (own observations)

Each image joins 2 loops, with the seam in the middle (waveform on top, log-frequency spectrum below).

- `drift`: keyboard phrases sound together, with thin sustained notes between phrases (dip 1.0 s). No step is visible at the seam (0.63).
- `leg`: dense, evenly spaced beats from start to end with no thin section (dip 0, quiet window 0). The beat is detected at 57.7 BPM (half of the planned 116; the gate counts double and half tempo as the same beat).
- `story`: keyboard and strings sound in each phrase, with quiet between phrases (at most 1.5 s, quiet window 0.19). Thin enough not to get in the way of the lines. Only 3 of 12 passed (the others failed on timbre jumps and local key).
- `home`: melody and a string band continue throughout, with short pauses. Peak -3.9 dBFS. No step is visible at the seam (0.49).

Listening by a person is not a gate (only takes that passed the objective gate are used).

## Tests

- `node scripts/bgm-smoke.cjs` (local only, port `BGM_PORT` default 22092, record `docs/bgm/smoke.json`):
  nothing is loaded before the first interaction (0 requests), drift (output -21.1 dBFS), story in the pad scene (-30.3, 0.7x), M during a crossfade gives -120 dBFS after 0.8 s, leg (-24.8), pause takes the gain from 0.45 → 0.18 (-34.5), ♪ 44×44 goes -120 → -34.6, the cues for the heavy scenes and Home, dist 2,646,775 B (inside the 10 MB gate, including the 4 BGM tracks at 2,261,322 B; main is 376,305 B).
- The existing `make test` (analytic solutions, conservation laws, adapter, the story's `story_bench --check` 8 rows identical) and `make smoke` (156 items, including text and 44px at 390×844 and 844×390) pass. The re-captured images and docs/validation.json were reverted.
  In the first version with ♪, flex shrank ♪ to 29.7px at 390×844 and the header widened to 401px, failing the smoke, so ♪ no longer shrinks and at widths of 720px or less the decorative arrow is hidden and the spacing tightened.
- Playability gate (the owner's checker, main and the branch in the same window, 2026-11-27 10:06): first run main 4/7, branch 3/7 (② tap to progress unreached in 25 s in landscape on the branch); the second run right after, main 4/7, branch 4/7 (② p 21.3 / l 17.1 s, the same values). The failing ④ text, ⑤ tap and ⑥ orientation are the same known patterns as on main.
