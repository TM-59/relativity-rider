# Figures for the instruments' numbers and states, and why some stay text (#131 C6)

A list of the observation screen's numbers and states that were made recognisable as figures (bars, sectors, marks). The figures are parts in `web/icons.mjs`
(`setBar`, `setWedge`, `setMark`, `setPips`, `radiusFrac`) that only turn C values the instruments already show into widths, angles and marks.
Physics, seeds, saving and the bench do not change. The figures are hidden from screen readers (`aria-hidden`), and what is read aloud stays the existing text and numbers.

This work is an observatory, so adding figures **never removes the numbers** (the arrival verdict of 0.05 ly and 0.05 c, and comparing measured values with formula values,
are played by reading numbers). "Replaced" means the state or size can be told from the figure without reading the text.

## List

| Screen      | Item                                 | Treatment                | Figure or reason                                                                                                                                |
| ----------- | ------------------------------------ | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Free flight | speed v / c                          | figure (new)             | a bar (0 to 1 c). Orange heading to the star, blue heading to Earth                                                                             |
| Free flight | Lorentz factor γ                     | text                     | it grows from 1 without limit, so a bar length has no meaning. The speed bar and the clock cards are enough                                     |
| Free flight | position x                           | figure (new)             | a bar from Earth → the star at 4.2 ly, with a star mark (yellow) at the right end                                                               |
| Free flight | the twins' difference t − τ          | text                     | this number is the answer of the game. The colours of the 2 clock cards and the lines on the spacetime diagram act as the figure                |
| Free flight | status text                          | figure (new) + text      | a mark on the left (thrust ▲ orange, brake ▼ blue, coasting →, stopped ‖, before start ●, arrived ★ green, missed ✕). The text includes numbers |
| Free flight | engine state                         | figure (new) + text      | the same mark in front (thrust ▲, brake ▼, coasting →, arrived ★, missed ✕)                                                                     |
| Story       | fuel                                 | figure (existing)        | the fuel bar (since before #104 A2) and the bar of the corner instrument                                                                        |
| Story       | time in the red                      | figure (existing) + text | the fuel number and bar turn red while in the red. The length of time is read as a number                                                       |
| Story       | rescues                              | figure (new)             | ✚ per rescue (up to 5, then +n)                                                                                                                 |
| Story       | to the mark                          | figure (existing)        | the bar of the corner instrument (#104 A2). The progress of the leg                                                                             |
| Story       | braking distance (reading)           | figure (existing)        | the tick above the corner instrument's bar (#104 A2). Brake when it meets the bar to the mark                                                   |
| Story       | Oren's voice                         | text                     | its 3 states (out of reach, in reach, dust) are story words, read in the same words as the scenes                                               |
| Story       | status text                          | figure (new) + text      | the same marks as free flight (✕ for out of fuel or drifting, ★ when home)                                                                      |
| Black hole  | radius r                             | figure (new)             | a log bar from the horizon 2M to 40M, with ticks for the photon sphere 3M (pink) and the ISCO 6M (yellow)                                       |
| Black hole  | precession per orbit (measured)      | text                     | the experiment compares the measured and formula values to 0.01°, so it is read as numbers                                                      |
| Black hole  | the elliptic integral formula value  | text                     | same (read next to the measured number)                                                                                                         |
| Black hole  | clock rate dτ/dt                     | figure (new)             | a bar for particles (0 to 1; the number stays next to the value of a stationary clock). For light, the angle travelled / 360°                   |
| Black hole  | status text                          | figure (new) + text      | marks (orbiting ◎ green, falling ↓, escaping ↗, light in flight ✦, stopped ‖, before release ●)                                                 |
| Window view | Lorentz factor γ                     | text                     | the same reason as free flight. The look of the circle and the half-cone sector act as the figure                                               |
| Window view | the half cone holding half the stars | figure (new)             | a sector (central angle = twice the half cone). It narrows as the speed grows                                                                   |
| Window view | stars ahead and the expected count   | text                     | comparing the counted number with the expectation is the experiment. The dots inside the circle act as the figure                               |
| Window view | D ahead and behind                   | text                     | a comparison of 2 values. The dot colours (bluish, reddish) already act as the figure                                                           |
| Window view | status text                          | figure (new) + text      | marks (stopped ○, moving →)                                                                                                                     |

## Counts

- 23 items (free flight 6, story 7, black hole 5, window view 5).
- 15 items became figures: 11 newly added (speed, position, the 3 status texts, engine, story status, rescues, radius, clock rate, half cone) and 4 that already had figures (fuel, time in the red, to the mark, braking distance).
- 8 items stay text only (the 2 γ, the twins' difference, Oren's voice, precession, the elliptic integral, stars ahead, D). The reasons are in the table above.

## How it is checked

- `make smoke`: during thrust the status and engine marks are `burn`; when stopped the speed bar is |v| and the bar to the star is x / 4.2 (within 0.02) with the mark `paused`;
  during braking `brake`. While orbiting the black hole, the radius bar is log(r/2)/log 20, the clock bar dτ/dt and the mark `orbit`. The window view's sector is 25.8° (0.9 c).
- Before/after captures (left = the previous main, right = after; the same framing: W held for 2 s, then stopped) are in `docs/images/icons/`:
  `{before,after}-flight-pc-{en,ja}.jpg` (top of the 1280×720 page), `{before,after}-flight-portrait-{en,ja}.jpg` (390×844),
  `{before,after}-orbit-pc-en.jpg` and `{before,after}-sky-pc-en.jpg`. 12 images.
- Of the 12 captures, 5 were opened and looked at (the whole page of free flight after, PC English; portrait Japanese after; the black hole before and after, PC English; the window view after, PC English). Free flight before in PC English and Japanese and portrait English and Japanese, and after in PC Japanese and portrait English, were only checked to have been captured, not opened.
  What improved: speed and distance to the star read as bar lengths, and thrust, braking and stopping as the shape and colour of the marks. Where the black hole's radius sits against the photon sphere and ISCO
  ticks, and how narrow the window view's half cone is, show as a sector. What did not improve: in portrait the onboarding card covers the status text and mark (they appear when the card is closed).
