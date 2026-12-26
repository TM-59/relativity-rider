# First-time onboarding (B1 to B4)

Part B (tutorial) of parent #30: the first time through free flight, the 1 g demo and the story "The Long Echo" (#106 to #108).
The onboarding card (top right of the spacetime diagram) points at one control and waits until C reports the result of that control. The card presses nothing
and does not change the C values (speed, position, clocks, fuel). Read and skipped onboardings are remembered only for this tab (not saved).

## Steps, and the C value that counts as progress

| Onboarding       | Step | Control pointed at                 | Condition to move on (C value)                                                          |
| ---------------- | ---- | ---------------------------------- | --------------------------------------------------------------------------------------- |
| Free flight #106 | 1/5  | Accelerate (W)                     | manual `thrust` > 0                                                                     |
|                  | 2/5  | let go                             | `thrust` = 0 with `v` > 0.01 (coasting)                                                 |
|                  | 3/5  | the Earth clock card               | the twins' difference `gap` > 0.05 years (compare the 2 clocks)                         |
|                  | 4/5  | Decelerate (S)                     | `thrust` < 0                                                                            |
|                  | 5/5  | Back to Earth (R)                  | manual `tau` = 0 (started over)                                                         |
| 1 g demo #107    | 1/4  | the demo button                    | `mode` = 1                                                                              |
|                  | 2/4  | the spacetime diagram              | `v` > 0.5 during the demo (explains the world line, the "now" line and the fox markers) |
|                  | 3/4  | Pause (P)                          | paused during the demo                                                                  |
|                  | 4/4  | Back to Earth (R)                  | `mode` = 0 (back to manual)                                                             |
| Story #108       | 1/4  | the scene's answer                 | the scene closed (`scene` < 0). You choose                                              |
|                  | 2/4  | thrust                             | `command` = 1                                                                           |
|                  | 3/4  | brake                              | `command` = 2                                                                           |
|                  | 4/4  | the instrument at the bottom right | reached the target, rescue, or the next scene (`loud`, `failures`, `scene`)             |

## The black hole and the window view (B4 #109)

These 2 have their own cards (`#bh-coach`, `#sky-coach`, `createCoach` in `web/coach.mjs`). They advance separately from the spacetime diagram card;
skipping one leaves the other and the diagram card as they are. Neither presses anything or changes the C values.
The black hole uses the geometric units of general relativity (G = c = M = 1, lengths and times in M), different units from the rocket's years and light-years.
The window view only looks at a fixed star map of 600 stars (SV_SEED) at speed β, with no new randomness or integration.

| Onboarding  | Step | Control pointed at           | Condition to move on (C value, input on this screen)                    |
| ----------- | ---- | ---------------------------- | ----------------------------------------------------------------------- |
| Black hole  | 1/4  | Launch                       | not stopped (`paused` = false) with `steps` > 0                         |
|             | 2/4  | Freeze                       | paused with `steps` > 0 and still flying (`state` = 0)                  |
|             | 3/4  | the angular momentum L scale | changed the starting point yourself (`preset` = none, massive particle) |
|             | 4/4  | Too little angular momentum  | fell into the hole with `preset` = plunge (`state` = 1)                 |
| Window view | 1/3  | the speed β scale            | moved the scale yourself                                                |
|             | 2/3  | 0.99 c                       | β = 0.99 (not sweeping)                                                 |
|             | 3/3  | Sweep                        | the sweep started                                                       |

The card words are `orbit` and `sky` in `web/lessons.mjs` (English and Japanese). Switching the page language switches the cards too.
walkPanels in `make smoke` goes through every step of both with real input (clicks, scales) and checks that the cards alone never move the orbit,
that they start from the beginning in a new tab, and that Skip on one does not stop the other.

## The first time a new mechanic appears (story)

A short card with a blue frame shows for 6 s, once (for this tab).

| Mechanic              | Signal (C value)   |
| --------------------- | ------------------ |
| Waiting at the target | `held` > 0         |
| Red gauge             | `fuel` < `redLine` |
| Fuel leak             | `leak` > 0         |
| Rescue                | `failures` > 0     |

## Skip and read

- "Skip" on a card marks that onboarding as read. Finishing (or skipping) free flight moves on to the 1 g demo onboarding.
- A new tab or a reload starts from the beginning (not saved). The how-to page and practising again are in the section below (B5 #110).
- walkThrough in `make smoke` goes through every step with real input (W, S, R, P, clicks) and checks skip and a new tab.

## How-to page and practising again (B5 #110)

"How to play" below the observation notes lists the 5 onboardings (free flight, the 1 g demo, The Long Echo, the black hole, the window view).
For each it shows the name, the steps (the text of `web/lessons.mjs`, in the page language), whether it was read in this tab, and "Practise again".

| State                                       | Expected                                                                                                                                                                                                                                       |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Opened for the first time                   | all 5 "not read yet". Each section's card starts from the beginning as before                                                                                                                                                                  |
| A card was finished or skipped              | that onboarding shows "read in this tab"                                                                                                                                                                                                       |
| "Practise again" (free flight, demo, story) | forgets the card's read state and scrolls the spacetime diagram to the centre of the screen. Free flight also forgets the demo's read state (the demo onboarding comes after free flight). The story onboarding starts when the story is flown |
| "Practise again" (black hole, window view)  | shows that section's card again from step 1. Step 1 of the window view waits until the speed is moved again                                                                                                                                    |
| After practising again                      | the C values (the journey's steps, τ and mode, the story's progress, the orbit, the star map) do not change. The cards only watch input and press nothing                                                                                      |
| New tab or reload                           | nothing remains (no localStorage or sessionStorage)                                                                                                                                                                                            |

The how to play check in `make smoke` checks the list and the number of steps, skip and read, that practising free flight again shows the card from 1/5 without changing the journey,
practising the black hole again, Japanese, and 0 stored items.
