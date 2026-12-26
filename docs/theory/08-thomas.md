# 8. Thomas precession: a gyroscope that turns without a torque

A gyroscope carried round a circle at constant speed, with no torque on it, comes back turned: the composition of the boosts along a curved path is a boost and a rotation. This page is a separate model, `src/thomas.c`; the rocket of `src/relativity.c`, the demonstration, the black-hole orbits, the window, the twins and The Long Echo are unchanged. Units: $c = 1$, metric signature $(+, -, -)$ in 2 + 1 dimensions. The statement follows J. D. Jackson, _Classical Electrodynamics_, 3rd ed. (Wiley, 1999), section 11.8, and C. W. Misner, K. S. Thorne and J. A. Wheeler, _Gravitation_ (W. H. Freeman, 1973), section 6.5 (Fermi–Walker transport).

[Back to the index](README.md)

## S39 — Thomas precession: −2π(γ − 1) per revolution

**Statement.** A torque-free gyroscope moving on a circle at constant speed $v$ precesses, relative to axes fixed in the laboratory and seen in its own rest frame, with the Thomas angular velocity $\boldsymbol\omega_T = -(\gamma - 1)\,\boldsymbol\omega$, opposite to the orbital angular velocity $\boldsymbol\omega$. After one revolution its spin has turned by

$$\Delta\phi = -2\pi(\gamma - 1),\qquad \gamma = \frac{1}{\sqrt{1 - v^2}},$$

about $-\pi v^2$ for slow orbits. The spin's length is unchanged.

**Assumptions and where they break.** Special relativity, a flat spacetime, a point gyroscope with no torque (Fermi–Walker transport); the orbit is held circular by a force through the centre of mass, which applies no torque. In an atom the electron's spin also feels the magnetic torque of the orbit, and the Thomas term halves the naive spin–orbit coupling. In a gravitational orbit the geodetic (de Sitter) precession adds to it; neither is modelled here.

**Derivation.** A torque-free spin four-vector $S$ stays orthogonal to the four-velocity $u$ and keeps its length; the transport that does this with no rotation in the instantaneous rest frame is Fermi–Walker's, $dS/d\tau = -(S\cdot a)\,u$ for $u\cdot u = 1$. On the circle $u = \gamma(1, -v\sin\omega t, v\cos\omega t)$ and $a = du/d\tau$ points to the centre. Writing $S$ in the rotating rest frame gives a uniform rotation at $-(\gamma - 1)\omega$ per unit laboratory time; over the period ${}2\pi/\omega$ that is the angle above.

The code integrates $dS/dt = -(S\cdot a)\,u/\gamma$ by fourth-order Runge–Kutta in laboratory time, starting with the spin along $+x$ while the gyroscope moves along $+y$. After whole revolutions, back at the start, it boosts $S$ into the gyroscope's rest frame and reads the angle from the starting direction. The precession is therefore integrated, not computed from the formula.

![Angle per revolution against speed: the integrated transport (blue) on −2π(γ − 1) taken into −π … π (red), and the slow limit −πv² (grey)](figures/thomas-angle.svg)

![The spin's direction after 1 to 12 revolutions at 0.5 c: the integrated transport (blue) on −2π(γ − 1)n (red)](figures/thomas-turns.svg)

**Code.** `thomas_spin` (the Fermi–Walker transport and the angle in the rest frame) in `src/thomas.c`; `thomas_view` in `src/main.c` is `./time-rider --thomas`.

**Tests.** `test_angle_per_revolution` in `tests/test_thomas.c`: for speeds 0.1, 0.3, 0.5, 0.7 and 0.9 on 2000 steps per revolution, the angle after one revolution is within ${}10^{-6}$ relative of $-2\pi(\gamma - 1)$ taken into $(-\pi, \pi]$, and after three revolutions within ${}10^{-6}$ of three times that (at least 10 comparisons). `test_spin_keeps_its_length`: the rest-frame length stays 1 within ${}10^{-8}$. `test_slow_limit`: at $v = 0.01$ the angle is within 0.1 % of $-\pi v^2$. `test_rejects_bad_orbit`: a speed outside $(0, 1)$, a non-positive radius or too few steps is refused. All comparisons fail on NaN. Measured: `thomas-0.5` = −0.97201215 rad and `thomas-0.9` = −1.84824507 rad, equal to the formula to ${}1\times10^{-10}$, and `thomas-length` = 1 after three turns at 0.9 c.
