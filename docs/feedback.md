# Showing achievement (part A of The Long Echo and free flight)

The share of part A (thrill and sense of achievement) of parent #30 for the story "The Long Echo". When something happens is decided by the C journey (`src/courier.c`);
the screen only shows it. The arrival condition, fuel, rescue and clock values do not change.

## Moments of achievement (#103 A1, `web/reach.mjs`)

| Moment                                              | C signal                                                          | How much of the screen                                                                                          | Seconds | Reduced motion                        |
| --------------------------------------------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------- | ------------------------------------- |
| Finished a leg and reached the target (gate, depot) | `loud` grows (`CB_CLEAR`)                                         | the whole spacetime diagram: platinum light, a huge "target reached", 36 pieces of confetti, the leg n/5 bar    | 1.8 s   | no light or confetti, only still text |
| Rescued, or the clamp came off                      | `failures` grows (`CB_RESCUE` and so on)                          | an amber frame around the spacetime diagram, medium text and the rescue count                                   | 1.4 s   | only the frame and text, still        |
| Arrival at a heavy scene (dust, Kestrel, silence)   | C clears the banner                                               | nothing (the dark still panel stays)                                                                            | —       | —                                     |
| Got home (Home)                                     | scene `home`                                                      | the A3 summary                                                                                                  | —       | —                                     |
| Came to rest at the star in free flight (#133 A4)   | C's `arrived` (within 0.05 ly and below 0.05 c) goes false → true | the same full layer as A1: light, a huge "arrived at rest at the star", confetti, the shipboard and Earth years | 1.8 s   | no light or confetti, only still text |
| Reached the star in the 1 g demo (#133 A4)          | the same `arrived` (demo mode 1)                                  | the same full layer (the scene in `reachLog` is `demo`)                                                         | 1.8 s   | same                                  |

- Rescues are kept apart from achievements: no confetti or light, and amber instead of green.
- Confetti positions follow a fixed golden-angle sequence, with no randomness.

## Instruments in progress (#104 A2, `web/hud.mjs`)

Shown only while flying a leg, in one corner at the bottom right of the spacetime diagram (hidden in scenes and at Home). The top left has the status text and the top has the world line's now, so they were avoided.

| Instrument                 | Value                                                                                                                                |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| 5 round steps              | finished legs (filled), the current leg (half), to come (outlined). C's `leg`                                                        |
| Bar to the target (yellow) | fill = the fraction covered in true distance (`range` with `from` and `target`)                                                      |
| Pink tick above the bar    | the displayed braking distance (`brakeRead`, the wobbling value). The dotted line turns solid when it reaches the remaining distance |
| Fuel bar (blue)            | `fuel` (the same 8 ticks as the reading bar). Red below the red line `redLine`                                                       |
| τ and t                    | Vela's proper time `tau` (orange) and Oren's Earth time `t` (green)                                                                  |

During free flight (flown by hand, mode 0), the same bottom-right corner is shown as `data-mode="free"` (#133 A4, `drawFreeMeter`). It is hidden before the first step, during the demo and after arrival.

| Instrument (free flight) | Value                                                                                                       |
| ------------------------ | ----------------------------------------------------------------------------------------------------------- |
| Bar to the star (yellow) | fill = `x / dest` (the fraction covered from Earth to the star); the number is the remaining distance in ly |
| Speed bar (purple)       | fill = the absolute speed (with c as 1); the number is the same in c                                        |
| τ and t                  | Vela's proper time `tau` (orange) and Oren's Earth time `t` (green)                                         |

The story's 5 steps, fuel and the braking tick do not exist in free flight, so they are hidden. All values are C's `state` (`src/rider.c`), and the arrival verdict stays in C.

The instruments are `aria-hidden`. The readings below (fuel, time in the red, rescues, to the target, braking distance, echo) read the same values aloud.

## Homecoming summary (#105 A3)

The Home scene shows "what the journey gave · what it cost". All values are the C journey's values and are not recomputed here.

| Row                   | C value    | Kind   |
| --------------------- | ---------- | ------ |
| Legs flown            | `leg` / 5  | gained |
| Difference from Oren  | `gap`      | gained |
| Fuel left             | `fuel`     | gained |
| Time on the red gauge | `red`      | paid   |
| Rescues               | `failures` | paid   |

The end of each leg is summed up by the A1 banner (leg n/5 done). "cleared legs cover the diagram",
"no success layer when a heavy scene opens", "one success per cleared leg", "the corner meter" and "Home sums up" in `make smoke` check the above.
Free flight and the demo (#133 A4) are checked by "the free-flight corner meter reads the C state", "the free-flight arrival covers the diagram once"
and "the 1 g demo arrival covers the diagram" (PC 1280×720 and portrait 390×844 × English and Japanese, 2 frames each = the 8 images `docs/images/arrive-demo-*.jpg`),
and "overshoot is not arrival" (no layer when passing the star).
