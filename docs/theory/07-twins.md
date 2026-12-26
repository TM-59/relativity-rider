# 7. The twin paradox with a turnaround

S09 and S12 follow one trip to a star and stop there: on arrival the two clocks are at rest relative to each other but light-years apart. This page brings the traveller home. One twin stays on Earth; the other accelerates away, coasts, turns round, coasts back and stops at Earth, so the two clocks are compared side by side at the reunion. The model is a separate file, `src/twin.c`; the rocket of `src/relativity.c`, the demonstration, the black-hole orbits, the window and The Long Echo are unchanged. Units: $c = 1$, years and light-years. The statement follows W. Rindler, _Relativity: Special, General, and Cosmological_, 2nd ed. (Oxford University Press, 2006), sections 2.16 and 3.8, and E. F. Taylor and J. A. Wheeler, _Spacetime Physics_, 2nd ed. (W. H. Freeman, 1992), chapter 4.

[Back to the index](README.md)

## S38 — Reunion: the traveller's age is the integral of dτ along its worldline

**Statement.** Between two events on Earth's worldline, the stay-at-home twin ages the coordinate time $T$ and the traveller ages its proper time

$$\tau = \int d\tau = \int_0^T \sqrt{1 - v(t)^2}\,dt \le T,$$

with equality only for a traveller who never moves. For the trip "accelerate at $a$ to the cruise speed $v_c$, coast for an Earth time $t_c$, reverse at $a$ to $-v_c$, coast for $t_c$, stop at $a$", with $\varphi = \operatorname{atanh} v_c$ and $\gamma = \cosh\varphi$,

$$T = \frac{4\sinh\varphi}{a} + 2t_c,\qquad \tau = \frac{4\varphi}{a} + \frac{2t_c}{\gamma},$$

and the traveller comes back younger by $T - \tau$.

**Assumptions and where they break.** Special relativity in 1+1 dimensions: flat spacetime, no gravity, Earth an inertial frame. The rocket's proper acceleration is $a$ or 0, switched instantaneously; how the engine is throttled changes the numbers but not the inequality. Clocks measure proper time whatever their acceleration (the clock hypothesis). The paradox — "each twin sees the other moving" — is resolved because only the traveller's worldline bends: it is not inertial, and the straight worldline between two events has the longest proper time.

**Derivation.** $d\tau^2 = dt^2 - dx^2$ along the worldline (S01, S04) gives $d\tau = \sqrt{1 - v^2}\,dt$. At constant proper acceleration the rapidity grows linearly in proper time, $\varphi = a\tau$ (S07), so each speed-change phase lasts $\varphi/a$ on board and $\sinh\varphi/a$ on Earth; the turnaround is two such phases, from $v_c$ to 0 and from 0 to $-v_c$. Each coasting leg of Earth time $t_c$ lasts $t_c/\gamma$ on board. Adding the phases gives $T$ and $\tau$.

The code integrates the worldline in Earth time with fourth-order Runge–Kutta: $dx/dt = v$, $dv/dt = \alpha(1 - v^2)^{3/2}$ for proper acceleration $\alpha$, and $d\tau/dt = \sqrt{1 - v^2}$. Each phase ends when the speed reaches its target, the step being cut to land on it, and the coasts end after $t_c$; the trip ends when the traveller is at rest again. The proper time is therefore the numerical integral of $d\tau$, not the closed form.

![Ages at the reunion against the cruise speed, 1 g and 1 yr coasts each way: the Earth twin (blue) and the traveller, integrated (green) on the closed form (red)](figures/twins.svg)

![The 0.9 c trip with coasts from 0 to 10 yr each way: both ages grow linearly and the difference grows by 2(1 − 1/γ) per year of coast](figures/twins-coast.svg)

**Code.** `twin_trip` (the phased worldline and the integrals of $dt$ and $d\tau$) in `src/twin.c`; `twins_view` in `src/main.c` is `./time-rider --twins`, which reads both ages for a chosen cruise speed and coast.

**Tests.** `test_ages_match_the_closed_form` in `tests/test_twin.c`: for cruise speeds 0.5, 0.8, 0.9 and 0.99 c with $a = 1$ g and coasts of 0, 1 and 5 yr, the Earth time and the traveller's proper time are within ${}10^{-6}$ relative of the closed forms, and the age difference within ${}10^{-6}$ of $T - \tau$ (at least 36 comparisons). `test_traveller_comes_home`: the traveller ends at $x = 0$ within ${}10^{-6}$ ly and at rest within ${}10^{-9}$. `test_rejects_bad_trip`: a cruise speed outside $(0, 1)$, a non-positive acceleration or a negative coast is refused. All comparisons fail on NaN. Measured for 0.9 c with 1 yr coasts: `twin-earth` = 10.0005487 yr, `twin-traveller` = 6.57639856 yr (within ${}7\times10^{-14}$ of the closed form), `twin-gap` = 3.42415014 yr, `twin-home` = ${}-1.4\times10^{-13}$ ly.
