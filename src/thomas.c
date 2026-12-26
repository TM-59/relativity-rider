/* Thomas precession (handbook S39): Fermi-Walker transport of a spin round a circular orbit,
 * integrated by RK4, and the spin's direction read in the rest frame after whole turns. */
#include "thomas.h"

#include <math.h>

#define PI 3.14159265358979323846

typedef struct {
    double t, x, y;
} Vec3;

static double dot(Vec3 a, Vec3 b) { return a.t * b.t - a.x * b.x - a.y * b.y; }

static Vec3 axpy(Vec3 a, Vec3 k, double h)
{
    return (Vec3){a.t + h * k.t, a.x + h * k.x, a.y + h * k.y};
}

/* dS/dt = -(S . a) u / gamma on the orbit x = R cos(w t), y = R sin(w t). */
static Vec3 rate(ThomasOrbit o, Vec3 s, double t)
{
    double v = o.speed, w = v / o.radius, gamma = 1.0 / sqrt(1.0 - v * v), phase = w * t;
    Vec3 u = {gamma, -gamma * v * sin(phase), gamma * v * cos(phase)};
    Vec3 a = {0.0, -gamma * gamma * v * w * cos(phase), -gamma * gamma * v * w * sin(phase)};
    double k = -dot(s, a) / gamma;
    return (Vec3){k * u.t, k * u.x, k * u.y};
}

ThomasSpin thomas_spin(ThomasOrbit orbit, int turns)
{
    ThomasSpin out = {0.0, 0.0, 0};
    if (!(orbit.speed > 0.0 && orbit.speed < 1.0) || !(orbit.radius > 0.0) || orbit.steps < 4 ||
        turns < 1) {
        return out;
    }
    double v = orbit.speed, period = 2.0 * PI * orbit.radius / v;
    double h = period / orbit.steps;
    Vec3 s = {0.0, 1.0, 0.0}; /* along +x, orthogonal to u at the start (moving along +y) */
    for (int turn = 0; turn < turns; turn++) {
        for (int k = 0; k < orbit.steps; k++) {
            double t = turn * period + k * h;
            Vec3 k1 = rate(orbit, s, t);
            Vec3 k2 = rate(orbit, axpy(s, k1, 0.5 * h), t + 0.5 * h);
            Vec3 k3 = rate(orbit, axpy(s, k2, 0.5 * h), t + 0.5 * h);
            Vec3 k4 = rate(orbit, axpy(s, k3, h), t + h);
            s = (Vec3){s.t + h / 6.0 * (k1.t + 2.0 * k2.t + 2.0 * k3.t + k4.t),
                       s.x + h / 6.0 * (k1.x + 2.0 * k2.x + 2.0 * k3.x + k4.x),
                       s.y + h / 6.0 * (k1.y + 2.0 * k2.y + 2.0 * k3.y + k4.y)};
        }
    }
    /* back at the start, moving along +y: boost along y into the rest frame */
    double gamma = 1.0 / sqrt(1.0 - v * v);
    double xr = s.x, yr = gamma * (s.y - v * s.t);
    return (ThomasSpin){atan2(yr, xr), hypot(xr, yr), 1};
}
