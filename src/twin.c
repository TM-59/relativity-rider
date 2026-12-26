/* The twin paradox with a turnaround (handbook S38): the traveller's worldline integrated in
 * Earth time with RK4, phase by phase, and the proper time as the integral of dtau. */
#include "twin.h"

#include <math.h>

typedef struct {
    double x, v, tau;
} State;

/* Time derivatives for proper acceleration alpha: dx/dt, dv/dt, dtau/dt. */
static State rate(State s, double alpha)
{
    double w = 1.0 - s.v * s.v;
    return (State){s.v, alpha * w * sqrt(w), sqrt(w)};
}

/* One RK4 step: proper acceleration and step length. */
typedef struct {
    double alpha, h;
} Step;

static State rk4(State s, Step step)
{
    double alpha = step.alpha, h = step.h;
    State k1 = rate(s, alpha);
    State k2 = rate((State){s.x + 0.5 * h * k1.x, s.v + 0.5 * h * k1.v, 0.0}, alpha);
    State k3 = rate((State){s.x + 0.5 * h * k2.x, s.v + 0.5 * h * k2.v, 0.0}, alpha);
    State k4 = rate((State){s.x + h * k3.x, s.v + h * k3.v, 0.0}, alpha);
    return (State){s.x + h / 6.0 * (k1.x + 2.0 * k2.x + 2.0 * k3.x + k4.x),
                   s.v + h / 6.0 * (k1.v + 2.0 * k2.v + 2.0 * k3.v + k4.v),
                   s.tau + h / 6.0 * (k1.tau + 2.0 * k2.tau + 2.0 * k3.tau + k4.tau)};
}

/* gamma v, which grows by alpha per unit Earth time at constant proper acceleration. */
static double celerity(double v) { return v / sqrt(1.0 - v * v); }

/* One phase: proper acceleration alpha until the speed reaches `target` (alpha != 0), or a
 * coast for `span` of Earth time (alpha == 0). */
typedef struct {
    double alpha, target, span;
} Phase;

/* Runs one phase with steps of at most dt, the last one cut to land on its end; adds the Earth
 * time to *t. */
static State phase(State s, Phase ph, double dt, double *t)
{
    double alpha = ph.alpha, target = ph.target, span = ph.span;
    double left = alpha != 0.0 ? (celerity(target) - celerity(s.v)) / alpha : span;
    while (left > 1e-15) {
        double h = left < dt ? left : dt;
        s = rk4(s, (Step){alpha, h});
        *t += h;
        left -= h;
    }
    if (alpha != 0.0) {
        s.v = target; /* remove the rounding left by the last step */
    }
    return s;
}

TwinAges twin_trip(TwinTrip trip, double dt)
{
    TwinAges out = {0.0, 0.0, 0.0, 0.0, 0};
    if (!(trip.accel > 0.0) || !(trip.cruise > 0.0 && trip.cruise < 1.0) || !(trip.coast >= 0.0) ||
        !(dt > 0.0)) {
        return out;
    }
    State s = {0.0, 0.0, 0.0};
    double t = 0.0, a = trip.accel, c = trip.cruise;
    s = phase(s, (Phase){a, c, 0.0}, dt, &t);
    s = phase(s, (Phase){0.0, c, trip.coast}, dt, &t);
    s = phase(s, (Phase){-a, -c, 0.0}, dt, &t);
    s = phase(s, (Phase){0.0, -c, trip.coast}, dt, &t);
    s = phase(s, (Phase){a, 0.0, 0.0}, dt, &t);
    return (TwinAges){t, s.tau, s.x, s.v, 1};
}
