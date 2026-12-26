#ifndef THOMAS_H
#define THOMAS_H

/* Thomas precession (handbook S39), c = 1, in 2+1 dimensions with the metric (+, -, -). A gyroscope
 * goes round a circle of radius `radius` at constant speed `speed`; its spin four-vector is
 * Fermi-Walker transported, dS/dtau = -(S . a) u, integrated by RK4 in lab time. */
typedef struct {
    double speed, radius;
    int steps; /* RK4 steps per revolution, at least 4 */
} ThomasOrbit;

/* After `turns` revolutions, the angle [rad] by which the spin has turned in the gyroscope's rest
 * frame, measured from its starting direction (positive counter-clockwise, in (-pi, pi]), and the
 * spin's length there. ok is 0 for a speed outside (0, 1), a non-positive radius, fewer than 4
 * steps or fewer than 1 turn. */
typedef struct {
    double angle, length;
    int ok;
} ThomasSpin;

ThomasSpin thomas_spin(ThomasOrbit orbit, int turns);

#endif
